const GOER = Object.keys(HANDLINGER).filter(g => g !== 'ramt');
const MAKS = {trin: 16, replik: 70, titel: 40, ting: 4};

function rensManuskript(raa) {
  const valg = (v, liste, ellers) => liste.includes(v) ? v : ellers, tal = (v, ellers) => Number.isFinite(+v) && v !== null ? klemInd(+v, -3, 13) : ellers, tekst = (v, maks) => String(v ?? '').trim().slice(0, maks);
  const liste = v => Array.isArray(v) ? v : [];
  const figurer = liste(raa?.figurer).filter((f, i, alle) => FIGURER[f?.navn] && alle.findIndex(x => x?.navn === f.navn) === i).map(f => ({navn: f.navn, start: tal(f.start, -2), vender: valg(f.vender, ['venstre', 'hoejre'], 'hoejre'), kraft: valg(f.kraft, Object.keys(KRAEFTER), null)}));
  const navne = figurer.map(f => f.navn), ting = liste(raa?.ting).filter(g => TING[g?.type]).slice(0, MAKS.ting).map(g => ({type: g.type, plads: tal(g.plads, 5)}));
  const rensHandling = h => {
    if (!navne.includes(h?.hvem) || !GOER.includes(h.goer)) return null;
    const ud = {hvem: h.hvem, goer: h.goer}, andre = navne.filter(n => n !== h.hvem);
    if (h.goer === 'gaa' || h.goer === 'loeb') { if (andre.includes(h.til_figur)) ud.til_figur = h.til_figur; else ud.til = tal(h.til, 5); }
    if (h.goer === 'sig') { ud.replik = tekst(h.replik, MAKS.replik); if (!ud.replik) return null; }
    if (h.goer === 'vend') ud.mod = valg(h.mod, ['os', 'venstre', 'hoejre', 'vaek'], 'os');
    if (h.goer === 'forvandl') ud.til = valg(h.til, [...Object.keys(KRAEFTER), 'normal'], 'magi');
    if (h.goer === 'stoed') { if (!andre.length) return {hvem: h.hvem, goer: 'fald'}; ud.mod = valg(h.mod, andre, andre[0]); }
    if (h.goer === 'spis' || h.goer === 'spark') ud.ting = valg(h.ting, ting.map(g => g.type), '');
    return ud;
  };
  const trin = liste(raa?.trin).slice(0, MAKS.trin).map(t => (Array.isArray(t) ? t : [t]).map(rensHandling).filter(Boolean).filter((h, i, alle) => alle.findIndex(x => x.hvem === h.hvem) === i)).filter(t => t.length);
  if (!figurer.length || !trin.length) throw new Error('Manuskriptet var tomt');
  return {titel: tekst(raa.titel, MAKS.titel) || 'Uden titel', sted: valg(raa.sted, Object.keys(STEDER), 'eng'), tid: valg(raa.tid, Object.keys(TIDER), 'dag'), bro: raa.bro !== false, figurer, ting, trin};
}

const gaa = (hvem, til) => ({hvem, goer: 'gaa', til}), sig = (hvem, replik) => ({hvem, goer: 'sig', replik}), goer = (hvem, hvad, mere) => ({hvem, goer: hvad, ...mere});
const FASTE_FILM = [
  {titel: 'Frede over broen', sted: 'soe', tid: 'dag', bro: true, figurer: [{navn: 'Frede', start: -2, vender: 'hoejre'}], ting: [{type: 'kage', plads: 9.3}],
    trin: [[gaa('Frede', 1.4)], [sig('Frede', 'Sikke en stor sø!')], [goer('Frede', 'bange')], [sig('Frede', 'Heldigvis er der en bro.')], [gaa('Frede', 5)], [goer('Frede', 'vend', {mod: 'os'})], [sig('Frede', 'Se mig! Jeg er højt oppe!')], [goer('Frede', 'spis', {ting: 'kage'})], [sig('Frede', 'Mums! Kage på den anden side.')], [goer('Frede', 'hop')]]},
  {titel: 'Hans og Frede støder sammen', sted: 'eng', tid: 'dag', bro: false, figurer: [{navn: 'Hans', start: -2, vender: 'hoejre'}, {navn: 'Frede', start: 12, vender: 'venstre'}], ting: [],
    trin: [[gaa('Hans', 3), gaa('Frede', 7)], [sig('Hans', 'Det er min bakke!')], [sig('Frede', 'Nej, det er min!')], [goer('Hans', 'stoed', {mod: 'Frede'}), goer('Frede', 'stoed', {mod: 'Hans'})], [sig('Frede', 'Av! Skal vi ikke dele?')], [sig('Hans', 'Jo. Det gør mindre ondt.')], [goer('Hans', 'dans'), goer('Frede', 'dans')]]},
  {titel: 'Frede bliver til en lavaokse', sted: 'vulkan', tid: 'dag', bro: false, figurer: [{navn: 'Frede', start: -2, vender: 'hoejre'}, {navn: 'Hans', start: 9, vender: 'venstre', kraft: 'is'}], ting: [],
    trin: [[gaa('Frede', 3.5)], [sig('Frede', 'Puha, her er varmt!')], [goer('Frede', 'forvandl', {til: 'lava'})], [sig('Frede', 'Jeg er en lavaokse!')], [gaa('Hans', 6.6)], [sig('Hans', 'Og jeg er en isbison.')], [goer('Frede', 'stoed', {mod: 'Hans'}), goer('Hans', 'stoed', {mod: 'Frede'})], [goer('Frede', 'forvandl', {til: 'normal'}), goer('Hans', 'forvandl', {til: 'normal'})], [sig('Hans', 'Pyt. Nu er vi begge lunkne.')], [goer('Hans', 'dans'), goer('Frede', 'dans')]]},
  {titel: 'Fredes første film', sted: 'eng', tid: 'dag', bro: false, figurer: [{navn: 'Frede', start: -2, vender: 'hoejre'}], ting: [],
    trin: [[gaa('Frede', 4)], [goer('Frede', 'vend', {mod: 'os'})], [sig('Frede', 'Hej! Jeg hedder Frede.')], [goer('Frede', 'hop')], [goer('Frede', 'gaa_vaek')]]}
];
