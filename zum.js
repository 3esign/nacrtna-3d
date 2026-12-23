// Zum i pomeranje 2D crteza. Radi na svakom <svg data-zum="kljuc"> unutar <figure>.
// Tockic (posle klika na crtez ili uz Ctrl), prevlacenje, dva prsta, dupli klik, dugmad − + i „Ceo crtež“.
// Pogled se pamti po kljucu u jedinicama crteza, pa ostaje isti kad se korak ponovo iscrta.
(() => {
  //ZUM-MATH-BEGIN
  const KMAX = 8;
  // osnova B = [x, y, W, H] je ceo crtez; pogled v = {cx, cy, w} je srediste i sirina vidljivog dela.
  // fit vraca viewBox istog odnosa strana kao B, najvise KMAX puta uvecan i uvek unutar B.
  const fit = (B, v) => {
    const w = Math.min(B[2], Math.max(B[2] / KMAX, v.w)), h = w * B[3] / B[2];
    const x = Math.min(B[0] + B[2] - w, Math.max(B[0], v.cx - w / 2));
    const y = Math.min(B[1] + B[3] - h, Math.max(B[1], v.cy - h / 2));
    return [x, y, w, h];
  };
  const toView = r => ({ cx: r[0] + r[2] / 2, cy: r[1] + r[3] / 2, w: r[2] });
  // zum f puta oko tacke slike (fx, fy), zadate udelom sirine i visine (0..1): ta tacka crteza ostaje pod prstom
  const zoomAt = (B, r, f, fx, fy) => {
    const w = Math.min(B[2], Math.max(B[2] / KMAX, r[2] / f)), h = w * B[3] / B[2];
    const px = r[0] + fx * r[2], py = r[1] + fy * r[3];
    return fit(B, { cx: px - fx * w + w / 2, cy: py - fy * h + h / 2, w });
  };
  // pomeranje za (dfx, dfy) udela slike: crtez ide za prstom
  const panBy = (B, r, dfx, dfy) => fit(B, { cx: r[0] + r[2] / 2 - dfx * r[2], cy: r[1] + r[3] / 2 - dfy * r[3], w: r[2] });
  //ZUM-MATH-END

  if (typeof document === 'undefined') return;
  const SEL = 'svg[data-zum]', mem = new Map();
  let akt = null; // kljuc crteza na kome tockic zumira

  const css = document.createElement('style');
  css.id = 'zum-css';
  css.textContent = SEL + '{touch-action:pan-y;user-select:none;-webkit-user-select:none}' +
    SEL + '.zum-in{touch-action:none;cursor:grab}' + SEL + '.zum-vuce{cursor:grabbing}' +
    'figure.zum-akt{border-color:#077867;box-shadow:0 0 0 1px #077867}' +
    'figcaption.zum-cap{display:flex;flex-wrap:wrap;align-items:center;gap:4px 8px}' +
    '.zum-bar{display:inline-flex;align-items:center;gap:4px;margin-left:auto;font:400 13px/1.2 system-ui;color:#162e42}' +
    '.zum-bar button{font:600 14px/1 system-ui;min-width:30px;padding:5px 9px;border:1px solid #8aa;border-radius:7px;background:#fff;color:#162e42;cursor:pointer}' +
    '.zum-bar button:disabled{opacity:.4;cursor:default}.zum-bar output{min-width:3.2em;text-align:center;font-variant-numeric:tabular-nums}' +
    '.zum-h{flex-basis:100%;font:400 12.5px/1.3 system-ui;color:#4a6272}.zum-h .t{display:none}' +
    '@media(pointer:coarse){.zum-bar button{min-height:38px;min-width:38px}.zum-h .m{display:none}.zum-h .t{display:inline}}';
  document.head.appendChild(css);

  const baseOf = s => s._zb || (s._zb = s.getAttribute('viewBox').trim().split(/[ ,]+/).map(Number));
  const cur = s => s._zr || baseOf(s);
  const zoomed = s => cur(s)[2] < baseOf(s)[2] * 0.999;

  function set(s, r) {
    const B = baseOf(s); r = fit(B, toView(r));
    const full = r[2] >= B[2] * 0.999;
    if (full) { r = B.slice(); mem.delete(s.dataset.zum); } else mem.set(s.dataset.zum, toView(r));
    s._zr = r;
    s.setAttribute('viewBox', r.map(v => +v.toFixed(4)).join(' '));
    s.classList.toggle('zum-in', !full);
    paint(s);
  }
  function paint(s) {
    const fig = s.closest('figure'), bar = fig && fig.querySelector('.zum-bar');
    if (fig) fig.classList.toggle('zum-akt', akt === s.dataset.zum);
    if (!bar) return;
    const B = baseOf(s), k = B[2] / cur(s)[2];
    bar.querySelector('output').textContent = Math.round(k * 100) + '%';
    bar.querySelector('[data-z="-"]').disabled = bar.querySelector('[data-z="0"]').disabled = k < 1.001;
    bar.querySelector('[data-z="+"]').disabled = k > KMAX - 0.001;
  }
  const paintAll = () => document.querySelectorAll(SEL).forEach(paint);

  function scan() {
    document.querySelectorAll(SEL).forEach(s => {
      if (s._zd) return; s._zd = true;
      const fig = s.closest('figure'), cap = fig && fig.querySelector('figcaption');
      if (cap && !cap.querySelector('.zum-bar')) {
        cap.classList.add('zum-cap');
        cap.insertAdjacentHTML('beforeend',
          '<span class="zum-bar"><button type="button" data-z="-" aria-label="Umanji crtež">−</button><output>100%</output>' +
          '<button type="button" data-z="+" aria-label="Uvećaj crtež">+</button><button type="button" data-z="0">Ceo crtež</button></span>' +
          '<span class="zum-h"><span class="m">Uvećaj: + ili klikni crtež pa točkić. Kad je uvećan, prevuci ga mišem.</span>' +
          '<span class="t">Uvećaj: + ili raširi dva prsta. Kad je uvećan, pomeraj ga prstom.</span></span>');
      }
      const v = mem.get(s.dataset.zum);
      if (v) set(s, fit(baseOf(s), v)); else paint(s);
    });
  }
  new MutationObserver(scan).observe(document.documentElement, { childList: true, subtree: true });
  scan();

  const svgOf = e => e.target.closest && e.target.closest(SEL);
  const frac = (s, x, y) => { const b = s.getBoundingClientRect(); return [(x - b.left) / b.width, (y - b.top) / b.height]; };

  // dugmad
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('.zum-bar button'); if (!b) return;
    const s = b.closest('figure').querySelector(SEL); if (!s) return;
    akt = s.dataset.zum;
    if (b.dataset.z === '0') set(s, baseOf(s)); else set(s, zoomAt(baseOf(s), cur(s), b.dataset.z === '+' ? 1.5 : 1 / 1.5, .5, .5));
    paintAll();
  });
  // dupli klik: dvaput vece oko te tacke
  document.addEventListener('dblclick', e => {
    const s = svgOf(e); if (!s) return; e.preventDefault();
    const [fx, fy] = frac(s, e.clientX, e.clientY); akt = s.dataset.zum;
    set(s, zoomAt(baseOf(s), cur(s), 2, fx, fy)); paintAll();
  });
  // tockic: zumira kad je crtez izabran klikom, vec uvecan, ili uz Ctrl; inace stranica klizi kao i do sada
  document.addEventListener('wheel', e => {
    const s = svgOf(e); if (!s) return;
    if (!(e.ctrlKey || akt === s.dataset.zum || zoomed(s))) return;
    const out = e.deltaY > 0;
    if (out && !zoomed(s)) { if (e.ctrlKey) e.preventDefault(); return; } // ceo crtez: tockic nadole opet klizi stranicu
    e.preventDefault();
    const [fx, fy] = frac(s, e.clientX, e.clientY);
    set(s, zoomAt(baseOf(s), cur(s), out ? 1 / 1.2 : 1.2, fx, fy));
  }, { passive: false });
  // tastatura na izabranom crtezu
  document.addEventListener('keydown', e => {
    if (!akt || e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    const s = document.querySelector('svg[data-zum="' + akt + '"]'); if (!s) return;
    if (e.key === '+' || e.key === '=') set(s, zoomAt(baseOf(s), cur(s), 1.5, .5, .5));
    else if (e.key === '-') set(s, zoomAt(baseOf(s), cur(s), 1 / 1.5, .5, .5));
    else if (e.key === '0' || e.key === 'Escape') set(s, baseOf(s));
  });

  // prevlacenje (jedan pokazivac, samo kad je uvecano) i dva prsta (uvek)
  const pts = new Map(); let ps = null, g = null;
  function start() {
    const p = [...pts.values()], b = ps.getBoundingClientRect();
    g = { r: cur(ps).slice(), b, mx: p.reduce((a, q) => a + q.x, 0) / p.length, my: p.reduce((a, q) => a + q.y, 0) / p.length,
      d: p.length === 2 ? Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y) : 0 };
  }
  document.addEventListener('pointerdown', e => {
    const s = svgOf(e);
    if (!s) { if (!(e.target.closest && e.target.closest('.zum-bar')) && akt) { akt = null; paintAll(); } return; }
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (akt !== s.dataset.zum) { akt = s.dataset.zum; paintAll(); }
    if (ps !== s || !s.isConnected) pts.clear();
    ps = s; pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pts.size > 2) { pts.delete(e.pointerId); return; }
    if (pts.size === 2 || zoomed(s)) { try { s.setPointerCapture(e.pointerId); } catch (_) { } if (e.pointerType === 'mouse') e.preventDefault(); }
    start();
  });
  document.addEventListener('pointermove', e => {
    if (!ps || !pts.has(e.pointerId)) return;
    if (!ps.isConnected) { pts.clear(); ps = null; return; }
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pts.size === 1 && !zoomed(ps)) return;
    const p = [...pts.values()], B = baseOf(ps), b = g.b;
    const mx = p.reduce((a, q) => a + q.x, 0) / p.length, my = p.reduce((a, q) => a + q.y, 0) / p.length;
    let r = g.r;
    if (p.length === 2 && g.d > 0) r = zoomAt(B, r, Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y) / g.d, (g.mx - b.left) / b.width, (g.my - b.top) / b.height);
    r = panBy(B, r, (mx - g.mx) / b.width, (my - g.my) / b.height);
    ps.classList.add('zum-vuce'); set(ps, r);
  });
  const end = e => {
    if (!pts.delete(e.pointerId) || !ps) return;
    if (pts.size && ps.isConnected) start(); else { ps.classList.remove('zum-vuce'); pts.clear(); ps = null; }
  };
  document.addEventListener('pointerup', end); document.addEventListener('pointercancel', end);
})();
