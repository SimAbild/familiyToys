const JORD_Y = 520, SOE = {fra: 740, til: 1460}, BRO = {fra: 680, til: 1520, hoejde: 78}, SOE_DYBDE = 135;
const gentag = (antal, tegnEn) => Array.from({length: antal}, (_, i) => tegnEn(i)).join('');
const glat = p => { p = Math.min(1, Math.max(0, p)); return p * p * (3 - 2 * p); };
const bland = (a, b, p) => a + (b - a) * p;

const STEDER = {
  eng:   {fjern: '#A9D9C0', bakke: '#83C481', jord: '#86C95F', graes: ['#3F8F45', '#4D9F4C'], traeer: 1},
  soe:   {fjern: '#A9D9C0', bakke: '#83C481', jord: '#86C95F', graes: ['#3F8F45', '#4D9F4C'], traeer: 1},
  gaard: {fjern: '#C9DDA0', bakke: '#A5CB72', jord: '#93C85C', graes: ['#4C8F3C', '#5BA047'], traeer: 1},
  skov:  {fjern: '#7DB893', bakke: '#5E9E6B', jord: '#6DAE55', graes: ['#2F7A3D', '#3B8A45'], traeer: 2},
  vulkan: {fjern: '#7A5360', bakke: '#5A3E4A', jord: '#745A54', graes: ['#3B2A31', '#4C363D'], traeer: 0, himmel: ['#C9583F', '#F7C98F']},
  sne:   {fjern: '#C7DDEB', bakke: '#DCEBF4', jord: '#F5FAFD', graes: ['#C3DAE8', '#D3E5F0'], traeer: 1}
};
const TIDER = {
  dag:   {himmel: ['#7CCBEF', '#DDF3F2'], sol: '#FFD95E', slør: 0},
  aften: {himmel: ['#F08A5D', '#FFE0A3'], sol: '#FFF0B0', slør: .12},
  nat:   {himmel: ['#14214D', '#3C5A92'], sol: '#F6F1D3', slør: .32}
};

const loevtrae = (x, y, h, sne) => `<g transform="translate(${x} ${y}) scale(${h})"><path d="M-8 0L-5-62H5L8 0Z" fill="#8A5A34"/><path d="M-46-70A34 34 0 0 1-26-118A36 36 0 0 1 34-116A32 32 0 0 1 44-66A40 34 0 0 1-46-70Z" fill="${sne ? '#EAF4FA' : '#4F9E58'}"/><path d="M44-66A40 34 0 0 1-46-70C-20-62 20-66 41-98A32 32 0 0 1 44-66Z" fill="${sne ? '#BBD3E2' : '#3F8649'}"/></g>`;
const grantrae = (x, y, h, sne) => `<g transform="translate(${x} ${y}) scale(${h})"><rect x="-7" y="-26" width="14" height="28" fill="#7A4E2E"/><path d="M-50-22L0-92L50-22Z" fill="#2F7A4B"/><path d="M-40-66L0-128L40-66Z" fill="#37895A"/><path d="M-28-106L0-156L28-106Z" fill="${sne ? '#F3F9FC' : '#419866'}"/></g>`;
const sky = (x, y) => `<path transform="translate(${x} ${y})" d="M0 0a30 30 0 0 1 52-20 38 38 0 0 1 70 8 26 26 0 0 1 14 50H14a22 22 0 0 1-14-38Z"/>`;
const blomst = (x, y, farve) => { const r = 2.5 + (y - 420) / 38; return `<g transform="translate(${x} ${y})" fill="${farve}"><circle cx="${-r}" r="${r}"/><circle cx="${r}" r="${r}"/><circle cy="${-r}" r="${r}"/><circle cy="${r}" r="${r}"/><circle r="${r * .8}" fill="#FFD95E"/></g>`; };
const lade = x => `<g transform="translate(${x} 412)"><path d="M-120 0V-110L-70-172H70L120-110V0Z" fill="#C2473B"/><path d="M-134-104L-76-180H76L134-104L118-96L66-162H-66L-118-96Z" fill="#7E2C25"/><path d="M-42 0V-78H42V0Z" fill="#8E332A"/><path d="M-42 0V-78H42V0ZM-42-78L42 0M42-78L-42 0" fill="none" stroke="#FBEFE2" stroke-width="6"/><circle cy="-122" r="16" fill="#FBEFE2"/></g>`;
const vulkan = x => `<g transform="translate(${x} 420)"><path d="M-270 0C-150-40-110-190-70-262H70C110-190 150-40 270 0Z" fill="#4A3038"/><path d="M-70-262H70C62-236 48-240 44-206C38-170 26-172 20-206C14-236 2-232-4-196C-10-130-26-120-32-190C-38-236-60-232-70-262Z" fill="#FF8A1F"/><path d="M-52-262H50C40-248 26-250 20-236C10-222-2-226-10-236C-22-248-42-248-52-262Z" fill="#FFE27A"/><g fill="#8C6A70" opacity=".75"><circle cx="-10" cy="-300" r="34"/><circle cx="30" cy="-336" r="42"/><circle cx="-22" cy="-368" r="36"/></g></g>`;
const hegn = (fra, antal) => `<path d="M${fra} 396h${antal * 60}M${fra} 414h${antal * 60}" stroke="#F4E6CC" stroke-width="7"/>` + gentag(antal + 1, i => `<rect x="${fra + i * 60 - 5}" y="380" width="10" height="48" rx="3" fill="#FFF6E4"/>`);

const vand = (top, farve) => { const {fra, til} = SOE; return `<path d="M${fra - 46} 720C${fra - 70} 640 ${fra - 30} ${top + 40} ${fra + 20} ${top}Q${(fra + til) / 2} ${top - 16} ${til - 20} ${top}C${til + 30} ${top + 40} ${til + 70} 640 ${til + 46} 720Z" fill="${farve}"/>`; };
const boelger = y => gentag(6, i => `<path d="M${SOE.fra + 70 + i * 100} ${y + (i % 3) * 22}q14-9 28 0t28 0" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".7"/>`);
const broY = x => { const u = (x - BRO.fra) / (BRO.til - BRO.fra); return u <= 0 || u >= 1 ? 0 : -BRO.hoejde * Math.sin(u * Math.PI); };
const broLinje = dy => gentag(29, i => { const x = BRO.fra + i * 30; return `${i ? 'L' : 'M'}${x} ${JORD_Y + broY(x) + dy}`; });
const gelaender = (dy, skala) => `<g stroke="#5E3A20" stroke-linecap="round" fill="none"><path d="${broLinje(dy - 62 * skala)}" stroke-width="${9 * skala}" stroke="#A9713F"/>${gentag(8, i => { const x = BRO.fra + 30 + i * 111; return `<path d="M${x} ${JORD_Y + broY(x) + dy}v${-66 * skala}" stroke-width="${10 * skala}"/>`; })}</g>`;
const broBag = () => gelaender(-16, .85) + `<path d="${broLinje(6)}" fill="none" stroke="#5E3A20" stroke-width="40"/><path d="${broLinje(2)}" fill="none" stroke="#C08A4E" stroke-width="28"/>` + gentag(27, i => { const x = BRO.fra + 30 + i * 30; return `<path d="M${x} ${JORD_Y + broY(x) - 11}v26" stroke="#8A5A34" stroke-width="3"/>`; });

const TING = {
  kage: '<path d="M-34 0V-34Q0-46 34-34V0Q0 10-34 0Z" fill="#F7C6CF"/><path d="M-34-34Q0-46 34-34V-22Q24-12 14-22Q6-12-4-22Q-14-12-22-22Q-30-14-34-20Z" fill="#fff"/><rect x="-3" y="-62" width="6" height="24" fill="#5BA7D9"/><path d="M0-76Q8-66 0-62Q-8-66 0-76Z" fill="#FFB43A"/>',
  aeble: '<path d="M0-40C-26-52-36-24-24-6C-16 6-6 4 0 0C6 4 16 6 24-6C36-24 26-52 0-40Z" fill="#D8413A"/><path d="M0-40Q0-54 8-60" stroke="#5E3A20" stroke-width="5" fill="none"/><path d="M6-52Q22-62 28-48Q14-42 6-52Z" fill="#5BA047"/>',
  bold: '<circle cy="-28" r="28" fill="#fff"/><path d="M0-56A28 28 0 0 1 24-14L0-28ZM0-28L-24-14A28 28 0 0 1-24-42Z" fill="#E2473B"/><path d="M0-28L24-14A28 28 0 0 1-24-14Z" fill="#4C9BD6"/><circle cy="-28" r="28" fill="none" stroke="#22301F" stroke-width="4"/>',
  blomst: '<path d="M0 0V-40" stroke="#3F8F45" stroke-width="6"/><g fill="#F28AA5"><circle cx="-13" cy="-52" r="12"/><circle cx="13" cy="-52" r="12"/><circle cy="-65" r="12"/><circle cy="-39" r="12"/></g><circle cy="-52" r="10" fill="#FFD95E"/>',
  skattekiste: '<path d="M-46 0V-40H46V0Z" fill="#A9713F"/><path d="M-46-40Q-46-72 0-72Q46-72 46-40Z" fill="#8A5A34"/><path d="M-46-44H46V-34H-46Z" fill="#FFD95E"/><rect x="-9" y="-48" width="18" height="22" rx="4" fill="#E0A92E"/>',
  gave: '<path d="M-32 0V-46H32V0Z" fill="#4C9BD6"/><path d="M-6 0V-46H6V0ZM-32-28H32V-18H-32Z" fill="#FFD95E"/><path d="M0-46C-26-78-36-46 0-46C36-46 26-78 0-46Z" fill="none" stroke="#FFD95E" stroke-width="8"/>'
};

function scenelag({sted, tid, bro}) {
  const s = STEDER[sted], d = TIDER[tid], sne = sted === 'sne', himmel = tid === 'dag' && s.himmel || d.himmel, blomster = !sne && sted !== 'vulkan', soe = sted === 'soe';
  const oppeILoeb = x => soe && x > SOE.fra - 90 && x < SOE.til + 90;
  const lag = (dybde, indhold) => `<g data-dybde="${dybde}">${indhold}</g>`;
  const traeer = gentag(s.traeer === 2 ? 34 : 17 * s.traeer, i => { const x = -500 + i * (s.traeer === 2 ? 76 : 150) + (i % 3) * 26, h = .8 + (i % 3) * .2; return ((i + (sne ? 0 : 1)) % (s.traeer === 2 ? 2 : 3) ? loevtrae : grantrae)(x, 404 + (i % 2) * 8, h, sne); });
  const bag = `<defs><linearGradient id="himmel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${himmel[0]}"/><stop offset="1" stop-color="${himmel[1]}"/></linearGradient></defs><rect width="800" height="600" fill="url(#himmel)"/>`
    + (tid === 'nat' ? gentag(34, i => `<circle cx="${(i * 97) % 800}" cy="${(i * 53) % 300}" r="${1.5 + i % 3}" fill="#fff"/>`) : '')
    + `<circle cx="655" cy="95" r="46" fill="${d.sol}"/>${tid === 'nat' ? `<circle cx="636" cy="84" r="40" fill="${d.himmel[0]}"/>` : ''}`
    + lag(.1, `<g fill="#fff" opacity="${tid === 'nat' ? .25 : 1}">${gentag(5, i => sky(-120 + i * 330, 130 + (i % 2) * 40))}</g>`)
    + lag(.22, `<path d="M-500 720V400${gentag(6, i => `Q${-350 + i * 300} ${220 + (i % 2) * 50} ${-200 + i * 300} 380`)}V720Z" fill="${s.fjern}"/>`)
    + (sted === 'vulkan' ? lag(.3, vulkan(560)) : '')
    + lag(.42, `<path d="M-600 720V410${gentag(7, i => `Q${-430 + i * 340} ${300 + (i % 3) * 25} ${-260 + i * 340} 400`)}V720Z" fill="${s.bakke}"/>`)
    + lag(.65, traeer + (sted === 'gaard' ? hegn(-60, 28) + lade(560) : ''))
    + lag(1, `<path d="M-900 420C200 398 1400 412 3200 404V900H-900Z" fill="${s.jord}"/>`
      + (!blomster ? '' : gentag(52, i => { const x = -300 + i * 53, y = 432 + (i * 67) % 130; return oppeILoeb(x) ? '' : blomst(x, y, i % 2 ? '#fff' : '#F7A8B8'); }))
      + (soe ? vand(440, '#5DB9E3') + boelger(470) + (bro ? broBag() : '') : ''));
  const foran = (soe && bro ? lag(1, gelaender(24, 1)) : soe ? lag(1, vand(506, '#4AAADA') + boelger(540)) : '')
    + lag(1.8, gentag(32, i => { const x = -500 + i * 135; return `<path transform="translate(${x} ${614 + (i % 3) * 8}) scale(${1 + (i % 2) * .25})" d="M-34 0C-30-30-40-46-52-56C-28-50-16-34-14-14C-14-44-4-62 8-74C4-50 6-34 10-14C18-34 30-46 46-50C34-34 32-18 34 0Z" fill="${s.graes[i % 2]}"/>`; }))
    + (d.slør ? `<rect width="800" height="600" fill="#0E1840" opacity="${d.slør}"/>` : '');
  return {bag, foran};
}

function jordhoejde(x, {sted, bro}) {
  if (sted !== 'soe') return 0;
  return bro ? broY(x) : SOE_DYBDE * glat((x - SOE.fra + 40) / 130) * glat((SOE.til + 40 - x) / 130);
}
