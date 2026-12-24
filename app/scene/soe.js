import {gentag, glat} from '../regning.js';

export const JORD_Y = 520;
const SOE = {fra: 740, til: 1460};
const BRO = {fra: 680, til: 1520, hoejde: 78};
const SOE_DYBDE = 135,
  SKRAENT = 130,
  SKRAENT_START = 40,
  BRED = 90;

const vand = (top, farve) => {
  const {fra, til} = SOE;
  return `<path d="M${fra - 46} 720C${fra - 70} 640 ${fra - 30} ${top + 40} ${fra + 20} ${top}Q${(fra + til) / 2} ${top - 16} ${til - 20} ${top}C${til + 30} ${top + 40} ${til + 70} 640 ${til + 46} 720Z" fill="${farve}"/>`;
};
const boelger = y =>
  gentag(
    6,
    i =>
      `<path d="M${SOE.fra + 70 + i * 100} ${y + (i % 3) * 22}q14-9 28 0t28 0" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".7"/>`
  );

export const brohoejde = x => {
  const andel = (x - BRO.fra) / (BRO.til - BRO.fra);
  return andel <= 0 || andel >= 1 ? 0 : -BRO.hoejde * Math.sin(andel * Math.PI);
};
const brolinje = dy =>
  gentag(29, i => {
    const x = BRO.fra + i * 30;
    return `${i ? 'L' : 'M'}${x} ${JORD_Y + brohoejde(x) + dy}`;
  });
const gelaender = (dy, skala) => {
  const stolper = gentag(8, i => {
    const x = BRO.fra + 30 + i * 111;
    return `<path d="M${x} ${JORD_Y + brohoejde(x) + dy}v${-66 * skala}" stroke-width="${10 * skala}"/>`;
  });
  return `<g stroke="#5E3A20" stroke-linecap="round" fill="none"><path d="${brolinje(dy - 62 * skala)}" stroke-width="${9 * skala}" stroke="#A9713F"/>${stolper}</g>`;
};
const brodaek = () => {
  const planker = gentag(27, i => {
    const x = BRO.fra + 30 + i * 30;
    return `<path d="M${x} ${JORD_Y + brohoejde(x) - 11}v26" stroke="#8A5A34" stroke-width="3"/>`;
  });
  return `<path d="${brolinje(6)}" fill="none" stroke="#5E3A20" stroke-width="40"/><path d="${brolinje(2)}" fill="none" stroke="#C08A4E" stroke-width="28"/>${planker}`;
};

export const erVedSoen = x => x > SOE.fra - BRED && x < SOE.til + BRED;
export const soeBagFigurerne = bro => vand(440, '#5DB9E3') + boelger(470) + (bro ? gelaender(-16, 0.85) + brodaek() : '');
export const soeForanFigurerne = bro => (bro ? gelaender(24, 1) : vand(506, '#4AAADA') + boelger(540));
export const soebund = x => SOE_DYBDE * glat((x - SOE.fra + SKRAENT_START) / SKRAENT) * glat((SOE.til + SKRAENT_START - x) / SKRAENT);
