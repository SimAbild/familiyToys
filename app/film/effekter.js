import {FULD_CIRKEL, gentag, glat} from '../regning.js';
import {JORD_Y} from '../scene/soe.js';

const SKRIFT =
  'font-family="\'Baloo 2\',system-ui,sans-serif" font-weight="700" fill="#fff" stroke="#22301F" stroke-width="8" paint-order="stroke" stroke-linejoin="round"';

/* Små tegn, der stiger op fra en figur, for eksempel "Zzz". */
export function svaevendeTegn({x, ret, tegn}, tid) {
  const andel = (tid * 0.8) % 1;
  return `<text x="${x + ret * 120 + 14 * Math.sin(andel * 6)}" y="${JORD_Y - 290 - andel * 50}" font-size="52" opacity="${1 - andel * 0.7}" ${SKRIFT}>${tegn}</text>`;
}

export function bumsstjerner({x, t}) {
  const stjerner = gentag(8, i => {
    const vinkel = (i / 8) * FULD_CIRKEL,
      radius = 40 + 170 * glat(t / 0.7);
    return `<path transform="translate(${x + radius * Math.cos(vinkel)} ${JORD_Y - 175 + radius * 0.8 * Math.sin(vinkel)}) rotate(${t * 300}) scale(${1.5 - t})" d="M0-22L6-7L22-6L10 5L14 20L0 12L-14 20L-10 5L-22-6L-6-7Z" fill="#FFD95E" stroke="#35190F" stroke-width="3"/>`;
  });
  return stjerner + `<text x="${x}" y="${JORD_Y - 330}" text-anchor="middle" font-size="84" ${SKRIFT}>Bonk!</text>`;
}
