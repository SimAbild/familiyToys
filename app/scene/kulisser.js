import {gentag} from '../regning.js';

export const loevtrae = ({x, y, h, sne}) =>
  `<g transform="translate(${x} ${y}) scale(${h})"><path d="M-8 0L-5-62H5L8 0Z" fill="#8A5A34"/><path d="M-46-70A34 34 0 0 1-26-118A36 36 0 0 1 34-116A32 32 0 0 1 44-66A40 34 0 0 1-46-70Z" fill="${sne ? '#EAF4FA' : '#4F9E58'}"/><path d="M44-66A40 34 0 0 1-46-70C-20-62 20-66 41-98A32 32 0 0 1 44-66Z" fill="${sne ? '#BBD3E2' : '#3F8649'}"/></g>`;
export const grantrae = ({x, y, h, sne}) =>
  `<g transform="translate(${x} ${y}) scale(${h})"><rect x="-7" y="-26" width="14" height="28" fill="#7A4E2E"/><path d="M-50-22L0-92L50-22Z" fill="#2F7A4B"/><path d="M-40-66L0-128L40-66Z" fill="#37895A"/><path d="M-28-106L0-156L28-106Z" fill="${sne ? '#F3F9FC' : '#419866'}"/></g>`;
export const sky = (x, y) => `<path transform="translate(${x} ${y})" d="M0 0a30 30 0 0 1 52-20 38 38 0 0 1 70 8 26 26 0 0 1 14 50H14a22 22 0 0 1-14-38Z"/>`;
export const blomst = (x, y, farve) => {
  const r = 2.5 + (y - 420) / 38;
  return `<g transform="translate(${x} ${y})" fill="${farve}"><circle cx="${-r}" r="${r}"/><circle cx="${r}" r="${r}"/><circle cy="${-r}" r="${r}"/><circle cy="${r}" r="${r}"/><circle r="${r * 0.8}" fill="#FFD95E"/></g>`;
};
export const lade = x =>
  `<g transform="translate(${x} 412)"><path d="M-120 0V-110L-70-172H70L120-110V0Z" fill="#C2473B"/><path d="M-134-104L-76-180H76L134-104L118-96L66-162H-66L-118-96Z" fill="#7E2C25"/><path d="M-42 0V-78H42V0Z" fill="#8E332A"/><path d="M-42 0V-78H42V0ZM-42-78L42 0M42-78L-42 0" fill="none" stroke="#FBEFE2" stroke-width="6"/><circle cy="-122" r="16" fill="#FBEFE2"/></g>`;
export const vulkan = x =>
  `<g transform="translate(${x} 420)"><path d="M-270 0C-150-40-110-190-70-262H70C110-190 150-40 270 0Z" fill="#4A3038"/><path d="M-70-262H70C62-236 48-240 44-206C38-170 26-172 20-206C14-236 2-232-4-196C-10-130-26-120-32-190C-38-236-60-232-70-262Z" fill="#FF8A1F"/><path d="M-52-262H50C40-248 26-250 20-236C10-222-2-226-10-236C-22-248-42-248-52-262Z" fill="#FFE27A"/><g fill="#8C6A70" opacity=".75"><circle cx="-10" cy="-300" r="34"/><circle cx="30" cy="-336" r="42"/><circle cx="-22" cy="-368" r="36"/></g></g>`;
export const hegn = (fra, antal) =>
  `<path d="M${fra} 396h${antal * 60}M${fra} 414h${antal * 60}" stroke="#F4E6CC" stroke-width="7"/>` +
  gentag(antal + 1, i => `<rect x="${fra + i * 60 - 5}" y="380" width="10" height="48" rx="3" fill="#FFF6E4"/>`);
