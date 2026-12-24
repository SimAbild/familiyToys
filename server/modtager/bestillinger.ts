import { Afvist } from "./afvist.ts";
import { nyArbejdskode, sha256 } from "./koder.ts";
import type { Bestilling, Bestillingstype, Lager, NyBestilling } from "./lager.ts";
import { DOEGN, GAAET_I_STAA, MAKS_PR_DOEGN, MAKS_TRINTEKST } from "./regler.ts";

export type StartClaude = (tekst: string) => Promise<void>;
type Indhold = Omit<NyBestilling, "arbejdskode_hash">;
const FLERTAL: Record<Bestillingstype, string> = { figur: "figurer", film: "film" };
const OPRYDNING_GAAR_TILBAGE = 30 * DOEGN;

/* Kender en bestillings liv, fra den oprettes, til den er færdig eller fejlet. Fotos slettes altid ved afslutningen. */
export class Bestillinger {
  constructor(
    private lager: Lager,
    private startClaude: StartClaude,
    private nu: () => number,
  ) {}

  async kraevPlads(type: Bestillingstype) {
    const antal = await this.lager.taelBestillinger(type, this.siden(DOEGN));
    if (antal >= MAKS_PR_DOEGN[type]) throw new Afvist(429, `Der er lavet for mange ${FLERTAL[type]} lige nu. I kan lave nye igen om højst 24 timer.`);
  }

  /* "goerKlar" gemmer det, Claude skal bruge, før han bliver startet. */
  async opret(indhold: Indhold, goerKlar: (id: string) => Promise<unknown> = async () => {}) {
    const arbejdskode = nyArbejdskode();
    const { id } = await this.lager.opretBestilling({ ...indhold, arbejdskode_hash: await sha256(arbejdskode) });
    try {
      await goerKlar(id);
      await this.startClaude(`bestilling=${id} arbejdskode=${arbejdskode}`);
    } catch (fejl) {
      console.error(fejl);
      await this.fejl(id, "Claude kunne ikke startes");
      throw new Afvist(503, "Claude kunne ikke startes lige nu. Prøv igen senere.");
    }
    return { id };
  }

  async undervejs() {
    const aktive = await this.lager.aktiveBestillinger(this.siden(DOEGN));
    return aktive.map(({ id, type, navn, status, procent, trin, oprettet }) => ({ id, type, navn, status, procent, trin, oprettet }));
  }

  /* Procenten går aldrig tilbage og når først 100, når arbejdet er afleveret. */
  async fremdrift({ id, procent, trin }: Bestilling, nyProcent: unknown, nytTrin: unknown) {
    const naaet = Math.min(99, Math.max(procent, Math.round(Number(nyProcent)) || 0));
    await this.opdater(id, { status: "i_gang", procent: naaet, trin: korttekst(nytTrin) || trin });
  }

  async faerdig(id: string) {
    await this.lager.sletFotos(id);
    await this.opdater(id, { status: "faerdig", procent: 100, trin: "Færdig" });
  }

  async fejl(id: string, besked: unknown) {
    await this.lager.sletFotos(id);
    await this.opdater(id, { status: "fejlet", trin: korttekst(besked ?? "Det lykkedes ikke") });
  }

  /* Stopper Claude midt i det hele, må billederne ikke blive liggende. */
  async opgivForladte() {
    const aktive = await this.lager.aktiveBestillinger(this.siden(OPRYDNING_GAAR_TILBAGE));
    const forladte = aktive.filter(({ status, opdateret }) => status !== "fejlet" && this.nu() - Date.parse(opdateret) > GAAET_I_STAA);
    for (const { id } of forladte) await this.fejl(id, "Claude gik i stå. Prøv igen senere.");
  }

  private opdater(id: string, felter: Partial<Bestilling>) {
    return this.lager.opdaterBestilling(id, { ...felter, opdateret: new Date(this.nu()).toISOString() });
  }

  private siden(millisekunder: number) {
    return new Date(this.nu() - millisekunder);
  }
}

const korttekst = (tekst: unknown) => String(tekst ?? "").slice(0, MAKS_TRINTEKST);
