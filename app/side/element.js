export const element = id => document.getElementById(id);
export const visBesked = (id, tekst, erFejl = false) => {
  element(id).textContent = tekst;
  element(id).classList.toggle('fejl', erFejl);
};

export const roligSkaerm = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const rulTil = (id, block) => element(id).scrollIntoView({block, behavior: roligSkaerm ? 'auto' : 'smooth'});
