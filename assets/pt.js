(() => {
  const d = document.documentElement;
  const show = () => requestAnimationFrame(() => requestAnimationFrame(() => { d.classList.remove('pt-out'); d.classList.add('pt-in'); }));
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', show); else show();
  setTimeout(() => d.classList.add('pt-in'), 1200);
  addEventListener('pageshow', e => { if (e.persisted) { d.classList.remove('pt-out'); d.classList.add('pt-in'); } });
  const top = () => d.classList.toggle('scrolled', scrollY > 60);
  addEventListener('scroll', top, { passive: true }); top();
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const rest = () => {
    const io = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('offs', !e.isIntersecting)), { rootMargin: '80px' });
    document.querySelectorAll('.hero,.mq,.orb').forEach(el => io.observe(el));
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', rest); else rest();
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target === '_blank' || a.hasAttribute('download')) return;
    const u = new URL(a.href, location.href);
    if (u.origin !== location.origin || (u.pathname === location.pathname && u.hash)) return;
    if (u.pathname === location.pathname && !u.hash) return;
    e.preventDefault();
    d.classList.remove('pt-in'); d.classList.add('pt-out');
    setTimeout(() => { location.href = u.href; }, 380);
  });
})();
