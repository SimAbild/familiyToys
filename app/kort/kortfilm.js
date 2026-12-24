import {gaa} from '../film/skrivetrin.js';
import {STEDER} from '../scene/steder.js';
import {KORT} from './kort.js';

export const MAKS_KORT = 8;

/* Passer kortet til figurerne og stedet? Gælder også kort, der allerede er lagt, når barnet skifter figur eller sted. */
export const kortPasser = ({antal = 1, kunSted}, {figurer, sted}) => figurer.length >= antal && (!kunSted || kunSted === sted);

export function kortKanBruges(id, historie) {
  const lagte = historie.kort.map(k => k.id);
  if (lagte.length >= MAKS_KORT || lagte.some(lagt => KORT[lagt].sidst)) return false;
  return kortPasser(KORT[id], historie) && !(KORT[id].kunEnGang && lagte.includes(id));
}

/* Hvor figurerne starter, går hen og finder tingene. Ved søen begynder alle på venstre bred. */
function opstilling(sted, alene) {
  if (STEDER[sted].harSoe) {
    return {
      start: alene ? [-2.4] : [-4.6, -2.4],
      pladser: alene ? [1.6] : [-0.4, 2],
      tingplads: overBroen => (overBroen ? 11.4 : alene ? 2.9 : 0.8)
    };
  }
  return {start: alene ? [-2.4] : [-2.4, 12], pladser: alene ? [4] : [3, 7], tingplads: () => (alene ? 6.4 : 5)};
}

export function filmFraKort({figurer, sted, tid, kort}) {
  const {start, pladser, tingplads} = opstilling(sted, figurer.length === 1),
    bronr = kort.findIndex(k => k.id === 'bro');
  const ting = kort.flatMap(({id}, nr) => (KORT[id].ting ? [{type: KORT[id].ting, plads: tingplads(bronr >= 0 && nr > bronr)}] : []));
  return {
    titel: `${figurer.join(' og ')} · ${STEDER[sted].navn}`,
    sted,
    tid,
    bro: true,
    figurer: figurer.map((navn, nr) => ({navn, start: start[nr], vender: start[nr] > pladser[nr] ? 'venstre' : 'hoejre'})),
    ting,
    trin: [figurer.map((navn, nr) => gaa(navn, pladser[nr])), ...kort.flatMap(({id, hvem}) => KORT[id].trin({hvem, alle: figurer}))]
  };
}
