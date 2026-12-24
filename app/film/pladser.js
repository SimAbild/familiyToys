/* Manuskripter bruger pladser (0-10 er synlige). Motoren regner i scenens x-koordinater. */
const PLADS_NUL = 200,
  PLADS_BREDDE = 180;

export const pladsTilX = plads => PLADS_NUL + plads * PLADS_BREDDE;
export const xTilPlads = x => (x - PLADS_NUL) / PLADS_BREDDE;
export const retningFraOrd = ord => (ord === 'venstre' ? -1 : 1);

/* Står figuren allerede på stedet, beholder den sin retning. */
export const retningMod = (figur, x) => Math.sign(x - figur.x) || figur.ret;
