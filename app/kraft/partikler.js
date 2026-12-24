/* Partikler omkring en figur. "boks" er kroppens plads, og "bag" og "foran" er lagene omkring figuren. */
import {FULD_CIRKEL, gentag, glat} from '../regning.js';

const GNIST = 'M0-15L4-4L15 0L4 4L0 15L-4 4L-15 0L-4-4Z';
const GULD = '#FFE27A';
const gnistfarve = nr => (nr % 2 ? GULD : '#fff');
/* Hver partikel gentager sit eget forløb fra 0 til 1, forskudt for de andre. */
const forloeb = (tid, fart, forskydning) => (tid * fart + forskydning) % 1;

export const flamme = ({x, y, hoejde, farve}) =>
  `<path transform="translate(${x} ${y})" d="M-20 0C-26${-hoejde * 0.4} -6${-hoejde * 0.55} -2${-hoejde}C10${-hoejde * 0.7} 27${-hoejde * 0.4} 20 0Z" fill="${farve}"/>`;

const roeg = (tid, boks) =>
  gentag(4, i => {
    const p = forloeb(tid, 0.35, i * 0.25);
    return `<circle cx="${boks.x + boks.width * (0.15 + i * 0.22)}" cy="${boks.y - 60 - p * 110}" r="${14 + p * 20}" fill="#5B4A4E" opacity="${0.45 * (1 - p)}"/>`;
  });
const flammer = (tid, boks) =>
  gentag(9, i => {
    const x = boks.x + boks.width * (0.06 + i * 0.11),
      y = boks.y + 58,
      hoejde = 92 + 26 * Math.sin(tid * 7 + i * 1.9);
    return flamme({x, y, hoejde, farve: '#FF6A1A'}) + flamme({x: x + 3, y, hoejde: hoejde * 0.68, farve: '#FFC93D'});
  });
const gloeder = (tid, boks) =>
  gentag(9, i => {
    const p = forloeb(tid, 0.6, i * 0.137);
    return `<circle cx="${boks.x + boks.width * ((i * 0.37) % 1) + 10 * Math.sin(p * 9 + i)}" cy="${boks.y + 120 - p * 260}" r="${5 - 3 * p}" fill="${i % 2 ? '#FFC93D' : '#FF7A1A'}" opacity="${1 - p}"/>`;
  });

export const ingenPartikler = () => ({bag: '', foran: ''});
export const lavaPartikler = (tid, boks) => ({bag: roeg(tid, boks) + flammer(tid, boks), foran: gloeder(tid, boks)});

export const isPartikler = (tid, boks) => ({
  bag: '',
  foran: gentag(10, i => {
    const p = forloeb(tid, 0.3, i * 0.1);
    return `<path transform="translate(${boks.x - 30 + (boks.width + 60) * ((i * 0.29) % 1) + 12 * Math.sin(p * 7 + i)} ${boks.y - 90 + p * 260}) rotate(${p * 180})" d="M-9 0H9M-4.5-7.8L4.5 7.8M4.5-7.8L-4.5 7.8" stroke="#fff" stroke-width="3.5" stroke-linecap="round" opacity="${Math.sin(p * Math.PI)}"/>`;
  })
});

export const lynPartikler = (tid, boks) => ({
  bag: '',
  foran: gentag(6, i => {
    const slaarNed = Math.floor(tid * 9 + i * 2.7) % 4 === 0;
    return slaarNed
      ? `<path transform="translate(${boks.x + boks.width * (0.02 + i * 0.19)} ${boks.y + (i % 3) * 45 - 40}) rotate(${i * 50})" d="M0-34L12-8L2-8L14 28L-12-2L-1-2L-10-34Z" fill="#FFF3A0" stroke="#FFB800" stroke-width="3" stroke-linejoin="round"/>`
      : '';
  })
});

export const magiPartikler = (tid, boks) => ({
  bag: '',
  foran: gentag(10, i => {
    const p = forloeb(tid, 0.7, i * 0.31);
    return `<path transform="translate(${boks.x - 20 + (boks.width + 40) * ((i * 0.43) % 1)} ${boks.y - 50 + ((i * 71) % 190)}) scale(${Math.sin(p * Math.PI)})" d="${GNIST}" fill="${gnistfarve(i)}"/>`;
  })
});

/* Gnisterne, der spreder sig, når en figur forvandler sig. */
export const glimt = andel =>
  gentag(12, i => {
    const vinkel = (i / 12) * FULD_CIRKEL,
      radius = 60 + 190 * glat(andel);
    return `<path transform="translate(${200 + radius * Math.cos(vinkel)} ${220 + radius * 0.85 * Math.sin(vinkel)}) scale(${2 * (1 - andel)})" d="${GNIST}" fill="${gnistfarve(i)}" stroke="#35190F" stroke-width="1.5"/>`;
  });
