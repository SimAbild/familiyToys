const LAENGSTE_SIDE = 1100,
  KVALITET = 0.88;

/* Gør fotoet mindre på iPad'en, så det er hurtigt at sende, og så oplysninger som sted og tid ikke følger med. */
export async function lavFoto(fil) {
  const billede = await createImageBitmap(fil, {imageOrientation: 'from-image'});
  const skala = Math.min(1, LAENGSTE_SIDE / Math.max(billede.width, billede.height));
  const laerred = document.createElement('canvas');
  laerred.width = Math.round(billede.width * skala);
  laerred.height = Math.round(billede.height * skala);
  laerred.getContext('2d').drawImage(billede, 0, 0, laerred.width, laerred.height);
  return new Promise((ok, fejl) => laerred.toBlob(foto => (foto ? ok(foto) : fejl(new Error('Billedet kunne ikke læses'))), 'image/jpeg', KVALITET));
}
