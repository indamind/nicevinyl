(() => {
  const video = document.querySelector('video');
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
  function translate() {
    document.documentElement.lang = lang;
    document.title = lang === 'ru' ? 'Nice Vinyl — Оранжерея VHS' : 'Nice Vinyl — VHS Greenhouse';
    description.content = lang === 'ru' ? russianDescription : 'AI characters, lorebooks, and independent projects by Nice Vinyl.';
    for (const item of translation) item.node.textContent = item[lang];
    for (const item of accessible) item.node.setAttribute('aria-label', item[lang]);
    toggle.title = lang === 'ru' ? 'Switch to English' : 'Переключить на русский';
    toggle.setAttribute('aria-label', toggle.title);
  }
  toggle.hidden = false;
  toggle.addEventListener('click', () => {
    lang = lang === 'ru' ? 'en' : 'ru';
    remember('nicevinyl.lang', lang);
    translate();
  });
  translate();


  // The television is decorative: no on-page playback controls.
  let onScreen = true;
  function sync() {
    if (!reducedMotion.matches && onScreen && !document.hidden) {
      video.muted = true;
      video.play().catch(() => { /* Keep the poster if autoplay is blocked. */ });
    } else video.pause();
  }
  video.addEventListener('contextmenu', event => event.preventDefault());
  reducedMotion.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; sync(); }).observe(video);
  } else sync();
  const tapes = [...document.querySelectorAll('[data-tape]')];
  const sheets = [...document.querySelectorAll('[data-sheet]')];
  const readout = document.querySelector('.shelf-preview output');
  let selected = 0;
  function selectTape(i) {
    if (!Number.isInteger(i) || i < 0 || i >= tapes.length) return;
    selected = i;
    tapes.forEach((t,n) => {
      const active = n === i;
      t.dataset.selected = String(active);
      t.setAttribute('aria-pressed', String(active));
    });
    sheets.forEach((s,n) => {
      const active = n === i;
      s.dataset.active = String(active);
      s.hidden = false;
      s.inert = !active;
      s.setAttribute('aria-hidden', String(!active));
      s.classList.remove('reveal');
    });
    readout.textContent = String(i+1).padStart(2,'0') + ' / ' + String(tapes.length).padStart(2,'0');
  }
  selectTape(0);
  tapes.forEach((t,i) => {
    t.addEventListener('click', () => selectTape(i));
  });
})();
