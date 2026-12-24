import {KRAEFTER, fyldIKraft, stregIKraft} from './kraefter.js';
import {glimt, ingenPartikler} from './partikler.js';

/* Farver én figur om og tegner partiklerne omkring den. Husker den nuværende kraft, så figuren kun farves ved et skift. */
export class Kraftlag {
  constructor(figur) {
    this.bag = figur.querySelector('.kraft-bag');
    this.foran = figur.querySelector('.kraft-foran');
    this.vinkler = [...figur.querySelectorAll('.vinkel')];
    this.farvede = [...figur.querySelectorAll('.vinkel [fill], .vinkel [stroke]')].filter(form => !form.closest('[id*="-oeje"]'));
    this.navn = null;
    this.bokse = {};
  }

  vis({kraft, vinkel, glimt: glimtAndel}, krop, tid) {
    const navn = kraft || null;
    if (navn !== this.navn) this.skift(navn);
    this.bokse[vinkel] ??= krop.getBBox();
    const {bag, foran} = (KRAEFTER[navn]?.partikler ?? ingenPartikler)(tid, this.bokse[vinkel]);
    this.bag.innerHTML = bag;
    this.foran.innerHTML = foran + (glimtAndel != null ? glimt(glimtAndel) : '');
  }

  skift(navn) {
    this.navn = navn;
    const kraft = KRAEFTER[navn];
    for (const vinkel of this.vinkler) vinkel.style.opacity = kraft && kraft.synlighed < 1 ? kraft.synlighed : '';
    for (const form of this.farvede) {
      form.style.fill = fyldIKraft(form.getAttribute('fill'), kraft);
      form.style.stroke = stregIKraft(form.getAttribute('stroke'), kraft);
    }
  }
}
