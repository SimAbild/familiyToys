import {planlaegFilm} from '../film/filmplan.js';
import {klemInd} from '../regning.js';
import {element, roligSkaerm} from './element.js';

const LAENGSTE_SPRING = 0.05;

/* Spiller én film ad gangen med start, pause og spoling. */
export class Afspiller {
  constructor(laerred) {
    this.laerred = laerred;
    this.tid = 0;
    this.spiller = false;
    element('afspil').addEventListener('click', () => this.saetSpiller(!this.spiller));
    element('spole').addEventListener('input', e => this.spol(+e.target.value));
  }

  get manuskript() {
    return this.film.manuskript;
  }

  vis(manuskript, {fra = 0, start = !roligSkaerm} = {}) {
    this.film = planlaegFilm(manuskript);
    this.laerred.opsaet(this.film);
    element('spole').max = this.film.varighed;
    element('filmtitel').textContent = manuskript.titel;
    element('scene').setAttribute('aria-label', `Tegnefilm: ${manuskript.titel}`);
    this.spol(fra);
    this.saetSpiller(start);
  }

  spol(tid) {
    this.visTid(tid);
    this.saetSpiller(false);
  }

  visTid(tid) {
    this.tid = klemInd(tid, 0, this.film.varighed);
    this.laerred.tegn(this.tid);
    element('spole').value = this.tid;
  }

  saetSpiller(til) {
    const starter = til && !this.spiller;
    this.spiller = til;
    if (starter) {
      if (this.erSlut) this.tid = 0;
      this.sidsteBillede = performance.now();
      this.bestilBillede();
    }
    element('afspil').textContent = til ? 'Pause' : this.erSlut ? 'Se igen' : 'Afspil';
  }

  get erSlut() {
    return this.tid >= this.film.varighed;
  }

  /* Der må kun være ét billede på vej, også når en ny film starter midt i en anden. */
  bestilBillede() {
    cancelAnimationFrame(this.billede);
    this.billede = requestAnimationFrame(nu => this.naesteBillede(nu));
  }

  naesteBillede(nu) {
    if (!this.spiller) return;
    this.visTid(this.tid + Math.min(LAENGSTE_SPRING, (nu - this.sidsteBillede) / 1000));
    this.sidsteBillede = nu;
    if (this.erSlut) this.saetSpiller(false);
    else this.bestilBillede();
  }
}
