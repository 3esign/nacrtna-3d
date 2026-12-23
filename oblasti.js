// Zajednicki red "Oblast": isti linkovi na svakoj stranici. Puni <div id="oblasti">.
(() => {
  const L = [
    ['zadaci.html', 'Svi zadaci'],
    ['tacke.html', 'Tačke · π1 π2 π3'],
    ['prodor.html', 'Prodori prave'],
    ['index.html', 'Transformacija'],
    ['index.html#sec=rot', 'Rotacija · 1→5'],
    ['vezba-5.html', 'Presek · Vežba 5'],
    ['vezba-9.html', 'Presek i mreža · Vežba 9'],
    ['vezba-4.html', 'π1→π5 · Vežba IV']
  ];
  const box = document.getElementById('oblasti');
  if (!box) return;
  if (!document.getElementById('oblasti-css')) {
    const s = document.createElement('style');
    s.id = 'oblasti-css';
    s.textContent = '#oblasti{display:flex;flex-wrap:wrap;gap:4px;align-items:center;margin:0 0 8px;font:14px/1.3 system-ui}' +
      '#oblasti .obl-s{color:#64748b;font-size:12px;margin:0 4px 0 6px}' +
      '#oblasti a{display:inline-flex;align-items:center;flex:none;white-space:nowrap;font-weight:650;padding:5px 11px;border:1px solid #94a3b8;border-radius:7px;background:#fff;color:#0f172a;text-decoration:none}' +
      '#oblasti a:hover{background:#f1f5f9}#oblasti a.on{background:#0f172a;color:#fff;border-color:#0f172a}' +
      '@media(pointer:coarse){#oblasti a{min-height:38px}}' +
      '@media(max-width:760px){#oblasti{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;-webkit-overflow-scrolling:touch;max-width:100%}#oblasti::-webkit-scrollbar{display:none}#oblasti .obl-s{flex:none}}';
    document.head.appendChild(s);
  }
  const here = (location.pathname.split('/').pop() || 'index.html') + (location.hash.includes('sec=rot') ? '#sec=rot' : '');
  box.setAttribute('role', 'navigation');
  box.setAttribute('aria-label', 'Oblasti');
  box.innerHTML = L.map(([h, t], i) => {
    const on = h === here;
    return '<a href="' + h + '"' + (on ? ' class="on" aria-current="page"' : '') + '>' + t + '</a>' + (i === 0 ? '<span class="obl-s">Oblast</span>' : '');
  }).join('');
  const cur = box.querySelector('a.on');
  if (cur && box.scrollWidth > box.clientWidth) box.scrollLeft = cur.offsetLeft - 40;
})();
