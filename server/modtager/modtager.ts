export const VINKLER = ["forfra", "skraat", "side", "bagfra"] as const;
const KRAEFTER = ["lava", "is", "lyn", "spoegelse", "magi"];
const MAKS_PR_DOEGN = { figur: 3, film: 10 };
const MAKS_FOTO = 3_000_000, MAKS_TEGNING = 60_000, MAKS_MANUSKRIPT = 30_000;
const DOEGN = 86_400_000, GAAET_I_STAA = 3_600_000;
const UUID = /^[\da-f]{8}(-[\da-f]{4}){3}-[\da-f]{12}$/;

export type Bestilling = {
  id: string; type: "figur" | "film"; navn: string; ide: string | null; figurer: string[]; status: string;
  procent: number; trin: string; arbejdskode_hash: string; oprettet: string; opdateret: string;
};
export type NyBestilling = Pick<Bestilling, "type" | "navn" | "ide" | "figurer" | "arbejdskode_hash">;
export type Figur = { bestilling_id: string; navn: string; om: string; kraft: string | null; kilder: Record<string, string> };
export type Film = { bestilling_id: string; manuskript: Record<string, unknown> };

/* Det, modtageren har brug for udefra. Testen giver den en udgave i hukommelsen. */
export interface Lager {
  kendtFamiliekode(hash: string): Promise<boolean>;
  taelBestillinger(type: string, siden: Date): Promise<number>;
  opretBestilling(ny: NyBestilling): Promise<Bestilling>;
  hentBestilling(id: string): Promise<Bestilling | null>;
  opdaterBestilling(id: string, felter: Partial<Bestilling>): Promise<void>;
  aktiveBestillinger(siden: Date): Promise<Bestilling[]>;
  navnErBrugt(navn: string): Promise<boolean>;
  hentFigurer(): Promise<Figur[]>;
  hentFilm(): Promise<Film[]>;
  gemFigur(figur: Figur): Promise<void>;
  gemFilm(film: Film): Promise<void>;
  gemFoto(id: string, vinkel: string, foto: Blob): Promise<void>;
  fotoadresser(id: string): Promise<Record<string, string>>;
  sletFotos(id: string): Promise<void>;
}
export type StartClaude = (tekst: string) => Promise<void>;

class Afvist extends Error {
  constructor(public status: number, besked: string) { super(besked); }
}

export async function sha256(tekst: string): Promise<string> {
  const bytes = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(tekst)));
  return [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");
}
const nyArbejdskode = () => [...crypto.getRandomValues(new Uint8Array(24))].map((b) => b.toString(16).padStart(2, "0")).join("");
const rensNavn = (navn: unknown) => String(navn ?? "").replace(/[^\p{L}\d -]/gu, "").replace(/\s+/g, " ").trim().slice(0, 16);

export class Modtager {
  constructor(private lager: Lager, private startClaude: StartClaude, private nu: () => number = Date.now) {}

  async haandter(req: Request, sti: string): Promise<{ status: number; data: unknown }> {
    try {
      const [, id, handling] = sti.match(/^\/arbejde\/([^/]+)(?:\/(\w+))?$/) ?? [];
      if (id) return { status: 200, data: await this.arbejde(req, id, handling) };
      await this.kraevFamilie(req);
      const rute = `${req.method} ${sti}`;
      if (rute === "GET /indhold") return { status: 200, data: await this.indhold() };
      if (rute === "POST /figur") return { status: 201, data: await this.bestilFigur(await req.formData()) };
      if (rute === "POST /film") return { status: 201, data: await this.bestilFilm(await req.json()) };
      throw new Afvist(404, "Siden findes ikke.");
    } catch (fejl) {
      if (fejl instanceof Afvist) return { status: fejl.status, data: { fejl: fejl.message } };
      console.error(fejl);
      return { status: 500, data: { fejl: "Noget gik galt. Prøv igen om lidt." } };
    }
  }

  private async kraevFamilie(req: Request) {
    const kode = req.headers.get("x-familiekode") ?? "";
    if (!kode || !(await this.lager.kendtFamiliekode(await sha256(kode)))) throw new Afvist(401, "Familiekoden passer ikke. Åbn linket fra Simon igen.");
  }

  private async indhold() {
    await this.rydOpEfterForladte();
    const [figurer, film, aktive] = await Promise.all([this.lager.hentFigurer(), this.lager.hentFilm(), this.lager.aktiveBestillinger(new Date(this.nu() - DOEGN))]);
    const bestillinger = aktive.map(({ id, type, navn, status, procent, trin, oprettet }) => ({ id, type, navn, status, procent, trin, oprettet }));
    return { figurer: figurer.map((f) => ({ id: f.bestilling_id, navn: f.navn, om: f.om, kraft: f.kraft, kilder: f.kilder })), film: film.map((f) => ({ id: f.bestilling_id, manuskript: f.manuskript })), bestillinger };
  }

  /* Stopper Claude midt i det hele, må billederne ikke blive liggende. */
  private async rydOpEfterForladte() {
    const aktive = await this.lager.aktiveBestillinger(new Date(this.nu() - 30 * DOEGN));
    for (const { id, status, opdateret } of aktive) {
      if (status === "fejlet" || this.nu() - Date.parse(opdateret) <= GAAET_I_STAA) continue;
      await this.lager.sletFotos(id);
      await this.lager.opdaterBestilling(id, { status: "fejlet", trin: "Claude gik i stå. Prøv igen senere.", opdateret: this.tid() });
    }
  }

  private async kraevPlads(type: "figur" | "film") {
    if (await this.lager.taelBestillinger(type, new Date(this.nu() - DOEGN)) >= MAKS_PR_DOEGN[type]) throw new Afvist(429, `Der er lavet for mange ${type === "figur" ? "figurer" : "film"} lige nu. I kan lave nye igen om højst 24 timer.`);
  }

  private async bestilFigur(formular: FormData) {
    const navn = rensNavn(formular.get("navn"));
    if (!navn) throw new Afvist(400, "Legetøjet mangler et navn.");
    if (await this.lager.navnErBrugt(navn)) throw new Afvist(409, `Der er allerede en, der hedder ${navn}. Find på et andet navn.`);
    const fotos = await Promise.all(VINKLER.map(async (vinkel) => ({ vinkel, foto: await kraevJpeg(formular.get(vinkel)) })));
    await this.kraevPlads("figur");
    return this.bestil({ type: "figur", navn, ide: null, figurer: [] }, (id) => Promise.all(fotos.map(({ vinkel, foto }) => this.lager.gemFoto(id, vinkel, foto))));
  }

  private async bestilFilm(krop: { ide?: unknown; figurer?: unknown }) {
    const ide = String(krop.ide ?? "").trim().slice(0, 400);
    const figurer = (Array.isArray(krop.figurer) ? krop.figurer : []).map(rensNavn).filter(Boolean).slice(0, 3);
    if (!ide || !figurer.length) throw new Afvist(400, "Vælg mindst én figur, og skriv, hvad der skal ske.");
    await this.kraevPlads("film");
    return this.bestil({ type: "film", navn: ide.slice(0, 60), ide, figurer });
  }

  private async bestil(ny: Omit<NyBestilling, "arbejdskode_hash">, foerStart?: (id: string) => Promise<unknown>) {
    const arbejdskode = nyArbejdskode(), bestilling = await this.lager.opretBestilling({ ...ny, arbejdskode_hash: await sha256(arbejdskode) });
    try {
      await foerStart?.(bestilling.id);
      await this.startClaude(`bestilling=${bestilling.id} arbejdskode=${arbejdskode}`);
    } catch (fejl) {
      await this.lager.sletFotos(bestilling.id);
      await this.lager.opdaterBestilling(bestilling.id, { status: "fejlet", trin: "Claude kunne ikke startes" });
      console.error(fejl);
      throw new Afvist(503, "Claude kunne ikke startes lige nu. Prøv igen senere.");
    }
    return { id: bestilling.id };
  }

  /* Herfra er det Claudes egen side. Koden gælder kun én bestilling og kun, til den er afsluttet. */
  private async arbejde(req: Request, id: string, handling?: string) {
    const bestilling = UUID.test(id) ? await this.lager.hentBestilling(id) : null, kode = req.headers.get("x-arbejdskode") ?? "";
    if (!bestilling || !kode || bestilling.arbejdskode_hash !== await sha256(kode)) throw new Afvist(401, "Arbejdskoden passer ikke.");
    if (["faerdig", "fejlet"].includes(bestilling.status)) throw new Afvist(410, "Bestillingen er afsluttet.");
    if (req.method === "GET" && !handling) return this.arbejdsseddel(bestilling);
    if (req.method !== "POST") throw new Afvist(405, "Brug POST.");
    const krop = await req.json();
    if (handling === "fremdrift") await this.lager.opdaterBestilling(id, { status: "i_gang", procent: Math.min(99, Math.max(bestilling.procent, Math.round(Number(krop.procent)) || 0)), trin: String(krop.trin ?? "").slice(0, 80) || bestilling.trin, opdateret: this.tid() });
    else if (handling === "faerdig") await this.afslut(bestilling, krop);
    else if (handling === "fejl") { await this.lager.sletFotos(id); await this.lager.opdaterBestilling(id, { status: "fejlet", trin: String(krop.besked ?? "Det lykkedes ikke").slice(0, 80), opdateret: this.tid() }); }
    else throw new Afvist(404, "Ukendt handling.");
    return { ok: true };
  }
  private tid() { return new Date(this.nu()).toISOString(); }

  private async arbejdsseddel({ id, type, navn, ide, figurer }: Bestilling) {
    if (type === "figur") return { type, navn, fotos: await this.lager.fotoadresser(id) };
    const kendte = (await this.lager.hentFigurer()).filter((f) => figurer.includes(f.navn)).map(({ navn, om, kraft }) => ({ navn, om, kraft }));
    return { type, ide, figurer: figurer.map((n) => kendte.find((k) => k.navn === n) ?? { navn: n }) };
  }

  private async afslut({ id, type, navn }: Bestilling, krop: Record<string, unknown>) {
    if (type === "figur") {
      const kilder = krop.kilder as Record<string, unknown> | undefined;
      if (!VINKLER.every((v) => typeof kilder?.[v] === "string" && (kilder[v] as string).length <= MAKS_TEGNING && (kilder[v] as string).includes("<svg"))) throw new Afvist(400, "Alle fire vinkler skal være SVG på højst 60.000 tegn.");
      await this.lager.gemFigur({ bestilling_id: id, navn, om: String(krop.om ?? "et stykke legetøj").slice(0, 120), kraft: KRAEFTER.includes(krop.kraft as string) ? krop.kraft as string : null, kilder: Object.fromEntries(VINKLER.map((v) => [v, kilder![v] as string])) });
      await this.lager.sletFotos(id);
    } else {
      const manuskript = krop.manuskript as Record<string, unknown> | undefined;
      if (!manuskript || !Array.isArray(manuskript.trin) || JSON.stringify(manuskript).length > MAKS_MANUSKRIPT) throw new Afvist(400, "Manuskriptet mangler trin eller er for langt.");
      await this.lager.gemFilm({ bestilling_id: id, manuskript });
    }
    await this.lager.opdaterBestilling(id, { status: "faerdig", procent: 100, trin: "Færdig", opdateret: this.tid() });
  }
}

async function kraevJpeg(foto: FormDataEntryValue | null): Promise<Blob> {
  if (!(foto instanceof Blob) || !foto.size) throw new Afvist(400, "Der mangler et billede.");
  const [a, b] = new Uint8Array(await foto.slice(0, 2).arrayBuffer());
  if (foto.size > MAKS_FOTO || a !== 0xff || b !== 0xd8) throw new Afvist(400, "Et af billederne kan ikke bruges. Tag det igen.");
  return foto;
}
