/* Al snak med modtageren i Supabase går gennem denne klasse. Familiekoden ligger i linket efter #. */
class Modtager {
  constructor(adresse) { this.adresse = adresse; this.kode = this.findKode(); }
  findKode() {
    const fraLink = new URLSearchParams(location.hash.slice(1)).get('kode');
    try { if (fraLink) localStorage.setItem('familiekode', fraLink); return fraLink || localStorage.getItem('familiekode') || ''; } catch { return fraLink || ''; }
  }
  gemKode(kode) { this.kode = kode.trim(); try { localStorage.setItem('familiekode', this.kode); } catch { /* koden huskes kun, mens siden er åben */ } }
  get klar() { return Boolean(this.adresse && this.kode); }

  async kald(sti, valg = {}) {
    let svar;
    try { svar = await fetch(this.adresse + sti, {...valg, headers: {...valg.headers, 'x-familiekode': this.kode}}); }
    catch { throw new Error('Der er ikke forbindelse. Tjek nettet, og prøv igen.'); }
    const data = await svar.json().catch(() => ({}));
    if (!svar.ok) throw Object.assign(new Error(data.fejl || 'Noget gik galt. Prøv igen.'), {status: svar.status});
    return data;
  }
  hentIndhold() { return this.kald('/indhold'); }
  sendFigur(navn, fotos) {
    const formular = new FormData(); formular.set('navn', navn);
    for (const [vinkel, foto] of Object.entries(fotos)) formular.set(vinkel, foto, vinkel + '.jpg');
    return this.kald('/figur', {method: 'POST', body: formular});
  }
  sendFilm(ide, figurer) { return this.kald('/film', {method: 'POST', headers: {'content-type': 'application/json'}, body: JSON.stringify({ide, figurer})}); }
}
