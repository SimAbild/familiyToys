import {FIGURER} from '../figur/figurer.js';
import {miniature} from '../figur/figur.js';
import {planlaegFilm} from '../film/filmplan.js';
import {KORT} from '../kort/kort.js';
import {MAKS_KORT, filmFraKort, kortKanBruges, kortPasser} from '../kort/kortfilm.js';
import {KRAEFTER} from '../kraft/kraefter.js';
import {STEDER, TIDER} from '../scene/steder.js';
import {element, visBesked} from './element.js';
import {stedbillede} from './stedbillede.js';

const MAKS_FIGURER = 2,
  STANDARDSTED = 'eng',
  PRAESENTATION = ['hej', 'hop', 'dans'];

const kortknap = ({data, navn, svg, valgt}) => `<button class="kort" ${data} ${valgt === undefined ? '' : `aria-pressed="${valgt}"`}>${svg}${navn}</button>`;
const pille = (data, navn, valgt) => `<button class="pille" ${data} aria-pressed="${valgt}">${navn}</button>`;

/* Barnets egen historie: hvem der er med, hvor de er, og hvilke kort der er lagt. */
export class Billedkort {
  constructor(visFilm) {
    this.visFilm = visFilm;
    this.historie = {figurer: ['Frede'], sted: STANDARDSTED, tid: 'dag', kort: []};
    this.aktivFigur = 'Frede';
    this.klik = {
      figur: navn => this.skiftFigur(navn),
      sted: sted => this.ret({sted}),
      tid: tid => this.ret({tid}),
      goer: navn => this.vaelgAktiv(navn),
      kort: id => this.laegKort(id),
      fjern: nr => this.fjernKort(+nr)
    };
    element('stedvalg').innerHTML = Object.entries(STEDER)
      .map(([sted, {navn}]) => kortknap({data: `data-sted="${sted}"`, navn, svg: stedbillede(sted), valgt: sted === this.historie.sted}))
      .join('');
    document.querySelector('.vaerktoej').addEventListener('click', e => this.haandterKlik(e.target.closest('button')));
  }

  get figurer() {
    return this.historie.figurer;
  }

  get harKort() {
    return this.historie.kort.length > 0;
  }

  haandterKlik(knap) {
    const handling = Object.keys(this.klik).find(navn => knap?.dataset[navn] !== undefined);
    if (handling) this.klik[handling](knap.dataset[handling]);
  }

  skiftFigur(navn) {
    const {figurer} = this;
    if (!figurer.includes(navn)) {
      this.aktivFigur = navn;
      this.ret({figurer: [...figurer, navn].slice(-MAKS_FIGURER)});
    } else {
      this.ret({figurer: figurer.length > 1 ? figurer.filter(n => n !== navn) : figurer});
    }
  }

  vaelgAktiv(navn) {
    this.aktivFigur = navn;
    this.tegn();
  }

  laegKort(id) {
    const {kort} = this.historie;
    this.ret({kort: [...kort, {id, hvem: this.aktivFigur}]}, kort.length);
    visBesked('kortbesked', this.historie.kort.length === MAKS_KORT ? 'Nu er filmen fuld. Tryk på et kort i rækken for at fjerne det.' : '');
  }

  fjernKort(nr) {
    this.ret({kort: this.historie.kort.filter((_, i) => i !== nr)});
    visBesked('kortbesked', '');
  }

  praesenter(navn) {
    this.ret({figurer: [navn], sted: KRAEFTER[FIGURER[navn].kraft]?.hjemsted ?? STANDARDSTED, kort: PRAESENTATION.map(id => ({id, hvem: navn}))});
  }

  /* Det nye kort afspilles med det samme, så barnet ser, hvad det gør. */
  ret(aendring, fraKort = 0) {
    Object.assign(this.historie, aendring);
    this.historie.kort = this.historie.kort.filter(({id, hvem}) => this.figurer.includes(hvem) && kortPasser(KORT[id], this.historie));
    if (!this.figurer.includes(this.aktivFigur)) this.aktivFigur = this.figurer[0];
    const manuskript = filmFraKort(this.historie);
    this.visFilm(manuskript, fraKort ? this.kortetsStart(manuskript, fraKort) : 0);
    this.tegn();
  }

  kortetsStart(manuskript, nr) {
    const trinFoer = filmFraKort({...this.historie, kort: this.historie.kort.slice(0, nr)}).trin.length;
    return planlaegFilm(manuskript).trin[trinFoer]?.fra ?? 0;
  }

  tegn() {
    const {figurer, sted, tid} = this.historie;
    element('figurvalg').innerHTML = Object.keys(FIGURER)
      .map(navn => kortknap({data: `data-figur="${navn}"`, navn, svg: miniature(navn, 'skraat'), valgt: figurer.includes(navn)}))
      .join('');
    document.querySelectorAll('#stedvalg .kort').forEach(knap => knap.setAttribute('aria-pressed', knap.dataset.sted === sted));
    element('tidvalg').innerHTML = Object.entries(TIDER)
      .map(([id, {navn}]) => pille(`data-tid="${id}"`, navn, id === tid))
      .join('');
    element('hvemgoer').hidden = figurer.length < 2;
    element('hvemgoer').innerHTML = figurer.map(navn => pille(`data-goer="${navn}"`, navn, navn === this.aktivFigur)).join('');
    element('kortvalg').innerHTML = Object.entries(KORT)
      .filter(([id]) => kortKanBruges(id, this.historie))
      .map(([id, {navn, ikon}]) => kortknap({data: `data-kort="${id}"`, navn, svg: ikon}))
      .join('');
    this.tegnRaekke();
  }

  tegnRaekke() {
    const {figurer, kort} = this.historie,
      raekke = element('historie');
    const lagte = kort.map(({id, hvem}, nr) => {
      const {navn, ikon} = KORT[id];
      return `<li><button data-fjern="${nr}" aria-label="Fjern: ${hvem} ${navn.toLowerCase()}">${ikon}${figurer.length > 1 ? hvem : navn}</button></li>`;
    });
    raekke.innerHTML = lagte.join('') || '<li class="tom">Tryk på et kort for at begynde</li>';
    raekke.scrollLeft = raekke.scrollWidth;
  }
}
