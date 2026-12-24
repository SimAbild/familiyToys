const cirkel = (indhold, farve) => `<svg viewBox="-60 -60 120 120" aria-hidden="true"><circle r="54" fill="${farve}"/>${indhold}</svg>`;
const KORT_TEKST = 3;

export const tegneikon = cirkel;
export const tekstikon = (tekst, farve) =>
  cirkel(
    `<text y="14" text-anchor="middle" font-family="'Baloo 2',system-ui,sans-serif" font-weight="700" font-size="${tekst.length > KORT_TEKST ? 32 : 46}" fill="#fff">${tekst}</text>`,
    farve
  );
