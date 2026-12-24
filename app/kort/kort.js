/* Billedkort: hvert kort er en lille stump film, så børn kan lave en historie uden at skrive og uden AI.
   Et kort kan kræve et antal figurer (antal), et sted (kunSted), en ting (ting), være sidst eller kun bruges én gang. */
import {gaa, goer, sig} from '../film/skrivetrin.js';
import {flamme} from '../kraft/partikler.js';
import {TING} from '../scene/ting.js';
import {tegneikon, tekstikon} from './ikoner.js';

const alene =
  trin =>
  ({hvem}) =>
    trin(hvem).map(h => [h]);
const kraftkort = (kraft, {navn, replik, ikon}) => ({navn, ikon, trin: ({hvem}) => [[goer(hvem, 'forvandl', {til: kraft})], [sig(hvem, replik)]]});

export const KORT = {
  hej: {navn: 'Siger hej', ikon: tekstikon('Hej', '#4C9BD6'), trin: alene(h => [goer(h, 'vend', {mod: 'os'}), sig(h, `Hej! Jeg hedder ${h}.`)])},
  bro: {
    navn: 'Går over søen',
    kunEnGang: true,
    kunSted: 'soe',
    ikon: tegneikon(
      '<path d="M-44 24Q0-34 44 24" fill="none" stroke="#C08A4E" stroke-width="14"/><path d="M-44 38H44" stroke="#fff" stroke-width="7"/>',
      '#3B8FC2'
    ),
    trin: ({alle}) => [alle.map((h, i) => gaa(h, 8.2 + (alle.length - 1 - i) * 2.4))]
  },
  hop: {
    navn: 'Hopper',
    ikon: tegneikon(
      '<path d="M0 34V-30M-22-10L0-34L22-10" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>',
      '#6AA84F'
    ),
    trin: alene(h => [goer(h, 'hop')])
  },
  dans: {navn: 'Danser', ikon: tekstikon('♪', '#B95AD0'), trin: ({alle}) => [alle.map(h => goer(h, 'dans'))]},
  stoed: {
    navn: 'Støder sammen',
    antal: 2,
    ikon: tekstikon('Bonk', '#D8413A'),
    trin: ({alle: [a, b]}) => [[goer(a, 'stoed', {mod: b}), goer(b, 'stoed', {mod: a})], [sig(b, 'Av! Det var min pande.')]]
  },
  fald: {navn: 'Falder', ikon: tekstikon('Ups', '#C9583F'), trin: alene(h => [goer(h, 'fald'), sig(h, 'Ups!')])},
  kage: {
    navn: 'Spiser kage',
    ting: 'kage',
    ikon: tegneikon(`<g transform="translate(0 28) scale(.95)">${TING.kage}</g>`, '#F29ADF'),
    trin: alene(h => [goer(h, 'spis', {ting: 'kage'}), sig(h, 'Mums!')])
  },
  bold: {
    navn: 'Sparker bold',
    ting: 'bold',
    ikon: tegneikon(`<g transform="translate(0 28)">${TING.bold}</g>`, '#86C95F'),
    trin: alene(h => [goer(h, 'spark', {ting: 'bold'})])
  },
  bange: {navn: 'Bliver bange', ikon: tekstikon('!', '#F08A3C'), trin: alene(h => [goer(h, 'bange'), sig(h, 'Uha! Hvad var det?')])},
  sov: {navn: 'Sover', ikon: tekstikon('Zzz', '#3C5A92'), trin: alene(h => [goer(h, 'sov')])},
  lava: kraftkort('lava', {
    navn: 'Bliver til lava',
    replik: 'Nu er jeg lavet af lava!',
    ikon: tegneikon(flamme({x: 0, y: 38, hoejde: 78, farve: '#FF6A1A'}) + flamme({x: 2, y: 38, hoejde: 50, farve: '#FFC93D'}), '#5A2A20')
  }),
  is: kraftkort('is', {
    navn: 'Bliver til is',
    replik: 'Brr! Jeg er helt af is.',
    ikon: tegneikon('<path d="M-32 0H32M-16-28L16 28M16-28L-16 28" stroke="#fff" stroke-width="9" stroke-linecap="round"/>', '#5FAEDC')
  }),
  lyn: kraftkort('lyn', {
    navn: 'Får lynkraft',
    replik: 'Bzzt! Pas på, jeg gnistrer.',
    ikon: tegneikon('<path d="M4-40L-22 6H-2L-8 40L24-10H4Z" fill="#FFE045"/>', '#2C3180')
  }),
  spoegelse: kraftkort('spoegelse', {
    navn: 'Bliver et spøgelse',
    replik: 'Buuuh! Jeg kan svæve.',
    ikon: tegneikon(
      '<path d="M-26 34V-6A26 28 0 0 1 26-6V34L13 24L0 34L-13 24Z" fill="#fff"/><circle cx="-9" cy="-6" r="4" fill="#3C5A92"/><circle cx="9" cy="-6" r="4" fill="#3C5A92"/>',
      '#8FA9C9'
    )
  }),
  magi: kraftkort('magi', {
    navn: 'Bliver magisk',
    replik: 'Abrakadabra!',
    ikon: tegneikon('<path d="M0-38L9-9L38 0L9 9L0 38L-9 9L-38 0L-9-9Z" fill="#FFE27A"/>', '#7C3AAE')
  }),
  normal: {navn: 'Bliver sig selv', ikon: tekstikon('↺', '#8A5A34'), trin: alene(h => [goer(h, 'forvandl', {til: 'normal'})])},
  farvel: {
    navn: 'Går hjem',
    ikon: tegneikon(
      '<path d="M-34 4L0-30L34 4M-22 0V32H22V0" fill="none" stroke="#fff" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"/>',
      '#A9713F'
    ),
    sidst: true,
    trin: ({alle}) => [alle.map(h => goer(h, 'gaa_vaek'))]
  }
};
