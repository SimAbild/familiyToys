/* Handlinger, hvor figuren først går hen til en ting og derefter gør noget ved den. */
import {glat, klemInd} from '../regning.js';
import {GAA_FART, gaaTil} from './gang.js';
import {retningMod} from './pladser.js';
import {valg} from './rensning.js';

const RAEKKEVIDDE = 185,
  SPISETID = 1.8,
  SPARKETID = 1.7;
const standsVed = (figur, x) => x - retningMod(figur, x) * RAEKKEVIDDE;

const medTing = {
  rens: (raa, {ting}) => ({
    ting: valg(
      raa.ting,
      ting.map(t => t.type),
      ''
    )
  }),
  forbered(handling, {figurer, ting}) {
    handling.tingNr = ting.findIndex(t => !t.vaek && t.type === handling.ting);
    if (handling.tingNr < 0) {
      handling.goer = 'hop';
      return;
    }
    handling.tingX = ting[handling.tingNr].x;
    handling.ret = retningMod(figurer[handling.hvem], handling.tingX);
  },
  slut: (figur, {tingX}) => ({x: standsVed(figur, tingX), ret: retningMod(figur, tingX), vinkel: 'side'})
};
const gaaTilTing = (figur, {tingX}, t) => ({...gaaTil(figur, {maalX: standsVed(figur, tingX), fart: GAA_FART}, t), ret: retningMod(figur, tingX)});
const gangtid = (figur, {tingX}) => Math.abs(standsVed(figur, tingX) - figur.x) / GAA_FART;

export const spis = {
  ...medTing,
  varighed: (figur, handling) => gangtid(figur, handling) + SPISETID,
  pose(figur, handling, t) {
    const gang = gaaTilTing(figur, handling, t),
      siden = t - gang.varighed;
    if (siden < 0) return gang;
    return {
      ...gang,
      mund: Math.sin(siden * 18) > 0 ? 'aaben' : 'glad',
      drej: {hoved: 15 * glat(siden * 4) * glat((SPISETID - siden) * 4), hale: 14 * Math.sin(siden * 7)}
    };
  },
  ting: (ting, handling, t) => ({...ting, vaek: t > handling.varighed - 0.8})
};

export const spark = {
  ...medTing,
  varighed: (figur, handling) => gangtid(figur, handling) + SPARKETID,
  pose(figur, handling, t) {
    const gang = gaaTilTing(figur, handling, t),
      siden = t - gang.varighed;
    if (siden < 0) return gang;
    return {...gang, mund: 'glad', drej: {'forben-naer': -28 * Math.sin(klemInd(siden / 0.45, 0, 1) * Math.PI), hoved: -6 * glat(siden * 5)}};
  },
  ting(ting, {tingX, ret, varighed}, t) {
    const andel = klemInd((t - varighed + 1.45) / 1.3, 0, 1);
    return {...ting, x: tingX + ret * 480 * andel, hop: 190 * Math.sin(andel * Math.PI), drej: ret * 720 * andel};
  }
};
