// 3D prikaz vezbe na canvasu. Stranica daje scena(s) = {PG, LN, DT} u cm (x udesno, y ka posmatracu, z navise),
// a ovaj fajl je crta, okrece misem ili prstom, nudi poglede Koso / Spreda = π₂ / Odozgo = π₁ i pusta pokret s = 0..1.
(() => {
  //PROSTOR-MATH-BEGIN
  const POGLED = { koso: [.62, .4], spreda: [0, 0], odozgo: [0, Math.PI / 2] };
  // tacka (x, y, z) -> [desno, gore, dubina] posle okreta yaw oko uspravne ose i nagiba pitch
  const projekcija = (yaw, pitch) => p => {
    const c = Math.cos(yaw), s = Math.sin(yaw), x1 = p[0] * c - p[1] * s, y1 = p[0] * s + p[1] * c, cp = Math.cos(pitch), sp = Math.sin(pitch);
    return [x1, p[2] * cp - y1 * sp, y1 * cp + p[2] * sp];
  };
  //PROSTOR-MATH-END

  if (typeof document === 'undefined') return;
  const css = document.createElement('style');
  css.id = 'prostor-css';
  css.textContent =
    '#c3{width:100%;height:min(72vw,560px);display:block;touch-action:pan-y;cursor:grab;border-radius:6px;background:#fbfdfe}' +
    '.vw{display:flex;flex-wrap:wrap;gap:4px;margin:0 4px 6px}.vw button{padding:2px 9px;font-size:13px}.vw button.on{background:#162e42;color:#fff}' +
    '.mot{display:flex;gap:8px;align-items:center;margin:6px 4px 0;font-size:13px;color:#4a6272}.mot input{flex:1;min-width:0}.mot button{padding:2px 12px}' +
    '.g3{font-size:13.5px;color:#34505f;margin:6px 4px 0}' +
    // crtez levo, 3D desno; na uskom ekranu jedno ispod drugog
    '.dva>*{min-width:0}@media(min-width:1000px){.dva{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);gap:10px;align-items:start}.dva>#f3{position:sticky;top:8px}.dva #c3{height:min(46vw,620px)}}';
  document.head.appendChild(css);

  // o: { canvas, scena(s), pogledi (red dugmadi sa data-v), mot (omot klizaca), msl (klizac), playb (dugme), mlab (natpis) }
  // po zelji: pogled(v) -> [yaw, pitch] za dugme koje nije Koso / Spreda / Odozgo; nagib = [min, max] granice nagiba pri okretanju
  window.Prostor = o => {
    let [yaw, pitch] = POGLED.koso, ms = 1, anim = 0, kljuc = null, ime = '', vime = 'koso', tamoNazad = false;
    const cv = o.canvas, [nagMin, nagMax] = o.nagib || [-.15, Math.PI / 2];
    const ugao = v => POGLED[v] || (o.pogled && o.pogled(v)) || null;
    function crtaj() {
      const W = cv.clientWidth, H = cv.clientHeight, dpr = devicePixelRatio || 1; if (!W || !H) return;
      if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
      const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
      const P3 = projekcija(yaw, pitch), sc = o.scena(ms), pts = [];
      // okvir racunamo iz pocetka, kraja i trenutka pokreta, da slika ne skace dok klizac ide
      for (const S of [o.scena(0), o.scena(1), sc]) { S.PG.forEach(p => pts.push(...p.pts)); S.LN.forEach(l => pts.push(l.a, l.b)); S.DT.forEach(d => pts.push(d.p)); }
      const pr = pts.map(P3), xs = pr.map(p => p[0]), ys = pr.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
      const k = Math.min((W - 36) / (x1 - x0 || 1), (H - 36) / (y1 - y0 || 1)), ox = W / 2 - k * (x0 + x1) / 2, oy = H / 2 + k * (y0 + y1) / 2, S = p => { const q = P3(p); return [ox + k * q[0], oy - k * q[1], q[2]]; };
      sc.PG.map(p => ({ p, z: p.pts.reduce((s, q) => s + P3(q)[2], 0) / p.pts.length })).sort((a, b) => a.z - b.z).forEach(({ p }) => { g.beginPath(); p.pts.map(S).forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath(); g.fillStyle = p.col; g.fill(); });
      g.lineCap = 'round'; sc.LN.forEach(l => { const a = S(l.a), b = S(l.b); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.strokeStyle = l.col; g.lineWidth = l.w; g.setLineDash(l.dash || []); g.stroke(); });
      g.setLineDash([]); g.font = '600 13px system-ui'; g.lineJoin = 'round';
      sc.DT.forEach(d => {
        const p = S(d.p); if (d.r) { g.beginPath(); g.arc(p[0], p[1], d.r, 0, 7); g.fillStyle = d.col; g.fill(); }
        if (d.t) { // „Tx“, „K1“, „Ar“, „Tz⁰“: drugo slovo ide kao indeks
          const m = d.t.match(/^([A-Z])([xyz0-9r])(⁰?)$/), parts = m ? [[m[1], 0, 13], [m[2], 4, 10], [m[3], -2, 12]] : [[d.t, 0, 13]];
          // natpis uz desnu ivicu platna se pomera ulevo, da ne bude odsecen
          const sir = parts.reduce((s, [t, , fz]) => { if (!t) return s; g.font = '600 ' + fz + 'px system-ui'; return s + g.measureText(t).width; }, 0); let x = Math.max(2, Math.min(p[0] + 5, W - sir - 2));
          for (const [t, dy, fz] of parts) { if (!t) continue; g.font = '600 ' + fz + 'px system-ui'; g.lineWidth = 3; g.strokeStyle = '#fff'; g.strokeText(t, x, p[1] - 5 + dy); g.fillStyle = d.col; g.fillText(t, x, p[1] - 5 + dy); x += g.measureText(t).width; }
        }
      });
    }
    function setMs(v) { ms = v; o.msl.value = Math.round(v * 100); o.mlab.textContent = ime + ' ' + Math.round(v * 100) + ' %'; crtaj(); }
    function pusti() {
      cancelAnimationFrame(anim); if (matchMedia('(prefers-reduced-motion: reduce)').matches) { setMs(1); return; }
      // obican pokret ide 0 -> 1; „tamo pa nazad“ stane na 1, pa se vrati na 0
      const t0 = performance.now(), D = 2600, STOJ = 1000, kraj = tamoNazad ? 2 * D + STOJ : D;
      const f = t => { const e = t - t0, v = e < D ? e / D : !tamoNazad || e < D + STOJ ? 1 : Math.max(0, 1 - (e - D - STOJ) / D); setMs(v * v * (3 - 2 * v)); if (e < kraj) anim = requestAnimationFrame(f); }; anim = requestAnimationFrame(f);
    }
    const dugmad = v => o.pogledi.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.v === v));
    function pogled(v) { const q = ugao(v); if (!q) return false; [yaw, pitch] = q; vime = v; dugmad(v); crtaj(); return true; }
    o.msl.oninput = () => { cancelAnimationFrame(anim); setMs(o.msl.value / 100); };
    o.playb.onclick = () => { setMs(0); pusti(); };
    o.pogledi.onclick = e => { const v = e.target.dataset.v; if (v) pogled(v); };
    let dr = null;
    cv.onpointerdown = e => { dr = [e.clientX, e.clientY]; cv.setPointerCapture(e.pointerId); cv.style.cursor = 'grabbing'; };
    cv.onpointermove = e => { if (!dr) return; yaw -= (e.clientX - dr[0]) * .01; pitch = Math.max(nagMin, Math.min(nagMax, pitch + (e.clientY - dr[1]) * .01)); dr = [e.clientX, e.clientY]; vime = ''; dugmad(''); crtaj(); };
    cv.onpointerup = cv.onpointercancel = () => { dr = null; cv.style.cursor = 'grab'; };
    addEventListener('resize', crtaj);
    return {
      crtaj, pogled, get v() { return vime; },
      // novi kljuc (korak) pusta pokret od pocetka; isti kljuc samo precrta sliku; povratak = pokret ide tamo pa nazad
      pokazi(k, pokret, povratak) {
        ime = pokret || ''; tamoNazad = !!povratak; o.mot.style.display = pokret ? 'flex' : 'none';
        if (kljuc !== k) { kljuc = k; cancelAnimationFrame(anim); if (pokret) { setMs(0); pusti(); } else setMs(1); } else crtaj();
      }
    };
  };
})();
