/* En kraft er en farveskala og nogle partikler, så den virker på alle figurer, uden at de tegnes om. */
import {bland} from '../regning.js';
import {ingenPartikler, isPartikler, lavaPartikler, lynPartikler, magiPartikler} from './partikler.js';

const paaJorden = () => 0;

export const KRAEFTER = {
  lava: {
    skala: ['#2A1210', '#4B201A', '#8A2F14', '#FF9A1F', '#FFE27A'],
    streg: '#FF7A1A',
    synlighed: 1,
    partikler: lavaPartikler,
    svaev: paaJorden,
    hjemsted: 'vulkan'
  },
  is: {skala: ['#2F73AC', '#5FAEDC', '#9BD6F2', '#D3F0FC', '#FFFFFF'], streg: '#1C4B78', synlighed: 1, partikler: isPartikler, svaev: paaJorden},
  lyn: {skala: ['#15183F', '#2C3180', '#4F4BC0', '#A69BFF', '#FFF3A0'], streg: '#FFE045', synlighed: 1, partikler: lynPartikler, svaev: paaJorden},
  spoegelse: {
    skala: ['#8FA9C9', '#B4CAE3', '#D3E3F4', '#ECF4FF', '#FFFFFF'],
    streg: '#5E7BA6',
    synlighed: 0.72,
    partikler: ingenPartikler,
    svaev: tid => 22 + 9 * Math.sin(tid * 2.6)
  },
  magi: {skala: ['#4B1F78', '#7C3AAE', '#B95AD0', '#F29ADF', '#FFE6FB'], streg: '#2F1052', synlighed: 1, partikler: magiPartikler, svaev: paaJorden}
};
const MOERK_STREG = 0.28;
const erFarve = vaerdi => vaerdi?.startsWith('#');

function hexTilRgb(hex) {
  const cifre = hex.length === 4 ? [...hex.slice(1)].map(c => c + c).join('') : hex.slice(1, 7);
  return [0, 2, 4].map(i => parseInt(cifre.slice(i, i + 2), 16));
}
function lysstyrke(hex) {
  const [r, g, b] = hexTilRgb(hex);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
}

/* Farvens lysstyrke bestemmer, hvor på kraftens skala den havner, så lys og skygge bevares. */
function farveIKraft(hex, {skala}) {
  const plads = lysstyrke(hex) * (skala.length - 1),
    nr = Math.min(skala.length - 2, Math.floor(plads));
  const under = hexTilRgb(skala[nr]),
    over = hexTilRgb(skala[nr + 1]);
  return `rgb(${under.map((kanal, k) => Math.round(bland(kanal, over[k], plads - nr))).join(',')})`;
}

export const fyldIKraft = (farve, kraft) => (kraft && erFarve(farve) ? farveIKraft(farve, kraft) : '');
export function stregIKraft(farve, kraft) {
  if (!kraft || !erFarve(farve)) return '';
  return lysstyrke(farve) < MOERK_STREG ? kraft.streg : farveIKraft(farve, kraft);
}
