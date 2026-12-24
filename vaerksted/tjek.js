/* Kaldes af tjek.py. Bruger appens egne regler, så værkstedet og iPad'en altid er enige. */
import {FIGURER} from '../app/figur/figurer.js';
import {rensTegning} from '../app/figur/tegningsrens.js';
import {VINKLER} from '../app/figur/vinkler.js';
import {Filmlaerred} from '../app/film/filmlaerred.js';
import {planlaegFilm} from '../app/film/filmplan.js';
import {rensManuskript} from '../app/film/manuskript.js';

const FELT = 400;
const laerred = new Filmlaerred(document.getElementById('scene'));

const felt = (indhold, kolonne, raekke) =>
  `<svg x="${FELT * kolonne}" y="${FELT * raekke}" width="${FELT}" height="${FELT}" viewBox="0 0 400 400">${indhold}</svg>`;

/* Hvert led drejet til et af sine yderpunkter, så huller mellem delene bliver synlige. */
function drejet({tegning, dele}, yderpunkt, mund) {
  const kasse = document.createElement('div');
  kasse.innerHTML = `<svg>${tegning}</svg>`;
  dele.forEach((del, nr) => {
    if (del.forælder) kasse.querySelector('#ny_' + del.id).setAttribute('transform', `rotate(${del.rotation[(nr + yderpunkt) % 2]} ${del.drejepunkt})`);
  });
  kasse.querySelectorAll('[id*="-mund-"]').forEach(m => m.setAttribute('display', m.id.endsWith(mund) ? 'inline' : 'none'));
  return kasse.firstChild.innerHTML;
}

/* Øverst figuren i ro. Derunder alle led drejet til hver sin side. */
function visTegninger(kilder) {
  const tegninger = Object.entries(kilder).map(([vinkel, kilde]) => rensTegning(kilde, vinkel, 'ny'));
  const raekker = [t => t.tegning, t => drejet(t, 0, 'glad'), t => drejet(t, 1, 'aaben')];
  const felter = raekker.flatMap((tegn, raekke) => tegninger.map((t, kolonne) => felt(tegn(t), kolonne, raekke)));
  document.body.innerHTML = `<svg id="ark" viewBox="0 0 1600 1200" width="1600" height="1200"><rect width="1600" height="1200" fill="#EAF4F7"/><defs>${tegninger.map(t => t.klip).join('')}</defs>${felter.join('')}</svg>`;
}

const navnePaaDele = (kilde, vinkel) => rensTegning(kilde, vinkel, 'ny').dele.map(del => del.id.slice(vinkel.length + 1));

/* Nye figurer låner Fredes tegninger, for kun manuskriptet skal prøves. Id'erne skiftes, så to kan stå på samme scene. */
function laanFrede(noegle) {
  return {...JSON.parse(JSON.stringify(FIGURER.Frede).replaceAll('Frede_', noegle + '_')), noegle};
}

function planlaeg(raat, navne) {
  navne.forEach((navn, nr) => {
    FIGURER[navn] ??= laanFrede('laant' + nr);
  });
  const manuskript = rensManuskript(raat),
    film = planlaegFilm(manuskript);
  laerred.opsaet(film);
  return {manuskript, varighed: film.varighed, trinslut: film.trin.map(trin => trin.til)};
}

function billedeVed(tid) {
  laerred.tegn(tid);
  return laerred.svg.outerHTML;
}

window.vaerksted = {vinkler: Object.keys(VINKLER), visTegninger, navnePaaDele, planlaeg, billedeVed};
