import {gaa, goer, sig} from './skrivetrin.js';

export const FASTE_FILM = [
  {
    titel: 'Frede over broen',
    sted: 'soe',
    tid: 'dag',
    bro: true,
    figurer: [{navn: 'Frede', start: -2, vender: 'hoejre'}],
    ting: [{type: 'kage', plads: 9.3}],
    trin: [
      [gaa('Frede', 1.4)],
      [sig('Frede', 'Sikke en stor sø!')],
      [goer('Frede', 'bange')],
      [sig('Frede', 'Heldigvis er der en bro.')],
      [gaa('Frede', 5)],
      [goer('Frede', 'vend', {mod: 'os'})],
      [sig('Frede', 'Se mig! Jeg er højt oppe!')],
      [goer('Frede', 'spis', {ting: 'kage'})],
      [sig('Frede', 'Mums! Kage på den anden side.')],
      [goer('Frede', 'hop')]
    ]
  },
  {
    titel: 'Hans og Frede støder sammen',
    sted: 'eng',
    tid: 'dag',
    bro: false,
    figurer: [
      {navn: 'Hans', start: -2, vender: 'hoejre'},
      {navn: 'Frede', start: 12, vender: 'venstre'}
    ],
    ting: [],
    trin: [
      [gaa('Hans', 3), gaa('Frede', 7)],
      [sig('Hans', 'Det er min bakke!')],
      [sig('Frede', 'Nej, det er min!')],
      [goer('Hans', 'stoed', {mod: 'Frede'}), goer('Frede', 'stoed', {mod: 'Hans'})],
      [sig('Frede', 'Av! Skal vi ikke dele?')],
      [sig('Hans', 'Jo. Det gør mindre ondt.')],
      [goer('Hans', 'dans'), goer('Frede', 'dans')]
    ]
  },
  {
    titel: 'Frede bliver til en lavaokse',
    sted: 'vulkan',
    tid: 'dag',
    bro: false,
    figurer: [
      {navn: 'Frede', start: -2, vender: 'hoejre'},
      {navn: 'Hans', start: 9, vender: 'venstre', kraft: 'is'}
    ],
    ting: [],
    trin: [
      [gaa('Frede', 3.5)],
      [sig('Frede', 'Puha, her er varmt!')],
      [goer('Frede', 'forvandl', {til: 'lava'})],
      [sig('Frede', 'Jeg er en lavaokse!')],
      [gaa('Hans', 6.6)],
      [sig('Hans', 'Og jeg er en isbison.')],
      [goer('Frede', 'stoed', {mod: 'Hans'}), goer('Hans', 'stoed', {mod: 'Frede'})],
      [goer('Frede', 'forvandl', {til: 'normal'}), goer('Hans', 'forvandl', {til: 'normal'})],
      [sig('Hans', 'Pyt. Nu er vi begge lunkne.')],
      [goer('Hans', 'dans'), goer('Frede', 'dans')]
    ]
  },
  {
    titel: 'Fredes første film',
    sted: 'eng',
    tid: 'dag',
    bro: false,
    figurer: [{navn: 'Frede', start: -2, vender: 'hoejre'}],
    ting: [],
    trin: [
      [gaa('Frede', 4)],
      [goer('Frede', 'vend', {mod: 'os'})],
      [sig('Frede', 'Hej! Jeg hedder Frede.')],
      [goer('Frede', 'hop')],
      [goer('Frede', 'gaa_vaek')]
    ]
  }
];
