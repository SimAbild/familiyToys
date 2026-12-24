import {FIGURER} from '../figur/figurer.js';
import {KRAEFTER} from '../kraft/kraefter.js';
import {STEDER, TIDER} from '../scene/steder.js';
import {TING} from '../scene/ting.js';
import {HANDLINGER} from './handlinger.js';
import {liste, plads, tekst, valg} from './rensning.js';

const MAKS_TRIN = 16,
  MAKS_TITEL = 40,
  MAKS_TING = 4;
const enAfHver = (elementer, felt) => elementer.filter((element, nr) => elementer.findIndex(x => x?.[felt] === element[felt]) === nr);

const rensFigur = ({navn, start, vender, kraft}) => ({
  navn,
  start: plads(start, -2),
  vender: valg(vender, ['venstre', 'hoejre'], 'hoejre'),
  kraft: valg(kraft, Object.keys(KRAEFTER), null)
});

function rensHandling(raa, navne, ting) {
  const type = Object.hasOwn(HANDLINGER, raa?.goer) && HANDLINGER[raa.goer];
  if (!type || type.kunIntern || !navne.includes(raa.hvem)) return null;
  const felter = type.rens(raa, {andre: navne.filter(n => n !== raa.hvem), ting});
  return felter && {hvem: raa.hvem, goer: raa.goer, ...felter};
}

function rensTrin(raat, navne, ting) {
  const handlinger = (Array.isArray(raat) ? raat : [raat]).map(h => rensHandling(h, navne, ting)).filter(Boolean);
  return enAfHver(handlinger, 'hvem');
}

/* Beholder kun det, motoren kender, uanset om manuskriptet kommer fra kort, Claude eller en gemt film. */
export function rensManuskript(raa) {
  const figurer = enAfHver(
      liste(raa?.figurer).filter(f => FIGURER[f?.navn]),
      'navn'
    ).map(rensFigur),
    navne = figurer.map(f => f.navn);
  const ting = liste(raa?.ting)
    .filter(t => TING[t?.type])
    .slice(0, MAKS_TING)
    .map(t => ({type: t.type, plads: plads(t.plads, 5)}));
  const trin = liste(raa?.trin)
    .slice(0, MAKS_TRIN)
    .map(t => rensTrin(t, navne, ting))
    .filter(t => t.length);
  if (!figurer.length || !trin.length) throw new Error('Manuskriptet var tomt');
  return {
    titel: tekst(raa.titel, MAKS_TITEL) || 'Uden titel',
    sted: valg(raa.sted, Object.keys(STEDER), 'eng'),
    tid: valg(raa.tid, Object.keys(TIDER), 'dag'),
    bro: raa.bro !== false,
    figurer,
    ting,
    trin
  };
}
