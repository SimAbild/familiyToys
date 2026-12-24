/* iPad'ens egen hukommelse. Den kan være slået fra eller fuld, og så skal appen stadig virke. */
export function hent(noegle, ellers) {
  try {
    return JSON.parse(localStorage.getItem(noegle)) ?? ellers;
  } catch (fejl) {
    console.warn('Kunne ikke læse fra hukommelsen', noegle, fejl);
    return ellers;
  }
}

/* Giver false, hvis det ikke blev gemt, så barnet kan få det at vide. */
export function gem(noegle, vaerdi) {
  try {
    localStorage.setItem(noegle, JSON.stringify(vaerdi));
    return true;
  } catch (fejl) {
    console.warn('Kunne ikke gemme i hukommelsen', noegle, fejl);
    return false;
  }
}
