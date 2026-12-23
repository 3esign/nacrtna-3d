// Koraci i potezi: zajednicko koracanje kroz vezbu.
// Stranica daje podatke i crtanje; ovaj fajl vodi korak i potez, adresu (#k=..&p=..), dugmad Nazad / Dalje,
// strelice na tastaturi, red brojeva koraka i karticu sa tekstom: potez = „Crtaš“ + „Zašto“.
(() => {
  //KORACI-MATH-BEGIN
  // stanje je par [k, p]: korak k (0..n-1) i potez p u njemu; np(k) = broj poteza koraka k (0 = korak bez poteza)
  const zadnji = (np, k) => Math.max(0, np(k) - 1);
  const napred = (n, np, k, p) => p < zadnji(np, k) ? [k, p + 1] : k < n - 1 ? [k + 1, 0] : [k, p];
  const nazad = (n, np, k, p) => p > 0 ? [k, p - 1] : k > 0 ? [k - 1, zadnji(np, k - 1)] : [k, p];
  const stegni = (n, np, k, p) => { k = Math.min(n - 1, Math.max(0, Math.floor(+k) || 0)); return [k, Math.min(zadnji(np, k), Math.max(0, Math.floor(+p) || 0))]; };
  //KORACI-MATH-END

  if (typeof document === 'undefined') return;
  const css = document.createElement('style');
  css.id = 'koraci-css';
  css.textContent =
    '.pills{display:flex;flex-wrap:wrap;gap:4px;margin-top:8px}.pills button{padding:2px 9px;font-size:13px}.pills button.on{background:#162e42;color:#fff}.pills button.bio{border-color:#077867;color:#077867}' +
    '.uvod{font-size:15.5px;margin:.3em 0}' +
    '.pk{list-style:none;padding:0;margin:.5em 0}.pk li{border:1px solid #d5e0e4;border-radius:8px;padding:6px 10px;margin:4px 0;cursor:pointer;opacity:.62}' +
    '.pk li.done{opacity:.9}.pk li.on{opacity:1;border-color:#077867;border-width:2px;background:#f4fbf9;cursor:default}' +
    '.pk li b.n{display:inline-block;min-width:1.7em;color:#077867}.pk li p{margin:.4em 0}' +
    '.pk .sta{font-size:16.5px;line-height:1.5}.pk .sta>b:first-child{color:#077867}' +
    '.pk .zas{background:#eef3fb;border-left:4px solid #286689;padding:5px 9px;border-radius:6px;font-size:15px}.pk .zas>b:first-child{color:#286689}' +
    '.hl{background:#ffe98a;padding:0 3px;border-radius:3px}' +
    '.chk{background:#eef7f4;border-left:4px solid #077867;padding:6px 10px;border-radius:6px;font-size:14.5px}.chk b{font-variant-numeric:tabular-nums}' +
    '.warn{background:#fff6ea;border-left:4px solid #a95416;padding:6px 10px;border-radius:6px;font-size:14.5px}' +
    '.vise{margin:.6em 0 .2em;font-size:14.5px}.vise summary{cursor:pointer;color:#286689;font-weight:600;padding:4px 0}.vise p{margin:.4em 0}';
  document.head.appendChild(css);

  const golo = s => String(s).replace(/^\s*<p>/, '').replace(/<\/p>\s*$/, '');

  // o: { n, naslov(k), potezi(k) -> [[naslov, crtas, zasto], ...], uvod(k), provera(k, p), sire(k), crtaj(k, p) }
  window.Koraci = o => {
    const $ = id => document.getElementById(id), el = { prev: $('prev'), next: $('next'), count: $('count'), title: $('title'), explain: $('explain'), pills: $('pills') };
    const np = k => (o.potezi(k) || []).length;
    const h = location.hash;
    let [k, p] = stegni(o.n, np, (h.match(/k=(\d+)/) || [0, 0])[1], (h.match(/p=(\d+)/) || [0, 0])[1]), otvoreno = false;

    function prikaz() {
      const P = o.potezi(k) || [];
      el.count.textContent = (k + 1) + ' / ' + o.n + (P.length > 1 ? ' · potez ' + (p + 1) + '/' + P.length : '');
      el.title.textContent = o.naslov(k);
      let s = o.uvod ? o.uvod(k) || '' : '';
      if (P.length) s += '<ol class="pk">' + P.map((m, i) =>
        '<li class="' + (i === p ? 'on' : i < p ? 'done' : '') + '" data-p="' + i + '"><b class="n">' + (i < p ? '✓' : (i + 1) + '.') + '</b><b>' + m[0] + '</b>' +
        (i === p ? '<p class="sta"><b>Crtaš:</b> ' + golo(m[1]) + '</p><p class="zas"><b>Zašto:</b> ' + golo(m[2]) + '</p>' : '') + '</li>').join('') + '</ol>';
      s += o.provera ? o.provera(k, p) || '' : '';
      const w = o.sire ? o.sire(k) : '';
      if (w) s += '<details class="vise"' + (otvoreno ? ' open' : '') + '><summary>Šire objašnjenje ovog koraka</summary>' + w + '</details>';
      el.explain.innerHTML = s;
      const d = el.explain.querySelector('details.vise'); if (d) d.ontoggle = () => { otvoreno = d.open; };
      el.prev.disabled = k === 0 && p === 0;
      el.next.disabled = k === o.n - 1 && p >= zadnji(np, k);
      el.pills.innerHTML = Array.from({ length: o.n }, (_, i) => '<button class="' + (i === k ? 'on' : i < k ? 'bio' : '') + '" data-k="' + i + '" title="' + o.naslov(i).replace(/"/g, '&quot;') + '">' + (i + 1) + '</button>').join('');
      history.replaceState(null, '', '#k=' + k + (P.length > 1 ? '&p=' + p : ''));
      o.crtaj(k, p);
    }
    const idi = (a, b) => { [k, p] = stegni(o.n, np, a, b); prikaz(); };
    el.next.onclick = () => idi(...napred(o.n, np, k, p));
    el.prev.onclick = () => idi(...nazad(o.n, np, k, p));
    el.pills.onclick = e => { const v = e.target.dataset.k; if (v !== undefined) idi(+v, 0); };
    el.explain.addEventListener('click', e => { const li = e.target.closest('li[data-p]'); if (li && +li.dataset.p !== p) idi(k, +li.dataset.p); });
    addEventListener('keydown', e => {
      if (e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
      if (e.key === 'ArrowRight') el.next.onclick(); if (e.key === 'ArrowLeft') el.prev.onclick();
    });
    prikaz();
    return { idi, get k() { return k; }, get p() { return p; } };
  };
})();
