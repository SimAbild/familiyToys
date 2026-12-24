export const FULD_CIRKEL = Math.PI * 2;

export const klemInd = (vaerdi, mindst, hoejst) => Math.min(hoejst, Math.max(mindst, vaerdi));

export const bland = (fra, til, andel) => fra + (til - fra) * andel;

/* Blød overgang fra 0 til 1. */
export function glat(andel) {
  const p = klemInd(andel, 0, 1);
  return p * p * (3 - 2 * p);
}

export const gentag = (antal, tegnEn) => Array.from({length: antal}, (_, nr) => tegnEn(nr)).join('');
