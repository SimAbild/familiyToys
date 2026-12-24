import { Afvist } from "./afvist.ts";
import type { Bestillinger } from "./bestillinger.ts";
import { sha256 } from "./koder.ts";
import type { Bestilling, Bestillingstype, Lager } from "./lager.ts";
import { KRAEFTER, MAKS_BESKRIVELSE, MAKS_MANUSKRIPT, MAKS_TEGNING, VINKLER } from "./regler.ts";

type Krop = Record<string, unknown>;
type Opgavetype = { seddel(bestilling: Bestilling): Promise<Krop>; gem(bestilling: Bestilling, krop: Krop): Promise<void> };
const UUID = /^[\da-f]{8}(-[\da-f]{4}){3}-[\da-f]{12}$/;

const erTegning = (svg: unknown): svg is string => typeof svg === "string" && svg.length <= MAKS_TEGNING && svg.includes("<svg");

function kraevKilder(raa: unknown): Record<string, string> {
  const kilder = (raa ?? {}) as Krop;
  if (!VINKLER.every((vinkel) => erTegning(kilder[vinkel]))) throw new Afvist(400, "Alle fire vinkler skal være SVG på højst 60.000 tegn.");
  return Object.fromEntries(VINKLER.map((vinkel) => [vinkel, kilder[vinkel] as string]));
}

function kraevManuskript(raat: unknown): Krop {
  const manuskript = raat as Krop | undefined;
  if (!Array.isArray(manuskript?.trin) || JSON.stringify(manuskript).length > MAKS_MANUSKRIPT)
    throw new Afvist(400, "Manuskriptet mangler trin eller er for langt.");
  return manuskript;
}

/* Claudes egen side. Arbejdskoden gælder kun én bestilling og kun, til den er afsluttet. */
export class Arbejdsside {
  private typer: Record<Bestillingstype, Opgavetype>;

  constructor(
    private lager: Lager,
    private bestillinger: Bestillinger,
  ) {
    this.typer = { figur: this.figuropgave(), film: this.filmopgave() };
  }

  async svar(req: Request, id: string, handling?: string) {
    const bestilling = await this.kraevAabenBestilling(id, req.headers.get("x-arbejdskode"));
    if (req.method === "GET" && !handling) return { status: 200, data: await this.typer[bestilling.type].seddel(bestilling) };
    if (req.method !== "POST") throw new Afvist(405, "Brug POST.");
    await this.udfoer(bestilling, handling, await req.json());
    return { status: 200, data: { ok: true } };
  }

  private async kraevAabenBestilling(id: string, kode: string | null) {
    const bestilling = UUID.test(id) ? await this.lager.hentBestilling(id) : null;
    if (!bestilling || !kode || bestilling.arbejdskode_hash !== (await sha256(kode))) throw new Afvist(401, "Arbejdskoden passer ikke.");
    if (["faerdig", "fejlet"].includes(bestilling.status)) throw new Afvist(410, "Bestillingen er afsluttet.");
    return bestilling;
  }

  private async udfoer(bestilling: Bestilling, handling: string | undefined, krop: Krop) {
    switch (handling) {
      case "fremdrift":
        return this.bestillinger.fremdrift(bestilling, krop.procent, krop.trin);
      case "fejl":
        return this.bestillinger.fejl(bestilling.id, krop.besked);
      case "faerdig":
        await this.typer[bestilling.type].gem(bestilling, krop);
        return this.bestillinger.faerdig(bestilling.id);
      default:
        throw new Afvist(404, "Ukendt handling.");
    }
  }

  private figuropgave(): Opgavetype {
    return {
      seddel: async ({ id, type, navn }) => ({ type, navn, fotos: await this.lager.fotoadresser(id) }),
      gem: ({ id, navn }, { om, kraft, kilder }) =>
        this.lager.gemFigur({
          bestilling_id: id,
          navn,
          om: String(om ?? "et stykke legetøj").slice(0, MAKS_BESKRIVELSE),
          kraft: KRAEFTER.find((kendt) => kendt === kraft) ?? null,
          kilder: kraevKilder(kilder),
        }),
    };
  }

  private filmopgave(): Opgavetype {
    return {
      seddel: async ({ type, ide, figurer }) => {
        const kendte = new Map((await this.lager.hentFigurer()).map(({ navn, om, kraft }) => [navn, { navn, om, kraft }]));
        return { type, ide, figurer: figurer.map((navn) => kendte.get(navn) ?? { navn }) };
      },
      gem: ({ id }, { manuskript }) => this.lager.gemFilm({ bestilling_id: id, manuskript: kraevManuskript(manuskript) }),
    };
  }
}
