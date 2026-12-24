/* Billedkort: hvert kort er en lille stump film, så børn kan lave en historie uden at skrive og uden AI. */
const tekstikon = (tegn, farve) => `<svg viewBox="-60 -60 120 120" aria-hidden="true"><circle r="54" fill="${farve}"/><text y="14" text-anchor="middle" font-family="'Baloo 2',system-ui,sans-serif" font-weight="700" font-size="${tegn.length > 3 ? 32 : 46}" fill="#fff">${tegn}</text></svg>`;
const tegneikon = (indhold, farve) => `<svg viewBox="-60 -60 120 120" aria-hidden="true"><circle r="54" fill="${farve}"/>${indhold}</svg>`;
const alene = trin => ({hvem}) => trin(hvem).map(h => [h]);
const kraftkort = (navn, kraft, replik, ikon) => ({navn, ikon, trin: ({hvem}) => [[goer(hvem, 'forvandl', {til: kraft})], [sig(hvem, replik)]]});

const KORT = {
  hej:       {navn: 'Siger hej', ikon: tekstikon('Hej', '#4C9BD6'), trin: alene(h => [goer(h, 'vend', {mod: 'os'}), sig(h, `Hej! Jeg hedder ${h}.`)])},
  bro:       {navn: 'Går over søen', kunSted: 'soe', ikon: tegneikon('<path d="M-44 24Q0-34 44 24" fill="none" stroke="#C08A4E" stroke-width="14"/><path d="M-44 38H44" stroke="#fff" stroke-width="7"/>', '#3B8FC2'), trin: ({alle}) => [alle.map((h, i) => gaa(h, 8.2 + (alle.length - 1 - i) * 2.4))]},
  hop:       {navn: 'Hopper', ikon: tegneikon('<path d="M0 34V-30M-22-10L0-34L22-10" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>', '#6AA84F'), trin: alene(h => [goer(h, 'hop')])},
  dans:      {navn: 'Danser', ikon: tekstikon('♪', '#B95AD0'), trin: ({alle}) => [alle.map(h => goer(h, 'dans'))]},
  stoed:     {navn: 'Støder sammen', antal: 2, ikon: tekstikon('Bonk', '#D8413A'), trin: ({alle: [a, b]}) => [[goer(a, 'stoed', {mod: b}), goer(b, 'stoed', {mod: a})], [sig(b, 'Av! Det var min pande.')]]},
  fald:      {navn: 'Falder', ikon: tekstikon('Ups', '#C9583F'), trin: alene(h => [goer(h, 'fald'), sig(h, 'Ups!')])},
  kage:      {navn: 'Spiser kage', ting: 'kage', ikon: tegneikon(`<g transform="translate(0 28) scale(.95)">${TING.kage}</g>`, '#F29ADF'), trin: alene(h => [goer(h, 'spis', {ting: 'kage'}), sig(h, 'Mums!')])},
  bold:      {navn: 'Sparker bold', ting: 'bold', ikon: tegneikon(`<g transform="translate(0 28)">${TING.bold}</g>`, '#86C95F'), trin: alene(h => [goer(h, 'spark', {ting: 'bold'})])},
  bange:     {navn: 'Bliver bange', ikon: tekstikon('!', '#F08A3C'), trin: alene(h => [goer(h, 'bange'), sig(h, 'Uha! Hvad var det?')])},
  sov:       {navn: 'Sover', ikon: tekstikon('Zzz', '#3C5A92'), trin: alene(h => [goer(h, 'sov')])},
  lava:      kraftkort('Bliver til lava', 'lava', 'Nu er jeg lavet af lava!', tegneikon(flamme(0, 38, 78, '#FF6A1A') + flamme(2, 38, 50, '#FFC93D'), '#5A2A20')),
  is:        kraftkort('Bliver til is', 'is', 'Brr! Jeg er helt af is.', tegneikon('<path d="M-32 0H32M-16-28L16 28M16-28L-16 28" stroke="#fff" stroke-width="9" stroke-linecap="round"/>', '#5FAEDC')),
  lyn:       kraftkort('Får lynkraft', 'lyn', 'Bzzt! Pas på, jeg gnistrer.', tegneikon('<path d="M4-40L-22 6H-2L-8 40L24-10H4Z" fill="#FFE045"/>', '#2C3180')),
  spoegelse: kraftkort('Bliver et spøgelse', 'spoegelse', 'Buuuh! Jeg kan svæve.', tegneikon('<path d="M-26 34V-6A26 28 0 0 1 26-6V34L13 24L0 34L-13 24Z" fill="#fff"/><circle cx="-9" cy="-6" r="4" fill="#3C5A92"/><circle cx="9" cy="-6" r="4" fill="#3C5A92"/>', '#8FA9C9')),
  magi:      kraftkort('Bliver magisk', 'magi', 'Abrakadabra!', tegneikon('<path d="M0-38L9-9L38 0L9 9L0 38L-9 9L-38 0L-9-9Z" fill="#FFE27A"/>', '#7C3AAE')),
  normal:    {navn: 'Bliver sig selv', ikon: tekstikon('↺', '#8A5A34'), trin: alene(h => [goer(h, 'forvandl', {til: 'normal'})])},
  farvel:    {navn: 'Går hjem', ikon: tegneikon('<path d="M-34 4L0-30L34 4M-22 0V32H22V0" fill="none" stroke="#fff" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"/>', '#A9713F'), sidst: true, trin: ({alle}) => [alle.map(h => goer(h, 'gaa_vaek'))]}
};
const STEDNAVNE = {eng: 'Engen', soe: 'Søen', gaard: 'Gården', skov: 'Skoven', sne: 'Sneen', vulkan: 'Vulkanen'};
const TIDNAVNE = {dag: 'Dag', aften: 'Aften', nat: 'Nat'};
const MAKS_KORT = 8;

function kortKanBruges(id, {figurer, sted, kort}) {
  const k = KORT[id];
  return kort.length < MAKS_KORT && !kort.some(x => KORT[x.id].sidst) && (!k.antal || figurer.length >= k.antal) && (!k.kunSted || k.kunSted === sted) && !(id === 'bro' && kort.some(x => x.id === 'bro'));
}
function filmFraKort({figurer, sted, tid, kort}) {
  const to = figurer.length > 1, pladser = sted === 'soe' ? (to ? [-.4, 2] : [1.6]) : to ? [3, 7] : [4], broTidligt = kort.findIndex(k => k.id === 'bro');
  const start = figurer.map((navn, i) => ({navn, start: to && i && sted !== 'soe' ? 12 : -2.4 - (to && sted === 'soe' ? (1 - i) * 2.2 : 0), vender: to && i && sted !== 'soe' ? 'venstre' : 'hoejre'}));
  const ting = kort.flatMap(({id}, nr) => KORT[id].ting ? [{type: KORT[id].ting, plads: sted !== 'soe' ? (to ? 5 : 6.4) : broTidligt >= 0 && nr > broTidligt ? 11.4 : to ? .8 : 2.9}] : []);
  const trin = [figurer.map((navn, i) => gaa(navn, pladser[i])), ...kort.flatMap(({id, hvem}) => KORT[id].trin({hvem, alle: figurer}))];
  return {titel: `${figurer.join(' og ')} · ${STEDNAVNE[sted]}`, sted, tid, bro: true, figurer: start, ting, trin};
}
