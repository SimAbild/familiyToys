const pladsTilX = plads => 200 + plads * 180;
const GAA_FART = 230, LOEB_FART = 430, STOED_FART = 560, SKRIDT = 143, KROPSAFSTAND = 350, RAEKKEVIDDE = 185;
const FULD_CIRKEL = Math.PI * 2;
const modRetning = r => r === 'venstre' ? -1 : 1;
const klemInd = (v, a, b) => Math.min(b, Math.max(a, v));

function gangbevaegelse(meter, styrke) {
  const f = meter / SKRIDT * FULD_CIRKEL, a = 24 * styrke, s = Math.sin;
  return {vinkel: 'side', gaar: styrke * Math.abs(s(f)), hop: 4 * styrke * Math.abs(s(f)), drej: {'forben-naer': a * s(f), 'bagben-fjern': a * s(f + .4), 'forben-fjern': -a * s(f), 'bagben-naer': -a * s(f + .4), hoved: 3 * s(2 * f) * styrke, hudfold: 6 * s(2 * f - 1) * styrke, hale: 12 * s(f * .8), krop: 1.2 * s(2 * f) * styrke}};
}
function gaaTil(a, maal, fart, t) {
  const laengde = Math.abs(maal - a.x), varighed = laengde / fart, ret = Math.sign(maal - a.x) || a.ret;
  const gaaet = Math.min(laengde, Math.max(0, t) * fart), styrke = klemInd(Math.min(t / .15, (varighed - t) / .2), 0, 1);
  return {...gangbevaegelse(gaaet, styrke), x: a.x + ret * gaaet, ret, varighed};
}
const talevinkel = a => a.vinkel === 'forfra' ? 'forfra' : 'skraat';
const maalVed = (a, x) => x - (Math.sign(x - a.x) || a.ret) * RAEKKEVIDDE;

/* Hver handling ved selv, hvor længe den varer, hvordan den ser ud, og hvor figuren ender. */
const flyt = fart => ({
  varighed: (a, h) => Math.max(.3, Math.abs(pladsTilX(h.til) - a.x) / fart),
  pose: (a, h, t) => ({mund: 'glad', ...gaaTil(a, pladsTilX(h.til), fart, t)}),
  slut: (a, h) => ({x: pladsTilX(h.til), ret: Math.sign(pladsTilX(h.til) - a.x) || a.ret, vinkel: 'side'})
});
const HANDLINGER = {
  gaa: flyt(GAA_FART), loeb: flyt(LOEB_FART),
  vent: {varighed: () => 1, pose: () => ({}), slut: () => ({})},
  vend: {
    varighed: () => .6, pose: (a, h) => HANDLINGER.vend.slut(a, h),
    slut: (a, h) => h.mod === 'os' ? {vinkel: 'forfra'} : h.mod === 'vaek' ? {vinkel: 'bagfra'} : {vinkel: 'side', ret: modRetning(h.mod)}
  },
  sig: {
    varighed: (a, h) => 1.3 + h.replik.length / 14,
    pose: (a, h, t) => { const taler = t < h.replik.length / 15 + .1; return {vinkel: talevinkel(a), replik: h.replik.slice(0, Math.ceil(t * 15)), heleReplikken: h.replik, mund: taler ? (Math.sin(t * 21) > -.1 ? 'aaben' : 'lukket') : 'glad', drej: {hoved: taler ? 5 * Math.sin(t * 5) : 0, hudfold: 5 * Math.sin(t * 5 - 1), hale: 8 * Math.sin(t * 3)}}; },
    slut: a => ({vinkel: talevinkel(a)})
  },
  hop: {
    varighed: () => 1.5,
    pose: (a, h, t, p) => { const u = Math.sin(p * FULD_CIRKEL); return {hop: 75 * Math.abs(u), klem: .07 * (1 - Math.min(1, Math.abs(u) * 3)), mund: 'glad', drej: {hoved: 6 * u, hale: 20 * u}}; }, slut: () => ({})
  },
  dans: {
    varighed: () => 3.2,
    pose: (a, h, t) => { const s = Math.sin(t * 7.85); return {vinkel: ['forfra', 'skraat', 'forfra', 'bagfra'][Math.floor(t / .8) % 4], hop: 26 * Math.abs(s), haeld: 7 * s, mund: 'glad', tegn: '♪', drej: {hoved: 9 * s, hale: 22 * s, krop: 4 * s}}; }, slut: () => ({vinkel: 'forfra'})
  },
  sov: {
    varighed: () => 3,
    pose: (a, h, t) => ({vinkel: 'side', oejne: 'lukket', mund: 'lukket', tegn: 'Zzz', drej: {hoved: 11 + 3 * Math.sin(t * 2.4), hudfold: 3 * Math.sin(t * 2.4)}}), slut: () => ({vinkel: 'side'})
  },
  bange: {
    varighed: () => 1.6, pose: (a, h, t) => ({vinkel: talevinkel(a), ryst: 5 * Math.sin(t * 48), mund: 'aaben', tegn: '!', drej: {hoved: 3 * Math.sin(t * 40)}}), slut: a => ({vinkel: talevinkel(a)})
  },
  forvandl: {
    varighed: () => 2,
    pose: (a, h, t) => ({vinkel: talevinkel(a), kraft: t < .9 ? a.kraft : HANDLINGER.forvandl.slut(a, h).kraft, ryst: t < .9 ? 9 * t * Math.sin(t * 55) : 0, klem: t < .9 ? -.12 * glat(t / .9) : .1 * Math.sin((t - .9) * 14) * Math.max(0, 1.5 - t), hop: t > .9 ? 34 * Math.sin(klemInd((t - .9) / .7, 0, 1) * Math.PI) : 0, mund: t < .9 ? 'aaben' : 'glad', glimt: t > .75 && t < 1.5 ? (t - .75) / .75 : null}),
    slut: (a, h) => ({kraft: h.til === 'normal' ? null : h.til, vinkel: talevinkel(a)})
  },
  fald: {
    varighed: () => 2.4,
    pose: (a, h, t) => { const ned = glat(t / .4) - glat((t - 1.8) / .5), spark = 24 * Math.sin(t * 16) * ned; return {vinkel: 'side', rul: 180 * ned, mund: ned > .3 ? 'aaben' : 'lukket', hop: 40 * Math.sin(klemInd(t / .4, 0, 1) * Math.PI), drej: {'forben-naer': spark, 'bagben-fjern': spark, 'forben-fjern': -spark, 'bagben-naer': -spark}}; },
    slut: () => ({vinkel: 'side'})
  },
  gaa_vaek: {
    varighed: () => 4,
    pose: (a, h, t, p) => { const f = t * 1.5 * FULD_CIRKEL, s = Math.sin(f), op = Math.max(0, s), ned = Math.max(0, -s), d = 1 - Math.pow(1 - p, 1.35); return {vinkel: 'bagfra', dybde: d, loeft: {'bagben-venstre': -13 * op, 'bagben-hoejre': -13 * ned, 'forben-venstre': -9 * ned, 'forben-hoejre': -9 * op}, drej: {krop: 3 * s, hoved: 4 * s, hale: 20 * Math.sin(f * .7)}}; },
    slut: () => ({vaek: true})
  },
  spis: {
    varighed: (a, h) => Math.abs(maalVed(a, h.tingX) - a.x) / GAA_FART + 1.8,
    pose: (a, h, t) => { const g = gaaTil(a, maalVed(a, h.tingX), GAA_FART, t); if (t < g.varighed) return {...g, ret: Math.sign(h.tingX - a.x) || a.ret}; const u = t - g.varighed; return {...g, ret: Math.sign(h.tingX - a.x) || a.ret, mund: Math.sin(u * 18) > 0 ? 'aaben' : 'glad', drej: {hoved: 15 * glat(u * 4) * glat((1.8 - u) * 4), hale: 14 * Math.sin(u * 7)}}; },
    slut: (a, h) => ({x: maalVed(a, h.tingX), ret: Math.sign(h.tingX - a.x) || a.ret, vinkel: 'side'}),
    ting: (ting, h, t, varighed) => ({...ting, vaek: t > varighed - .8})
  },
  spark: {
    varighed: (a, h) => Math.abs(maalVed(a, h.tingX) - a.x) / GAA_FART + 1.7,
    pose: (a, h, t) => { const g = gaaTil(a, maalVed(a, h.tingX), GAA_FART, t), u = t - g.varighed, ret = Math.sign(h.tingX - a.x) || a.ret; return u < 0 ? {...g, ret} : {...g, ret, mund: 'glad', drej: {'forben-naer': -28 * Math.sin(klemInd(u / .45, 0, 1) * Math.PI), hoved: -6 * glat(u * 5)}}; },
    slut: (a, h) => HANDLINGER.spis.slut(a, h),
    ting: (ting, h, t, varighed) => { const u = klemInd((t - varighed + 1.45) / 1.3, 0, 1); return {...ting, x: h.tingX + h.ret * 480 * u, hop: 190 * Math.sin(u * Math.PI), drej: h.ret * 720 * u}; }
  },
  stoed: {
    varighed: (a, h) => h.bumsTid + 1.3,
    pose: (a, h, t) => {
      if (t < .6) return {vinkel: 'side', ret: h.ret, mund: 'lukket', drej: {hoved: 13 * glat(t * 3), 'forben-naer': 16 * Math.sin(t * 20)}};
      if (t < h.bumsTid) { const p = (t - .6) / (h.bumsTid - .6), x = bland(a.x, h.kontaktX, p); return {...gangbevaegelse(Math.abs(x - a.x), 1), x, ret: h.ret, mund: 'lukket', drej: {...gangbevaegelse(Math.abs(x - a.x), 1).drej, hoved: 15}}; }
      const u = t - h.bumsTid, q = glat(u / .5); return {vinkel: 'side', ret: h.ret, x: bland(h.kontaktX, h.slutX, q), hop: 42 * Math.sin(q * Math.PI), mund: 'aaben', oejne: u < .5 ? 'lukket' : null, drej: {hoved: -12 * (1 - glat((u - .5) / .6))}};
    },
    slut: (a, h) => ({x: h.slutX, ret: h.ret, vinkel: 'side'})
  },
  ramt: {
    varighed: () => 0,
    pose: (a, h, t) => { const u = t - h.bumsTid; if (u < 0) return {ret: h.ret, vinkel: 'side'}; const q = glat(u / .5); return {vinkel: 'side', ret: h.ret, x: bland(a.x, h.slutX, q), rul: 180 * (q - glat((u - .8) / .4)), hop: 60 * Math.sin(q * Math.PI), mund: 'aaben'}; },
    slut: (a, h) => ({x: h.slutX, ret: h.ret, vinkel: 'side'})
  }
};

/* Et stød kræver to figurer, så her regnes mødested og tidspunkt ud for dem begge. */
function planlaegStoed(handlinger, figurer) {
  for (const h of handlinger.filter(h => h.goer === 'stoed')) {
    if (h.bumsTid !== undefined) continue;
    const a = figurer[h.hvem], b = figurer[h.mod], modstoed = handlinger.find(x => x.hvem === h.mod && x.goer === 'stoed');
    const ret = Math.sign(b.x - a.x) || a.ret, afstand = Math.abs(b.x - a.x), loeb = Math.max(0, afstand - KROPSAFSTAND);
    const midt = (a.x + b.x) / 2, kontaktA = modstoed ? midt - ret * KROPSAFSTAND / 2 : b.x - ret * KROPSAFSTAND;
    const bumsTid = .6 + Math.max(.25, (modstoed ? loeb / 2 : loeb) / STOED_FART), bumsX = kontaktA + ret * KROPSAFSTAND / 2;
    Object.assign(h, {ret, bumsTid, bumsX, kontaktX: kontaktA, slutX: kontaktA - ret * (modstoed ? 110 : 30)});
    if (modstoed) Object.assign(modstoed, {ret: -ret, bumsTid, bumsX, kontaktX: midt + ret * KROPSAFSTAND / 2, slutX: midt + ret * (KROPSAFSTAND / 2 + 110)});
    else { const i = handlinger.findIndex(x => x.hvem === h.mod); if (i >= 0) handlinger.splice(i, 1); handlinger.push({hvem: h.mod, goer: 'ramt', ret: -ret, bumsTid, slutX: b.x + ret * 150}); }
  }
}

function planlaegFilm(manuskript) {
  let tid = 0, figurer = {}, ting = manuskript.ting.map(g => ({type: g.type, x: pladsTilX(g.plads)}));
  for (const f of manuskript.figurer) figurer[f.navn] = {x: pladsTilX(f.start), ret: modRetning(f.vender), vinkel: 'side', kraft: f.kraft ?? FIGURER[f.navn].kraft ?? null};
  const trin = manuskript.trin.map(kilde => {
    const handlinger = kilde.map(h => ({...h})).filter(h => !figurer[h.hvem].vaek);
    for (const h of handlinger) if (h.til_figur) h.til = (figurer[h.til_figur].x - 200) / 180 - (Math.sign(figurer[h.til_figur].x - figurer[h.hvem].x) || 1) * 2;
    for (const h of handlinger) if (h.goer === 'spis' || h.goer === 'spark') {
      h.tingNr = ting.findIndex(g => !g.vaek && g.type === h.ting);
      if (h.tingNr < 0) { h.goer = 'hop'; continue; }
      h.tingX = ting[h.tingNr].x; h.ret = Math.sign(h.tingX - figurer[h.hvem].x) || figurer[h.hvem].ret;
    }
    planlaegStoed(handlinger, figurer);
    const varighed = Math.max(.4, ...handlinger.map(h => h.varighed = HANDLINGER[h.goer].varighed(figurer[h.hvem], h)));
    const plan = {fra: tid, til: tid += varighed, start: figurer, startTing: ting, handlinger};
    figurer = {...figurer}; ting = [...ting];
    for (const h of handlinger) {
      figurer[h.hvem] = {...figurer[h.hvem], ...HANDLINGER[h.goer].slut(figurer[h.hvem], h)};
      if (h.tingNr >= 0) ting[h.tingNr] = HANDLINGER[h.goer].ting(ting[h.tingNr], h, h.varighed, h.varighed);
    }
    return plan;
  });
  return {manuskript, trin, varighed: tid + .8};
}

function tilstand(film, tid) {
  const trin = film.trin.find(s => tid < s.til) || film.trin.at(-1), t = tid - trin.fra, figurer = {}, ting = [...trin.startTing];
  let bums = null;
  for (const [navn, start] of Object.entries(trin.start)) {
    const h = trin.handlinger.find(x => x.hvem === navn), tH = h ? Math.min(t, h.goer === 'ramt' ? t : h.varighed) : t;
    const faerdig = h && h.goer !== 'ramt' && t >= h.varighed;
    const ro = {mund: 'lukket', hop: 0, klem: 0, haeld: 0, rul: 0, ryst: 0, dybde: 0, loeft: {}, drej: {hale: 7 * Math.sin(tid * 2.2), hoved: 1.5 * Math.sin(tid * 1.7)}};
    const slut = h && faerdig ? HANDLINGER[h.goer].slut(start, h) : null;
    const p = {...ro, ...start, ...(slut || (h ? HANDLINGER[h.goer].pose(start, h, tH, tH / h.varighed) : {}))};
    if (t < .1 && p.vinkel !== start.vinkel && [p.vinkel, start.vinkel].includes('side') && p.vinkel !== 'skraat') p.vinkel = 'skraat';
    if (t < .24 && (p.vinkel !== start.vinkel || p.ret !== start.ret)) p.klem += .08 * Math.sin(t / .24 * Math.PI);
    figurer[navn] = p;
    if (h?.tingNr >= 0) ting[h.tingNr] = HANDLINGER[h.goer].ting(ting[h.tingNr], h, tH, h.varighed);
    if (h?.goer === 'stoed' && t > h.bumsTid && t < h.bumsTid + .7) bums = {x: h.bumsX, t: t - h.bumsTid};
  }
  return {figurer, ting, bums, trin};
}

function kameraVed(film, tid) {
  const s = tilstand(film, Math.max(0, tid)), alle = Object.entries(s.figurer).filter(([, f]) => !f.vaek);
  const aktive = alle.filter(([n]) => s.trin.handlinger.some(h => h.hvem === n));
  const udstraek = liste => { const x = liste.map(([, f]) => klemInd(f.x, 60, 2140)); return [Math.min(...x), Math.max(...x)]; };
  if (!alle.length) return {x: 1000, zoom: 1};
  let [a, b] = udstraek(alle); if (b - a > 800 && aktive.length) [a, b] = udstraek(aktive);
  return {x: klemInd((a + b) / 2, 330, 1870), zoom: klemInd(790 / (b - a + 470), .6, 1.12)};
}
function bloedtKamera(film, tid) {
  const prøver = Array.from({length: 10}, (_, i) => kameraVed(film, tid - i * .09));
  return {x: prøver.reduce((s, k) => s + k.x, 0) / 10, zoom: prøver.reduce((s, k) => s + k.zoom, 0) / 10};
}

class Filmlaerred {
  constructor(svg) { this.svg = svg; this.dele = {}; }
  find(id) { return this.svg.querySelector('#' + CSS.escape(id)); }

  opsaet(film) {
    this.film = film;
    const {bag, foran} = scenelag(film.manuskript);
    this.svg.innerHTML = `<defs>${film.manuskript.figurer.map(({navn}) => Object.values(FIGURER[navn].klip).join('')).join('')}</defs>${bag}<g data-dybde="1"><g id="ting"></g>${film.manuskript.figurer.map(({navn}) => `<g id="fig_${FIGURER[navn].noegle}"><ellipse class="skygge" cx="200" cy="361" rx="135" ry="12" fill="#1F3A22" opacity=".28"/><g class="krop"><g class="kraft-bag"></g>${Object.entries(FIGURER[navn].tegning).map(([v, t]) => `<g class="vinkel" id="${FIGURER[navn].noegle}_${v}">${t}</g>`).join('')}<g class="kraft-foran"></g></g></g>`).join('')}</g>${foran}<g data-dybde="1" id="effekt"></g><g id="boble"></g>`;
    this.lag = [...this.svg.querySelectorAll('[data-dybde]')];
    for (const {navn} of film.manuskript.figurer) {
      this.dele[navn] = Object.fromEntries(Object.entries(FIGURER[navn].rig.vinkler).map(([v, {dele}]) => [v, dele.map(d => ({...d, navn: d.id.slice(v.length + 1), el: this.find(`${FIGURER[navn].noegle}_${d.id}`)}))]));
      const noegle = FIGURER[navn].noegle, figur = this.dele[navn];
      figur.oejne = [...this.svg.querySelectorAll(`[id^="${noegle}_"][id*="-oeje"]:not([id$="-pupil"])`)];
      figur.kraft = null; figur.boks = {}; figur.harBen = figur.side.some(d => d.navn.includes('ben-'));
      this.dele[navn].oejne.forEach(o => { o.style.transformBox = 'fill-box'; o.style.transformOrigin = 'center'; });
    }
  }

  tegn(tid) {
    const s = tilstand(this.film, tid), kamera = bloedtKamera(this.film, tid), ryst = s.bums ? 9 * Math.sin(s.bums.t * 60) * (1 - s.bums.t / .7) : 0;
    this.lag.forEach(l => { const d = +l.dataset.dybde; l.setAttribute('transform', `translate(${400 + ryst * d} 470) scale(${1 + (kamera.zoom - 1) * Math.min(d, 1.1)}) translate(${-400 - (kamera.x - 400) * d} -470)`); });
    for (const [navn, f] of Object.entries(s.figurer)) this.tegnFigur(navn, f, tid);
    this.find('ting').innerHTML = s.ting.filter(g => !g.vaek).map(g => `<g transform="translate(${g.x} ${JORD_Y + 8 + jordhoejde(g.x, this.film.manuskript) - (g.hop || 0)}) scale(1.15) rotate(${g.drej || 0} 0 -28)">${TING[g.type]}</g>`).join('');
    this.tegnEffekter(s, tid); this.tegnBoble(s, kamera);
  }

  tegnFigur(navn, f, tid) {
    const noegle = FIGURER[navn].noegle, el = this.find('fig_' + noegle), dele = this.dele[navn]; el.style.display = f.vaek ? 'none' : ''; if (f.vaek) return;
    const hoejde = jordhoejde(f.x, this.film.manuskript), y = bland(JORD_Y + hoejde, 408, f.dybde), stor = bland(1, .22, f.dybde), spejl = f.vinkel === 'side' || f.vinkel === 'skraat' ? f.ret : 1;
    el.setAttribute('transform', `translate(${f.x + f.ryst} ${y}) scale(${stor * spejl} ${stor}) translate(-200 -360)`);
    el.querySelector('.skygge').style.display = hoejde > 30 ? 'none' : '';
    const svaev = f.kraft === 'spoegelse' ? 22 + 9 * Math.sin(tid * 2.6) : 0, skridthop = dele.harBen ? 0 : 26 * (f.gaar || 0);
    el.querySelector('.krop').setAttribute('transform', `translate(0 ${-f.hop - svaev - skridthop}) rotate(${-f.rul} 200 224) rotate(${f.haeld} 200 360) translate(200 360) scale(${1 - f.klem} ${1 + f.klem * .5}) translate(-200 -360)`);
    const drejning = d => { const [min, maks] = d.rotation; return `translate(0 ${f.loeft[d.navn] || 0}) rotate(${klemInd(d.navn.startsWith('vinge') ? 26 * Math.sin(tid * 9) : f.drej[d.navn] || 0, min, maks)} ${d.drejepunkt})`; };
    for (const v of Object.keys(FIGURER[navn].tegning)) {
      const synlig = v === f.vinkel; this.find(`${noegle}_${v}`).style.display = synlig ? '' : 'none'; if (!synlig) continue;
      dele[v].forEach(d => { const over = dele[v].find(x => x.id === d.forælder); d.el.setAttribute('transform', (over ? drejning(over) + ' ' : '') + drejning(d)); });
      FIGURER[navn].rig.munde.forEach(m => { const mund = this.find(`${noegle}_${v}-mund-${m}`); if (mund) mund.setAttribute('display', m === f.mund ? 'inline' : 'none'); });
    }
    visKraft(el, dele, f, tid);
    const lukkede = f.oejne === 'lukket' || (tid + navn.length * .4) % 2.7 < .12;
    dele.oejne.forEach(o => o.style.transform = lukkede ? 'scaleY(.12)' : '');
  }

  tegnEffekter(s, tid) {
    const skrift = 'font-family="\'Baloo 2\',system-ui,sans-serif" font-weight="700" fill="#fff" stroke="#22301F" stroke-width="8" paint-order="stroke" stroke-linejoin="round"';
    const tegn = Object.values(s.figurer).filter(f => f.tegn && !f.vaek).map(f => { const u = (tid * .8) % 1; return `<text x="${f.x + f.ret * 120 + 14 * Math.sin(u * 6)}" y="${JORD_Y - 290 - u * 50}" font-size="52" opacity="${1 - u * .7}" ${skrift}>${f.tegn}</text>`; }).join('');
    const stjerner = s.bums ? gentag(8, i => { const v = i / 8 * FULD_CIRKEL, r = 40 + 170 * glat(s.bums.t / .7); return `<path transform="translate(${s.bums.x + r * Math.cos(v)} ${JORD_Y - 175 + r * .8 * Math.sin(v)}) rotate(${s.bums.t * 300}) scale(${1.5 - s.bums.t})" d="M0-22L6-7L22-6L10 5L14 20L0 12L-14 20L-10 5L-22-6L-6-7Z" fill="#FFD95E" stroke="#35190F" stroke-width="3"/>`; }) + `<text x="${s.bums.x}" y="${JORD_Y - 330}" text-anchor="middle" font-size="84" ${skrift}>Bonk!</text>` : '';
    this.find('effekt').innerHTML = tegn + stjerner;
  }

  tegnBoble(s, kamera) {
    const boble = this.find('boble'), f = Object.values(s.figurer).find(x => x.replik); if (!f) { boble.innerHTML = ''; return; }
    const linjer = brydTekst(f.heleReplikken, 25), bredde = Math.max(180, Math.max(...linjer.map(l => l.length)) * 20 + 56), hoejde = linjer.length * 44 + 26;
    const hovedX = 400 + (f.x + (f.vinkel === 'forfra' ? 0 : f.ret * 48) - kamera.x) * kamera.zoom, x = klemInd(hovedX - bredde / 2, 12, 788 - bredde), spids = klemInd(hovedX, x + 40, x + bredde - 40);
    const issen = 470 + (JORD_Y - 300 + jordhoejde(f.x, this.film.manuskript) - 470) * kamera.zoom;
    boble.setAttribute('transform', `translate(0 ${Math.max(0, issen - hoejde - 56)})`);
    boble.innerHTML = `<path d="M${x + 26} 14H${x + bredde - 26}a26 26 0 0 1 26 26V${hoejde - 12}a26 26 0 0 1-26 26H${spids + 22}L${spids} ${hoejde + 50}L${spids - 18} ${hoejde + 14}H${x + 26}a26 26 0 0 1-26-26V40a26 26 0 0 1 26-26Z" fill="#fff" stroke="#35190F" stroke-width="5" stroke-linejoin="round"/>` + linjer.map((_, i) => `<text x="${x + bredde / 2}" y="${61 + i * 44}" text-anchor="middle" fill="#35190F" font-family="'Baloo 2',system-ui,sans-serif" font-weight="700" font-size="38"></text>`).join('');
    let tilbage = f.replik.length; boble.querySelectorAll('text').forEach((el, i) => { el.textContent = linjer[i].slice(0, Math.max(0, tilbage)); tilbage -= linjer[i].length + 1; });
  }
}

function brydTekst(tekst, bredde) {
  return tekst.split(/\s+/).reduce((linjer, ord) => { const sidste = linjer.at(-1); if (sidste && (sidste + ' ' + ord).length <= bredde) linjer[linjer.length - 1] = sidste + ' ' + ord; else linjer.push(ord); return linjer; }, []);
}
