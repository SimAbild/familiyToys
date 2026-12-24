const KODENOEGLE = 'familiekode';

/* Al snak med modtageren i Supabase går gennem denne klasse. Familiekoden ligger i linket efter #. */
export class Familieserver {
  constructor(adresse) {
    this.adresse = adresse;
    this.kode = this.findKode();
  }

  get klar() {
    return Boolean(this.adresse && this.kode);
  }

  findKode() {
    const fraLink = new URLSearchParams(location.hash.slice(1)).get('kode');
    if (fraLink) this.huskKode(fraLink);
    return fraLink || this.husketKode();
  }

  husketKode() {
    try {
      return localStorage.getItem(KODENOEGLE) || '';
    } catch (fejl) {
      console.warn('Familiekoden kunne ikke læses', fejl);
      return '';
    }
  }

  /* Uden hukommelse gælder koden kun, mens siden er åben. */
  huskKode(kode) {
    try {
      localStorage.setItem(KODENOEGLE, kode);
    } catch (fejl) {
      console.warn('Familiekoden kunne ikke gemmes', fejl);
    }
  }

  brugKode(kode) {
    this.kode = kode.trim();
    this.huskKode(this.kode);
  }

  hentIndhold() {
    return this.kald('/indhold');
  }

  sendFigur(navn, fotos) {
    const formular = new FormData();
    formular.set('navn', navn);
    for (const [vinkel, foto] of Object.entries(fotos)) formular.set(vinkel, foto, vinkel + '.jpg');
    return this.kald('/figur', {method: 'POST', body: formular});
  }

  sendFilm(ide, figurer) {
    return this.kald('/film', {method: 'POST', headers: {'content-type': 'application/json'}, body: JSON.stringify({ide, figurer})});
  }

  async kald(sti, valg = {}) {
    const svar = await this.spoerg(sti, valg);
    const data = await svar.json().catch(() => ({}));
    if (!svar.ok) throw Object.assign(new Error(data.fejl || 'Noget gik galt. Prøv igen.'), {status: svar.status});
    return data;
  }

  async spoerg(sti, valg) {
    try {
      return await fetch(this.adresse + sti, {...valg, headers: {...valg.headers, 'x-familiekode': this.kode}});
    } catch (fejl) {
      throw new Error('Der er ikke forbindelse. Tjek nettet, og prøv igen.', {cause: fejl});
    }
  }
}
