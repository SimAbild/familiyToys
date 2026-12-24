/* En kraft er en farveskala og nogle partikler, så den virker på alle figurer uden at de tegnes om. */
const KRAEFTER = {
  lava:      {skala: ['#2A1210', '#4B201A', '#8A2F14', '#FF9A1F', '#FFE27A'], streg: '#FF7A1A', synlighed: 1},
  is:        {skala: ['#2F73AC', '#5FAEDC', '#9BD6F2', '#D3F0FC', '#FFFFFF'], streg: '#1C4B78', synlighed: 1},
  lyn:       {skala: ['#15183F', '#2C3180', '#4F4BC0', '#A69BFF', '#FFF3A0'], streg: '#FFE045', synlighed: 1},
  spoegelse: {skala: ['#8FA9C9', '#B4CAE3', '#D3E3F4', '#ECF4FF', '#FFFFFF'], streg: '#5E7BA6', synlighed: .72},
  magi:      {skala: ['#4B1F78', '#7C3AAE', '#B95AD0', '#F29ADF', '#FFE6FB'], streg: '#2F1052', synlighed: 1}
};
const MOERK_STREG = .28;

function hexTilRgb(hex) { const h = hex.length === 4 ? [...hex.slice(1)].map(c => c + c).join('') : hex.slice(1, 7); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); }
const lysstyrke = hex => { const [r, g, b] = hexTilRgb(hex); return (.299 * r + .587 * g + .114 * b) / 255; };
function farveIKraft(hex, {skala}) {
  const plads = lysstyrke(hex) * (skala.length - 1), i = Math.min(skala.length - 2, Math.floor(plads)), a = hexTilRgb(skala[i]), b = hexTilRgb(skala[i + 1]);
  return `rgb(${a.map((v, k) => Math.round(bland(v, b[k], plads - i))).join(',')})`;
}
function farvFigur(el, navn) {
  const kraft = KRAEFTER[navn];
  el.querySelectorAll('.vinkel').forEach(v => { v.style.opacity = kraft && kraft.synlighed < 1 ? kraft.synlighed : ''; });
  el.querySelectorAll('.vinkel [fill], .vinkel [stroke]').forEach(d => {
    if (d.closest('[id*="-oeje"]')) return;
    const fyld = d.getAttribute('fill') || 'none', streg = d.getAttribute('stroke') || 'none';
    d.style.fill = kraft && fyld[0] === '#' ? farveIKraft(fyld, kraft) : '';
    d.style.stroke = kraft && streg[0] === '#' ? (lysstyrke(streg) < MOERK_STREG ? kraft.streg : farveIKraft(streg, kraft)) : '';
  });
}

const flamme = (x, y, h, farve) => `<path transform="translate(${x} ${y})" d="M-20 0C-26${-h * .4} -6${-h * .55} -2${-h}C10${-h * .7} 27${-h * .4} 20 0Z" fill="${farve}"/>`;
const PARTIKLER = {
  lava: (tid, b) => ({
    bag: gentag(4, i => { const u = (tid * .35 + i * .25) % 1; return `<circle cx="${b.x + b.width * (.15 + i * .22)}" cy="${b.y - 60 - u * 110}" r="${14 + u * 20}" fill="#5B4A4E" opacity="${.45 * (1 - u)}"/>`; })
      + gentag(9, i => { const x = b.x + b.width * (.06 + i * .11), y = b.y + 58, h = 92 + 26 * Math.sin(tid * 7 + i * 1.9); return flamme(x, y, h, '#FF6A1A') + flamme(x + 3, y, h * .68, '#FFC93D'); }),
    foran: gentag(9, i => { const u = (tid * .6 + i * .137) % 1; return `<circle cx="${b.x + b.width * ((i * .37) % 1) + 10 * Math.sin(u * 9 + i)}" cy="${b.y + 120 - u * 260}" r="${5 - 3 * u}" fill="${i % 2 ? '#FFC93D' : '#FF7A1A'}" opacity="${1 - u}"/>`; })
  }),
  is: (tid, b) => ({bag: '', foran: gentag(10, i => { const u = (tid * .3 + i * .1) % 1; return `<path transform="translate(${b.x - 30 + (b.width + 60) * ((i * .29) % 1) + 12 * Math.sin(u * 7 + i)} ${b.y - 90 + u * 260}) rotate(${u * 180})" d="M-9 0H9M-4.5-7.8L4.5 7.8M4.5-7.8L-4.5 7.8" stroke="#fff" stroke-width="3.5" stroke-linecap="round" opacity="${Math.sin(u * Math.PI)}"/>`; })}),
  lyn: (tid, b) => ({bag: '', foran: gentag(6, i => Math.floor(tid * 9 + i * 2.7) % 4 ? '' : `<path transform="translate(${b.x + b.width * (.02 + i * .19)} ${b.y + (i % 3) * 45 - 40}) rotate(${i * 50})" d="M0-34L12-8L2-8L14 28L-12-2L-1-2L-10-34Z" fill="#FFF3A0" stroke="#FFB800" stroke-width="3" stroke-linejoin="round"/>`)}),
  spoegelse: () => ({bag: '', foran: ''}),
  magi: (tid, b) => ({bag: '', foran: gentag(10, i => { const u = (tid * .7 + i * .31) % 1; return `<path transform="translate(${b.x - 20 + (b.width + 40) * ((i * .43) % 1)} ${b.y - 50 + ((i * 71) % 190)}) scale(${Math.sin(u * Math.PI)})" d="M0-15L4-4L15 0L4 4L0 15L-4 4L-15 0L-4-4Z" fill="${i % 2 ? '#FFE27A' : '#fff'}"/>`; })})
};
const glimt = u => gentag(12, i => { const v = i / 12 * FULD_CIRKEL, r = 60 + 190 * glat(u); return `<path transform="translate(${200 + r * Math.cos(v)} ${220 + r * .85 * Math.sin(v)}) scale(${2 * (1 - u)})" d="M0-15L4-4L15 0L4 4L0 15L-4 4L-15 0L-4-4Z" fill="${i % 2 ? '#FFE27A' : '#fff'}" stroke="#35190F" stroke-width="1.5"/>`; });

function visKraft(el, dele, f, tid) {
  const kraft = f.kraft || null;
  if (dele.kraft !== kraft) { farvFigur(el, kraft); dele.kraft = kraft; }
  dele.boks[f.vinkel] ??= dele[f.vinkel].find(d => d.navn === 'krop').el.getBBox();
  const p = kraft ? PARTIKLER[kraft](tid, dele.boks[f.vinkel]) : {bag: '', foran: ''};
  el.querySelector('.kraft-bag').innerHTML = p.bag;
  el.querySelector('.kraft-foran').innerHTML = p.foran + (f.glimt != null ? glimt(f.glimt) : '');
}
