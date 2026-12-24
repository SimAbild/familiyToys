import {gentag} from '../regning.js';
import {blomst, grantrae, loevtrae, sky} from './kulisser.js';
import {brohoejde, erVedSoen, soebund, soeBagFigurerne, soeForanFigurerne} from './soe.js';
import {STEDER, TIDER} from './steder.js';

/* Dybden styrer parallaksen: 0 står stille, 1 følger jorden, og over 1 er tættere på end figurerne. */
const lag = (dybde, indhold) => `<g data-dybde="${dybde}">${indhold}</g>`;

function himmel(sted, tid) {
  const [top, bund] = (tid === TIDER.dag && sted.daghimmel) || tid.himmel;
  const stjerner = gentag(34, i => `<circle cx="${(i * 97) % 800}" cy="${(i * 53) % 300}" r="${1.5 + (i % 3)}" fill="#fff"/>`);
  const maaneskygge = `<circle cx="636" cy="84" r="40" fill="${tid.himmel[0]}"/>`;
  return (
    `<defs><linearGradient id="himmel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bund}"/></linearGradient></defs><rect width="800" height="600" fill="url(#himmel)"/>` +
    (tid.erNat ? stjerner : '') +
    `<circle cx="655" cy="95" r="46" fill="${tid.sol}"/>` +
    (tid.erNat ? maaneskygge : '')
  );
}

const skyer = tid => `<g fill="#fff" opacity="${tid.erNat ? 0.25 : 1}">${gentag(5, i => sky(-120 + i * 330, 130 + (i % 2) * 40))}</g>`;
const fjerneBakker = farve =>
  `<path d="M-500 720V400${gentag(6, i => `Q${-350 + i * 300} ${220 + (i % 2) * 50} ${-200 + i * 300} 380`)}V720Z" fill="${farve}"/>`;
const naereBakker = farve =>
  `<path d="M-600 720V410${gentag(7, i => `Q${-430 + i * 340} ${300 + (i % 3) * 25} ${-260 + i * 340} 400`)}V720Z" fill="${farve}"/>`;

function traeer({traeer: {antal, afstand, granHver}, harSne = false}) {
  return gentag(antal, i => {
    const x = -500 + i * afstand + (i % 3) * 26,
      stoerrelse = 0.8 + (i % 3) * 0.2;
    const trae = (i + (harSne ? 0 : 1)) % granHver ? loevtrae : grantrae;
    return trae({x, y: 404 + (i % 2) * 8, h: stoerrelse, sne: harSne});
  });
}

function blomster(sted) {
  return gentag(52, i => {
    const x = -300 + i * 53,
      y = 432 + ((i * 67) % 130);
    return sted.harSoe && erVedSoen(x) ? '' : blomst(x, y, i % 2 ? '#fff' : '#F7A8B8');
  });
}

const jord = (sted, bro) =>
  `<path d="M-900 420C200 398 1400 412 3200 404V900H-900Z" fill="${sted.jord}"/>` +
  (sted.blomster ? blomster(sted) : '') +
  (sted.harSoe ? soeBagFigurerne(bro) : '');

const forgraes = farver =>
  gentag(
    32,
    i =>
      `<path transform="translate(${-500 + i * 135} ${614 + (i % 3) * 8}) scale(${1 + (i % 2) * 0.25})" d="M-34 0C-30-30-40-46-52-56C-28-50-16-34-14-14C-14-44-4-62 8-74C4-50 6-34 10-14C18-34 30-46 46-50C34-34 32-18 34 0Z" fill="${farver[i % 2]}"/>`
  );
const moerke = styrke => (styrke ? `<rect width="800" height="600" fill="#0E1840" opacity="${styrke}"/>` : '');

/* Landskabet i to dele, så figurerne kan stå imellem dem. */
export function scenelag({sted: stedId, tid: tidId, bro}) {
  const sted = STEDER[stedId],
    tid = TIDER[tidId];
  const bag =
    himmel(sted, tid) +
    lag(0.1, skyer(tid)) +
    lag(0.22, fjerneBakker(sted.fjern)) +
    (sted.bjerg ? lag(0.3, sted.bjerg()) : '') +
    lag(0.42, naereBakker(sted.bakke)) +
    lag(0.65, traeer(sted) + (sted.bygninger?.() ?? '')) +
    lag(1, jord(sted, bro));
  const foran = (sted.harSoe ? lag(1, soeForanFigurerne(bro)) : '') + lag(1.8, forgraes(sted.graes)) + moerke(tid.moerke);
  return {bag, foran};
}

export function jordhoejde(x, {sted, bro}) {
  if (!STEDER[sted].harSoe) return 0;
  return bro ? brohoejde(x) : soebund(x);
}
