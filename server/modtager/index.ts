import { createClient } from "npm:@supabase/supabase-js@2.121.0";
import { type Bestilling, type Figur, type Film, type Lager, Modtager, type NyBestilling, VINKLER } from "./modtager.ts";

const SPAND = "legetoej", ET_DOEGN = 86_400;
const TILLADTE_SIDER = ["https://simabild.github.io"];
const hemmeligNoegle = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") ?? "{}").default ?? Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const db = createClient(Deno.env.get("SUPABASE_URL")!, hemmeligNoegle, { auth: { persistSession: false } });

function kraev<T>({ data, error }: { data: T; error: unknown }): T {
  if (error) throw error;
  return data;
}
const sti = (id: string, vinkel: string) => `${id}/${vinkel}.jpg`;

const lager: Lager = {
  kendtFamiliekode: async (hash) => Boolean(kraev(await db.from("familiekode").select("hash").eq("hash", hash).maybeSingle())),
  async taelBestillinger(type, siden) {
    const { count, error } = await db.from("bestilling").select("id", { count: "exact", head: true }).eq("type", type).neq("status", "fejlet").gte("oprettet", siden.toISOString());
    if (error) throw error;
    return count ?? 0;
  },
  opretBestilling: async (ny: NyBestilling) => kraev(await db.from("bestilling").insert(ny).select().single()) as Bestilling,
  hentBestilling: async (id) => kraev(await db.from("bestilling").select().eq("id", id).maybeSingle()) as Bestilling | null,
  opdaterBestilling: async (id, felter) => { kraev(await db.from("bestilling").update(felter).eq("id", id)); },
  aktiveBestillinger: async (siden) => kraev(await db.from("bestilling").select().neq("status", "faerdig").gte("oprettet", siden.toISOString()).order("oprettet")) as Bestilling[],
  async navnErBrugt(navn) {
    const figurer = kraev(await db.from("figur").select("navn").ilike("navn", navn)) as unknown[];
    const paaVej = kraev(await db.from("bestilling").select("id").eq("type", "figur").in("status", ["venter", "i_gang"]).ilike("navn", navn)) as unknown[];
    return ["frede", "hans"].includes(navn.toLowerCase()) || figurer.length + paaVej.length > 0;
  },
  hentFigurer: async () => kraev(await db.from("figur").select().order("oprettet")) as Figur[],
  hentFilm: async () => kraev(await db.from("film").select().order("oprettet", { ascending: false }).limit(50)) as Film[],
  gemFigur: async (figur) => { kraev(await db.from("figur").insert(figur)); },
  gemFilm: async (film) => { kraev(await db.from("film").insert(film)); },
  gemFoto: async (id, vinkel, foto) => { kraev(await db.storage.from(SPAND).upload(sti(id, vinkel), foto, { contentType: "image/jpeg" })); },
  async fotoadresser(id) {
    const adresser = kraev(await db.storage.from(SPAND).createSignedUrls(VINKLER.map((v) => sti(id, v)), ET_DOEGN))!;
    return Object.fromEntries(VINKLER.map((v, i) => [v, adresser[i].signedUrl]));
  },
  sletFotos: async (id) => { kraev(await db.storage.from(SPAND).remove(VINKLER.map((v) => sti(id, v)))); },
};

async function startClaude(tekst: string) {
  const adresse = Deno.env.get("CLAUDE_START_URL"), noegle = Deno.env.get("CLAUDE_START_NOEGLE");
  if (!adresse?.startsWith("https://api.anthropic.com/") || !noegle) throw new Error("CLAUDE_START_URL og CLAUDE_START_NOEGLE mangler");
  const svar = await fetch(adresse, {
    method: "POST",
    headers: { authorization: `Bearer ${noegle}`, "anthropic-version": "2023-06-01", "anthropic-beta": "experimental-cc-routine-2026-04-01", "content-type": "application/json" },
    body: JSON.stringify({ text: tekst }),
  });
  if (!svar.ok) throw new Error(`Claude svarede ${svar.status}`);
}

const modtager = new Modtager(lager, startClaude);
Deno.serve(async (req) => {
  const side = req.headers.get("origin") ?? "";
  const hoveder = { "access-control-allow-origin": TILLADTE_SIDER.includes(side) ? side : TILLADTE_SIDER[0], "access-control-allow-headers": "content-type, x-familiekode", "access-control-allow-methods": "GET, POST, OPTIONS", vary: "origin" };
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: hoveder });
  const { status, data } = await modtager.haandter(req, new URL(req.url).pathname.replace(/^\/modtager/, ""));
  return Response.json(data, { status, headers: hoveder });
});
