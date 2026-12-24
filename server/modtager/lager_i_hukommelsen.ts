import type { Bestilling, Figur, Film, Lager } from "./lager.ts";

/* Bruges kun i test, så hele forløbet kan prøves uden Supabase. */
export function lagerIHukommelsen(familiekodeHash: string) {
  const bestillinger = new Map<string, Bestilling>(),
    figurer: Figur[] = [],
    film: Film[] = [],
    fotos = new Map<string, Blob>();
  const lager: Lager = {
    kendtFamiliekode: async (hash) => hash === familiekodeHash,
    taelBestillinger: async (type) => [...bestillinger.values()].filter((b) => b.type === type && b.status !== "fejlet").length,
    async opretBestilling(ny) {
      const nu = new Date().toISOString(),
        b: Bestilling = { ...ny, id: crypto.randomUUID(), status: "venter", procent: 0, trin: "Claude vågner", oprettet: nu, opdateret: nu };
      bestillinger.set(b.id, b);
      return b;
    },
    hentBestilling: async (id) => bestillinger.get(id) ?? null,
    opdaterBestilling: async (id, felter) => {
      Object.assign(bestillinger.get(id)!, felter);
    },
    aktiveBestillinger: async () => [...bestillinger.values()].filter((b) => b.status !== "faerdig"),
    navnErBrugt: async (navn) => figurer.some((f) => f.navn === navn),
    hentFigurer: async () => figurer,
    hentFilm: async () => film,
    gemFigur: async (f) => {
      figurer.push(f);
    },
    gemFilm: async (f) => {
      film.push(f);
    },
    gemFoto: async (id, vinkel, foto) => {
      fotos.set(`${id}/${vinkel}`, foto);
    },
    fotoadresser: async (id) => Object.fromEntries([...fotos.keys()].filter((k) => k.startsWith(id)).map((k) => [k.split("/")[1], `https://lager.test/${k}`])),
    sletFotos: async (id) => {
      for (const k of [...fotos.keys()]) if (k.startsWith(id)) fotos.delete(k);
    },
  };
  return { lager, bestillinger, figurer, film, fotos };
}
