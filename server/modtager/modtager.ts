import { Afvist } from "./afvist.ts";
import { Arbejdsside } from "./arbejdsside.ts";
import { Bestillinger, type StartClaude } from "./bestillinger.ts";
import { Familieside } from "./familieside.ts";
import type { Lager } from "./lager.ts";

const ARBEJDE = /^\/arbejde\/([^/]+)(?:\/(\w+))?$/;

/* Sender kaldet videre til den rigtige side og gør fejl til svar. */
export class Modtager {
  private familieside: Familieside;
  private arbejdsside: Arbejdsside;

  constructor(lager: Lager, startClaude: StartClaude, nu: () => number = Date.now) {
    const bestillinger = new Bestillinger(lager, startClaude, nu);
    this.familieside = new Familieside(lager, bestillinger);
    this.arbejdsside = new Arbejdsside(lager, bestillinger);
  }

  async haandter(req: Request, sti: string): Promise<{ status: number; data: unknown }> {
    try {
      const [, id, handling] = sti.match(ARBEJDE) ?? [];
      return id ? await this.arbejdsside.svar(req, id, handling) : await this.familieside.svar(req, `${req.method} ${sti}`);
    } catch (fejl) {
      if (fejl instanceof Afvist) return { status: fejl.status, data: { fejl: fejl.message } };
      console.error(fejl);
      return { status: 500, data: { fejl: "Noget gik galt. Prøv igen om lidt." } };
    }
  }
}
