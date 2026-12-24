import {FIGURER} from '../figur/figurer.js';
import {KRAEFTER} from '../kraft/kraefter.js';
import {Kraftlag} from '../kraft/kraftlag.js';
import {bland, klemInd} from '../regning.js';
import {jordhoejde} from '../scene/landskab.js';
import {JORD_Y} from '../scene/soe.js';

const HORISONT_Y = 408,
  MINDSTE_STOERRELSE = 0.22,
  SKYGGE_FORSVINDER = 30,
  HOP_UDEN_BEN = 26,
  BLINK_HVERT = 2.7,
  BLINK_VARER = 0.12;
const synlig = ja => (ja ? '' : 'none');

/* Viser én figur på scenen. Kender figurens tegninger, led, øjne og munde. */
export class Figurtegner {
  static opmaerkning(navn) {
    const {noegle, tegning} = FIGURER[navn];
    const vinkler = Object.entries(tegning)
      .map(([vinkel, svg]) => `<g class="vinkel" id="${noegle}_${vinkel}">${svg}</g>`)
      .join('');
    return `<g id="fig_${noegle}"><ellipse class="skygge" cx="200" cy="361" rx="135" ry="12" fill="#1F3A22" opacity=".28"/><g class="krop"><g class="kraft-bag"></g>${vinkler}<g class="kraft-foran"></g></g></g>`;
  }

  constructor(svg, navn) {
    const {noegle, rig} = FIGURER[navn],
      find = id => svg.querySelector('#' + CSS.escape(id));
    this.element = find('fig_' + noegle);
    this.skygge = this.element.querySelector('.skygge');
    this.krop = this.element.querySelector('.krop');
    this.vinkler = Object.fromEntries(
      Object.entries(rig.vinkler).map(([vinkel, {dele}]) => [
        vinkel,
        {
          element: find(`${noegle}_${vinkel}`),
          dele: dele.map(del => ({...del, navn: del.id.slice(vinkel.length + 1), element: find(`${noegle}_${del.id}`)})),
          munde: rig.munde.map(mund => ({mund, element: find(`${noegle}_${vinkel}-mund-${mund}`)})).filter(m => m.element)
        }
      ])
    );
    this.oejne = [...svg.querySelectorAll(`[id^="${noegle}_"][id*="-oeje"]:not([id$="-pupil"])`)];
    for (const oeje of this.oejne) Object.assign(oeje.style, {transformBox: 'fill-box', transformOrigin: 'center'});
    this.harBen = this.vinkler.side.dele.some(del => del.navn.includes('ben-'));
    this.blinkForskydning = navn.length * 0.4;
    this.kraftlag = new Kraftlag(this.element);
  }

  tegn(figur, manuskript, tid) {
    this.element.style.display = synlig(!figur.vaek);
    if (figur.vaek) return;
    this.placer(figur, jordhoejde(figur.x, manuskript));
    this.bevaegKrop(figur, tid);
    this.visVinkel(figur, tid);
    this.kraftlag.vis(figur, this.vinkler[figur.vinkel].dele.find(del => del.navn === 'krop').element, tid);
    this.blink(figur, tid);
  }

  placer({x, ryst, dybde, vinkel, ret}, hoejde) {
    const y = bland(JORD_Y + hoejde, HORISONT_Y, dybde),
      stoerrelse = bland(1, MINDSTE_STOERRELSE, dybde);
    const spejling = vinkel === 'side' || vinkel === 'skraat' ? ret : 1;
    this.element.setAttribute('transform', `translate(${x + ryst} ${y}) scale(${stoerrelse * spejling} ${stoerrelse}) translate(-200 -360)`);
    this.skygge.style.display = synlig(hoejde <= SKYGGE_FORSVINDER);
  }

  bevaegKrop({hop, gaar = 0, rul, haeld, klem, kraft}, tid) {
    const svaev = KRAEFTER[kraft]?.svaev(tid) ?? 0,
      skridthop = this.harBen ? 0 : HOP_UDEN_BEN * gaar;
    this.krop.setAttribute(
      'transform',
      `translate(0 ${-hop - svaev - skridthop}) rotate(${-rul} 200 224) rotate(${haeld} 200 360) translate(200 360) scale(${1 - klem} ${1 + klem * 0.5}) translate(-200 -360)`
    );
  }

  visVinkel(figur, tid) {
    for (const [navn, {element}] of Object.entries(this.vinkler)) element.style.display = synlig(navn === figur.vinkel);
    const {dele, munde} = this.vinkler[figur.vinkel];
    for (const del of dele) {
      const overdel = dele.find(d => d.id === del.forælder);
      del.element.setAttribute('transform', (overdel ? this.drejning(overdel, figur, tid) + ' ' : '') + this.drejning(del, figur, tid));
    }
    for (const {mund, element} of munde) element.setAttribute('display', mund === figur.mund ? 'inline' : 'none');
  }

  drejning({navn, rotation: [mindst, hoejst], drejepunkt}, {drej, loeft}, tid) {
    const oensket = navn.startsWith('vinge') ? 26 * Math.sin(tid * 9) : drej[navn] || 0;
    return `translate(0 ${loeft[navn] || 0}) rotate(${klemInd(oensket, mindst, hoejst)} ${drejepunkt})`;
  }

  blink({oejne}, tid) {
    const lukkede = oejne === 'lukket' || (tid + this.blinkForskydning) % BLINK_HVERT < BLINK_VARER;
    for (const oeje of this.oejne) oeje.style.transform = lukkede ? 'scaleY(.12)' : '';
  }
}
