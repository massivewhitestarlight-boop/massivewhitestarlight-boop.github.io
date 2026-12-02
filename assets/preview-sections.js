// The demo keeps entries and focus sessions for the lifetime of the page.
(() => {
  const preview = document.querySelector('[data-app-preview]');
  if (!preview) return;
  const ru = document.documentElement.lang.startsWith('ru');
  const t = (russian, english) => ru ? russian : english;
  const number = new Intl.NumberFormat(ru ? 'ru' : 'en');
  const food = preview.querySelector('[data-demo-screen="food"]');
  const focus = preview.querySelector('[data-demo-screen="focus"]');
  const diary = food.querySelector('.food-diary');
  const foodPanel = food.querySelector('.food-panel');
  const home = focus.querySelector('.focus-home');
  const focusPanel = focus.querySelector('.focus-panel');
  const log = diary.querySelector('.food-log');
  const unit = t('ккал', 'kcal');
  const grams = t('г', 'g');
  const nutrients = ['protein', 'fat', 'carbs'];
  let goal = 3240;
  let allergens = [];
  let focusSeconds = 0;
  let clockInterval;
  let session;

  function element(tag, text, className) {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    if (className) node.className = className;
    return node;
  }

  const achievements = preview.querySelector('[data-demo-screen="achievements"]');
  const weekday = new Intl.DateTimeFormat(ru ? 'ru' : 'en', {weekday: 'short'});
  const days = Array.from({length: 7}, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - 6 + index);
    return weekday.format(date);
  });

  function showWeek(card, today) {
    const values = [...card.dataset.history.split(' ').map(Number), today];
    const peak = Math.max(1, ...values);
    card.querySelector('strong').textContent = number.format(values.reduce((sum, value) => sum + value, 0));
    const chart = card.querySelector('.goal-week');
    chart.setAttribute('role', 'img');
    chart.setAttribute('aria-label', days.map((day, i) => day + ': ' + values[i]).join(', '));
    chart.replaceChildren(...values.map((value, i) => {
      const day = element('span', undefined, 'goal-day');
      const bar = element('i');
      bar.style.setProperty('--level', (100 * value / peak) + '%');
      bar.classList.toggle('is-empty', value === 0);
      day.title = days[i] + ': ' + value;
      day.append(bar, ru ? days[i] : days[i].slice(0, 1));
      return day;
    }));
  }
  achievements.querySelectorAll('.goal-card').forEach(card => showWeek(card, Number(card.dataset.today)));

  function button(text, className, click) {
    const node = element('button', text, className);
    node.type = 'button';
    node.addEventListener('click', click);
    return node;
  }

  function field(form, label, type, value) {
    const wrap = element('label', label);
    const input = element('input');
    input.type = type;
    input.required = true;
    input.value = value;
    if (type === 'number') { input.min = 0; input.max = 9999; }
    wrap.append(input);
    form.append(wrap);
    return input;
  }

  function submit(form, label, save) {
    const node = element('button', label, 'app-primary');
    node.type = 'submit';
    form.append(node);
    form.addEventListener('submit', event => { event.preventDefault(); save(); });
  }

  function openPanel(panel, front, trigger, title, backLabel) {
    front.hidden = true;
    panel.hidden = false;
    const close = () => {
      panel.hidden = true;
      front.hidden = false;
      trigger.focus({preventScroll: true});
    };
    const back = button('‹ ' + backLabel, 'phone-back', close);
    panel.replaceChildren(back, element('h3', title));
    panel.scrollTop = 0;
    back.focus({preventScroll: true});
    return close;
  }

  function refreshDiary() {
    const rows = [...log.children];
    let calories = 0;
    nutrients.forEach((key, index) => {
      const total = rows.reduce((sum, row) => sum + Number(row.dataset[key]), 0);
      calories += total * (index === 1 ? 9 : 4);
      const card = diary.querySelector('.macro-card.' + key);
      const bar = card.querySelector('progress');
      bar.value = total;
      card.querySelector('span').textContent = Math.round(total) + ' / ' + bar.max + ' ' + grams;
    });
    calories = Math.round(calories);
    const bar = diary.querySelector('.goal-track');
    bar.max = goal;
    bar.value = calories;
    diary.querySelector('.calorie-total strong').textContent = number.format(calories);
    const labels = diary.querySelector('.goal-labels').children;
    labels[0].textContent = t('из ', 'of ') + number.format(goal) + ' ' + unit + t(' · набор', ' · gain');
    const left = number.format(Math.abs(goal - calories)) + ' ' + unit;
    labels[1].textContent = calories <= goal ? t('осталось ' + left, left + ' left') : t('сверх нормы ' + left, left + ' over goal');
    const count = rows.length;
    const forms = {one: 'запись', few: 'записи', many: 'записей', other: 'записи'};
    preview.querySelector('[data-i18n="foodEntries"]').textContent = count + ' ' + t(forms[new Intl.PluralRules('ru').select(count)] + ' сегодня', 'entries today');
    showWeek(achievements.querySelector('.food-goal'), count);
  }

  const products = [
    {name: t('Греческий йогурт', 'Greek yogurt'), p: 9, f: 3, c: 4},
    {name: t('Банан', 'Banana'), p: 1, f: 0.3, c: 23},
    {name: t('Творог', 'Cottage cheese'), p: 17, f: 5, c: 3},
    {name: t('Рис с курицей', 'Chicken and rice'), p: 10, f: 4, c: 19}
  ];

  function openFood(trigger) {
    const action = trigger.dataset.foodAction;
    const title = trigger.ariaLabel || trigger.querySelector('small')?.textContent || trigger.textContent;
    const close = openPanel(foodPanel, diary, trigger, title, t('Еда', 'Food'));
    const form = element('form');
    foodPanel.append(form);
    if (action === 'goal') {
      const input = field(form, t('Дневная норма, ккал', 'Daily calorie goal, kcal'), 'number', goal);
      input.min = 1;
      submit(form, t('Сохранить', 'Save'), () => { goal = Number(input.value); refreshDiary(); close(); });
      return;
    }
    if (action === 'allergens') {
      const labels = t(['Молоко','Яйца','Орехи','Рыба','Пшеница'], ['Milk','Eggs','Nuts','Fish','Wheat']);
      const checks = labels.map(name => {
        const label = element('label', name, 'check-choice');
        const input = element('input');
        input.type = 'checkbox';
        input.checked = allergens.includes(name);
        label.prepend(input);
        form.append(label);
        return input;
      });
      submit(form, t('Готово', 'Done'), () => {
        allergens = labels.filter((_, i) => checks[i].checked);
        trigger.querySelector('b').textContent = allergens.join(', ') || t('не отмечены', 'none selected');
        close();
      });
      return;
    }

    let product;
    let nameInput;
    let macroInputs;
    if (action === 'manual') {
      nameInput = field(form, t('Название продукта', 'Product name'), 'text', '');
      nameInput.maxLength = 70;
      macroInputs = nutrients.map(key => field(form, diary.querySelector('.' + key + ' b').textContent + t(', г на 100 г', ', g per 100 g'), 'number', 0));
      macroInputs.forEach(input => { input.step = '0.1'; input.max = 100; });
    } else {
      const choices = action === 'dish' ? products.slice(-1) : action === 'barcode' ? products.slice(0, 1) : action === 'label' ? products.slice(2, 3) : products;
      const label = element('label', action === 'barcode' || action === 'label' ? t('Пример распознанного продукта', 'Sample scan result') : t('Выбери продукт', 'Choose a food'));
      const select = element('select');
      choices.forEach(item => select.append(element('option', item.name)));
      product = () => choices[select.selectedIndex];
      label.append(select);
      form.append(label);
    }
    const mass = field(form, t('Порция, г', 'Serving, g'), 'number', 150);
    mass.min = 1;
    submit(form, t('Добавить в дневник', 'Add to diary'), () => {
      const item = product ? product() : {name: nameInput.value.trim(), p: +macroInputs[0].value, f: +macroInputs[1].value, c: +macroInputs[2].value};
      if (!item.name) { nameInput.focus(); return; }
      const row = element('li', undefined, 'food-entry');
      const weight = Number(mass.value);
      let calories = 0;
      nutrients.forEach((key, i) => {
        const value = item[['p', 'f', 'c'][i]] * weight / 100;
        row.dataset[key] = value;
        calories += value * (i === 1 ? 9 : 4);
      });
      const time = new Intl.DateTimeFormat(ru ? 'ru' : 'en', {hour:'2-digit', minute:'2-digit'}).format(new Date());
      const info = element('div');
      info.append(element('b', item.name), element('small', weight + ' ' + grams + ' · ' + time));
      row.append(info, element('span', Math.round(calories) + ' ' + unit));
      log.prepend(row);
      refreshDiary();
      close();
      diary.scrollTop += row.getBoundingClientRect().top - diary.getBoundingClientRect().top - diary.clientHeight / 2;
    });
  }
  diary.querySelectorAll('[data-food-action]').forEach(trigger => trigger.addEventListener('click', () => openFood(trigger)));

  function setFocusSummary() {
    const minutes = Math.floor(focusSeconds / 60);
    showWeek(achievements.querySelector('.focus-goal'), minutes);
    home.querySelector('.focus-summary').textContent = t('Сегодня: ' + minutes + ' мин фокуса', 'Today: ' + minutes + ' min of focus');
  }

  function renderSession() {
    clearInterval(clockInterval);
    const runningSession = session;
    const elapsed = () => Math.floor((Date.now() - runningSession.start) / 1000);
    const clock = element('div', '', 'focus-clock');
    clock.setAttribute('role', 'timer');
    const finish = () => {
      clearInterval(clockInterval);
      focusSeconds += Math.min(elapsed(), runningSession.limit ?? Infinity);
      session = null;
      setFocusSummary();
      runningSession.close();
    };
    function tick() {
      const seconds = runningSession.limit === null ? elapsed() : Math.max(0, runningSession.limit - elapsed());
      clock.textContent = Math.floor(seconds / 60).toString().padStart(2, '0') + ':' + (seconds % 60).toString().padStart(2, '0');
      if (runningSession.limit !== null && seconds === 0) finish();
    }
    focusPanel.replaceChildren(element('h3', runningSession.title), clock, button(t('Завершить', 'Finish'), 'app-primary', finish));
    clockInterval = setInterval(tick, 250);
    tick();
  }

  function openFocus(trigger) {
    const timer = trigger.dataset.focusMode === 'timer';
    const close = openPanel(focusPanel, home, trigger, trigger.querySelector('strong').textContent, t('Фокус','Focus'));
    const form = element('form');
    focusPanel.append(form);
    let minutes;
    if (timer) {
      minutes = field(form, t('Длительность, мин', 'Duration, min'), 'number', 25);
      minutes.min = 1;
      minutes.max = 360;
    }
    const title = field(form, t('Название', 'Session name'), 'text', '');
    title.maxLength = 80;
    submit(form, t('Начать','Start'), () => {
      if (!title.value.trim()) { title.focus(); return; }
      session = {title: title.value.trim(), start: Date.now(), limit: timer ? +minutes.value * 60 : null, close};
      renderSession();
      focusPanel.querySelector('button').focus({preventScroll:true});
    });
  }
  home.querySelectorAll('[data-focus-mode]').forEach(trigger => trigger.addEventListener('click', () => openFocus(trigger)));
})();
