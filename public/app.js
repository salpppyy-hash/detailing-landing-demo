(function () {
  'use strict';

  const CAR_CLASS_LABELS = {
    sedan: 'Седан',
    crossover: 'Кроссовер',
    suv: 'Внедорожник',
  };

  const SERVICES = [
    {
      id: 'wash',
      tag: 'Уход',
      duration: '2 часа',
      name: 'Трехфазная детейлинг-мойка и диски',
      description: 'Бережная очистка кузова, колесных арок, суппортов, выхлопных насадок и проемов с продувкой турбосушкой.',
      prices: { sedan: 3500, crossover: 4200, suv: 4800 },
    },
    {
      id: 'polishing',
      tag: 'Блеск',
      duration: '1–2 дня',
      name: 'Восстановительная полировка кузова',
      description: 'Удаление до 95% царапин, голограмм и окисления. Глубокий глянец и идеальная подготовка под защиту.',
      prices: { sedan: 18000, crossover: 21500, suv: 25000 },
    },
    {
      id: 'ceramic',
      tag: 'Защита 9H',
      duration: '1 день',
      name: 'Керамическое покрытие 9H (2 слоя)',
      description: 'Сильный гидрофобный эффект, защита от реагентов, ультрафиолета и легкое удаление загрязнений до 3 лет.',
      prices: { sedan: 24000, crossover: 28000, suv: 32000 },
    },
    {
      id: 'ppf',
      tag: 'Полиуретан',
      duration: '2 дня',
      name: 'Антигравийная пленка (зона риска)',
      description: 'Оклейка бампера, капота, крыльев, фар, стоек и зеркал с подворотом краев от сколов и пескоструя.',
      prices: { sedan: 38000, crossover: 44000, suv: 49000 },
    },
    {
      id: 'interior',
      tag: 'Салон',
      duration: '1 день',
      name: 'Химчистка салона с озонацией',
      description: 'Деликатная чистка кожи, алькантары, текстиля и пластика парогенератором, удаление запахов озоном.',
      prices: { sedan: 12000, crossover: 14500, suv: 17000 },
    },
    {
      id: 'glass',
      tag: 'Обзорность',
      duration: '3 часа',
      name: 'Полировка стекол и Антидождь',
      description: 'Очистка от водного камня, легкая полировка лобового стекла и нанесение гидрофобного состава на все стекла.',
      prices: { sedan: 4000, crossover: 4500, suv: 5200 },
    },
  ];

  const state = {
    carClass: 'sedan',
    selectedIds: new Set(),
  };

  const servicesGridEl = document.getElementById('servicesGrid');
  const calcServicesListEl = document.getElementById('calcServicesList');
  const summaryCarClassEl = document.getElementById('summaryCarClass');
  const summaryItemsEl = document.getElementById('summaryItems');
  const calcTotalEl = document.getElementById('calcTotal');
  const resetCalcBtn = document.getElementById('resetCalcBtn');

  const formCarClassLabelEl = document.getElementById('formCarClassLabel');
  const formServicesListEl = document.getElementById('formServicesList');
  const formTotalPriceEl = document.getElementById('formTotalPrice');
  const inputCarClassEl = document.getElementById('inputCarClass');
  const inputTotalPriceEl = document.getElementById('inputTotalPrice');

  const leadForm = document.getElementById('leadForm');
  const leadNameInput = document.getElementById('leadName');
  const leadPhoneInput = document.getElementById('leadPhone');
  const submitLeadBtn = document.getElementById('submitLeadBtn');
  const formStatusEl = document.getElementById('formStatus');

  const burgerBtn = document.getElementById('burgerBtn');
  const mainNav = document.getElementById('mainNav');

  function formatRub(value) {
    return `${Number(value).toLocaleString('ru-RU')} ₽`;
  }

  function getSelectedServices() {
    return SERVICES.filter((service) => state.selectedIds.has(service.id)).map((service) => ({
      id: service.id,
      name: service.name,
      price: service.prices[state.carClass],
    }));
  }

  function calculateTotal() {
    return getSelectedServices().reduce((sum, item) => sum + item.price, 0);
  }

  function renderServicesGrid() {
    servicesGridEl.innerHTML = '';

    SERVICES.forEach((service) => {
      const isSelected = state.selectedIds.has(service.id);
      const card = document.createElement('article');
      card.className = `service-card${isSelected ? ' is-selected' : ''}`;

      const top = document.createElement('div');
      top.className = 'service-card-top';

      const tag = document.createElement('span');
      tag.className = 'service-tag';
      tag.textContent = service.tag;

      const duration = document.createElement('span');
      duration.className = 'service-duration';
      duration.textContent = service.duration;

      top.append(tag, duration);

      const title = document.createElement('h3');
      title.className = 'service-title';
      title.textContent = service.name;

      const desc = document.createElement('p');
      desc.className = 'service-desc';
      desc.textContent = service.description;

      const footer = document.createElement('div');
      footer.className = 'service-footer';

      const price = document.createElement('div');
      price.className = 'service-price';
      price.innerHTML = `<span>от </span>${formatRub(service.prices.sedan)}`;

      const toggleBtn = document.createElement('button');
      toggleBtn.type = 'button';
      toggleBtn.className = `service-toggle-btn${isSelected ? ' active' : ''}`;
      toggleBtn.textContent = isSelected ? '✓ В расчете' : '+ В калькулятор';
      toggleBtn.addEventListener('click', () => {
        if (state.selectedIds.has(service.id)) {
          state.selectedIds.delete(service.id);
        } else {
          state.selectedIds.add(service.id);
        }
        updateUI();
      });

      footer.append(price, toggleBtn);
      card.append(top, title, desc, footer);
      servicesGridEl.appendChild(card);
    });
  }

  function renderCalculatorOptions() {
    calcServicesListEl.innerHTML = '';

    SERVICES.forEach((service) => {
      const isChecked = state.selectedIds.has(service.id);
      const currentPrice = service.prices[state.carClass];

      const label = document.createElement('label');
      label.className = `calc-option${isChecked ? ' checked' : ''}`;

      const left = document.createElement('span');
      left.className = 'calc-option-left';

      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.className = 'calc-checkbox';
      checkbox.name = 'calcService';
      checkbox.value = service.id;
      checkbox.checked = isChecked;
      checkbox.addEventListener('change', () => {
        if (checkbox.checked) {
          state.selectedIds.add(service.id);
        } else {
          state.selectedIds.delete(service.id);
        }
        updateUI();
      });

      const textWrap = document.createElement('span');
      const title = document.createElement('span');
      title.className = 'calc-option-title';
      title.textContent = service.name;
      title.style.display = 'block';

      const sub = document.createElement('span');
      sub.className = 'calc-option-sub';
      sub.textContent = `${service.tag} • ${service.duration}`;
      sub.style.display = 'block';

      textWrap.append(title, sub);
      left.append(checkbox, textWrap);

      const price = document.createElement('span');
      price.className = 'calc-option-price';
      price.textContent = formatRub(currentPrice);

      label.append(left, price);
      calcServicesListEl.appendChild(label);
    });
  }

  function renderSummaryAndForm() {
    const classLabel = CAR_CLASS_LABELS[state.carClass];
    const selected = getSelectedServices();
    const total = calculateTotal();

    summaryCarClassEl.textContent = classLabel;
    calcTotalEl.textContent = formatRub(total);
    resetCalcBtn.hidden = selected.length === 0;

    summaryItemsEl.innerHTML = '';
    if (selected.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'summary-empty';
      empty.textContent = 'Выберите одну или несколько услуг слева, чтобы рассчитать стоимость.';
      summaryItemsEl.appendChild(empty);
    } else {
      selected.forEach((item) => {
        const row = document.createElement('div');
        row.className = 'summary-line';

        const name = document.createElement('span');
        name.className = 'summary-line-name';
        name.textContent = item.name;

        const price = document.createElement('span');
        price.className = 'summary-line-price';
        price.textContent = formatRub(item.price);

        row.append(name, price);
        summaryItemsEl.appendChild(row);
      });
    }

    // Sync with booking form
    formCarClassLabelEl.textContent = classLabel;
    formTotalPriceEl.textContent = formatRub(total);
    inputCarClassEl.value = state.carClass;
    inputTotalPriceEl.value = String(total);

    formServicesListEl.innerHTML = '';
    if (selected.length === 0) {
      const emptyChip = document.createElement('span');
      emptyChip.className = 'form-services-empty';
      emptyChip.textContent = 'Услуги не выбраны — заявка на консультацию';
      formServicesListEl.appendChild(emptyChip);
    } else {
      selected.forEach((item) => {
        const chip = document.createElement('span');
        chip.className = 'form-service-chip';
        chip.textContent = `${item.name} (${formatRub(item.price)})`;
        formServicesListEl.appendChild(chip);
      });
    }
  }

  function updateUI() {
    renderServicesGrid();
    renderCalculatorOptions();
    renderSummaryAndForm();
  }

  // Bind car class radios
  document.querySelectorAll('input[name="carClass"]').forEach((radio) => {
    radio.addEventListener('change', (event) => {
      if (event.target.checked) {
        state.carClass = event.target.value;
        updateUI();
      }
    });
  });

  resetCalcBtn.addEventListener('click', () => {
    state.selectedIds.clear();
    updateUI();
  });

  document.getElementById('goToBookingBtn').addEventListener('click', () => {
    setTimeout(() => {
      leadNameInput.focus({ preventScroll: true });
    }, 350);
  });

  // Mobile navigation
  if (burgerBtn && mainNav) {
    burgerBtn.addEventListener('click', () => {
      const isOpen = mainNav.classList.toggle('is-open');
      burgerBtn.setAttribute('aria-expanded', String(isOpen));
    });

    mainNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mainNav.classList.remove('is-open');
        burgerBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  function showStatus(type, message) {
    formStatusEl.hidden = false;
    formStatusEl.className = `form-status ${type === 'success' ? 'is-success' : 'is-error'}`;
    formStatusEl.textContent = message;
  }

  leadForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    formStatusEl.hidden = true;

    const name = leadNameInput.value.trim();
    const phone = leadPhoneInput.value.trim();

    if (name.length < 2) {
      showStatus('error', 'Пожалуйста, введите ваше имя (минимум 2 символа).');
      leadNameInput.focus();
      return;
    }

    if (phone.replace(/\D/g, '').length < 7) {
      showStatus('error', 'Пожалуйста, укажите корректный номер телефона.');
      leadPhoneInput.focus();
      return;
    }

    const selectedServices = getSelectedServices();
    const totalPrice = calculateTotal();

    const btnLabel = submitLeadBtn.querySelector('.btn-label');
    submitLeadBtn.disabled = true;
    if (btnLabel) btnLabel.textContent = 'Отправка...';

    try {
      const response = await fetch('/api/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          phone,
          carClass: state.carClass,
          services: selectedServices,
          totalPrice,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.ok) {
        throw new Error(data.error || 'Не удалось отправить заявку.');
      }

      showStatus(
        'success',
        `Заявка #${data.leadId} принята! Менеджер свяжется с вами в ближайшее время.`
      );
      leadForm.reset();
      inputCarClassEl.value = state.carClass;
      inputTotalPriceEl.value = String(totalPrice);
    } catch (err) {
      showStatus('error', err.message || 'Ошибка соединения с сервером. Попробуйте снова.');
    } finally {
      submitLeadBtn.disabled = false;
      if (btnLabel) btnLabel.textContent = 'Отправить заявку';
    }
  });

  // Initial render
  updateUI();
})();
