import {FULD_CIRKEL, klemInd} from '../regning.js';
import {retningMod} from './pladser.js';

export const GAA_FART = 230,
  LOEB_FART = 430;
const SKRIDT = 143,
  STARTTID = 0.15,
  STOPTID = 0.2;

/* Benene følger afstanden og ikke tiden, så fødderne ikke glider. */
export function gangbevaegelse(afstand, styrke) {
  const fase = (afstand / SKRIDT) * FULD_CIRKEL,
    benudsving = 24 * styrke,
    {sin} = Math;
  return {
    vinkel: 'side',
    gaar: styrke * Math.abs(sin(fase)),
    hop: 4 * styrke * Math.abs(sin(fase)),
    drej: {
      'forben-naer': benudsving * sin(fase),
      'bagben-fjern': benudsving * sin(fase + 0.4),
      'forben-fjern': -benudsving * sin(fase),
      'bagben-naer': -benudsving * sin(fase + 0.4),
      hoved: 3 * sin(2 * fase) * styrke,
      hudfold: 6 * sin(2 * fase - 1) * styrke,
      hale: 12 * sin(fase * 0.8),
      krop: 1.2 * sin(2 * fase) * styrke
    }
  };
}

export function gaaTil(figur, {maalX, fart}, t) {
  const laengde = Math.abs(maalX - figur.x),
    varighed = laengde / fart,
    ret = retningMod(figur, maalX);
  const afstand = Math.min(laengde, Math.max(0, t) * fart);
  const styrke = klemInd(Math.min(t / STARTTID, (varighed - t) / STOPTID), 0, 1);
  return {...gangbevaegelse(afstand, styrke), x: figur.x + ret * afstand, ret, varighed};
}
