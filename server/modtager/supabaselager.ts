import { createClient } from "npm:@supabase/supabase-js@2.121.0";
import type { Bestilling, Figur, Film, Lager, NyBestilling } from "./lager.ts";
import { VINKLER } from "./regler.ts";

const SPAND = "legetoej",
  FOTOADRESSE_GAELDER = 86_400,
  MAKS_FILM = 50;
const hemmeligNoegle = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") ?? "{}").default ?? Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const db = createClient(Deno.env.get("SUPABASE_URL")!, hemmeligNoegle, { auth: { persistSession: false } });

/* Supabase melder fejl i svaret i stedet for at kaste dem. */
function kraev<T>({ data, error }: { data: T; error: unknown }): T {
  if (error) throw error;
  return data;
}
const sti = (id: string, vinkel: string) => `${id}/${vinkel}.jpg`;

export const supabaselager: Lager = {
  kendtFamiliekode: async (hash) => Boolean(kraev(await db.from("familiekode").select("hash").eq("hash", hash).maybeSingle())),
  async taelBestillinger(type, siden) {
    const { count, error } = await db
      .from("bestilling")
      .select("id", { count: "exact", head: true })
      .eq("type", type)
      .neq("status", "fejlet")
      .gte("oprettet", siden.toISOString());
    if (error) throw error;
    return count ?? 0;
  },
  opretBestilling: async (ny: NyBestilling) => kraev(await db.from("bestilling").insert(ny).select().single()) as Bestilling,
  hentBestilling: async (id) => kraev(await db.from("bestilling").select().eq("id", id).maybeSingle()) as Bestilling | null,
  opdaterBestilling: async (id, felter) => {
    kraev(await db.from("bestilling").update(felter).eq("id", id));
  },
  aktiveBestillinger: async (siden) =>
    kraev(await db.from("bestilling").select().neq("status", "faerdig").gte("oprettet", siden.toISOString()).order("oprettet")) as Bestilling[],
  async navnErBrugt(navn) {
    const figurer = kraev(await db.from("figur").select("navn").ilike("navn", navn)) as unknown[];
    const paaVej = kraev(await db.from("bestilling").select("id").eq("type", "figur").in("status", ["venter", "i_gang"]).ilike("navn", navn)) as unknown[];
    return figurer.length + paaVej.length > 0;
  },
  hentFigurer: async () => kraev(await db.from("figur").select().order("oprettet")) as Figur[],
  hentFilm: async () => kraev(await db.from("film").select().order("oprettet", { ascending: false }).limit(MAKS_FILM)) as Film[],
  gemFigur: async (figur) => {
    kraev(await db.from("figur").insert(figur));
  },
  gemFilm: async (film) => {
    kraev(await db.from("film").insert(film));
  },
  gemFoto: async (id, vinkel, foto) => {
    kraev(await db.storage.from(SPAND).upload(sti(id, vinkel), foto, { contentType: "image/jpeg" }));
  },
  async fotoadresser(id) {
    const adresser = kraev(
      await db.storage.from(SPAND).createSignedUrls(
        VINKLER.map((v) => sti(id, v)),
        FOTOADRESSE_GAELDER,
      ),
    )!;
    const mangler = adresser.find((adresse) => !adresse.signedUrl);
    if (mangler) throw new Error(`Fotoet findes ikke: ${mangler.path}`);
    return Object.fromEntries(VINKLER.map((vinkel, nr) => [vinkel, adresser[nr].signedUrl!]));
  },
  sletFotos: async (id) => {
    kraev(await db.storage.from(SPAND).remove(VINKLER.map((v) => sti(id, v))));
  },
};
