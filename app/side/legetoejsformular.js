import {miniature} from '../figur/figur.js';
import {VINKLER} from '../figur/vinkler.js';
import {element, visBesked} from './element.js';
import {lavFoto} from './foto.js';

const BESKED = 'figurbesked',
  FORBILLEDE = 'Frede';
const fotofelt = ([vinkel, navn]) =>
  `<label class="foto" id="felt-${vinkel}"><span class="billede">${miniature(FORBILLEDE, vinkel)}</span><span>${navn}</span><input id="foto-${vinkel}" data-vinkel="${vinkel}" type="file" accept="image/*"></label>`;

/* Fire fotos og et navn. Fotoene bliver stående, hvis det ikke lykkes at sende dem. */
export class Legetoejsformular {
  constructor({server, bestillinger}) {
    Object.assign(this, {server, bestillinger});
    this.ryd();
    element('fotos').addEventListener('change', e => this.vaelgFoto(e.target));
    element('sendfigur').addEventListener('click', () => this.send());
  }

  ryd() {
    this.fotos = {};
    element('navn').value = '';
    element('fotos').innerHTML = Object.entries(VINKLER).map(fotofelt).join('');
  }

  async vaelgFoto({dataset: {vinkel}, files: [fil]}) {
    if (!fil) return;
    try {
      this.fotos[vinkel] = await lavFoto(fil);
      this.visFoto(vinkel);
      visBesked(BESKED, '');
    } catch (fejl) {
      console.error(fejl);
      visBesked(BESKED, 'Billedet kunne ikke åbnes. Prøv et andet.', true);
    }
  }

  visFoto(vinkel) {
    const billede = new Image(),
      felt = element('felt-' + vinkel);
    billede.alt = `Dit foto: ${VINKLER[vinkel]}`;
    billede.src = URL.createObjectURL(this.fotos[vinkel]);
    felt.querySelector('.billede').replaceChildren(billede);
    felt.classList.add('klar');
  }

  send() {
    const mangler = Object.keys(VINKLER).filter(vinkel => !this.fotos[vinkel]),
      navn = element('navn').value.trim();
    if (mangler.length) {
      visBesked(BESKED, `Der mangler et billede: ${mangler.map(vinkel => VINKLER[vinkel].toLowerCase()).join(', ')}.`, true);
      return;
    }
    if (!navn) {
      visBesked(BESKED, 'Giv legetøjet et navn først.', true);
      element('navn').focus();
      return;
    }
    this.bestillinger.send({knap: element('sendfigur'), beskedId: BESKED, sendDet: () => this.server.sendFigur(navn, this.fotos), ryd: () => this.ryd()});
  }
}
