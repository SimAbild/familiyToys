import {HANDLINGER} from './handlinger.js';

const VENDETID = 0.1,
  KLEMTID = 0.24;

const hvile = tid => ({
  mund: 'lukket',
  hop: 0,
  klem: 0,
  haeld: 0,
  rul: 0,
  ryst: 0,
  dybde: 0,
  loeft: {},
  drej: {hale: 7 * Math.sin(tid * 2.2), hoved: 1.5 * Math.sin(tid * 1.7)}
});

function handlingspose(start, handling, t) {
  if (!handling) return {};
  const type = HANDLINGER[handling.goer],
    {varighed} = handling;
  if (type.holderPosen) return type.pose(start, handling, t);
  return t >= varighed ? type.slut(start, handling) : type.pose(start, handling, t);
}

/* En vending går over skråt og med et lille klem, så figuren ikke springer mellem to tegninger. */
function bloedVending(figur, start, t) {
  const skifterVinkel = figur.vinkel !== start.vinkel,
    viaSiden = [figur.vinkel, start.vinkel].includes('side');
  if (t < VENDETID && skifterVinkel && viaSiden) figur.vinkel = 'skraat';
  if (t < KLEMTID && (figur.vinkel !== start.vinkel || figur.ret !== start.ret)) figur.klem += 0.08 * Math.sin((t / KLEMTID) * Math.PI);
  return figur;
}

/* Alt, der kan ses på scenen til et bestemt tidspunkt. Samme tid giver altid samme billede. */
export function tilstand(film, tid) {
  const trin = film.trin.find(s => tid < s.til) || film.trin.at(-1),
    t = tid - trin.fra;
  const figurer = {},
    ting = [...trin.startTing];
  let bums = null;
  for (const [navn, start] of Object.entries(trin.start)) {
    const handling = trin.handlinger.find(h => h.hvem === navn);
    figurer[navn] = bloedVending({...hvile(tid), ...start, ...handlingspose(start, handling, t)}, start, t);
    if (!handling) continue;
    const type = HANDLINGER[handling.goer];
    if (handling.tingNr >= 0) ting[handling.tingNr] = type.ting(ting[handling.tingNr], handling, Math.min(t, handling.varighed));
    bums = type.bums(handling, t) ?? bums;
  }
  return {figurer, ting, bums, trin};
}
