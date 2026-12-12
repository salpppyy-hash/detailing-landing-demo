require('dotenv').config();

const path = require('path');
const express = require('express');
const { DB_PATH, initDatabase, saveLead, markTelegramSent } = require('./db');

const PORT = Number(process.env.PORT) || 3000;
const BOT_TOKEN = (process.env.BOT_TOKEN || '').trim();
const CHAT_ID = (process.env.CHAT_ID || '').trim();

const CAR_CLASSES = {
  sedan: 'Седан',
  crossover: 'Кроссовер',
  suv: 'Внедорожник',
};

const SERVICES_CATALOG = {
  wash: {
    name: 'Трехфазная детейлинг-мойка и диски',
    prices: { sedan: 3500, crossover: 4200, suv: 4800 },
  },
  polishing: {
    name: 'Восстановительная полировка кузова',
    prices: { sedan: 18000, crossover: 21500, suv: 25000 },
  },
  ceramic: {
    name: 'Керамическое покрытие 9H (2 слоя)',
    prices: { sedan: 24000, crossover: 28000, suv: 32000 },
  },
  ppf: {
    name: 'Антигравийная пленка (зона риска)',
    prices: { sedan: 38000, crossover: 44000, suv: 49000 },
  },
  interior: {
    name: 'Химчистка салона с озонацией',
    prices: { sedan: 12000, crossover: 14500, suv: 17000 },
  },
  glass: {
    name: 'Полировка стекол и Антидождь',
    prices: { sedan: 4000, crossover: 4500, suv: 5200 },
  },
};

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function formatRub(amount) {
  return `${Number(amount).toLocaleString('ru-RU')} ₽`;
}

function normalizeServices(rawServices, carClass) {
  if (!Array.isArray(rawServices)) return [];

  const seen = new Set();
  const normalized = [];

  for (const item of rawServices) {
    const id = typeof item === 'string' ? item : item && typeof item.id === 'string' ? item.id : null;
    if (id && SERVICES_CATALOG[id] && !seen.has(id)) {
      seen.add(id);
      const catalogItem = SERVICES_CATALOG[id];
      normalized.push({
        id,
        name: catalogItem.name,
        price: catalogItem.prices[carClass],
      });
    } else if (item && typeof item === 'object' && typeof item.name === 'string' && item.name.trim()) {
      const customKey = item.name.trim();
      if (!seen.has(customKey)) {
        seen.add(customKey);
        normalized.push({
          id: id || 'custom',
          name: customKey,
          price: Math.max(0, Math.round(Number(item.price) || 0)),
        });
      }
    }
  }

  return normalized;
}

async function sendTelegramNotification({ id, name, phone, carClassLabel, services, totalPrice }) {
  if (!BOT_TOKEN || !CHAT_ID) {
    console.warn('Telegram BOT_TOKEN or CHAT_ID is not configured. Skipping notification.');
    return false;
  }

  const servicesBlock =
    services.length > 0
      ? services.map((s) => `• ${escapeHtml(s.name)} — ${formatRub(s.price)}`).join('\n')
      : '• Консультация (услуги не выбраны)';

  const text = [
    `<b>Новая заявка #${id} — APEX DETAILING</b>`,
    '',
    `<b>Имя:</b> ${escapeHtml(name)}`,
    `<b>Телефон:</b> ${escapeHtml(phone)}`,
    `<b>Класс авто:</b> ${escapeHtml(carClassLabel)}`,
    '',
    `<b>Выбранные услуги:</b>`,
    servicesBlock,
    '',
    `<b>Итоговая стоимость:</b> ${formatRub(totalPrice)}`,
  ].join('\n');

  const endpoint = `https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`;
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: CHAT_ID,
      text,
      parse_mode: 'HTML',
    }),
  });

  if (!response.ok) {
    const errorBody = await response.text().catch(() => '');
    throw new Error(`Telegram API error ${response.status}: ${errorBody}`);
  }

  const result = await response.json();
  if (!result.ok) {
    throw new Error(`Telegram API returned error: ${JSON.stringify(result)}`);
  }

  return true;
}

const app = express();
app.use(express.json({ limit: '64kb' }));
app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.post('/api/lead', async (req, res) => {
  try {
    const rawName = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    const rawPhone = typeof req.body?.phone === 'string' ? req.body.phone.trim() : '';
    const rawCarClass = typeof req.body?.carClass === 'string' ? req.body.carClass.trim() : 'sedan';

    if (rawName.length < 2) {
      return res.status(400).json({ ok: false, error: 'Укажите корректное имя (минимум 2 символа).' });
    }

    const phoneDigits = rawPhone.replace(/\D/g, '');
    if (phoneDigits.length < 7) {
      return res.status(400).json({ ok: false, error: 'Укажите корректный номер телефона.' });
    }

    const carClass = CAR_CLASSES[rawCarClass] ? rawCarClass : 'sedan';
    const carClassLabel = CAR_CLASSES[carClass];
    const services = normalizeServices(req.body?.services, carClass);
    const calculatedTotal = services.reduce((sum, item) => sum + item.price, 0);
    const totalPrice =
      services.length > 0
        ? calculatedTotal
        : Math.max(0, Math.round(Number(req.body?.totalPrice) || 0));

    const { id, createdAt } = saveLead({
      name: rawName,
      phone: rawPhone,
      carClass: carClassLabel,
      services,
      totalPrice,
    });

    let telegramSent = false;
    try {
      telegramSent = await sendTelegramNotification({
        id,
        name: rawName,
        phone: rawPhone,
        carClassLabel,
        services,
        totalPrice,
      });
      if (telegramSent) {
        markTelegramSent(id);
      }
    } catch (tgError) {
      console.error('Failed to send Telegram notification:', tgError.message);
    }

    return res.status(201).json({
      ok: true,
      leadId: id,
      createdAt,
      totalPrice,
      telegramSent,
      message: 'Заявка успешно отправлена! Мы свяжемся с вами в ближайшее время.',
    });
  } catch (err) {
    console.error('Error processing /api/lead:', err);
    return res.status(500).json({
      ok: false,
      error: 'Внутренняя ошибка сервера. Попробуйте еще раз.',
    });
  }
});

initDatabase()
  .then(() => {
    const server = app.listen(PORT, () => {
      console.log(`Server listening on http://localhost:${PORT}`);
      console.log(`SQLite database ready at ${DB_PATH}`);
    });

    const shutdown = () => {
      server.close(() => process.exit(0));
    };
    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
  })
  .catch((err) => {
    console.error('Failed to initialize SQLite database:', err);
    process.exit(1);
  });
