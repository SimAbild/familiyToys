import {FIGURER} from '../figur/figurer.js';
import {HANDLINGER} from './handlinger.js';
import {pladsTilX, retningFraOrd} from './pladser.js';

const KORTESTE_TRIN = 0.4,
  PAUSE_TIL_SIDST = 0.8;

const startfigur = ({navn, start, vender, kraft}) => ({
  x: pladsTilX(start),
  ret: retningFraOrd(vender),
  vinkel: 'side',
  kraft: kraft ?? FIGURER[navn].kraft ?? null
});

function forberedHandlinger(kilde, figurer, ting) {
  const handlinger = kilde.map(h => ({...h})).filter(h => !figurer[h.hvem].vaek);
  /* Et stød kan fjerne og tilføje handlinger undervejs, så her løbes en kopi igennem. */
  for (const handling of [...handlinger]) HANDLINGER[handling.goer].forbered(handling, {figurer, ting, handlinger});
  for (const handling of handlinger) handling.varighed = HANDLINGER[handling.goer].varighed(figurer[handling.hvem], handling);
  return handlinger;
}

function efterTrinnet(handlinger, figurerFoer, tingFoer) {
  const figurer = {...figurerFoer},
    ting = [...tingFoer];
  for (const handling of handlinger) {
    const type = HANDLINGER[handling.goer],
      figur = figurer[handling.hvem];
    figurer[handling.hvem] = {...figur, ...type.slut(figur, handling)};
    if (handling.tingNr >= 0) ting[handling.tingNr] = type.ting(ting[handling.tingNr], handling, handling.varighed);
  }
  return {figurer, ting};
}

/* Gør manuskriptet til en film, hvor hvert trin kender sin tid og figurernes tilstand, når det begynder. */
export function planlaegFilm(manuskript) {
  let tid = 0;
  let scene = {
    figurer: Object.fromEntries(manuskript.figurer.map(f => [f.navn, startfigur(f)])),
    ting: manuskript.ting.map(({type, plads}) => ({type, x: pladsTilX(plads)}))
  };
  const trin = manuskript.trin.map(kilde => {
    const handlinger = forberedHandlinger(kilde, scene.figurer, scene.ting),
      fra = tid;
    tid += Math.max(KORTESTE_TRIN, ...handlinger.map(h => h.varighed));
    const plan = {fra, til: tid, start: scene.figurer, startTing: scene.ting, handlinger};
    scene = efterTrinnet(handlinger, scene.figurer, scene.ting);
    return plan;
  });
  return {manuskript, trin, varighed: tid + PAUSE_TIL_SIDST};
}
