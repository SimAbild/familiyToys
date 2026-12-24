import {FIGURER} from '../figur/figurer.js';
import {figurFraKilder} from '../figur/figur.js';
import {rensManuskript} from '../film/manuskript.js';
import {element, rulTil, visBesked} from './element.js';
import {lavVentekort} from './ventekort.js';

const HENT_HVERT = 10_000;

/* Lægger familiens nye figurer til dem, appen kender. En ulæselig figur må ikke spærre for resten. */
function tilfoejFigurer(figurer) {
  for (const {id, navn, om, kraft, kilder} of figurer.filter(f => !FIGURER[f.navn])) {
    try {
      FIGURER[navn] = figurFraKilder({noegle: 'f' + id.replaceAll('-', ''), om, kraft, kilder});
    } catch (fejl) {
      console.error('Figuren kunne ikke læses', navn, fejl);
    }
  }
}

function laesFilm(film) {
  return film.flatMap(({id, manuskript}) => {
    try {
      return [{id, manuskript: rensManuskript(manuskript)}];
    } catch (fejl) {
      console.error('Filmen kunne ikke læses', id, fejl);
      return [];
    }
  });
}

/* Sender til Claude, følger bestillingerne og fortæller, når en figur eller film er klar. */
export class Bestillinger {
  constructor(server, {visAdgang, modtagIndhold}) {
    this.server = server;
    this.visAdgang = visAdgang;
    this.modtagIndhold = modtagIndhold;
    this.paaVej = [];
    document.addEventListener('visibilitychange', () => this.hent());
  }

  async hent() {
    clearTimeout(this.ur);
    if (!this.server.klar || document.hidden) return;
    try {
      this.opdater(await this.server.hentIndhold());
      this.visAdgang(true);
    } catch (fejl) {
      if (fejl.status === 401) {
        this.visAdgang(false);
        visBesked('kodebesked', fejl.message, true);
        return;
      }
      console.error(fejl);
    }
    if (this.paaVej.some(b => b.status !== 'fejlet')) this.ur = setTimeout(() => this.hent(), HENT_HVERT);
  }

  opdater({figurer, film: raaFilm, bestillinger}) {
    const ventedePaa = new Set(this.paaVej.map(b => b.id)),
      kendte = new Set(Object.keys(FIGURER));
    tilfoejFigurer(figurer);
    const film = laesFilm(raaFilm);
    this.paaVej = bestillinger;
    element('paavej').replaceChildren(...bestillinger.map(lavVentekort));
    this.modtagIndhold({
      film,
      nyFigur: figurer.filter(f => ventedePaa.has(f.id) && !kendte.has(f.navn) && FIGURER[f.navn]).at(-1)?.navn,
      nyFilm: film.find(f => ventedePaa.has(f.id))
    });
  }

  /* "sendDet" er kaldet til serveren, og "ryd" tømmer formularen, når det er modtaget. */
  async send({knap, beskedId, sendDet, ryd}) {
    knap.disabled = true;
    visBesked(beskedId, 'Sender …');
    try {
      const {id} = await sendDet();
      this.paaVej.push({id});
      ryd();
      visBesked(beskedId, 'Sendt! Følg cirklen ved filmen.');
      await this.hent();
      rulTil('paavej', 'center');
    } catch (fejl) {
      visBesked(beskedId, fejl.message, true);
    } finally {
      knap.disabled = false;
    }
  }
}
