import {FIGURER} from '../figur/figurer.js';
import {jordhoejde, scenelag} from '../scene/landskab.js';
import {JORD_Y} from '../scene/soe.js';
import {TING} from '../scene/ting.js';
import {bumsstjerner, svaevendeTegn} from './effekter.js';
import {Figurtegner} from './figurtegner.js';
import {bloedtKamera} from './kamera.js';
import {Taleboble} from './taleboble.js';
import {tilstand} from './tilstand.js';

const MIDTE_X = 400,
  HORISONT = 470,
  MAKS_ZOOMDYBDE = 1.1,
  RYSTETID = 0.7;

/* Tegner en planlagt film i et svg-element. Lægger lagene i rækkefølge og lader hver del tegne sig selv. */
export class Filmlaerred {
  constructor(svg) {
    this.svg = svg;
  }

  opsaet(film) {
    this.film = film;
    const navne = film.manuskript.figurer.map(f => f.navn),
      {bag, foran} = scenelag(film.manuskript);
    const klip = navne.flatMap(navn => Object.values(FIGURER[navn].klip)).join('');
    this.svg.innerHTML = `<defs>${klip}</defs>${bag}<g data-dybde="1"><g id="ting"></g>${navne.map(Figurtegner.opmaerkning).join('')}</g>${foran}<g data-dybde="1" id="effekt"></g><g id="boble"></g>`;
    this.lag = [...this.svg.querySelectorAll('[data-dybde]')].map(element => ({element, dybde: +element.dataset.dybde}));
    this.figurer = Object.fromEntries(navne.map(navn => [navn, new Figurtegner(this.svg, navn)]));
    this.ting = this.svg.querySelector('#ting');
    this.effekter = this.svg.querySelector('#effekt');
    this.taleboble = new Taleboble(this.svg.querySelector('#boble'));
  }

  tegn(tid) {
    const {figurer, ting, bums} = tilstand(this.film, tid),
      kamera = bloedtKamera(this.film, tid),
      {manuskript} = this.film;
    this.flytKamera(kamera, bums);
    for (const [navn, figur] of Object.entries(figurer)) this.figurer[navn].tegn(figur, manuskript, tid);
    this.ting.innerHTML = ting
      .filter(t => !t.vaek)
      .map(t => this.tegnTing(t))
      .join('');
    const synlige = Object.values(figurer).filter(figur => !figur.vaek);
    this.effekter.innerHTML =
      synlige
        .filter(figur => figur.tegn)
        .map(figur => svaevendeTegn(figur, tid))
        .join('') + (bums ? bumsstjerner(bums) : '');
    this.taleboble.tegn(
      Object.values(figurer).find(figur => figur.replik),
      kamera,
      manuskript
    );
  }

  flytKamera({x, zoom}, bums) {
    const ryst = bums ? 9 * Math.sin(bums.t * 60) * (1 - bums.t / RYSTETID) : 0;
    for (const {element, dybde} of this.lag) {
      const skala = 1 + (zoom - 1) * Math.min(dybde, MAKS_ZOOMDYBDE);
      element.setAttribute(
        'transform',
        `translate(${MIDTE_X + ryst * dybde} ${HORISONT}) scale(${skala}) translate(${-MIDTE_X - (x - MIDTE_X) * dybde} ${-HORISONT})`
      );
    }
  }

  tegnTing({type, x, hop = 0, drej = 0}) {
    const y = JORD_Y + 8 + jordhoejde(x, this.film.manuskript) - hop;
    return `<g transform="translate(${x} ${y}) scale(1.15) rotate(${drej} 0 -28)">${TING[type]}</g>`;
  }
}
