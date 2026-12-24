/* Tegninger fra Claude er tekst udefra, så kun kendte former og sikre værdier slipper igennem. */
export const MAKS_TEGNING = 60_000;
const LOVLIGE_FORMER = ['g', 'path', 'ellipse', 'circle', 'rect', 'line', 'polyline', 'polygon', 'clipPath'];
const TAL = /^-?[\d.]+(px)?$/,
  FARVE = /^(#[\da-fA-F]{3}|#[\da-fA-F]{6}|none)$/,
  ORD = /^[a-z]+$/;
const TALATTRIBUTTER = ['cx', 'cy', 'r', 'rx', 'ry', 'x', 'y', 'x1', 'y1', 'x2', 'y2', 'width', 'height', 'stroke-width', 'opacity'];
const LOVLIGE_ATTRIBUTTER = {
  d: /^[\sMmLlHhVvCcSsQqTtAaZz\d.,eE+-]*$/,
  points: /^[\s\d.,+-]*$/,
  transform: /^[\s\w.,()+-]*$/,
  fill: FARVE,
  stroke: FARVE,
  'stroke-linecap': ORD,
  'stroke-linejoin': ORD,
  display: ORD,
  ...Object.fromEntries(TALATTRIBUTTER.map(navn => [navn, TAL]))
};
const NOEDVENDIGE_DELE = ['krop', 'hoved'];

function talpar(vaerdi, ellers) {
  const tal = String(vaerdi || '')
    .trim()
    .split(/[\s,]+/)
    .map(Number);
  return tal.length === 2 && tal.every(Number.isFinite) ? tal : ellers;
}

function laesSvg(tekst) {
  const kilde = tekst.match(/<svg[\s\S]*<\/svg>/)?.[0];
  if (!kilde || kilde.length > MAKS_TEGNING) throw new Error('Ingen brugbar tegning');
  const medNavnerum = kilde.includes('xmlns=') ? kilde : kilde.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
  const dokument = new DOMParser().parseFromString(medNavnerum, 'image/svg+xml');
  if (dokument.querySelector('parsererror')) throw new Error('Tegningen kunne ikke læses');
  return {kilde, rod: udenYdreGruppe(dokument.documentElement)};
}

/* Nogle tegninger har alle dele samlet i én gruppe. Så er det gruppens børn, der er delene. */
function udenYdreGruppe(rod) {
  const eneste = rod.children.length === 1 ? rod.firstElementChild : null;
  return eneste?.localName === 'g' && !eneste.hasAttribute('data-drejepunkt') ? eneste : rod;
}

/* Skriver formerne om fra bunden. Id'er får figurens nøgle foran, så to figurer kan stå på samme scene. */
class Renskriver {
  constructor(vinkel, noegle) {
    this.vinkel = vinkel;
    this.noegle = noegle;
    this.klip = '';
  }

  skriv(element) {
    if (!LOVLIGE_FORMER.includes(element.localName)) return '';
    const attributter = [...element.attributes].map(a => this.attribut(a)).join('');
    const renskrevet = `<${element.localName}${attributter}>${this.skrivAlle(element.children)}</${element.localName}>`;
    if (element.localName !== 'clipPath') return renskrevet;
    this.klip += renskrevet;
    return '';
  }

  skrivAlle(elementer) {
    return [...elementer].map(element => this.skriv(element)).join('');
  }

  attribut({name, value}) {
    if (name === 'id') return ` id="${this.nytId(value)}"`;
    if (name === 'clip-path') {
      const id = value.match(/^url\(#([\w-]+)\)$/)?.[1];
      return id ? ` clip-path="url(#${this.nytId(id)})"` : '';
    }
    const lovlig = Object.hasOwn(LOVLIGE_ATTRIBUTTER, name) && LOVLIGE_ATTRIBUTTER[name].test(value);
    return lovlig ? ` ${name}="${value}"` : '';
  }

  nytId(id) {
    const vinkeldel = id.startsWith(this.vinkel + '-') ? '' : this.vinkel + '_';
    return `${this.noegle}_${vinkeldel}${id.replace(/[^\w-]/g, '')}`;
  }
}

function findDele(rod, vinkel) {
  const krop = `${vinkel}-krop`;
  const dele = [...rod.children]
    .filter(el => el.localName === 'g' && el.id.startsWith(vinkel + '-'))
    .map((el, lag) => ({
      id: el.id,
      lag,
      forælder: el.id === krop ? null : krop,
      drejepunkt: talpar(el.getAttribute('data-drejepunkt'), [200, 250]),
      rotation: talpar(el.getAttribute('data-rotation'), [-10, 10]).sort((a, b) => a - b)
    }));
  if (!NOEDVENDIGE_DELE.every(navn => dele.some(del => del.id === `${vinkel}-${navn}`))) throw new Error('Krop eller hoved mangler');
  return dele;
}

export function rensTegning(tekst, vinkel, noegle) {
  const {kilde, rod} = laesSvg(tekst),
    dele = findDele(rod, vinkel),
    renskriver = new Renskriver(vinkel, noegle);
  const tegning = renskriver.skrivAlle(rod.children);
  return {tegning, klip: renskriver.klip, dele, kilde};
}
