import { Afvist } from "./afvist.ts";
import type { Bestillinger } from "./bestillinger.ts";
import { sha256 } from "./koder.ts";
import type { Lager } from "./lager.ts";
import { INDBYGGEDE_FIGURER, MAKS_FIGURER_I_FILM, MAKS_FILMNAVN, MAKS_FOTO, MAKS_IDE, MAKS_NAVN, VINKLER } from "./regler.ts";

const rensNavn = (navn: unknown) =>
  String(navn ?? "")
    .replace(/[^\p{L}\d -]/gu, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, MAKS_NAVN);

async function kraevJpeg(foto: FormDataEntryValue | null): Promise<Blob> {
  if (!(foto instanceof Blob) || !foto.size) throw new Afvist(400, "Der mangler et billede.");
  const [foerste, anden] = new Uint8Array(await foto.slice(0, 2).arrayBuffer());
  const erJpeg = foerste === 0xff && anden === 0xd8;
  if (foto.size > MAKS_FOTO || !erJpeg) throw new Afvist(400, "Et af billederne kan ikke bruges. Tag det igen.");
  return foto;
}

/* Det, familiens app kan bede om. Alt kræver familiekoden. */
export class Familieside {
  constructor(
    private lager: Lager,
    private bestillinger: Bestillinger,
  ) {}

  async svar(req: Request, rute: string) {
    await this.kraevFamiliekode(req);
    if (rute === "GET /indhold") return { status: 200, data: await this.indhold() };
    if (rute === "POST /figur") return { status: 201, data: await this.bestilFigur(await req.formData()) };
    if (rute === "POST /film") return { status: 201, data: await this.bestilFilm(await req.json()) };
    throw new Afvist(404, "Siden findes ikke.");
  }

  private async kraevFamiliekode(req: Request) {
    const kode = req.headers.get("x-familiekode");
    if (!kode || !(await this.lager.kendtFamiliekode(await sha256(kode)))) throw new Afvist(401, "Familiekoden passer ikke. Åbn linket fra Simon igen.");
  }

  private async indhold() {
    await this.bestillinger.opgivForladte();
    const [figurer, film, bestillinger] = await Promise.all([this.lager.hentFigurer(), this.lager.hentFilm(), this.bestillinger.undervejs()]);
    return {
      figurer: figurer.map(({ bestilling_id, navn, om, kraft, kilder }) => ({ id: bestilling_id, navn, om, kraft, kilder })),
      film: film.map(({ bestilling_id, manuskript }) => ({ id: bestilling_id, manuskript })),
      bestillinger,
    };
  }

  private async bestilFigur(formular: FormData) {
    const navn = rensNavn(formular.get("navn"));
    if (!navn) throw new Afvist(400, "Legetøjet mangler et navn.");
    await this.kraevLedigtNavn(navn);
    const fotos = await Promise.all(VINKLER.map(async (vinkel) => ({ vinkel, foto: await kraevJpeg(formular.get(vinkel)) })));
    await this.bestillinger.kraevPlads("figur");
    const gemFotos = (id: string) => Promise.all(fotos.map(({ vinkel, foto }) => this.lager.gemFoto(id, vinkel, foto)));
    return this.bestillinger.opret({ type: "figur", navn, ide: null, figurer: [] }, gemFotos);
  }

  private async kraevLedigtNavn(navn: string) {
    const erIndbygget = INDBYGGEDE_FIGURER.some((indbygget) => indbygget.toLowerCase() === navn.toLowerCase());
    if (erIndbygget || (await this.lager.navnErBrugt(navn))) throw new Afvist(409, `Der er allerede en, der hedder ${navn}. Find på et andet navn.`);
  }

  private async bestilFilm(krop: { ide?: unknown; figurer?: unknown }) {
    const ide = String(krop.ide ?? "")
      .trim()
      .slice(0, MAKS_IDE);
    const figurer = (Array.isArray(krop.figurer) ? krop.figurer : []).map(rensNavn).filter(Boolean).slice(0, MAKS_FIGURER_I_FILM);
    if (!ide || !figurer.length) throw new Afvist(400, "Vælg mindst én figur, og skriv, hvad der skal ske.");
    await this.bestillinger.kraevPlads("film");
    return this.bestillinger.opret({ type: "film", navn: ide.slice(0, MAKS_FILMNAVN), ide, figurer });
  }
}
