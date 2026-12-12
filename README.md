# APEX DETAILING — Лендинг студии детейлинга

Адаптивный лендинг студии детейлинга автомобилей в темной премиальной стилистике с интерактивным калькулятором стоимости, сохранением заявок в SQLite (`sql.js`) и отправкой уведомлений в Telegram.

## Стек

- **Frontend:** HTML5, CSS3, Vanilla JavaScript
- **Backend:** Node.js, Express
- **База данных:** SQLite через `sql.js` (чистый JS/WASM, без нативной C++ компиляции)
- **Интеграции:** Telegram Bot API (`fetch`)

## Быстрый запуск

1. Установите зависимости:
   ```bash
   npm install
   ```

2. Создайте файл `.env` на основе шаблона `.env.example`:
   ```bash
   cp .env.example .env
   ```

3. Заполните переменные окружения в `.env`:
   - `PORT` — порт HTTP-сервера (по умолчанию `3000`)
   - `BOT_TOKEN` — токен бота от [@BotFather](https://t.me/BotFather)
   - `CHAT_ID` — ID чата или канала для получения заявок

   > Если `BOT_TOKEN` или `CHAT_ID` не заданы, заявки все равно сохраняются в локальную базу `data/leads.db`, а отправка в Telegram пропускается.

4. Запустите сервер:
   ```bash
   npm start
   ```

5. Откройте в браузере: `http://localhost:3000`

## API

### `POST /api/lead`

Сохраняет заявку в `data/leads.db` и отправляет уведомление в Telegram.

Пример тела запроса:
```json
{
  "name": "Алексей",
  "phone": "+7 (999) 123-45-67",
  "carClass": "crossover",
  "services": ["detailing-wash", "ceramic-coating"],
  "totalPrice": 31900
}
```
