import {FASTE_FILM} from '../film/faste_film.js';
import {rensManuskript} from '../film/manuskript.js';
import {element, rulTil, visBesked} from './element.js';
import {gem, hent} from './hukommelse.js';

const NOEGLE = 'film',
  SLET = 'Slet',
  BEKRAEFT = 'Slet helt?',
  FORTRYDELSESTID = 4000;
export const FOERSTE_FILM = 'fast0';
const fasteFilm = FASTE_FILM.map((manuskript, nr) => ({id: 'fast' + nr, manuskript}));

function lavKnap(klasse, id, tekst) {
  const knap = document.createElement('button');
  knap.className = klasse;
  knap.dataset[klasse] = id;
  knap.textContent = tekst;
  return knap;
}

/* Første tryk spørger, og andet tryk sletter. */
function erBekraeftet(knap) {
  if (knap.textContent === BEKRAEFT) return true;
  knap.textContent = BEKRAEFT;
  setTimeout(() => {
    knap.textContent = SLET;
  }, FORTRYDELSESTID);
  return false;
}

/* Barnets gemte film, familiens film fra Claude og de faste film, som altid er der. */
export class Filmliste {
  constructor(visFilm) {
    this.visFilm = visFilm;
    this.familiens = [];
    this.aktiv = null;
    element('filmliste').addEventListener('click', e => this.haandterKlik(e.target));
  }

  get egne() {
    return hent(NOEGLE, []);
  }

  get alle() {
    return [...this.egne.map(film => ({...film, kanSlettes: true})), ...this.familiens, ...fasteFilm];
  }

  saetFamiliens(film) {
    this.familiens = film;
    this.tegn();
  }

  marker(id) {
    this.aktiv = id;
    this.tegn();
  }

  /* Giver den nye titel eller null, hvis filmen ikke kunne gemmes. */
  gem(manuskript) {
    const titel = `${manuskript.titel} ${this.egne.length + 1}`,
      id = 'egen' + Date.now().toString(36);
    if (!gem(NOEGLE, [{id, manuskript: {...manuskript, titel}}, ...this.egne])) return null;
    this.marker(id);
    return titel;
  }

  haandterKlik(knap) {
    const {vis, slet} = knap.dataset;
    if (vis) this.aabn(vis);
    if (slet && erBekraeftet(knap)) {
      gem(
        NOEGLE,
        this.egne.filter(film => film.id !== slet)
      );
      this.tegn();
    }
  }

  aabn(id) {
    try {
      this.visFilm(rensManuskript(this.alle.find(film => film.id === id).manuskript), id);
      rulTil('scene', 'start');
    } catch (fejl) {
      console.error('Filmen kunne ikke vises', id, fejl);
      visBesked('kortbesked', 'Filmen kan ikke vises, fordi en figur mangler.', true);
    }
  }

  tegn() {
    element('filmliste').replaceChildren(...this.alle.map(film => this.linje(film)));
  }

  linje({id, manuskript: {titel}, kanSlettes}) {
    const linje = document.createElement('li'),
      vis = lavKnap('vis', id, titel);
    vis.setAttribute('aria-current', id === this.aktiv);
    linje.append(vis);
    if (kanSlettes) {
      const slet = lavKnap('slet', id, SLET);
      slet.setAttribute('aria-label', `Slet ${titel}`);
      linje.append(slet);
    }
    return linje;
  }
}
