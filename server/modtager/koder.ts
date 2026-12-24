const ARBEJDSKODE_BYTES = 24;
const somHex = (bytes: Uint8Array) => [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");

export async function sha256(tekst: string): Promise<string> {
  return somHex(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(tekst))));
}

export const nyArbejdskode = () => somHex(crypto.getRandomValues(new Uint8Array(ARBEJDSKODE_BYTES)));
