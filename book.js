(() => {
  const pages = [...document.querySelectorAll('.leaf')];
  const tabs = [...document.querySelectorAll('.tab')];
  const ids = pages.map(page => page.id);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let active;
  function show(id, animate) {
    if (!ids.includes(id) || active === id) return;
    active = id;
    for (const page of pages) {
      page.hidden = page.id !== id;
      page.classList.remove('turning');
      if (!page.hidden && animate && !reduced.matches) page.classList.add('turning');
    }
    for (const tab of tabs) {
      if (tab.dataset.page === id) tab.setAttribute('aria-current', 'page');
      else tab.removeAttribute('aria-current');
    }
  }
  function scrollToBook() {
    const target = matchMedia('(max-width:680px)').matches ? document.querySelector('.tabs') : document.querySelector('.cover');
    target.scrollIntoView({block:'start', behavior:reduced.matches ? 'auto' : 'smooth'});
  }
  function restore() {
    const id = location.hash.slice(1);
    if (ids.includes(id)) { show(id, false); scrollToBook(); }
    else if (!id) show('portrait', false);
  }
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const id = link.hash.slice(1);
    if (!ids.includes(id)) return;
    event.preventDefault();
    if (location.hash !== link.hash) history.pushState(null, '', link.hash);
    show(id, true);
    if (!link.classList.contains('tab')) {
      const tab = tabs.find(item => item.dataset.page === id);
      tab.focus({preventScroll:true});
      scrollToBook();
    }
  });
  window.addEventListener('popstate', restore);
  window.addEventListener('hashchange', restore);
  show(ids.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'portrait', false);
})();

(() => {
  const posters = [
    ['afterhours', 'После полуночи', 'Маскот достаёт светящуюся фиолетовую кассету.'],
    ['butterfly', 'Живое досье', 'На краю архивной карточки сидит светящаяся бабочка.'],
    ['print-1', 'Розовый сигнал', 'Девушка на троне в обрамлении строк кода.'],
    ['print-2', 'Двойная экспозиция', 'За спиной маскота виден розовый силуэт-двойник.'],
    ['print-3', 'Закрытая коллекция', 'Маскот на расколотом троне перед лентой Archive Only.'],
    ['print-4', 'Сбой записи', 'Вокруг кресла рассыпаются пиксельные помехи и осколки.'],
    ['print-5', 'На пьедестале', 'Девушка в чёрной куртке и сетчатых колготках на постаменте.'],
    ['print-6', 'Между колонн', 'Маскот сидит среди тёмных колонн в малиновой подсветке.']
  ];
  const frame = document.querySelector('.frame');
  const art = document.querySelector('#art');
  const counter = document.querySelector('#count');
  const title = document.querySelector('#track-name');
  let current = 0;
  function step(delta) {
    current = (current + delta + posters.length) % posters.length;
    const [file, label, description] = posters[current];
    const url = './assets/' + file + '.webp';
    frame.href = url;
    art.src = url;
    art.alt = description;
    title.textContent = label;
    counter.textContent = String(current + 1).padStart(2, '0') + ' / 08';
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      art.getAnimations().forEach(animation => animation.cancel());
      art.animate([{opacity:.8,transform:'translateX(3px)'},{opacity:1,transform:'none'}], {duration:200});
    }
  }
  document.querySelector('.controls').hidden = false;
  document.querySelector('#prev').addEventListener('click', () => step(-1));
  document.querySelector('#next').addEventListener('click', () => step(1));
  document.querySelector('#portrait').addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      step(event.key === 'ArrowLeft' ? -1 : 1);
    }
  });
})();
