{
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const words = ['WordPress', 'Elementor', 'WooCommerce', 'Shopify', 'HTML', 'CSS', 'JavaScript', 'UI/UX', 'SEO', 'AI Automation'];
const row = w => (w.map(x => `<span>${x}</span><b>✦</b>`).join('')).repeat(2);
if ($('#mq1')) $('#mq1').innerHTML = row(words);
if ($('#mq2')) $('#mq2').innerHTML = row([...words].reverse());
const st = $('#statement'); let ws = [];
if (st) { st.innerHTML = st.innerHTML.replace(/(<em>.*?<\/em>|[^\s<]+)/g, m => `<span class="w">${m}</span>`); ws = $$('.w', st); }
const GL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#@%&*+=?';
function scramble(el, dur = 1100) {
  const txt = el.textContent;
  if (RM || el.classList.contains('scr-on')) return;
  { const c = getComputedStyle(el).color; el.style.setProperty('--sc', /, 0\)$|transparent/.test(c) ? '#ff8a3d' : c); }
  el.classList.add('scr-on');
  const t0 = performance.now();
  const tick = now => {
    const p = Math.min(1, (now - t0) / dur);
    el.dataset.g = [...txt].map((ch, i) => ch === ' ' ? ' ' : (i / txt.length < p * 1.15 - .15 ? ch : GL[Math.random() * GL.length | 0])).join('');
    if (p < 1) requestAnimationFrame(tick); else { el.classList.remove('scr-on'); delete el.dataset.g; }
  };
  requestAnimationFrame(tick);
}
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.classList.add('in');
  if (e.target.hasAttribute('data-scr-view')) scramble(e.target, 1300);
  io.unobserve(e.target);
}), { rootMargin: '0px 0px -10% 0px' });
$$('.rv,[data-scr-view]').forEach(el => io.observe(el));
const atmos = $('.atmos'), hero = $('#hero'), trk = $('#trk'), stepsEl = $('#steps');
let ticking = false;
function onScroll() {
  ticking = false;
  const vh = innerHeight;
  if (hero && !RM) hero.style.setProperty('--sy', Math.min(1, scrollY / vh).toFixed(3));
  if (st) {
    const r = st.getBoundingClientRect();
    const p = Math.max(0, Math.min(1, (vh * .85 - r.top) / (r.height + vh * .35)));
    const n = Math.round(p * ws.length);
    ws.forEach((w, i) => w.classList.toggle('lit', RM || i < n));
  }
  if (stepsEl && trk) {
    const s = stepsEl.getBoundingClientRect();
    const sp = Math.max(0, Math.min(1, (vh * .8 - s.top) / (s.height * .9))).toFixed(3);
  if (sp !== trk.dataset.p) { trk.dataset.p = sp; trk.parentNode.style.setProperty('--p', sp); }
  }
  if (atmos) atmos.classList.toggle('on', scrollY > vh * .5);
}
addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
addEventListener('resize', onScroll);
if (!RM && matchMedia('(pointer:fine)').matches) {
  $$('.mag').forEach(b => {
    b.addEventListener('pointermove', e => {
      const r = b.getBoundingClientRect();
      b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .22}px,${(e.clientY - r.top - r.height / 2) * .3}px)`;
    });
    b.addEventListener('pointerleave', () => b.style.transform = '');
  });
}
const cur = $('#cur');
if (cur && matchMedia('(hover:hover) and (pointer:fine)').matches) {
  let x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y;
  addEventListener('pointermove', e => { x = e.clientX; y = e.clientY; cur.classList.add('mv'); });
  const loop = () => { cx += (x - cx) * .2; cy += (y - cy) * .2; cur.style.transform = `translate(${cx}px,${cy}px)`; requestAnimationFrame(loop); };
  loop();
  document.addEventListener('pointerover', e => {
    const t = e.target.closest('[data-cur]');
    cur.classList.toggle('big', !!t);
    cur.textContent = t ? t.dataset.cur : '';
  });
}
const bb = $('[data-scr-hover]'), bigbar = $('#bigbar');
if (bb && bigbar) bigbar.addEventListener('pointerenter', () => scramble(bb, 700));
$$('.copy').forEach(b => b.addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = 'Copied'; }
  catch { b.textContent = 'Select & copy'; }
  setTimeout(() => b.textContent = 'Copy', 1800);
}));
function brief(byMail){
  const n = $('#fName').value.trim(), m = $('#fMail').value.trim(), d = $('#fMsg').value.trim(), t = $('#fType').value;
  const okMail = /^\S+@\S+\.\S+$/.test(m);
  const miss = !n ? ['#fName', 'Please add your name.'] : m && !okMail ? ['#fMail', 'Please check your email address.'] : byMail && !m ? ['#fMail', 'Please add your email so I can reply.'] : !d ? ['#fMsg', 'Please add a few words about your project.'] : null;
  ['#fName', '#fMail', '#fMsg'].forEach(s => $(s).removeAttribute('aria-invalid'));
  if (miss) { $('#fStatus').textContent = miss[1]; $(miss[0]).setAttribute('aria-invalid', 'true'); $(miss[0]).focus(); return null; }
  return { t, body: `Hi Faizan, I'd like to start a project.\n\nName: ${n}\n${m ? `Email: ${m}\n` : ''}Service: ${t}\n\n${d}` };
}
if ($('#form')) {
  $('#form').addEventListener('submit', e => {
    e.preventDefault();
    const b = brief(); if (!b) return;
    window.open(`https://wa.me/923282666698?text=${encodeURIComponent(b.body)}`, '_blank', 'noopener');
    $('#fStatus').textContent = 'WhatsApp should open with your message. Just press send.';
  });
  $('#fEmail').addEventListener('click', () => {
    const b = brief(true); if (!b) return;
    location.href = `mailto:Faixan4488@gmail.com?subject=${encodeURIComponent('Project enquiry — ' + b.t)}&body=${encodeURIComponent(b.body)}`;
  });
}
if (!RM) $$('.work .card').forEach(card => {
  const v = card.querySelector('.bv'); if (!v) return;
  const on = () => { v.preload = 'auto'; v.play().then(() => card.classList.add('playing')).catch(() => {}); };
  const off = () => { card.classList.remove('playing'); v.pause(); };
  if (matchMedia('(hover: hover)').matches) { card.addEventListener('mouseenter', on); card.addEventListener('mouseleave', off); }
  else new IntersectionObserver(([e]) => e.isIntersecting ? on() : off(), { threshold: .35 }).observe(card);
});
/* case-study hero: preview plays on its own */
if (!RM) $$('.hero.cs .frame').forEach(f => {
  const v = f.querySelector('.bv'); if (!v) return;
  const go = () => v.play().then(() => f.classList.add('playing')).catch(() => {});
  new IntersectionObserver(([e]) => e.isIntersecting ? go() : v.pause(), { threshold: .2 }).observe(f);
});
if ($('#toTop')) $('#toTop').addEventListener('click', () => scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' }));
if ($('#yr')) $('#yr').textContent = new Date().getFullYear();
const clk = $('#clock');
if (clk) {
  const fmt = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Karachi' });
  const tickClock = () => clk.textContent = fmt.format(new Date());
  tickClock(); setInterval(tickClock, 20000);
}
let entered = false;
function enter() {
  if (entered || !hero) return; entered = true;
  hero.classList.add('ready');
  $$('[data-scr]').forEach((el, i) => setTimeout(() => scramble(el, 1300), i * 180));
}
const hv = $('#heroVid');
if (hv) {
  if (RM) { hv.removeAttribute('autoplay'); hv.pause(); enter(); }
  else {
    if (hv.readyState >= 2 || hv.dataset.late) setTimeout(enter, 150); else { hv.addEventListener('loadeddata', enter, { once: true }); }
    new IntersectionObserver(([e]) => { e.isIntersecting ? hv.play().catch(() => {}) : hv.pause(); }, { threshold: .01 }).observe(hv);
  }
}
setTimeout(enter, hv ? 2500 : 250);
onScroll();
}
