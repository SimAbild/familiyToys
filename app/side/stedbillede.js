import {scenelag} from '../scene/landskab.js';
import {STEDER} from '../scene/steder.js';

const VED_BROEN = 700;

/* Et lille billede af stedet til valgknappen. Søen vises ud for broen. */
export function stedbillede(sted) {
  const {bag, foran} = scenelag({sted, tid: 'dag', bro: true}),
    x = STEDER[sted].harSoe ? VED_BROEN : 0;
  const indhold = (bag + foran)
    .replaceAll('himmel', 'himmel_' + sted)
    .replace(/<g data-dybde="([\d.]+)">/g, (_, dybde) => `<g transform="translate(${-x * dybde} 0)">`);
  return `<svg viewBox="80 130 640 440" aria-hidden="true">${indhold}</svg>`;
}
