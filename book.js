(() => {
  const video = document.querySelector('video');
  const playback = document.querySelector('#playback');
  const toggle = document.querySelector('.lang');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const translation = [...document.querySelectorAll('[data-en]')].map(node => ({
    node, ru: node.textContent, en: node.dataset.en
  }));
  const accessible = [...document.querySelectorAll('[data-aria-en]')].map(node => ({
    node, ru: node.getAttribute('aria-label'), en: node.dataset.ariaEn
  }));
  function stored(key) {
    try { return localStorage.getItem(key); } catch { return null; }
  }
  function remember(key, value) {
    try { localStorage.setItem(key, value); } catch { /* Browsing without storage */ }
  }
  let lang = stored('nicevinyl.lang') === 'en' ? 'en' : 'ru';
  const description = document.querySelector('meta[name=description]');
  const russianDescription = description.content;
  function transport() {
    const active = !video.paused;
    playback.dataset.playing = String(active);
    const text = lang === 'ru' ? (active ? 'Пауза' : 'Пуск') : (active ? 'Pause' : 'Play');
    playback.querySelector('[data-play-label]').textContent = text;
    playback.setAttribute('aria-label', lang === 'ru' ? (active ? 'Приостановить помехи' : 'Включить помехи') : (active ? 'Pause tape noise' : 'Play tape noise'));
  }
  function translate() {
    document.documentElement.lang = lang;
    document.title = lang === 'ru' ? 'Nice Vinyl — Оранжерея VHS' : 'Nice Vinyl — VHS Greenhouse';
    description.content = lang === 'ru' ? russianDescription : 'AI characters, lorebooks, and independent projects by Nice Vinyl.';
    for (const item of translation) item.node.textContent = item[lang];
    for (const item of accessible) item.node.setAttribute('aria-label', item[lang]);
    toggle.title = lang === 'ru' ? 'Switch to English' : 'Переключить на русский';
    toggle.setAttribute('aria-label', toggle.title);
    transport();
  }
  toggle.hidden = false;
  toggle.addEventListener('click', () => {
    lang = lang === 'ru' ? 'en' : 'ru';
    remember('nicevinyl.lang', lang);
    translate();
  });
  translate();

  const keys = [...document.querySelectorAll('[data-key]')];
  const sheets = [...document.querySelectorAll('[data-sheet]')];
  const readout = document.querySelector('.readout output');
  let current = 0;
  function load(index) {
    current = (index + sheets.length) % sheets.length;
    sheets.forEach((sheet, i) => {
      sheet.hidden = i !== current;
      sheet.classList.toggle('reveal', i === current);
      keys[i].setAttribute('aria-pressed', String(i === current));
    });
    readout.textContent = String(current + 1).padStart(2, '0') + ' / ' + String(sheets.length).padStart(2, '0');
  }
  const monitor = document.querySelector('.monitor');
  keys.forEach((key, i) => {
    key.addEventListener('click', event => {
      load(i);
      if (event.detail && matchMedia('(max-width: 680px)').matches &&
          monitor.getBoundingClientRect().bottom > window.innerHeight) {
        monitor.scrollIntoView({block:'nearest', behavior:reducedMotion.matches ? 'instant' : 'smooth'});
      }
    });
  });
  document.querySelector('.jog').hidden = false;
  for (const button of document.querySelectorAll('[data-step]')) {
    button.addEventListener('click', () => load(current + Number(button.dataset.step)));
  }
  load(0);

  let wanted = !reducedMotion.matches && stored('nicevinyl.play') !== 'off';
  let onScreen = true;
  function sync() {
    if (wanted && onScreen && !document.hidden) video.play().catch(transport);
    else video.pause();
  }
  playback.hidden = false;
  playback.addEventListener('click', () => {
    wanted = video.paused;
    remember('nicevinyl.play', wanted ? 'on' : 'off');
    sync();
  });
  video.addEventListener('play', transport);
  video.addEventListener('pause', transport);
  video.addEventListener('error', () => { playback.hidden = true; });
  reducedMotion.addEventListener('change', () => {
    wanted = !reducedMotion.matches && stored('nicevinyl.play') !== 'off';
    sync();
  });
  document.addEventListener('visibilitychange', sync);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; sync(); }).observe(video);
  } else sync();
})();
