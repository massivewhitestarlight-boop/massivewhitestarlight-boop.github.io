// Discipline — small progressive enhancements. The site works without JS.
(function () {
  document.documentElement.classList.remove('no-js');

  // Header border on scroll
  var header = document.querySelector('.header');
  function onScroll() {
    if (header) header.classList.toggle('scrolled', window.scrollY > 8);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Reveal on scroll
  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('in'); });
  }

  // Remember the language the visitor picked
  document.querySelectorAll('[data-lang]').forEach(function (a) {
    a.addEventListener('click', function () {
      try { localStorage.setItem('lang', a.getAttribute('data-lang')); } catch (e) {}
    });
  });

  // App preview inside the iPhone: auto tour, swipe and section tabs
  var preview = document.querySelector('[data-app-preview]');
  if (preview) {
    var phone = preview.querySelector('.iphone');
    var stage = preview.querySelector('[data-app-stage]');
    var screens = Array.prototype.slice.call(preview.querySelectorAll('[data-demo-screen]'));
    var tabs = Array.prototype.slice.call(preview.querySelectorAll('[data-demo-tab]'));
    var names = screens.map(function (screen) { return screen.getAttribute('data-demo-screen'); });
    var current = 0;
    var timer = null;
    var paused = false;
    var startX = null;
    var startY = 0;
    var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var welcomeSvg = preview.querySelector('.welcome-art svg');
    var welcomeDrop = welcomeSvg && welcomeSvg.querySelector('.welcome-drop');
    var welcomeStone = welcomeSvg && welcomeSvg.querySelector('.welcome-stone');
    var welcomeCrater = welcomeSvg && welcomeSvg.querySelector('.welcome-crater');
    var welcomeSplash = welcomeSvg && welcomeSvg.querySelector('.welcome-splash');
    var dropColors = ['var(--fg)', '#4285ff', '#ff595e', '#ff9e42', '#a88ffa', '#4dc28a'];
    var hitCount = 0;
    var hitTimer = null;
    var dropFrame = null;
    var dentFrame = null;
    var splashFrame = null;
    var dentProgress = 0;

    function svgNode(tag, attrs, parent) {
      var node = document.createElementNS('http://www.w3.org/2000/svg', tag);
      Object.keys(attrs).forEach(function (key) { node.setAttribute(key, attrs[key]); });
      parent.appendChild(node);
      return node;
    }

    // Port of StoneView's octagonal, faceted dent from the iOS app.
    function drawCrater(progress) {
      if (!welcomeCrater) return;
      welcomeCrater.replaceChildren();
      if (progress <= 0) return;
      var p = Math.max(0, Math.min(1, progress));
      var cx = 512.5;
      var cy = 360 + 462 * 0.16;
      var rx = 615 * (0.06 + 0.16 * p);
      var ry = rx * 0.42;
      var depth = 462 * (0.012 + 0.2 * p);
      var floorScale = 0.5 - 0.24 * p;
      var floorDrop = Math.min(depth * 0.45, ry * (0.85 - floorScale));
      var jitterAngle = [0.08, -0.05, 0.1, -0.07, 0.04, -0.1, 0.06, -0.03];
      var jitterRadius = [0.05, -0.06, 0.08, -0.03, 0.06, -0.07, 0.02, 0.07];
      function ring(scale, dy) {
        return Array.from({length: 8}, function (_, k) {
          var a = (k * 45 + 22.5) * Math.PI / 180 + jitterAngle[k];
          var r = 1 + jitterRadius[k];
          return {x: cx + rx * scale * r * Math.cos(a), y: cy + dy + ry * scale * r * Math.sin(a)};
        });
      }
      function pointsPath(points) {
        return points.map(function (pt, i) { return (i ? 'L' : 'M') + pt.x.toFixed(2) + ' ' + pt.y.toFixed(2); }).join(' ') + ' Z';
      }
      var rim = ring(1, 0);
      var floorCenter = {x: cx, y: cy + floorDrop};
      var floor = ring(floorScale, floorDrop);
      svgNode('ellipse', {cx: cx, cy: cy, rx: rx * 1.45, ry: ry * 1.45, fill: '#fff', 'fill-opacity': 0.1 + 0.08 * p}, welcomeCrater);
      for (var k = 0; k < 8; k++) {
        var n = (k + 1) % 8;
        var wall = [rim[k], rim[n], floor[n], floor[k]];
        var far = (rim[k].y + rim[n].y) / 2 < cy;
        var side = Math.abs(Math.cos((k * 45 + 45) * Math.PI / 180));
        var opacity = (far ? 0.5 + 0.12 * side : 0.24 + 0.08 * side) + 0.18 * p;
        svgNode('path', {d: pointsPath(wall), fill: '#000', 'fill-opacity': Math.min(0.92, opacity), stroke: '#000', 'stroke-opacity': 0.12, 'stroke-width': 2}, welcomeCrater);
      }
      var fr = rx * floorScale;
      svgNode('path', {d: pointsPath(floor), fill: '#000', 'fill-opacity': 0.42 + 0.48 * p}, welcomeCrater);
      if (p < 0.85) {
        svgNode('ellipse', {cx: floorCenter.x, cy: floorCenter.y, rx: fr * 0.36, ry: fr * 0.13, fill: '#bfd9ff', 'fill-opacity': 0.45}, welcomeCrater);
      } else {
        var near = (p - 0.85) / 0.15;
        var light = svgNode('ellipse', {cx: floorCenter.x, cy: floorCenter.y, rx: Math.max(1.2, fr * 0.22) * 3, ry: Math.max(1.2, fr * 0.22) * 1.2, fill: '#fff0ca', 'fill-opacity': 0.5 * near}, welcomeCrater);
        light.setAttribute('filter', '');
        svgNode('ellipse', {cx: floorCenter.x, cy: floorCenter.y, rx: Math.max(1.2, fr * 0.22), ry: Math.max(1.2, fr * 0.22) * 0.45, fill: '#fff8e3', 'fill-opacity': 0.9 * near}, welcomeCrater);
      }
      svgNode('path', {d: pointsPath(rim.slice(0, 4)).replace(/ Z$/, ''), fill: 'none', stroke: '#fff', 'stroke-opacity': 0.35, 'stroke-width': 3.7, 'stroke-linecap': 'round'}, welcomeCrater);
    }

    function deepenCrater(next) {
      if (!welcomeCrater) return;
      if (dentFrame) window.cancelAnimationFrame(dentFrame);
      var from = dentProgress;
      var began = performance.now();
      function frame(now) {
        var linear = Math.min(1, (now - began) / 500);
        var eased = 1 - Math.pow(1 - linear, 2);
        dentProgress = from + (next - from) * eased;
        drawCrater(dentProgress);
        if (linear < 1) dentFrame = window.requestAnimationFrame(frame);
      }
      dentFrame = window.requestAnimationFrame(frame);
    }

    // Same seven-droplet fan, wave ring, gravity arc and fade as SplashBurst in SwiftUI.
    function splashAtImpact(color) {
      if (!welcomeSplash) return;
      if (splashFrame) window.cancelAnimationFrame(splashFrame);
      welcomeSplash.replaceChildren();
      var factor = 0.84;
      var centerX = 512.5 * 0.26 - 8;
      var centerY = (360 + 462 * 0.16) * 0.26 - 72;
      var ring = svgNode('ellipse', {cx: centerX, cy: centerY, rx: 6 * factor, ry: 2 * factor, fill: 'none', stroke: color, 'stroke-width': 1.2, 'stroke-opacity': 0.7}, welcomeSplash);
      var drops = [[170,44,6],[145,54,8],[118,40,5],[90,34,7],[62,40,5],[35,54,8],[10,44,6]];
      var particles = drops.map(function (d) {
        var a = d[0] * Math.PI / 180;
        return {node: svgNode('circle', {cx: centerX, cy: centerY, r: d[2] * factor / 2, fill: color}, welcomeSplash), dx: Math.cos(a) * d[1] * factor, dy: -Math.sin(a) * d[1] * factor, size: d[2] * factor / 2};
      });
      var began = performance.now();
      function frame(now) {
        var linear = Math.min(1, (now - began) / 550);
        var t = 1 - Math.pow(1 - linear, 2);
        ring.setAttribute('rx', (6 + 23 * t) * factor);
        ring.setAttribute('ry', (2 + 5 * t) * factor);
        ring.setAttribute('stroke-opacity', 0.7 * (1 - t));
        particles.forEach(function (part) {
          part.node.setAttribute('cx', centerX + part.dx * t);
          part.node.setAttribute('cy', centerY + part.dy * t + 38 * factor * t * t);
          part.node.setAttribute('r', part.size * (1 - 0.4 * t));
          part.node.setAttribute('opacity', 1 - t);
        });
        if (linear < 1) splashFrame = window.requestAnimationFrame(frame);
      }
      splashFrame = window.requestAnimationFrame(frame);
    }

    function animateWelcomeDrop() {
      if (!welcomeDrop || reduceMotion || !preview.isConnected) return;
      var color = dropColors[hitCount % dropColors.length];
      welcomeDrop.setAttribute('fill', color);
      var svgRect = welcomeSvg.getBoundingClientRect();
      var stageRect = stage.getBoundingClientRect();
      var scaleY = svgRect.height / 190;
      var craterY = (360 + 462 * 0.16) * 0.26 - 72;
      var dropTopY = 12.4;
      var dropBottomY = 38.8;
      var endY = (craterY - dropBottomY) * scaleY;
      var craterPageY = svgRect.top + craterY * scaleY;
      // Keep the whole drop visible just below the status area, then let it travel to the stone.
      var startPageY = stageRect.top + 8;
      var startY = startPageY - (svgRect.top + dropTopY * scaleY);
      var startBottomPageY = startPageY + (dropBottomY - dropTopY) * scaleY;
      var distance = Math.max(0, craterPageY - startBottomPageY);
      // Keep the full top-to-crater travel readable on the small phone preview.
      var fallDuration = Math.max(1300, Math.min(2000, Math.round(distance * 8.5)));
      welcomeDrop.classList.remove('is-falling', 'is-impacting');
      welcomeDrop.style.transform = 'translateY(' + startY.toFixed(2) + 'px)';
      void welcomeDrop.getBoundingClientRect();
      welcomeDrop.classList.add('is-falling');

      var began = null;
      function fallFrame(now) {
        if (began === null) began = now;
        var progress = Math.min(1, (now - began) / fallDuration);
        var eased = progress * progress;
        var y = startY + (endY - startY) * eased;
        welcomeDrop.style.transform = 'translateY(' + y.toFixed(2) + 'px)';
        if (progress < 1) {
          dropFrame = window.requestAnimationFrame(fallFrame);
          return;
        }
        dropFrame = null;
        welcomeDrop.classList.remove('is-falling');
        welcomeDrop.classList.add('is-impacting');
        welcomeStone.classList.remove('is-hit');
        void welcomeStone.getBoundingClientRect();
        welcomeStone.classList.add('is-hit');
        hitCount += 1;
        deepenCrater(Math.min(1, hitCount / 6));
        splashAtImpact(color);
        var pause = hitCount % dropColors.length === 0 ? 1600 : 380;
        hitTimer = window.setTimeout(animateWelcomeDrop, 120 + pause);
      }
      dropFrame = window.requestAnimationFrame(fallFrame);
    }
    if (!reduceMotion) hitTimer = window.setTimeout(animateWelcomeDrop, 700);

    var copy = {
      en: {
        welcomeTitle: 'Not checkmarks, but proof.',
        welcomeCopy: "The alarm won't turn off until you solve the tasks. The camera counts your reps. Focus breaks if you pick up the phone. You can't just mark that you did it here: you'll have to do it.",
        next: 'Next', alarmsTitle: 'Alarms', noAlarms: 'No alarms', goodMorning: 'A good morning starts the night before', addAlarm: 'Add alarm',
        workoutsTitle: 'Workouts', squats: 'Squats', pushups: 'Push-ups', plank: 'Plank', notYet: 'No session today yet', workoutNote: 'The camera counts your reps',
        foodTitle: 'Food', today: 'Today', kcalToday: 'kcal today', calorieGoal: 'of 3,240 kcal · gain', caloriesLeft: '1,535 kcal left', protein: 'Protein', fat: 'Fat', carbs: 'Carbs', barcode: 'Barcode', findProduct: 'Find product', labelPhoto: 'Label', dish: 'Dish', manualEntry: 'Enter manually', myAllergens: 'My allergens', allergensNone: 'none selected', breakfast: 'Breakfast', oatmeal: 'Oatmeal with banana', lunch: 'Lunch', salmonRice: 'Salmon with rice', snack: 'Snack', yogurtBerries: 'Yogurt with berries', dinner: 'Dinner', chickenVeg: 'Chicken with vegetables',
        focusTitle: 'Focus', timer: 'Timer', timerHint: 'Countdown to the end of a session', stopwatch: 'Stopwatch', stopwatchHint: 'No target: see how long you go', focusToday: 'Today: 0 min of focus',
        habitsTitle: 'Habits', habitsProgress: 'Today: 0 of 4', drinkWater: 'Drink water', waterProgress: '0 of 4', focusThirty: 'Focus 30 minutes', tapToStart: '0 min · tap to start', logFood: 'Log food', foodEntries: '4 entries today', fiftySquats: '50 squats', squatsProgress: '0 of 50 · tap to start',
        phoneHint: 'Swipe to explore the app'
      },
      ru: {
        welcomeTitle: 'Не галочки, а доказательства.',
        welcomeCopy: 'Будильник не выключится, пока не решишь задания. Повторения считает камера. Фокус сорвётся, если взять телефон. Здесь нельзя просто отметить, что сделал: придётся сделать.',
        next: 'Дальше', alarmsTitle: 'Будильники', noAlarms: 'Нет будильников', goodMorning: 'Хорошее утро начинается с вечера', addAlarm: 'Добавить будильник',
        workoutsTitle: 'Тренировки', squats: 'Приседания', pushups: 'Отжимания', plank: 'Планка', notYet: 'Сегодня ещё не было', workoutNote: 'Повторения считает камера',
        foodTitle: 'Еда', today: 'Сегодня', kcalToday: 'ккал сегодня', calorieGoal: 'из 3 240 ккал · набор', caloriesLeft: 'осталось 1 535 ккал', protein: 'Белки', fat: 'Жиры', carbs: 'Углеводы', barcode: 'Штрихкод', findProduct: 'Найти продукт', labelPhoto: 'Этикетка', dish: 'Блюдо', manualEntry: 'Ввести вручную', myAllergens: 'Мои аллергены', allergensNone: 'не отмечены', breakfast: 'Завтрак', oatmeal: 'Овсянка с бананом', lunch: 'Обед', salmonRice: 'Лосось с рисом', snack: 'Перекус', yogurtBerries: 'Йогурт с ягодами', dinner: 'Ужин', chickenVeg: 'Курица с овощами',
        focusTitle: 'Фокус', timer: 'Таймер', timerHint: 'Обратный отсчёт до конца сессии', stopwatch: 'Секундомер', stopwatchHint: 'Без цели: сколько получится', focusToday: 'Сегодня: 0 мин фокуса',
        habitsTitle: 'Привычки', habitsProgress: 'Сегодня: 0 из 4', drinkWater: 'Выпить воды', waterProgress: '0 из 4', focusThirty: 'Фокус 30 минут', tapToStart: '0 мин · нажми, чтобы начать', logFood: 'Записать еду', foodEntries: '4 записи сегодня', fiftySquats: '50 приседаний', squatsProgress: '0 из 50 · нажми, чтобы начать',
        phoneHint: 'Свайпни, чтобы посмотреть приложение'
      }
    };

    var locale = document.documentElement.lang.toLowerCase().indexOf('ru') === 0 ? 'ru' : 'en';
    preview.querySelectorAll('[data-i18n]').forEach(function (node) {
      var key = node.getAttribute('data-i18n');
      if (copy[locale][key]) node.textContent = copy[locale][key];
    });
    preview.querySelectorAll('[data-current-date]').forEach(function (node) {
      node.textContent = new Intl.DateTimeFormat(locale === 'ru' ? 'ru-RU' : 'en-US', { day: 'numeric', month: 'long' }).format(new Date());
    });

    function showScreen(name, manual) {
      current = Math.max(0, names.indexOf(name));
      screens.forEach(function (screen) {
        var active = screen.getAttribute('data-demo-screen') === name;
        screen.classList.toggle('is-active', active);
        screen.setAttribute('aria-hidden', active ? 'false' : 'true');
        screen.inert = !active;
      });
      var welcome = name === 'welcome';
      phone.classList.toggle('show-tabs', !welcome);
      tabs.forEach(function (tab) {
        var active = tab.getAttribute('data-demo-tab') === name;
        tab.classList.toggle('is-selected', active);
        tab.setAttribute('aria-selected', active ? 'true' : 'false');
        tab.tabIndex = active ? 0 : -1;
        if (active) {
          var bar = tab.parentElement;
          bar.scrollTo({left: tab.offsetLeft - (bar.clientWidth - tab.offsetWidth) / 2,
            behavior: manual && !reduceMotion ? 'smooth' : 'instant'});
        }
      });
      screens.forEach(function (screen) {
        screen.dispatchEvent(new CustomEvent('previewchange', {detail: {manual: !!manual}}));
      });
    }

    function stopAuto() {
      if (timer) window.clearTimeout(timer);
      timer = null;
    }

    function scheduleAuto() {
      stopAuto();
      if (directDemo || paused || reduceMotion || document.hidden || preview.contains(document.activeElement) ||
          preview.querySelector('.is-active .phone-panel:not([hidden])')) return;
      timer = window.setTimeout(function () {
        current = (current + 1) % names.length;
        showScreen(names[current]);
        scheduleAuto();
      }, 5200);
    }

    function go(delta) {
      current = (current + delta + names.length) % names.length;
      showScreen(names[current], true);
      scheduleAuto();
    }

    tabs.forEach(function (tab) {
      tab.addEventListener('keydown', function (event) {
        var index = tabs.indexOf(tab);
        if (event.key === 'ArrowRight') index = (index + 1) % tabs.length;
        else if (event.key === 'ArrowLeft') index = (index + tabs.length - 1) % tabs.length;
        else if (event.key === 'Home') index = 0;
        else if (event.key === 'End') index = tabs.length - 1;
        else return;
        event.preventDefault();
        tabs[index].focus({preventScroll:true});
        tabs[index].click();
      });
      tab.addEventListener('click', function () {
        showScreen(tab.getAttribute('data-demo-tab'), true);
        scheduleAuto();
      });
    });
    var next = preview.querySelector('[data-demo-next]');
    if (next) next.addEventListener('click', function () { showScreen('alarms'); scheduleAuto(); });

    stage.setAttribute('tabindex', '0');
    stage.setAttribute('role', 'region');
    stage.setAttribute('aria-label', locale === 'ru' ? 'Предпросмотр экранов приложения' : 'App screen preview');
    stage.addEventListener('keydown', function (event) {
      if (event.target.closest('input, select, textarea')) return;
      if (event.key === 'ArrowLeft') { event.preventDefault(); go(-1); }
      if (event.key === 'ArrowRight') { event.preventDefault(); go(1); }
    });
    stage.addEventListener('pointerdown', function (event) {
      if (event.target.closest('button, input, select, textarea')) return;
      startX = event.clientX;
      startY = event.clientY;
    });
    stage.addEventListener('pointerup', function (event) {
      if (startX === null) return;
      var distance = event.clientX - startX;
      startX = null;
      if (Math.abs(distance) > 42 && Math.abs(distance) > Math.abs(event.clientY - startY)) go(distance < 0 ? 1 : -1);
    });
    stage.addEventListener('pointercancel', function () { startX = null; });
    preview.addEventListener('pointerenter', function () { paused = true; stopAuto(); });
    preview.addEventListener('pointerleave', function () { paused = false; scheduleAuto(); });
    preview.addEventListener('focusin', function () { paused = true; stopAuto(); });
    preview.addEventListener('focusout', function (event) {
      if (!preview.contains(event.relatedTarget)) { paused = preview.matches(':hover'); scheduleAuto(); }
    });
    document.addEventListener('visibilitychange', scheduleAuto);

    preview.classList.add('is-interactive');
    var requestedScreen = new URLSearchParams(location.search).get('demo');
    var directDemo = names.includes(requestedScreen);
    showScreen(directDemo ? requestedScreen : 'welcome');
    scheduleAuto();
  }

  // Current year in footer
  document.querySelectorAll('[data-year]').forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });
})();
