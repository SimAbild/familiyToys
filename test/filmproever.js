/* Prøvefilm til facit: de faste film, alle par af billedkort og tilfældige manuskripter med faste frø. */
const PROEVESKRIDT = 0.37;
const ANTAL_TILFAELDIGE = 400;
const NAVNE = ['Frede', 'Hans', 'Bo', 'Ukendt'];
const STEDER = ['eng', 'soe', 'gaard', 'skov', 'sne', 'vulkan', 'maanen'];
const TIDER = ['dag', 'aften', 'nat', undefined];
const KRAEFTER = ['lava', 'is', 'lyn', 'spoegelse', 'magi', 'normal', 'atom'];
const TING = ['kage', 'aeble', 'bold', 'blomst', 'skattekiste', 'gave', 'sten'];
const HANDLINGER = [
  'gaa',
  'loeb',
  'vent',
  'vend',
  'sig',
  'hop',
  'dans',
  'sov',
  'bange',
  'forvandl',
  'fald',
  'gaa_vaek',
  'spis',
  'spark',
  'stoed',
  'ramt',
  'flyv'
];

/* mulberry32: samme frø giver altid samme talrække. */
function talraekke(froe) {
  let a = froe;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function tilfaeldigtManuskript(froe) {
  const naeste = talraekke(froe);
  const vaelg = liste => liste[Math.floor(naeste() * liste.length)];
  const plads = () => (naeste() < 0.1 ? 'langt' : Math.round(naeste() * 160 - 30) / 10);
  const flere = (antal, lav) => Array.from({length: antal}, lav);
  const handling = () => ({
    hvem: vaelg(NAVNE),
    goer: vaelg(HANDLINGER),
    til: naeste() < 0.5 ? plads() : vaelg(KRAEFTER),
    til_figur: naeste() < 0.4 ? vaelg(NAVNE) : undefined,
    mod: vaelg([...NAVNE, 'os', 'venstre', 'hoejre', 'vaek']),
    ting: vaelg(TING),
    replik: naeste() < 0.1 ? '  ' : 'Muh! '.repeat(1 + Math.floor(naeste() * 18))
  });
  const figur = () => ({navn: vaelg(NAVNE), start: plads(), vender: vaelg(['venstre', 'hoejre', 'op']), kraft: vaelg([null, null, ...KRAEFTER])});
  return {
    titel: naeste() < 0.2 ? undefined : `Prøve ${froe}`,
    sted: vaelg(STEDER),
    tid: vaelg(TIDER),
    bro: naeste() < 0.5,
    figurer: flere(1 + Math.floor(naeste() * 4), figur),
    ting: flere(Math.floor(naeste() * 6), () => ({type: vaelg(TING), plads: plads()})),
    trin: flere(1 + Math.floor(naeste() * 12), () => flere(1 + Math.floor(naeste() * 3), handling))
  };
}

function kortfilm({KORT, kortKanBruges, filmFraKort}, sted, figurer) {
  const film = [];
  for (const foerste in KORT) {
    for (const anden in KORT) {
      const historie = {figurer, sted, tid: 'dag', kort: []};
      for (const id of [foerste, anden, 'kage']) if (kortKanBruges(id, historie)) historie.kort.push({id, hvem: figurer.at(-1)});
      film.push(filmFraKort(historie));
    }
  }
  return film;
}

export function filmproever(app) {
  const grupper = Object.fromEntries(app.FASTE_FILM.map(film => [film.titel, [film]]));
  for (const sted of STEDER.slice(0, -1)) {
    for (const figurer of [['Frede'], ['Frede', 'Hans']]) grupper[`kort ${sted} ${figurer.length}`] = kortfilm(app, sted, figurer);
  }
  grupper.tilfaeldige = Array.from({length: ANTAL_TILFAELDIGE}, (_, froe) => tilfaeldigtManuskript(froe));
  return grupper;
}

const sorteret = (_, vaerdi) =>
  vaerdi && typeof vaerdi === 'object' && !Array.isArray(vaerdi) ? Object.fromEntries(Object.entries(vaerdi).sort(([a], [b]) => (a < b ? -1 : 1))) : vaerdi;

/* Alt, en film viser, som tekst. Er teksten den samme, ser filmen ens ud. */
export function filmSomTekst({rensManuskript, planlaegFilm, tilstand, bloedtKamera, scenelag}, raat) {
  let manuskript;
  try {
    manuskript = rensManuskript(raat);
  } catch (fejl) {
    return fejl.message;
  }
  const film = planlaegFilm(manuskript),
    billeder = [];
  for (let tid = 0; tid < film.varighed; tid += PROEVESKRIDT) {
    const {figurer, ting, bums} = tilstand(film, tid);
    billeder.push({figurer, ting, bums, kamera: bloedtKamera(film, tid)});
  }
  return JSON.stringify({manuskript, varighed: film.varighed, scene: scenelag(manuskript), billeder}, sorteret);
}
