/* Price cards, the contact form and the end of the footer have their own buttons, so the floating one steps aside there. */
{
const w = document.querySelector('.wa');
if (w && 'IntersectionObserver' in window) {
  const on = new Set();
  const o = new IntersectionObserver(es => {
    es.forEach(e => on[e.isIntersecting ? 'add' : 'delete'](e.target));
    w.classList.toggle('off', on.size > 0);
  }, { rootMargin: '0px 0px -15% 0px' });
  document.querySelectorAll('.pks,.pr-grid,#contact,.legal').forEach(x => o.observe(x));
}
}
