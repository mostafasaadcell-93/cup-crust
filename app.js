/* Cup & Crust — UI: intro, reveals, menu, product sheet, cart, WhatsApp order */
(() => {
const C = window.CC;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const H = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = n => '$' + (Math.round(n * 100) % 100 ? (Math.round(n * 100) / 100).toFixed(2) : Math.round(n));
const byId = Object.fromEntries(C.items.map(i => [i.id, i]));
const catOf = Object.fromEntries(C.cats.map(c => [c.id, c]));
const canAddon = it => C.addonCats.includes(it.cat) && !C.addonSkip.includes(it.id);
const WA_SVG = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z"/></svg>';

/* ---------------- intro ---------------- */
function heroIn() { H.classList.add('ready'); }
function ready() {
  heroIn();
  H.classList.remove('lock');
  window.dispatchEvent(new Event('cc:ready'));
}
function intro() {
  const el = $('#intro');
  if (!el || H.classList.contains('seen')) { el && el.remove(); return ready(); }
  try { sessionStorage.setItem('cc-intro', '1'); } catch (e) {}
  if (reduce) { el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 500, fill: 'forwards' }).onfinish = () => { el.remove(); ready(); }; return; }
  H.classList.add('lock');
  const anims = [];
  const A = (node, kf, o) => { const a = node.animate(kf, { fill: 'both', easing: 'cubic-bezier(.2,.8,.2,1)', ...o }); anims.push(a); return a; };
  const paths = $$('.d', el);
  paths.forEach((p, i) => {
    const L = p.getTotalLength();
    p.style.strokeDasharray = L;
    A(p, [{ strokeDashoffset: L }, { strokeDashoffset: 0 }], { duration: 700, delay: 80 + i * 75, easing: 'cubic-bezier(.65,0,.35,1)' });
  });
  $$('text', el).forEach((t, i) => A(t, [{ opacity: 0, transform: 'scale(.94)' }, { opacity: 1, transform: 'none' }], { duration: 500, delay: 650 + i * 120 }));
  const line = $('.i-line', el), coin = $('.coin', el), badge = $('.i-badge', el);
  line.style.transformOrigin = '50% 50%';
  $$('.front,.back', coin).forEach(f => A(f, [{ opacity: 0 }, { opacity: 1 }], { duration: 420, delay: 1150 }));
  A(line, [{ opacity: 1 }, { opacity: 0 }], { duration: 300, delay: 1350 });
  A(coin, [{ transform: 'rotateY(0) scale(1)' }, { transform: 'rotateY(180deg) scale(1.1)', offset: .5 }, { transform: 'rotateY(360deg) scale(1.16)' }], { duration: 900, delay: 1650, easing: 'cubic-bezier(.6,0,.3,1)', fill: 'forwards' });

  // checker tiles
  const tiles = $('.i-tiles', el);
  const vw = innerWidth, vh = innerHeight;
  const cols = vw < 640 ? 5 : 9, size = Math.ceil(vw / cols), rows = Math.ceil(vh / size) + 1;
  tiles.style.gridTemplateColumns = `repeat(${cols},${size}px)`;
  tiles.style.gridAutoRows = size + 'px';
  const frag = document.createDocumentFragment();
  const cx = (cols - 1) / 2, cy = (rows - 1) / 2;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const i = document.createElement('i');
    if (cols % 2 === 0 && r % 2) i.style.background = ((r * cols + c) % 2) ? 'var(--cream)' : 'var(--green)';
    i.dataset.d = Math.hypot(c - cx, r - cy);
    i.dataset.g = c + r;
    frag.appendChild(i);
  }
  tiles.appendChild(frag);
  const T0 = 2450, maxD = Math.hypot(cx, cy), maxG = cols + rows;
  $$('i', tiles).forEach(t => {
    A(t, [{ transform: 'scale(0) rotate(45deg)' }, { transform: 'scale(1.02) rotate(0)' }], { duration: 380, delay: T0 + (t.dataset.d / maxD) * 260 });
    A(t, [{ transform: 'scale(1.02) rotate(0)' }, { transform: 'scale(0) rotate(-90deg)' }], { duration: 520, delay: T0 + 760 + (t.dataset.g / maxG) * 520, easing: 'cubic-bezier(.7,0,.3,1)', fill: 'forwards' });
  });
  A(badge, [{ opacity: 1 }, { opacity: 0, transform: 'scale(.8)' }], { duration: 300, delay: T0 + 500 });
  A(el, [{ backgroundColor: 'rgba(245,234,212,1)' }, { backgroundColor: 'rgba(245,234,212,0)' }], { duration: 10, delay: T0 + 700 });
  let finished = false;
  const finish = () => {
    if (finished) return; finished = true;
    clearTimeout(tm);
    el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, fill: 'forwards' }).onfinish = () => el.remove();
    ready();
  };
  const tm = setTimeout(finish, T0 + 760 + 520 + 560);
  setTimeout(heroIn, T0 + 700);
  $('.i-skip', el).onclick = () => { anims.forEach(a => a.cancel()); finish(); };
}

/* ---------------- reveals ---------------- */
function splitWrites() {
  $$('.writes').forEach(h => {
    const lines = h.dataset.text.split('|');
    let n = 0;
    h.innerHTML = lines.map((ln, li) => `<span class="ln${li + 1}" style="display:block">` + [...ln].map(ch => ch === ' ' ? ' ' : `<span class="ch" style="transition-delay:${(n++ * 0.035).toFixed(3)}s">${esc(ch)}</span>`).join('') + '</span>').join('');
    h.setAttribute('aria-label', lines.join(' '));
  });
}
function reveals() {
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -18% 0px' });
  $$('.beat,.writes').forEach(b => io.observe(b));
}

/* ---------------- header theme ---------------- */
const top = $('#top');
const phone = matchMedia('(max-width: 640px)');
const beatsEl = $$('.scene .beat');
let secs = [];
function measure() { secs = $$('main > section').map(s => ({ el: s, t: s.offsetTop, b: s.offsetTop + s.offsetHeight, theme: s.dataset.theme })); }
function onScroll() {
  const y = scrollY + 40;
  const s = secs.find(s => y >= s.t && y < s.b) || secs[secs.length - 1];
  if (s && top.dataset.theme !== s.theme) top.dataset.theme = s.theme;
  top.classList.toggle('scrolled', scrollY > 30);
  if (phone.matches) {
    const vh = innerHeight;
    for (const b of beatsEl) {
      const r = b.getBoundingClientRect();
      if (r.bottom < -50 || r.top > vh + 50) continue;
      b.style.setProperty('--fo', Math.min(1, Math.max(0, (r.top - vh * .42) / (vh * .16))).toFixed(3));
    }
  }
  spy();
}

/* ---------------- chips ---------------- */
function chips() {
  $$('.chips').forEach(box => {
    box.innerHTML = box.dataset.ids.split(',').map(id => byId[id]).filter(Boolean).map(it =>
      `<button class="chip" type="button" data-id="${it.id}">${it.img ? `<img src="${it.img}" alt="" loading="lazy">` : ''}<span>${esc(it.name)}</span><small>${money(it.price)}</small></button>`).join('');
  });
}

/* ---------------- menu ---------------- */
function renderMenu() {
  $('#tabs').innerHTML = C.cats.map(c => `<button class="tab" type="button" data-cat="${c.id}"><span aria-hidden="true">${c.icon}</span>${esc(c.name)}</button>`).join('');
  $('#cats').innerHTML = C.cats.map(c => `<section class="cat" id="cat-${c.id}" data-cat="${c.id}">
    <div class="cat-h"><h3>${esc(c.name)}</h3><p>${esc(c.tag)}</p></div>
    <div class="grid">${C.items.filter(i => i.cat === c.id).map(card).join('')}</div></section>`).join('');
  paintQty();
}
const card = it => `<button class="item" type="button" data-id="${it.id}" data-s="${esc((it.name + ' ' + it.desc + ' ' + catOf[it.cat].name).toLowerCase())}">
  <div class="ph">${it.img ? `<img src="${it.img}" alt="${esc(it.name)}" loading="lazy" width="480" height="300">` : ''}</div>
  <div class="t"><b>${esc(it.name)}</b>${it.desc ? `<small>${esc(it.desc)}</small>` : ''}<span class="p">${money(it.price)}</span></div>
  <span class="add" aria-hidden="true">+</span><span class="qtag"></span></button>`;
function spy() {
  const tabs = $('#tabs'); if (!tabs) return;
  let cur = null;
  $$('.cat').forEach(c => { if (!c.hidden && c.getBoundingClientRect().top <= 170) cur = c.dataset.cat; });
  $$('.tab', tabs).forEach(t => {
    const on = t.dataset.cat === cur;
    if (on && !t.classList.contains('on')) { t.classList.add('on'); tabs.scrollTo({ left: t.offsetLeft - 20, behavior: 'smooth' }); }
    else if (!on) t.classList.remove('on');
  });
}
function goCat(id) {
  const q = $('#q'); if (q.value) { q.value = ''; filter(''); }
  const c = $('#cat-' + id); if (!c) return;
  scrollTo({ top: c.getBoundingClientRect().top + scrollY - (parseInt(getComputedStyle(H).getPropertyValue('--hh')) || 72) - 58, behavior: 'smooth' });
}
function filter(v) {
  v = v.trim().toLowerCase();
  let any = false;
  $$('.cat').forEach(c => {
    let n = 0;
    $$('.item', c).forEach(i => { const ok = !v || i.dataset.s.includes(v); i.hidden = !ok; if (ok) n++; });
    c.hidden = !n; if (n) any = true;
  });
  $('#empty').hidden = any;
}

/* ---------------- cart ---------------- */
let cart = [];
try { cart = JSON.parse(localStorage.getItem('cc-cart') || '[]').filter(l => byId[l.id]); } catch (e) {}
const save = () => { try { localStorage.setItem('cc-cart', JSON.stringify(cart)); } catch (e) {} paintQty(); };
const count = () => cart.reduce((s, l) => s + l.qty, 0);
const total = () => cart.reduce((s, l) => s + l.unit * l.qty, 0);
function paintQty() {
  const n = count();
  $('#count').textContent = n;
  const p = $('#pill');
  $('.pc', p).textContent = n; $('.pt', p).textContent = money(total());
  p.classList.toggle('show', n > 0 && !$('#drawer').classList.contains('on'));
  H.classList.toggle('has-cart', n > 0);
  const per = {}; cart.forEach(l => per[l.id] = (per[l.id] || 0) + l.qty);
  $$('.item').forEach(i => { const q = per[i.dataset.id]; i.classList.toggle('has', !!q); $('.qtag', i).textContent = q ? '×' + q : ''; });
}

/* ---------------- product sheet ---------------- */
let cur = null;
function openSheet(id) {
  const it = byId[id]; if (!it) return;
  cur = { it, qty: 1, add: new Set(), note: '' };
  const addons = canAddon(it);
  $('#sheet').innerHTML = `
    <div class="sh-ph">${it.img ? `<img src="${it.img}" alt="${esc(it.name)}">` : ''}<button class="x" type="button" data-close aria-label="Close">×</button></div>
    <div class="sh-in">
      <p class="eyebrow" style="color:var(--green)">${esc(catOf[it.cat].name)}</p>
      <h3>${esc(it.name)}</h3>
      ${it.desc ? `<p class="d">${esc(it.desc)}</p>` : ''}
      <p class="pr">${money(it.price)}</p>
      ${addons ? `<p class="opt-h">Make it yours</p><div class="opts">${C.addons.map(a => `<button class="opt" type="button" data-a="${a.id}">${esc(a.name)} <small>+${money(a.price)}</small></button>`).join('')}</div>` : ''}
      <p class="opt-h">Special request</p>
      <textarea id="shNote" rows="2" maxlength="140" placeholder="${it.cat === 'pizza' ? 'No onions, extra sauce…' : it.cat === 'hookah' ? 'Flavour you like…' : 'Anything we should know?'}"></textarea>
    </div>
    <div class="sh-foot">
      <div class="qty"><button type="button" data-q="-1" aria-label="Less">−</button><span id="shQ">1</span><button type="button" data-q="1" aria-label="More">+</button></div>
      <button class="cta" type="button" id="shAdd">Add · ${money(it.price)}</button>
    </div>`;
  $('#sheet').classList.add('on'); $('#sheet').setAttribute('aria-hidden', 'false');
  $('#scrim').classList.add('on'); H.classList.add('lock');
  $('#sheet').scrollTop = 0;
}
function unitPrice() { return cur.it.price + [...cur.add].reduce((s, a) => s + C.addons.find(x => x.id === a).price, 0); }
function paintSheet() { $('#shQ').textContent = cur.qty; $('#shAdd').textContent = `Add · ${money(unitPrice() * cur.qty)}`; }
function closeSheet() { $('#sheet').classList.remove('on'); $('#sheet').setAttribute('aria-hidden', 'true'); if (!$('#drawer').classList.contains('on')) { $('#scrim').classList.remove('on'); H.classList.remove('lock'); } }
$('#sheet').addEventListener('click', e => {
  if (e.target.closest('[data-close]')) return closeSheet();
  const o = e.target.closest('.opt');
  if (o) { const a = o.dataset.a; cur.add.has(a) ? cur.add.delete(a) : cur.add.add(a); o.classList.toggle('on'); return paintSheet(); }
  const q = e.target.closest('[data-q]');
  if (q) { cur.qty = Math.max(1, Math.min(20, cur.qty + +q.dataset.q)); return paintSheet(); }
  if (e.target.closest('#shAdd')) {
    const note = ($('#shNote').value || '').trim();
    const addNames = C.addons.filter(a => cur.add.has(a.id)).map(a => a.name);
    const extra = [...addNames, note].filter(Boolean).join(', ');
    const key = cur.it.id + '|' + extra;
    const ex = cart.find(l => l.key === key);
    if (ex) ex.qty += cur.qty; else cart.push({ key, id: cur.it.id, name: cur.it.name, note: extra, unit: unitPrice(), qty: cur.qty });
    save(); closeSheet(); toast(`${cur.it.name} added ✓`);
    const b = $('#orderBtn'); b.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.12)' }, { transform: 'scale(1)' }], { duration: 400 });
  }
});

/* ---------------- drawer ---------------- */
let how = 'delivery', step = 'cart', geo = null;
const form = { name: '', phone: '', addr: '', note: '' };
function renderCart() {
  const body = $('#dbody'), foot = $('#dfoot');
  if (step === 'done') return;
  if (!cart.length) {
    body.innerHTML = `<div class="emptycart"><img src="assets/img/logo.webp" alt=""><p><b style="color:var(--green);font-size:18px">Your cup is empty.</b></p><p>Pick something from the menu and it lands here.</p></div>`;
    foot.innerHTML = `<button class="cta" type="button" id="browse">Browse the menu</button>`;
    return;
  }
  body.innerHTML = cart.map((l, i) => { const it = byId[l.id]; return `<div class="line">
      ${it.img ? `<img src="${it.img}" alt="">` : '<span class="noimg"></span>'}
      <div><b>${esc(l.name)}</b>${l.note ? `<small>${esc(l.note)}</small>` : ''}<div class="lp">${money(l.unit * l.qty)}</div></div>
      <div class="qty sm"><button type="button" data-l="${i}" data-d="-1" aria-label="Less">−</button><span>${l.qty}</span><button type="button" data-l="${i}" data-d="1" aria-label="More">+</button></div></div>`; }).join('') +
    `<div class="seg" role="tablist"><button type="button" data-how="delivery" class="${how === 'delivery' ? 'on' : ''}">🛵 Delivery</button><button type="button" data-how="pickup" class="${how === 'pickup' ? 'on' : ''}">🏃 Pickup</button></div>
    <div class="form">
      <label class="field"><span>Name</span><input id="fName" autocomplete="name" value="${esc(form.name)}"></label>
      <label class="field"><span>Phone</span><input id="fPhone" type="tel" inputmode="tel" autocomplete="tel" placeholder="70 123 456" value="${esc(form.phone)}"></label>
      ${how === 'delivery' ? `<label class="field"><span>Address</span><input id="fAddr" autocomplete="street-address" placeholder="Area, street, building, floor" value="${esc(form.addr)}"></label>
      <button class="pin ${geo ? 'got' : ''}" type="button" id="pinBtn">${geo ? '📍 Location pinned ✓' : '📍 Pin my exact location'}</button>` : `<p style="color:var(--muted);font-size:14px;margin:4px 0 12px">Pick it up from Cup &amp; Crust, Saida. We'll have it ready.</p>`}
      <label class="field"><span>Note</span><textarea id="fNote" rows="2" maxlength="200" placeholder="Anything else?">${esc(form.note)}</textarea></label>
    </div>`;
  foot.innerHTML = `<div class="tot"><span>Total</span><span>${money(total())}</span></div><p class="ferr" id="fErr"></p>
    <button class="cta" type="button" id="sendBtn">${WA_SVG}Send order on WhatsApp</button>`;
}
function keepForm() { ['name', 'phone', 'addr', 'note'].forEach(k => { const el = $('#f' + k[0].toUpperCase() + k.slice(1)); if (el) form[k] = el.value; }); }
$('#dbody').addEventListener('input', e => { keepForm(); if (e.target.classList.contains('bad')) { e.target.classList.remove('bad'); $('#fErr').textContent = ''; } });
$('#dbody').addEventListener('click', e => {
  const d = e.target.closest('[data-d]');
  if (d) { keepForm(); const l = cart[+d.dataset.l]; l.qty += +d.dataset.d; if (l.qty < 1) cart.splice(+d.dataset.l, 1); save(); return renderCart(); }
  const h = e.target.closest('[data-how]');
  if (h) { keepForm(); how = h.dataset.how; return renderCart(); }
  if (e.target.closest('#pinBtn')) pinLocation();
});
function pinLocation() {
  const b = $('#pinBtn');
  if (!navigator.geolocation) return toast('Location not available, type it instead');
  b.textContent = '📍 Finding you…'; b.disabled = true;
  navigator.geolocation.getCurrentPosition(p => {
    geo = { lat: +p.coords.latitude.toFixed(6), lng: +p.coords.longitude.toFixed(6) };
    b.disabled = false; b.classList.add('got'); b.textContent = '📍 Location pinned ✓'; toast('Pinned. The driver will see it');
  }, () => { b.disabled = false; b.textContent = '📍 Pin my exact location'; toast("Couldn't get your location, type it instead"); }, { enableHighAccuracy: true, timeout: 10000 });
}
function lbPhone(v) {
  let d = v.replace(/\D/g, '');
  d = d.replace(/^(00961|961)/, '');
  if (/^0\d{7}$/.test(d)) d = d.slice(1);
  return /^(3\d{6}|[1-9]\d{7}|[1-9]\d{6})$/.test(d) ? d : '';
}
$('#dfoot').addEventListener('click', e => {
  if (e.target.closest('#sendBtn')) send();
  if (e.target.closest('#browse')) { closeCart(); goCat(C.cats[0].id); }
});
function send() {
  keepForm();
  const name = form.name.trim(), phone = lbPhone(form.phone), addr = form.addr.trim(), note = form.note.trim();
  $$('.form input, .form textarea').forEach(i => i.classList.remove('bad'));
  let err = '', bad = null;
  if (!name) { err = 'We need a name.'; bad = 'fName'; }
  else if (!phone) { err = "That doesn't look like a Lebanese number."; bad = 'fPhone'; }
  else if (how === 'delivery' && addr.length < 6 && !geo) { err = 'Tell us where to bring it (or pin your location).'; bad = 'fAddr'; }
  $('#fErr').textContent = err;
  if (err) { $('#' + bad).classList.add('bad'); $('#' + bad).focus(); return; }
  const lines = cart.map(l => `• ${l.qty} × ${l.name}${l.note ? ' (' + l.note + ')' : ''} — ${money(l.unit * l.qty)}`).join('\n');
  const where = how === 'delivery' ? `🛵 Delivery\n📍 ${addr || '(see pin)'}${geo ? `\n🗺️ https://maps.google.com/?q=${geo.lat},${geo.lng}` : ''}` : '🏃 Pickup';
  const pretty = phone.length === 8 ? phone.replace(/^(\d{2})(\d{3})(\d{3})$/, '$1 $2 $3') : phone.replace(/^(\d)(\d{3})(\d{3})$/, '0$1 $2 $3');
  const msg = `☕ New order — Cup & Crust\n\n${where}\n👤 ${name} · ${pretty}\n\n${lines}\n\n💵 Total: ${money(total())}${note ? `\n📝 ${note}` : ''}`;
  const waUrl = C.whatsapp ? `https://wa.me/${C.whatsapp}?text=${encodeURIComponent(msg)}` : '';
  step = 'done';
  $('#dbody').innerHTML = `<div class="done"><img src="assets/img/logo.webp" alt=""><p class="big">Order's on its way to us!</p>
    <p style="margin-top:6px;color:var(--muted)">${waUrl ? 'Opening WhatsApp with your order typed out. Just hit send.' : ''}</p>
    ${waUrl ? '' : '<div class="demo">Demo mode: nothing was sent. This is the exact message Cup &amp; Crust would get on WhatsApp.</div>'}
    <pre class="wamsg">${esc(msg)}</pre></div>`;
  $('#dfoot').innerHTML = (waUrl ? `<a class="cta wa" href="${waUrl}" target="_blank" rel="noopener">${WA_SVG}Open WhatsApp</a>` : '') + `<button class="cta ghost" type="button" id="againBtn">Start a new order</button>`;
  $('#againBtn').onclick = () => { cart = []; geo = null; save(); step = 'cart'; closeCart(); };
  if (waUrl) { const w = window.open(waUrl, '_blank'); if (w) w.opener = null; else location.href = waUrl; }
}
function openCart() { closeSheet(); step = step === 'done' && cart.length ? 'cart' : step; if (step !== 'done') renderCart(); $('#drawer').classList.add('on'); $('#drawer').setAttribute('aria-hidden', 'false'); $('#scrim').classList.add('on'); H.classList.add('lock'); $('#pill').classList.remove('show'); }
function closeCart() { $('#drawer').classList.remove('on'); $('#drawer').setAttribute('aria-hidden', 'true'); if (!$('#sheet').classList.contains('on')) { $('#scrim').classList.remove('on'); H.classList.remove('lock'); } if (step === 'done' && !cart.length) step = 'cart'; paintQty(); }
$('#pill').onclick = openCart; $('#orderBtn').onclick = openCart; $('#closeCart').onclick = closeCart;
$('#scrim').onclick = () => { closeSheet(); closeCart(); };
addEventListener('keydown', e => { if (e.key === 'Escape') { closeSheet(); closeCart(); } });
let tt; function toast(t) { const el = $('#toast'); el.textContent = t; el.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => el.classList.remove('on'), 1700); }

/* ---------------- wiring ---------------- */
document.addEventListener('click', e => {
  const it = e.target.closest('.item,.chip');
  if (it) return openSheet(it.dataset.id);
  const tab = e.target.closest('.tab');
  if (tab) return goCat(tab.dataset.cat);
  const tile = e.target.closest('.tile[data-cat]');
  if (tile) { e.preventDefault(); goCat(tile.dataset.cat); }
});
$('#q').addEventListener('input', e => filter(e.target.value));

splitWrites(); chips(); renderMenu(); renderCart(); paintQty();
measure(); onScroll(); reveals();
addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', () => { measure(); onScroll(); });
addEventListener('load', () => { measure(); onScroll(); });
document.fonts && document.fonts.ready.then(() => { measure(); onScroll(); });
intro();
})();
