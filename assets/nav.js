{
const nav = document.querySelector('.pill');
if (nav) {
  const links = {};
  nav.querySelectorAll('a').forEach(a => { links[a.classList.contains('lg') ? 'home' : a.hash.slice(1)] = a; });
  const ind = document.createElement('span');
  ind.className = 'ind still'; ind.setAttribute('aria-hidden', 'true'); nav.prepend(ind);
  const path = location.pathname.replace(/^\/portfolio/, '') || '/', home = path === '/' || path === '/index.html';
  // which bar item each homepage section belongs to
  const parts = home
    ? [['hero', 'home'], ['about', 'about'], ['services', 'services'], ['work', 'work'], ['skills', 'services'], ['process', 'process'], ['faq', 'contact'], ['contact', 'contact']]
    : [['contact', 'contact']];
  // on inner pages the bar shows which part of the site the page is in
  const base = home ? 'home' : path.startsWith('/work/') ? 'work' : /^\/(web|website|wordpress)-/.test(path) ? 'services' : '';
  const secs = parts.map(([id, k]) => [document.getElementById(id), k]).filter(s => s[0]);
  let now = null, hold = 0;
  const place = () => {
    const a = links[now];
    ind.classList.toggle('show', !!a);
    if (a) { ind.style.width = a.offsetWidth + 'px'; ind.style.transform = `translateX(${a.offsetLeft}px)`; }
  };
  const set = k => {
    if (k === now) return;
    now = k;
    Object.entries(links).forEach(([n, a]) => {
      a.classList.toggle('on', n === k);
      n === k ? a.setAttribute('aria-current', home ? 'location' : 'true') : a.removeAttribute('aria-current');
    });
    place();
  };
  const read = () => {
    if (performance.now() < hold) return;
    let k = base;
    secs.forEach(([s, n]) => { if (s.getBoundingClientRect().top <= innerHeight * .45) k = n; });
    set(k);
  };
  let q = false;
  addEventListener('scroll', () => { if (!q) { q = true; requestAnimationFrame(() => { q = false; read(); }); } }, { passive: true });
  addEventListener('resize', () => { read(); place(); });
  addEventListener('scrollend', () => { hold = 0; read(); });
  // a tap moves the marker straight to its target instead of stopping at every section on the way
  nav.addEventListener('click', e => {
    const a = e.target.closest('a'); if (!a || a.pathname !== path) return;
    const k = Object.keys(links).find(n => links[n] === a);
    hold = performance.now() + 1500; set(k); setTimeout(read, 1550);
  });
  read();
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => { place(); requestAnimationFrame(() => requestAnimationFrame(() => ind.classList.remove('still'))); });
}
}
