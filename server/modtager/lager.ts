export type Bestillingstype = "figur" | "film";
export type Bestilling = {
  id: string;
  type: Bestillingstype;
  navn: string;
  ide: string | null;
  figurer: string[];
  status: "venter" | "i_gang" | "faerdig" | "fejlet";
  procent: number;
  trin: string;
  arbejdskode_hash: string;
  oprettet: string;
  opdateret: string;
};
export type NyBestilling = Pick<Bestilling, "type" | "navn" | "ide" | "figurer" | "arbejdskode_hash">;
export type Figur = { bestilling_id: string; navn: string; om: string; kraft: string | null; kilder: Record<string, string> };
export type Film = { bestilling_id: string; manuskript: Record<string, unknown> };

/* Det, modtageren har brug for at gemme. Supabase er den ene udgave, og testen har sin egen i hukommelsen. */
export interface Lager {
  kendtFamiliekode(hash: string): Promise<boolean>;
  taelBestillinger(type: Bestillingstype, siden: Date): Promise<number>;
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
