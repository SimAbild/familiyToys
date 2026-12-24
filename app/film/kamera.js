import {klemInd} from '../regning.js';
import {tilstand} from './tilstand.js';

const MIDTEN = {x: 1000, zoom: 1},
  FOERSTE_X = 60,
  SIDSTE_X = 2140,
  KAN_VISES_SAMLET = 800;
const PROEVER = 10,
  PROEVEAFSTAND = 0.09;

function udstraekning(figurer) {
  const x = figurer.map(([, figur]) => klemInd(figur.x, FOERSTE_X, SIDSTE_X));
  return [Math.min(...x), Math.max(...x)];
}

/* Står figurerne for langt fra hinanden, følger kameraet dem, der gør noget. */
function kameraVed(film, tid) {
  const {figurer, trin} = tilstand(film, Math.max(0, tid)),
    synlige = Object.entries(figurer).filter(([, figur]) => !figur.vaek);
  if (!synlige.length) return MIDTEN;
  const aktive = synlige.filter(([navn]) => trin.handlinger.some(h => h.hvem === navn));
  let [venstre, hoejre] = udstraekning(synlige);
  if (hoejre - venstre > KAN_VISES_SAMLET && aktive.length) [venstre, hoejre] = udstraekning(aktive);
  return {x: klemInd((venstre + hoejre) / 2, 330, 1870), zoom: klemInd(790 / (hoejre - venstre + 470), 0.6, 1.12)};
}

/* Gennemsnittet af de sidste øjeblikke gør kameraets bevægelser bløde. */
export function bloedtKamera(film, tid) {
  const proever = Array.from({length: PROEVER}, (_, i) => kameraVed(film, tid - i * PROEVEAFSTAND));
  const gennemsnit = felt => proever.reduce((sum, kamera) => sum + kamera[felt], 0) / PROEVER;
  return {x: gennemsnit('x'), zoom: gennemsnit('zoom')};
}
