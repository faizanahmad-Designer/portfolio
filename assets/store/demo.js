/* Demo store on the Shopify page. Everything stays in the page: no order or personal detail is stored or sent. */
{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const scr = $('.scr'), views = { p: $('.vp'), c: $('.vc'), d: $('.vd') };
let item = 'Amber', qty = 1;
const money = n => 'PKR ' + n.toLocaleString('en-US');
const show = (v, focus) => { scr.dataset.v = v; for (const k in views) views[k].hidden = k !== v; if (focus) $(focus).focus({ preventScroll: true }); };
const sums = () => { const s = 2400 * qty, d = s > 5000 ? 0 : 200; return { s, d, t: s + d }; };
const draw = () => {
  const { s, d, t } = sums();
  $('#dQ').textContent = qty; $('#dSub').textContent = s.toLocaleString('en-US'); $('#dDel').textContent = d ? money(d) : 'Free'; $('#dTot').textContent = money(t);
  $('#dN2').textContent = item + ', 50 ml'; $('#dTh').src = `../assets/store/${item.toLowerCase()}.webp`;
};
const press = (list, b) => list.forEach(x => x.setAttribute('aria-pressed', x === b));
const sw = $$('.sw button');
sw.forEach(b => b.addEventListener('click', () => {
  item = b.dataset.k; press(sw, b); $('#dName').textContent = item;
  $$('.pic img').forEach(i => { const on = i.dataset.k === item; i.classList.toggle('on', on); i.alt = on ? item + ' perfume bottle, 50 ml' : ''; });
}));
const pay = $$('.pay button'); pay.forEach(b => b.addEventListener('click', () => press(pay, b)));
$('#dAdd').addEventListener('click', () => { qty = 1; $('#dBag').textContent = 'Bag 1'; draw(); show('c', '#dCk'); });
$('#dPlus').addEventListener('click', () => { qty = Math.min(9, qty + 1); $('#dBag').textContent = 'Bag ' + qty; draw(); });
$('#dMin').addEventListener('click', () => { qty = Math.max(1, qty - 1); $('#dBag').textContent = 'Bag ' + qty; draw(); });
$('#dBack').addEventListener('click', () => show('p', '#dAdd'));
$('#dPlace').addEventListener('click', () => {
  $('#oI').textContent = `${qty} × ${item}, 50 ml`; $('#oP').textContent = pay.find(b => b.getAttribute('aria-pressed') === 'true').textContent + ', Gulberg, Lahore'; $('#oT').textContent = money(sums().t);
  $('#dBag').textContent = 'Bag 0'; show('d', '#dOk');
  setTimeout(() => { $('.wait').hidden = true; $('.own .new').hidden = false; const o = $('#dOwn'); o.classList.add('hit'); if (o.getBoundingClientRect().bottom > innerHeight - 90) o.scrollIntoView({ block: 'center' }); }, 450);
});
$('#dAgain').addEventListener('click', () => { $('.wait').hidden = false; $('.own .new').hidden = true; $('#dOwn').classList.remove('hit'); show('p', '#dAdd'); });
}
