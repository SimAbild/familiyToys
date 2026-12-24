/* Data fra Claude og fra gemte film er tekst udefra. Her bliver den til værdier, motoren kan stole på. */
import {klemInd} from '../regning.js';

const FOERSTE_PLADS = -3,
  SIDSTE_PLADS = 13;

export const valg = (vaerdi, tilladte, ellers) => (tilladte.includes(vaerdi) ? vaerdi : ellers);
export const plads = (vaerdi, ellers) => (Number.isFinite(+vaerdi) && vaerdi !== null ? klemInd(+vaerdi, FOERSTE_PLADS, SIDSTE_PLADS) : ellers);
export const tekst = (vaerdi, maks) =>
  String(vaerdi ?? '')
    .trim()
    .slice(0, maks);
export const liste = vaerdi => (Array.isArray(vaerdi) ? vaerdi : []);
