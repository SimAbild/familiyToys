/* Kør: node --test test/film.test.js
   Er en ændring af filmene med vilje, så lav et nyt facit: OPDATER_FACIT=1 node --test test/film.test.js */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync, writeFileSync} from 'node:fs';
import {test} from 'node:test';
import {FIGURER} from '../app/figur/figurer.js';
import {FASTE_FILM} from '../app/film/faste_film.js';
import {planlaegFilm} from '../app/film/filmplan.js';
import {bloedtKamera} from '../app/film/kamera.js';
import {rensManuskript} from '../app/film/manuskript.js';
import {tilstand} from '../app/film/tilstand.js';
import {KORT} from '../app/kort/kort.js';
import {filmFraKort, kortKanBruges} from '../app/kort/kortfilm.js';
import {scenelag} from '../app/scene/landskab.js';
import {filmproever, filmSomTekst} from './filmproever.js';

const FACIT = new URL('./facit.json', import.meta.url);
const motor = {rensManuskript, planlaegFilm, tilstand, bloedtKamera, scenelag};
FIGURER.Bo = {...FIGURER.Frede, noegle: 'Bo'};

const grupper = filmproever({FASTE_FILM, KORT, filmFraKort, kortKanBruges});
const aftryk = film => film.reduce((hash, raat) => hash.update(filmSomTekst(motor, raat)), createHash('sha256')).digest('hex');

if (process.env.OPDATER_FACIT) {
  writeFileSync(FACIT, JSON.stringify(Object.fromEntries(Object.entries(grupper).map(([navn, film]) => [navn, aftryk(film)])), null, 2) + '\n');
}
const facit = JSON.parse(readFileSync(FACIT, 'utf8'));
for (const [navn, film] of Object.entries(grupper)) test(`filmen er uændret: ${navn}`, () => assert.equal(aftryk(film), facit[navn]));
