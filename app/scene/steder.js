import {hegn, lade, vulkan} from './kulisser.js';

const SPREDTE_TRAEER = {antal: 17, afstand: 150, granHver: 3};
const TAET_SKOV = {antal: 34, afstand: 76, granHver: 2};
const INGEN_TRAEER = {antal: 0, afstand: 0, granHver: 1};
const ENGFARVER = {fjern: '#A9D9C0', bakke: '#83C481', jord: '#86C95F', graes: ['#3F8F45', '#4D9F4C']};

/* Et sted beskriver sig selv. "bjerg" og "bygninger" er kulisser, som kun nogle steder har. */
export const STEDER = {
  eng: {navn: 'Engen', ...ENGFARVER, traeer: SPREDTE_TRAEER, blomster: true},
  soe: {navn: 'Søen', ...ENGFARVER, traeer: SPREDTE_TRAEER, blomster: true, harSoe: true},
  gaard: {
    navn: 'Gården',
    fjern: '#C9DDA0',
    bakke: '#A5CB72',
    jord: '#93C85C',
    graes: ['#4C8F3C', '#5BA047'],
    traeer: SPREDTE_TRAEER,
    blomster: true,
    bygninger: () => hegn(-60, 28) + lade(560)
  },
  skov: {navn: 'Skoven', fjern: '#7DB893', bakke: '#5E9E6B', jord: '#6DAE55', graes: ['#2F7A3D', '#3B8A45'], traeer: TAET_SKOV, blomster: true},
  sne: {navn: 'Sneen', fjern: '#C7DDEB', bakke: '#DCEBF4', jord: '#F5FAFD', graes: ['#C3DAE8', '#D3E5F0'], traeer: SPREDTE_TRAEER, harSne: true},
  vulkan: {
    navn: 'Vulkanen',
    fjern: '#7A5360',
    bakke: '#5A3E4A',
    jord: '#745A54',
    graes: ['#3B2A31', '#4C363D'],
    traeer: INGEN_TRAEER,
    daghimmel: ['#C9583F', '#F7C98F'],
    bjerg: () => vulkan(560)
  }
};

export const TIDER = {
  dag: {navn: 'Dag', himmel: ['#7CCBEF', '#DDF3F2'], sol: '#FFD95E', moerke: 0},
  aften: {navn: 'Aften', himmel: ['#F08A5D', '#FFE0A3'], sol: '#FFF0B0', moerke: 0.12},
  nat: {navn: 'Nat', himmel: ['#14214D', '#3C5A92'], sol: '#F6F1D3', moerke: 0.32, erNat: true}
};
