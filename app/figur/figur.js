import {KRAEFTER} from '../kraft/kraefter.js';
import {FIGURER} from './figurer.js';
import {rensTegning} from './tegningsrens.js';
import {VINKLER} from './vinkler.js';

const MAKS_BESKRIVELSE = 120,
  MUNDE = ['lukket', 'aaben', 'glad'];

/* Gemte figurer bygges af deres kilder igen, så de bliver renset, hver gang de hentes. */
export function figurFraKilder({noegle, om, kraft, kilder}) {
  const vinkler = Object.keys(VINKLER).map(vinkel => [vinkel, rensTegning(kilder[vinkel], vinkel, noegle)]);
  const saml = felt => Object.fromEntries(vinkler.map(([vinkel, renset]) => [vinkel, renset[felt]]));
  return {
    noegle,
    om: String(om || 'et stykke legetøj').slice(0, MAKS_BESKRIVELSE),
    kraft: KRAEFTER[kraft] ? kraft : null,
    kilder: saml('kilde'),
    tegning: saml('tegning'),
    klip: saml('klip'),
    rig: {munde: MUNDE, vinkler: Object.fromEntries(vinkler.map(([vinkel, {dele}]) => [vinkel, {dele}]))}
  };
}

/* Et lille billede af figuren. Id'erne får deres eget navn, så de ikke støder sammen med scenens. */
export function miniature(navn, vinkel) {
  const {klip, tegning} = FIGURER[navn],
    forstavelse = `mini_${navn.replace(/\W/g, '')}_${vinkel}_`;
  const indhold = `<defs>${klip[vinkel]}</defs>${tegning[vinkel]}`.replace(/(id="|url\(#)/g, `$1${forstavelse}`);
  return `<svg viewBox="0 20 400 350" aria-hidden="true">${indhold}</svg>`;
}
