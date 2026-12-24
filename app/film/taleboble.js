import {klemInd} from '../regning.js';
import {jordhoejde} from '../scene/landskab.js';
import {JORD_Y} from '../scene/soe.js';

const TEGN_PR_LINJE = 25,
  TEGNBREDDE = 20,
  LINJEHOEJDE = 44,
  MINDSTE_BREDDE = 180,
  KANT = 12,
  SCENEBREDDE = 800,
  HORISONT = 470;

function brydTekst(tekst, bredde) {
  const linjer = [];
  for (const ord of tekst.split(/\s+/)) {
    const forlaenget = `${linjer.at(-1)} ${ord}`;
    if (linjer.length && forlaenget.length <= bredde) linjer[linjer.length - 1] = forlaenget;
    else linjer.push(ord);
  }
  return linjer;
}

const bobleform = ({x, bredde, hoejde, spids}) =>
  `<path d="M${x + 26} 14H${x + bredde - 26}a26 26 0 0 1 26 26V${hoejde - 12}a26 26 0 0 1-26 26H${spids + 22}L${spids} ${hoejde + 50}L${spids - 18} ${hoejde + 14}H${x + 26}a26 26 0 0 1-26-26V40a26 26 0 0 1 26-26Z" fill="#fff" stroke="#35190F" stroke-width="5" stroke-linejoin="round"/>`;
const tomLinje = (midte, nr) =>
  `<text x="${midte}" y="${61 + nr * LINJEHOEJDE}" text-anchor="middle" fill="#35190F" font-family="'Baloo 2',system-ui,sans-serif" font-weight="700" font-size="38"></text>`;

export class Taleboble {
  constructor(element) {
    this.element = element;
  }

  tegn(taler, kamera, manuskript) {
    if (!taler) {
      this.element.innerHTML = '';
      return;
    }
    const linjer = brydTekst(taler.heleReplikken, TEGN_PR_LINJE),
      form = this.maal(linjer, taler, kamera);
    const issen = HORISONT + (JORD_Y - 300 + jordhoejde(taler.x, manuskript) - HORISONT) * kamera.zoom;
    this.element.setAttribute('transform', `translate(0 ${Math.max(0, issen - form.hoejde - 56)})`);
    this.element.innerHTML = bobleform(form) + linjer.map((_, nr) => tomLinje(form.x + form.bredde / 2, nr)).join('');
    this.skrivLinjer(linjer, taler.replik.length);
  }

  /* Boblen har plads til hele replikken fra starten, så den ikke vokser, mens figuren taler. */
  maal(linjer, {x: figurX, vinkel, ret}, kamera) {
    const bredde = Math.max(MINDSTE_BREDDE, Math.max(...linjer.map(l => l.length)) * TEGNBREDDE + 56),
      hoejde = linjer.length * LINJEHOEJDE + 26;
    const hovedX = SCENEBREDDE / 2 + (figurX + (vinkel === 'forfra' ? 0 : ret * 48) - kamera.x) * kamera.zoom;
    const x = klemInd(hovedX - bredde / 2, KANT, SCENEBREDDE - KANT - bredde);
    return {x, bredde, hoejde, spids: klemInd(hovedX, x + 40, x + bredde - 40)};
  }

  /* Replikken kan komme fra et barn eller fra Claude, så den sættes som tekst og aldrig som HTML. */
  skrivLinjer(linjer, sagteTegn) {
    let tilbage = sagteTegn;
    this.element.querySelectorAll('text').forEach((element, nr) => {
      element.textContent = linjer[nr].slice(0, Math.max(0, tilbage));
      tilbage -= linjer[nr].length + 1;
    });
  }
}
