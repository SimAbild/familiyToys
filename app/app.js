/* Samler appens dele. Her står kun, hvem der får besked om hvad. */
import {FASTE_FILM} from './film/faste_film.js';
import {Filmlaerred} from './film/filmlaerred.js';
import {SERVER} from './opsaetning.js';
import {Afspiller} from './side/afspiller.js';
import {Bestillinger} from './side/bestillinger.js';
import {Billedkort} from './side/billedkort.js';
import {element, visBesked} from './side/element.js';
import {Familieserver} from './side/familieserver.js';
import {FOERSTE_FILM, Filmliste} from './side/filmliste.js';
import {Historieformular} from './side/historieformular.js';
import {Legetoejsformular} from './side/legetoejsformular.js';

const KORTFILM = 'kort';

const server = new Familieserver(SERVER);
const afspiller = new Afspiller(new Filmlaerred(element('scene')));
const filmliste = new Filmliste(visFilm);
const billedkort = new Billedkort((manuskript, fra) => visFilm(manuskript, KORTFILM, {fra}));
const bestillinger = new Bestillinger(server, {visAdgang, modtagIndhold});
new Historieformular({server, bestillinger, billedkort});
new Legetoejsformular({server, bestillinger});

function visFilm(manuskript, id, valg) {
  afspiller.vis(manuskript, valg);
  element('gem').hidden = id !== KORTFILM || !billedkort.harKort;
  filmliste.marker(id);
}

function modtagIndhold({film, nyFigur, nyFilm}) {
  filmliste.saetFamiliens(film);
  if (nyFigur) billedkort.praesenter(nyFigur);
  else if (nyFilm) visFilm(nyFilm.manuskript, nyFilm.id);
  billedkort.tegn();
}

function visAdgang(harAdgang) {
  element('fortael').hidden = element('nytlegetoej').hidden = !harAdgang;
  element('kodefelt').hidden = harAdgang || !SERVER;
}

function gemFilm() {
  const titel = filmliste.gem(afspiller.manuskript);
  if (!titel) {
    visBesked('kortbesked', 'Filmen kunne ikke gemmes på denne iPad.', true);
    return;
  }
  element('gem').hidden = true;
  element('filmtitel').textContent = titel;
}

function brugKode() {
  server.brugKode(element('kode').value);
  visBesked('kodebesked', '');
  bestillinger.hent();
}

element('gem').addEventListener('click', gemFilm);
element('brugkode').addEventListener('click', brugKode);
visAdgang(server.klar);
visFilm(FASTE_FILM[0], FOERSTE_FILM);
billedkort.tegn();
bestillinger.hent();
