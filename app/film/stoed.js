/* Et stød kræver to figurer. Mødested og tidspunkt regnes ud for dem begge, før filmen spilles. */
import {bland, glat} from '../regning.js';
import {gangbevaegelse} from './gang.js';
import {retningMod} from './pladser.js';
import {valg} from './rensning.js';

const STOED_FART = 560,
  KROPSAFSTAND = 350,
  TILLOEB = 0.6,
  BUMS_VARER = 0.7;
const TILBAGE_ALENE = 30,
  TILBAGE_BEGGE = 110,
  SKUBBES = 150;

function planlaegModstoed(handling, modstoed, [a, b]) {
  const ret = retningMod(a, b.x),
    midt = (a.x + b.x) / 2,
    halvKrop = KROPSAFSTAND / 2;
  const loeb = Math.max(0, Math.abs(b.x - a.x) - KROPSAFSTAND) / 2,
    bumsTid = TILLOEB + Math.max(0.25, loeb / STOED_FART);
  const kontaktX = midt - ret * halvKrop,
    bumsX = kontaktX + ret * halvKrop;
  Object.assign(handling, {ret, bumsTid, bumsX, kontaktX, slutX: kontaktX - ret * TILBAGE_BEGGE});
  Object.assign(modstoed, {ret: -ret, bumsTid, bumsX, kontaktX: midt + ret * halvKrop, slutX: midt + ret * (halvKrop + TILBAGE_BEGGE)});
}

/* Den, der bliver ramt, kan ikke gøre andet imens, så figurens egen handling udgår. */
function planlaegPaakoersel(handling, handlinger, [a, b]) {
  const ret = retningMod(a, b.x),
    loeb = Math.max(0, Math.abs(b.x - a.x) - KROPSAFSTAND),
    bumsTid = TILLOEB + Math.max(0.25, loeb / STOED_FART);
  const kontaktX = b.x - ret * KROPSAFSTAND;
  Object.assign(handling, {ret, bumsTid, bumsX: kontaktX + (ret * KROPSAFSTAND) / 2, kontaktX, slutX: kontaktX - ret * TILBAGE_ALENE});
  const offeretsNr = handlinger.findIndex(h => h.hvem === handling.mod);
  if (offeretsNr >= 0) handlinger.splice(offeretsNr, 1);
  handlinger.push({hvem: handling.mod, goer: 'ramt', ret: -ret, bumsTid, slutX: b.x + ret * SKUBBES});
}

function tilloebspose(figur, {ret, kontaktX, bumsTid}, t) {
  if (t < TILLOEB) return {vinkel: 'side', ret, mund: 'lukket', drej: {hoved: 13 * glat(t * 3), 'forben-naer': 16 * Math.sin(t * 20)}};
  const x = bland(figur.x, kontaktX, (t - TILLOEB) / (bumsTid - TILLOEB)),
    gang = gangbevaegelse(Math.abs(x - figur.x), 1);
  return {...gang, x, ret, mund: 'lukket', drej: {...gang.drej, hoved: 15}};
}

const slutsted = (figur, {slutX, ret}) => ({x: slutX, ret, vinkel: 'side'});

export const stoed = {
  rens: (raa, {andre}) => (andre.length ? {mod: valg(raa.mod, andre, andre[0])} : {goer: 'fald'}),
  forbered(handling, {figurer, handlinger}) {
    if (handling.bumsTid !== undefined) return;
    const parter = [figurer[handling.hvem], figurer[handling.mod]],
      modstoed = handlinger.find(h => h.hvem === handling.mod && h.goer === 'stoed');
    if (modstoed) planlaegModstoed(handling, modstoed, parter);
    else planlaegPaakoersel(handling, handlinger, parter);
  },
  varighed: (figur, {bumsTid}) => bumsTid + 1.3,
  pose(figur, handling, t) {
    const {ret, kontaktX, slutX, bumsTid} = handling;
    if (t < bumsTid) return tilloebspose(figur, handling, t);
    const siden = t - bumsTid,
      andel = glat(siden / 0.5);
    return {
      vinkel: 'side',
      ret,
      x: bland(kontaktX, slutX, andel),
      hop: 42 * Math.sin(andel * Math.PI),
      mund: 'aaben',
      oejne: siden < 0.5 ? 'lukket' : null,
      drej: {hoved: -12 * (1 - glat((siden - 0.5) / 0.6))}
    };
  },
  slut: slutsted,
  bums: ({bumsX, bumsTid}, t) => (t > bumsTid && t < bumsTid + BUMS_VARER ? {x: bumsX, t: t - bumsTid} : null)
};

/* Opstår kun af et stød og kan ikke skrives i et manuskript. Posen holdes, til hele trinnet er slut. */
export const ramt = {
  kunIntern: true,
  holderPosen: true,
  varighed: () => 0,
  pose(figur, {ret, slutX, bumsTid}, t) {
    const siden = t - bumsTid;
    if (siden < 0) return {ret, vinkel: 'side'};
    const andel = glat(siden / 0.5);
    return {
      vinkel: 'side',
      ret,
      x: bland(figur.x, slutX, andel),
      rul: 180 * (andel - glat((siden - 0.8) / 0.4)),
      hop: 60 * Math.sin(andel * Math.PI),
      mund: 'aaben'
    };
  },
  slut: slutsted
};
