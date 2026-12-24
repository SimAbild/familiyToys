const HOVEDER = { "anthropic-version": "2023-06-01", "anthropic-beta": "experimental-cc-routine-2026-04-01", "content-type": "application/json" };

/* Starter Simons planlagte opgave. Adressen kontrolleres, så nøglen aldrig sendes andre steder hen. */
export async function startClaude(tekst: string) {
  const adresse = Deno.env.get("CLAUDE_START_URL"),
    noegle = Deno.env.get("CLAUDE_START_NOEGLE");
  if (!adresse?.startsWith("https://api.anthropic.com/") || !noegle) throw new Error("CLAUDE_START_URL og CLAUDE_START_NOEGLE mangler");
  const svar = await fetch(adresse, { method: "POST", headers: { ...HOVEDER, authorization: `Bearer ${noegle}` }, body: JSON.stringify({ text: tekst }) });
  if (!svar.ok) throw new Error(`Claude svarede ${svar.status}`);
}
