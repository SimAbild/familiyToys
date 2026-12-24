{
const $ = id => document.getElementById(id), laerred = new Filmlaerred($('scene')), modtager = new Modtager(SERVER), fotos = {};
const historie = {figurer: ['Frede'], sted: 'eng', tid: 'dag', kort: []};
const HENT_HVERT = 10_000, MAKS_FIGURER = 2, stille = matchMedia('(prefers-reduced-motion: reduce)').matches;
let film, tid = 0, sidst = 0, spiller = false, aktivFilm = null, aktivFigur = 'Frede', familiefilm = [], hentUr = null, bestillinger = [];

const hukommelse = {
  hent(noegle, ellers) { try { return JSON.parse(localStorage.getItem(noegle)) ?? ellers; } catch { return ellers; } },
  gem(noegle, vaerdi) { try { localStorage.setItem(noegle, JSON.stringify(vaerdi)); return true; } catch { return false; } }
};
const besked = (id, tekst, fejl = false) => { $(id).textContent = tekst; $(id).classList.toggle('fejl', fejl); };
function bekraeftet(knap) { if (knap.textContent === 'Slet helt?') return true; knap.textContent = 'Slet helt?'; setTimeout(() => { knap.textContent = 'Slet'; }, 4000); return false; }

/* --- afspilning --- */
function visTid(nyTid) { tid = klemInd(nyTid, 0, film.varighed); laerred.tegn(tid); $('spole').value = tid; }
function tik(nu) {
  if (!spiller) return;
  visTid(tid + Math.min(.05, (nu - sidst) / 1000)); sidst = nu;
  if (tid >= film.varighed) return saetSpiller(false);
  requestAnimationFrame(tik);
}
function saetSpiller(til) {
  const starter = til && !spiller; spiller = til;
  if (starter) { if (tid >= film.varighed) tid = 0; sidst = performance.now(); requestAnimationFrame(tik); }
  $('afspil').textContent = til ? 'Pause' : tid >= film.varighed ? 'Se igen' : 'Afspil';
}
function visFilm(manuskript, noegle, {fra = 0, start = !stille} = {}) {
  film = planlaegFilm(manuskript); aktivFilm = noegle; laerred.opsaet(film);
  $('spole').max = film.varighed; $('filmtitel').textContent = manuskript.titel; $('scene').setAttribute('aria-label', `Tegnefilm: ${manuskript.titel}`);
  saetSpiller(false); visTid(fra); saetSpiller(start); $('gem').hidden = noegle !== 'kort' || !historie.kort.length; tegnFilmliste();
}

/* --- billedkort --- */
const kortknap = (data, navn, svg, valgt) => `<button class="kort" ${data} ${valgt === undefined ? '' : `aria-pressed="${valgt}"`}>${svg}${navn}</button>`;
function stedbillede(sted) {
  const {bag, foran} = scenelag({sted, tid: 'dag', bro: true}), x = sted === 'soe' ? 700 : 0;
  return `<svg viewBox="80 130 640 440" aria-hidden="true">${(bag + foran).replaceAll('himmel', 'himmel_' + sted).replace(/<g data-dybde="([\d.]+)">/g, (_, d) => `<g transform="translate(${-x * d} 0)">`)}</svg>`;
}
function tegnVaerktoej() {
  $('figurvalg').innerHTML = Object.keys(FIGURER).map(n => kortknap(`data-figur="${n}"`, n, `<svg viewBox="0 20 400 350" aria-hidden="true">${miniature(n, 'skraat')}</svg>`, historie.figurer.includes(n))).join('');
  document.querySelectorAll('#stedvalg .kort').forEach(k => k.setAttribute('aria-pressed', k.dataset.sted === historie.sted));
  $('tidvalg').innerHTML = Object.entries(TIDNAVNE).map(([t, navn]) => `<button class="pille" data-tid="${t}" aria-pressed="${t === historie.tid}">${navn}</button>`).join('');
  $('hvemgoer').hidden = historie.figurer.length < 2;
  $('hvemgoer').innerHTML = historie.figurer.map(n => `<button class="pille" data-goer="${n}" aria-pressed="${n === aktivFigur}">${n}</button>`).join('');
  $('kortvalg').innerHTML = Object.entries(KORT).filter(([id]) => kortKanBruges(id, historie)).map(([id, k]) => kortknap(`data-kort="${id}"`, k.navn, k.ikon)).join('');
  $('historie').innerHTML = historie.kort.map((k, i) => `<li><button data-fjern="${i}" aria-label="Fjern: ${k.hvem} ${KORT[k.id].navn.toLowerCase()}">${KORT[k.id].ikon}${historie.figurer.length > 1 ? k.hvem : KORT[k.id].navn}</button></li>`).join('') || '<li class="tom">Tryk på et kort for at begynde</li>';
  $('historie').scrollLeft = $('historie').scrollWidth;
}
/* Det nye kort afspilles med det samme, så barnet ser, hvad det gør. */
function visHistorie(fraKort = 0) {
  historie.kort = historie.kort.filter(k => historie.figurer.includes(k.hvem) && (KORT[k.id].antal || 1) <= historie.figurer.length && (KORT[k.id].kunSted || historie.sted) === historie.sted);
  if (!historie.figurer.includes(aktivFigur)) aktivFigur = historie.figurer[0];
  const trinFoer = filmFraKort({...historie, kort: historie.kort.slice(0, fraKort)}).trin.length, manuskript = filmFraKort(historie), fra = fraKort ? planlaegFilm(manuskript).trin[trinFoer]?.fra ?? 0 : 0;
  visFilm(manuskript, 'kort', {fra}); tegnVaerktoej();
}
function vaelgFigur(navn) {
  const med = historie.figurer.includes(navn);
  if (med && historie.figurer.length > 1) historie.figurer = historie.figurer.filter(n => n !== navn);
  else if (!med) { historie.figurer = [...historie.figurer, navn].slice(-MAKS_FIGURER); aktivFigur = navn; }
  visHistorie();
}
const KLIK = {
  figur: vaelgFigur,
  sted: sted => { historie.sted = sted; visHistorie(); },
  tid: nyTid => { historie.tid = nyTid; visHistorie(); },
  goer: navn => { aktivFigur = navn; tegnVaerktoej(); },
  kort: id => { historie.kort.push({id, hvem: aktivFigur}); visHistorie(historie.kort.length - 1); besked('kortbesked', historie.kort.length === MAKS_KORT ? 'Nu er filmen fuld. Tryk på et kort i rækken for at fjerne det.' : ''); },
  fjern: nr => { historie.kort.splice(+nr, 1); visHistorie(); besked('kortbesked', ''); }
};
function klikVaerktoej(e) { const knap = e.target.closest('button'); for (const [navn, goerDet] of Object.entries(KLIK)) if (knap?.dataset[navn] !== undefined) return goerDet(knap.dataset[navn]); }

/* --- film --- */
const egneFilm = () => hukommelse.hent('film', []);
function gemFilm() {
  const nr = egneFilm().length + 1, titel = `${film.manuskript.titel} ${nr}`, id = 'egen' + Date.now().toString(36);
  if (!hukommelse.gem('film', [{id, manuskript: {...film.manuskript, titel}}, ...egneFilm()])) return besked('kortbesked', 'Filmen kunne ikke gemmes på denne iPad.', true);
  aktivFilm = id; $('gem').hidden = true; $('filmtitel').textContent = titel; tegnFilmliste();
}
const alleFilm = () => [...egneFilm().map(f => ({...f, kanSlettes: true})), ...familiefilm, ...FASTE_FILM.map((manuskript, i) => ({id: 'fast' + i, manuskript}))];
function tegnFilmliste() {
  $('filmliste').replaceChildren(...alleFilm().map(({id, manuskript, kanSlettes}) => {
    const li = document.createElement('li'), vis = document.createElement('button'); vis.className = 'vis'; vis.dataset.vis = id; vis.textContent = manuskript.titel; vis.setAttribute('aria-current', id === aktivFilm); li.append(vis);
    if (kanSlettes) { const slet = document.createElement('button'); slet.className = 'slet'; slet.dataset.slet = id; slet.textContent = 'Slet'; slet.setAttribute('aria-label', `Slet ${manuskript.titel}`); li.append(slet); }
    return li;
  }));
}
function klikFilmliste({target}) {
  const {vis, slet} = target.dataset;
  if (vis) { try { visFilm(rensManuskript(alleFilm().find(f => f.id === vis).manuskript), vis); $('scene').scrollIntoView({block: 'start', behavior: stille ? 'auto' : 'smooth'}); } catch { besked('kortbesked', 'Filmen kan ikke vises, fordi en figur mangler.', true); } }
  if (slet && bekraeftet(target)) { hukommelse.gem('film', egneFilm().filter(f => f.id !== slet)); tegnFilmliste(); }
}

/* --- til og fra Claude --- */
const ventekort = ({type, navn, procent, trin, status}) => {
  const kort = document.createElement('div'); kort.className = 'vent';
  kort.innerHTML = `<div class="cirkel" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${+procent}"><svg viewBox="0 0 120 120" aria-hidden="true"><circle class="spor" cx="60" cy="60" r="52"/><circle class="ring" cx="60" cy="60" r="52" pathLength="100" stroke-dashoffset="${100 - procent}"/></svg><b>${status === 'fejlet' ? '!' : `${+procent} %`}</b></div><div><p></p><p></p></div>`;
  const [overskrift, tekst] = kort.querySelectorAll('p'); overskrift.textContent = status === 'fejlet' ? `${navn} lykkedes ikke` : type === 'figur' ? `Claude tegner ${navn}` : 'Claude laver din film'; tekst.textContent = trin;
  return kort;
};
function modtagIndhold(indhold) {
  const foer = bestillinger; bestillinger = indhold.bestillinger;
  let nyFigur = null;
  for (const {id, navn, om, kraft, kilder} of indhold.figurer) if (!FIGURER[navn]) try { FIGURER[navn] = figurFraKilder({noegle: 'f' + id.replaceAll('-', ''), om, kraft, kilder}); if (foer.some(b => b.id === id)) nyFigur = navn; } catch (e) { console.error('Figuren kunne ikke læses', navn, e); }
  familiefilm = indhold.film.flatMap(({id, manuskript}) => { try { return [{id, manuskript: rensManuskript(manuskript)}]; } catch { return []; } });
  $('paavej').replaceChildren(...bestillinger.map(ventekort));
  const nyFilm = familiefilm.find(f => foer.some(b => b.id === f.id));
  if (nyFigur) { Object.assign(historie, {figurer: [nyFigur], sted: FIGURER[nyFigur].kraft === 'lava' ? 'vulkan' : 'eng', kort: ['hej', 'hop', 'dans'].map(id => ({id, hvem: nyFigur}))}); visHistorie(); }
  else if (nyFilm) visFilm(nyFilm.manuskript, nyFilm.id);
  tegnVaerktoej(); tegnFilmliste();
}
async function hentIndhold() {
  clearTimeout(hentUr); if (!modtager.klar || document.hidden) return;
  try { modtagIndhold(await modtager.hentIndhold()); visAdgang(true); }
  catch (e) { if (e.status === 401) { visAdgang(false); besked('kodebesked', e.message, true); return; } console.error(e); }
  if (bestillinger.some(b => b.status !== 'fejlet')) hentUr = setTimeout(hentIndhold, HENT_HVERT);
}
function visAdgang(ja) { $('fortael').hidden = $('nytlegetoej').hidden = !ja; $('kodefelt').hidden = ja || !SERVER; }

async function send(knap, beskedId, sendDet, tak) {
  knap.disabled = true; besked(beskedId, 'Sender …');
  try { const {id} = await sendDet(); bestillinger.push({id}); tak(); besked(beskedId, 'Sendt! Følg cirklen ved filmen.'); await hentIndhold(); $('paavej').scrollIntoView({block: 'center', behavior: stille ? 'auto' : 'smooth'}); }
  catch (e) { besked(beskedId, e.message, true); }
  finally { knap.disabled = false; }
}
function sendHistorie() {
  const ide = $('ide').value.trim(); if (!ide) { besked('filmbesked', 'Skriv først, hvad der skal ske.', true); return $('ide').focus(); }
  const naevnte = Object.keys(FIGURER).filter(n => ide.toLowerCase().includes(n.toLowerCase()));
  return send($('sendfilm'), 'filmbesked', () => modtager.sendFilm(ide, naevnte.length ? naevnte.slice(0, 3) : historie.figurer), () => { $('ide').value = ''; });
}
function tegnFotofelter() {
  $('fotos').innerHTML = Object.entries(VINKLER).map(([v, navn]) => `<label class="foto" id="felt-${v}"><span class="billede"><svg viewBox="0 20 400 350" aria-hidden="true">${miniature('Frede', v)}</svg></span><span>${navn}</span><input id="foto-${v}" data-vinkel="${v}" type="file" accept="image/*"></label>`).join('');
}
async function vaelgFoto({target}) {
  const vinkel = target.dataset.vinkel, fil = target.files[0]; if (!fil) return;
  try {
    fotos[vinkel] = await lavFoto(fil);
    const billede = new Image(); billede.alt = `Dit foto: ${VINKLER[vinkel]}`; billede.src = URL.createObjectURL(fotos[vinkel]);
    $('felt-' + vinkel).querySelector('.billede').replaceChildren(billede); $('felt-' + vinkel).classList.add('klar'); besked('figurbesked', '');
  } catch (e) { console.error(e); besked('figurbesked', 'Billedet kunne ikke åbnes. Prøv et andet.', true); }
}
function sendLegetoej() {
  const mangler = Object.keys(VINKLER).filter(v => !fotos[v]), navn = $('navn').value.trim();
  if (mangler.length) return besked('figurbesked', `Der mangler et billede: ${mangler.map(v => VINKLER[v].toLowerCase()).join(', ')}.`, true);
  if (!navn) { besked('figurbesked', 'Giv legetøjet et navn først.', true); return $('navn').focus(); }
  return send($('sendfigur'), 'figurbesked', () => modtager.sendFigur(navn, fotos), () => { Object.keys(fotos).forEach(v => delete fotos[v]); $('navn').value = ''; tegnFotofelter(); });
}

$('stedvalg').innerHTML = Object.entries(STEDNAVNE).map(([s, navn]) => kortknap(`data-sted="${s}"`, navn, stedbillede(s), s === historie.sted)).join('');
tegnFotofelter(); tegnVaerktoej(); visAdgang(modtager.klar); visFilm(FASTE_FILM[0], 'fast0');
document.querySelector('.vaerktoej').addEventListener('click', klikVaerktoej);
$('afspil').addEventListener('click', () => saetSpiller(!spiller));
$('spole').addEventListener('input', e => { saetSpiller(false); visTid(+e.target.value); saetSpiller(false); });
$('gem').addEventListener('click', gemFilm); $('filmliste').addEventListener('click', klikFilmliste);
$('fotos').addEventListener('change', vaelgFoto); $('sendfigur').addEventListener('click', sendLegetoej); $('sendfilm').addEventListener('click', sendHistorie);
$('brugkode').addEventListener('click', () => { modtager.gemKode($('kode').value); besked('kodebesked', ''); hentIndhold(); });
document.addEventListener('visibilitychange', hentIndhold); hentIndhold();
}
