const VINKLER = {forfra: 'Forfra', skraat: 'Skråt', side: 'Fra siden', bagfra: 'Bagfra'};
const FOTO_SIDE = 1100, MAKS_TEGN = 60000;

async function lavFoto(fil) {
  const billede = await createImageBitmap(fil, {imageOrientation: 'from-image'}), k = Math.min(1, FOTO_SIDE / Math.max(billede.width, billede.height)), laerred = document.createElement('canvas');
  laerred.width = Math.round(billede.width * k); laerred.height = Math.round(billede.height * k);
  laerred.getContext('2d').drawImage(billede, 0, 0, laerred.width, laerred.height);
  return new Promise((ok, fejl) => laerred.toBlob(b => b ? ok(b) : fejl(new Error('Billedet kunne ikke læses')), 'image/jpeg', .88));
}

/* Tegninger fra Claude er tekst udefra, så kun kendte former og sikre værdier slipper igennem. */
const LOVLIGE_FORMER = ['g', 'path', 'ellipse', 'circle', 'rect', 'line', 'polyline', 'polygon', 'clipPath'];
const LOVLIGE_VAERDIER = {
  tal: /^-?[\d.]+(px)?$/, d: /^[\sMmLlHhVvCcSsQqTtAaZz\d.,eE+-]*$/, points: /^[\s\d.,+-]*$/, transform: /^[\s\w.,()+-]*$/, farve: /^(#[\da-fA-F]{3}|#[\da-fA-F]{6}|none)$/, ord: /^[a-z]+$/
};
const ATTRIBUTTER = {d: 'd', points: 'points', transform: 'transform', fill: 'farve', stroke: 'farve', 'stroke-linecap': 'ord', 'stroke-linejoin': 'ord', display: 'ord', ...Object.fromEntries(['cx', 'cy', 'r', 'rx', 'ry', 'x', 'y', 'x1', 'y1', 'x2', 'y2', 'width', 'height', 'stroke-width', 'opacity'].map(a => [a, 'tal']))};
const togTal = (v, ellers) => { const t = String(v || '').trim().split(/[\s,]+/).map(Number); return t.length === 2 && t.every(Number.isFinite) ? t : ellers; };

function rensTegning(tekst, vinkel, noegle) {
  const raa = tekst.match(/<svg[\s\S]*<\/svg>/)?.[0];
  if (!raa || raa.length > MAKS_TEGN) throw new Error('Ingen brugbar tegning');
  const dok = new DOMParser().parseFromString(raa.includes('xmlns=') ? raa : raa.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"'), 'image/svg+xml');
  if (dok.querySelector('parsererror')) throw new Error('Tegningen kunne ikke læses');
  const nytId = id => `${noegle}_${id.startsWith(vinkel + '-') ? '' : vinkel + '_'}${id.replace(/[^\w-]/g, '')}`;
  let klip = '';
  const skriv = el => {
    if (!LOVLIGE_FORMER.includes(el.localName)) return '';
    const attr = [...el.attributes].map(({name, value}) => {
      if (name === 'id') return ` id="${nytId(value)}"`;
      if (name === 'clip-path') { const m = value.match(/^url\(#([\w-]+)\)$/); return m ? ` clip-path="url(#${nytId(m[1])})"` : ''; }
      return ATTRIBUTTER[name] && LOVLIGE_VAERDIER[ATTRIBUTTER[name]].test(value) ? ` ${name}="${value}"` : '';
    }).join('');
    const ud = `<${el.localName}${attr}>${[...el.children].map(skriv).join('')}</${el.localName}>`;
    if (el.localName === 'clipPath') { klip += ud; return ''; }
    return ud;
  };
  let rod = dok.documentElement;
  if (rod.children.length === 1 && rod.firstElementChild.localName === 'g' && !rod.firstElementChild.hasAttribute('data-drejepunkt')) rod = rod.firstElementChild;
  const dele = [...rod.children].filter(el => el.localName === 'g' && el.id.startsWith(vinkel + '-')).map((el, lag) => ({id: el.id, lag, forælder: el.id === `${vinkel}-krop` ? null : `${vinkel}-krop`, drejepunkt: togTal(el.getAttribute('data-drejepunkt'), [200, 250]), rotation: togTal(el.getAttribute('data-rotation'), [-10, 10]).sort((a, b) => a - b)}));
  if (!['krop', 'hoved'].every(n => dele.some(d => d.id === `${vinkel}-${n}`))) throw new Error('Krop eller hoved mangler');
  return {tegning: [...rod.children].map(skriv).join(''), klip, dele, kilde: raa};
}

const miniature = (navn, vinkel) => { const f = FIGURER[navn]; return `<defs>${f.klip[vinkel]}</defs>${f.tegning[vinkel]}`.replace(/(id="|url\(#)/g, `$1mini_${navn.replace(/\W/g, '')}_${vinkel}_`); };

/* Gemte figurer bygges af deres kilder igen, så de bliver renset, hver gang de hentes. */
const figurFraKilder = ({noegle, om, kraft, kilder}) => bygFigur({noegle, om, kraft, vinkler: Object.fromEntries(Object.keys(VINKLER).map(v => [v, rensTegning(kilder[v], v, noegle)]))});
function bygFigur({noegle, om, kraft, vinkler}) {
    const saml = felt => Object.fromEntries(Object.keys(VINKLER).map(v => [v, vinkler[v][felt]]));
    return {noegle, om: String(om || 'et stykke legetøj').slice(0, 120), kraft: KRAEFTER[kraft] ? kraft : null, kilder: saml('kilde'), tegning: saml('tegning'), klip: saml('klip'), rig: {munde: ['lukket', 'aaben', 'glad'], vinkler: Object.fromEntries(Object.entries(saml('dele')).map(([v, dele]) => [v, {dele}]))}};
  }
