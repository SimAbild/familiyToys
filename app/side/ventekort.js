function overskrift({type, navn, status}) {
  if (status === 'fejlet') return `${navn} lykkedes ikke`;
  return type === 'figur' ? `Claude tegner ${navn}` : 'Claude laver din film';
}

/* Cirklen, der viser, hvor langt Claude er nået. Navn og trin sættes som tekst og aldrig som HTML. */
export function lavVentekort(bestilling) {
  const procent = Number(bestilling.procent),
    kort = document.createElement('div');
  kort.className = 'vent';
  kort.innerHTML = `<div class="cirkel" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${procent}"><svg viewBox="0 0 120 120" aria-hidden="true"><circle class="spor" cx="60" cy="60" r="52"/><circle class="ring" cx="60" cy="60" r="52" pathLength="100" stroke-dashoffset="${100 - procent}"/></svg><b>${bestilling.status === 'fejlet' ? '!' : `${procent} %`}</b></div><div><p></p><p></p></div>`;
  const [titel, trin] = kort.querySelectorAll('p');
  titel.textContent = overskrift(bestilling);
  trin.textContent = bestilling.trin;
  return kort;
}
