import {FIGURER} from '../figur/figurer.js';
import {element, visBesked} from './element.js';

const MAKS_FIGURER = 3,
  BESKED = 'filmbesked';

/* Barnets frie historie. Er der ingen figurer i teksten, bruges dem, der er valgt på kortene. */
export class Historieformular {
  constructor({server, bestillinger, billedkort}) {
    Object.assign(this, {server, bestillinger, billedkort});
    element('sendfilm').addEventListener('click', () => this.send());
  }

  send() {
    const felt = element('ide'),
      ide = felt.value.trim();
    if (!ide) {
      visBesked(BESKED, 'Skriv først, hvad der skal ske.', true);
      felt.focus();
      return;
    }
    const naevnte = Object.keys(FIGURER).filter(navn => ide.toLowerCase().includes(navn.toLowerCase()));
    const figurer = naevnte.length ? naevnte.slice(0, MAKS_FIGURER) : this.billedkort.figurer;
    this.bestillinger.send({
      knap: element('sendfilm'),
      beskedId: BESKED,
      sendDet: () => this.server.sendFilm(ide, figurer),
      ryd: () => {
        felt.value = '';
      }
    });
  }
}
