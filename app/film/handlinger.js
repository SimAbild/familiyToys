/* Alle handlinger, en figur kan udføre. Hver handling kender selv sine regler:
   rens      hvilke felter den bruger fra manuskriptet (null: handlingen kan ikke bruges)
   forbered  det, der kræver kendskab til de andre figurer og tingene
   varighed  sekunder
   pose      figurens udseende efter t sekunder
   slut      det, der er ændret ved figuren bagefter
   ting      hvad der sker med den ting, handlingen bruger
   bums      sammenstødet, mens det kan ses */
import {FULD_CIRKEL, glat, klemInd} from '../regning.js';
import {KRAEFTER} from '../kraft/kraefter.js';
import {GAA_FART, LOEB_FART, gaaTil} from './gang.js';
import {pladsTilX, retningFraOrd, retningMod, xTilPlads} from './pladser.js';
import {plads, tekst, valg} from './rensning.js';
import {ramt, stoed} from './stoed.js';
import {spark, spis} from './tinghandlinger.js';

const MAKS_REPLIK = 70,
  TEGN_PR_SEKUND = 15,
  AFSTAND_TIL_VEN = 2;
const STANDARD = {rens: () => ({}), forbered: () => {}, slut: () => ({}), bums: () => null};
const talevinkel = figur => (figur.vinkel === 'forfra' ? 'forfra' : 'skraat');

const gaaMed = fart => ({
  rens: (raa, {andre}) => (andre.includes(raa.til_figur) ? {til_figur: raa.til_figur} : {til: plads(raa.til, 5)}),
  forbered(handling, {figurer}) {
    const ven = figurer[handling.til_figur];
    if (ven) handling.til = xTilPlads(ven.x) - (Math.sign(ven.x - figurer[handling.hvem].x) || 1) * AFSTAND_TIL_VEN;
  },
  varighed: (figur, {til}) => Math.max(0.3, Math.abs(pladsTilX(til) - figur.x) / fart),
  pose: (figur, {til}, t) => ({mund: 'glad', ...gaaTil(figur, {maalX: pladsTilX(til), fart}, t)}),
  slut: (figur, {til}) => ({x: pladsTilX(til), ret: retningMod(figur, pladsTilX(til)), vinkel: 'side'})
});

const vent = {varighed: () => 1, pose: () => ({})};

const vendt = (figur, {mod}) => ({os: {vinkel: 'forfra'}, vaek: {vinkel: 'bagfra'}})[mod] ?? {vinkel: 'side', ret: retningFraOrd(mod)};
const vend = {
  rens: raa => ({mod: valg(raa.mod, ['os', 'venstre', 'hoejre', 'vaek'], 'os')}),
  varighed: () => 0.6,
  pose: vendt,
  slut: vendt
};

const sig = {
  rens(raa) {
    const replik = tekst(raa.replik, MAKS_REPLIK);
    return replik ? {replik} : null;
  },
  varighed: (figur, {replik}) => 1.3 + replik.length / 14,
  pose(figur, {replik}, t) {
    const taler = t < replik.length / TEGN_PR_SEKUND + 0.1;
    const mundenErAaben = taler && Math.sin(t * 21) > -0.1;
    return {
      vinkel: talevinkel(figur),
      replik: replik.slice(0, Math.ceil(t * TEGN_PR_SEKUND)),
      heleReplikken: replik,
      mund: mundenErAaben ? 'aaben' : taler ? 'lukket' : 'glad',
      drej: {hoved: taler ? 5 * Math.sin(t * 5) : 0, hudfold: 5 * Math.sin(t * 5 - 1), hale: 8 * Math.sin(t * 3)}
    };
  },
  slut: figur => ({vinkel: talevinkel(figur)})
};

const hop = {
  varighed: () => 1.5,
  pose(figur, {varighed}, t) {
    const udsving = Math.sin((t / varighed) * FULD_CIRKEL);
    return {hop: 75 * Math.abs(udsving), klem: 0.07 * (1 - Math.min(1, Math.abs(udsving) * 3)), mund: 'glad', drej: {hoved: 6 * udsving, hale: 20 * udsving}};
  }
};

const DANSETRIN = ['forfra', 'skraat', 'forfra', 'bagfra'];
const dans = {
  varighed: () => 3.2,
  pose(figur, handling, t) {
    const sving = Math.sin(t * 7.85);
    return {
      vinkel: DANSETRIN[Math.floor(t / 0.8) % DANSETRIN.length],
      hop: 26 * Math.abs(sving),
      haeld: 7 * sving,
      mund: 'glad',
      tegn: '♪',
      drej: {hoved: 9 * sving, hale: 22 * sving, krop: 4 * sving}
    };
  },
  slut: () => ({vinkel: 'forfra'})
};

const sov = {
  varighed: () => 3,
  pose(figur, handling, t) {
    const aandedrag = Math.sin(t * 2.4);
    return {vinkel: 'side', oejne: 'lukket', mund: 'lukket', tegn: 'Zzz', drej: {hoved: 11 + 3 * aandedrag, hudfold: 3 * aandedrag}};
  },
  slut: () => ({vinkel: 'side'})
};

const bange = {
  varighed: () => 1.6,
  pose: (figur, handling, t) => ({vinkel: talevinkel(figur), ryst: 5 * Math.sin(t * 48), mund: 'aaben', tegn: '!', drej: {hoved: 3 * Math.sin(t * 40)}}),
  slut: figur => ({vinkel: talevinkel(figur)})
};

const FORVANDLES = 0.9;
const nyKraft = ({til}) => (til === 'normal' ? null : til);
const forvandl = {
  rens: raa => ({til: valg(raa.til, [...Object.keys(KRAEFTER), 'normal'], 'magi')}),
  varighed: () => 2,
  pose(figur, handling, t) {
    const foer = {kraft: figur.kraft, ryst: 9 * t * Math.sin(t * 55), klem: -0.12 * glat(t / FORVANDLES), hop: 0, mund: 'aaben'};
    const efter = {
      kraft: nyKraft(handling),
      ryst: 0,
      klem: 0.1 * Math.sin((t - FORVANDLES) * 14) * Math.max(0, 1.5 - t),
      hop: t > FORVANDLES ? 34 * Math.sin(klemInd((t - FORVANDLES) / 0.7, 0, 1) * Math.PI) : 0,
      mund: 'glad'
    };
    return {vinkel: talevinkel(figur), ...(t < FORVANDLES ? foer : efter), glimt: t > 0.75 && t < 1.5 ? (t - 0.75) / 0.75 : null};
  },
  slut: (figur, handling) => ({kraft: nyKraft(handling), vinkel: talevinkel(figur)})
};

const fald = {
  varighed: () => 2.4,
  pose(figur, handling, t) {
    const nede = glat(t / 0.4) - glat((t - 1.8) / 0.5),
      spark = 24 * Math.sin(t * 16) * nede;
    return {
      vinkel: 'side',
      rul: 180 * nede,
      mund: nede > 0.3 ? 'aaben' : 'lukket',
      hop: 40 * Math.sin(klemInd(t / 0.4, 0, 1) * Math.PI),
      drej: {'forben-naer': spark, 'bagben-fjern': spark, 'forben-fjern': -spark, 'bagben-naer': -spark}
    };
  },
  slut: () => ({vinkel: 'side'})
};

const gaaVaek = {
  varighed: () => 4,
  pose(figur, {varighed}, t) {
    const fase = t * 1.5 * FULD_CIRKEL,
      sving = Math.sin(fase),
      hoejreLoeft = Math.max(0, sving),
      venstreLoeft = Math.max(0, -sving);
    return {
      vinkel: 'bagfra',
      dybde: 1 - Math.pow(1 - t / varighed, 1.35),
      loeft: {'bagben-venstre': -13 * hoejreLoeft, 'bagben-hoejre': -13 * venstreLoeft, 'forben-venstre': -9 * venstreLoeft, 'forben-hoejre': -9 * hoejreLoeft},
      drej: {krop: 3 * sving, hoved: 4 * sving, hale: 20 * Math.sin(fase * 0.7)}
    };
  },
  slut: () => ({vaek: true})
};

const ALLE = {
  gaa: gaaMed(GAA_FART),
  loeb: gaaMed(LOEB_FART),
  vent,
  vend,
  sig,
  hop,
  dans,
  sov,
  bange,
  forvandl,
  fald,
  gaa_vaek: gaaVaek,
  spis,
  spark,
  stoed,
  ramt
};
export const HANDLINGER = Object.fromEntries(Object.entries(ALLE).map(([navn, handling]) => [navn, {...STANDARD, ...handling}]));
