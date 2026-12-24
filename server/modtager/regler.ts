/* Reglerne for, hvad modtageren tager imod. Vinkler, kræfter og MAKS_TEGNING skal passe med appens (se test/regler.test.ts). */
export const VINKLER = ["forfra", "skraat", "side", "bagfra"] as const;
export const KRAEFTER = ["lava", "is", "lyn", "spoegelse", "magi"];
export const INDBYGGEDE_FIGURER = ["Frede", "Hans"];

export const DOEGN = 86_400_000;
export const GAAET_I_STAA = 3_600_000;
export const MAKS_PR_DOEGN = { figur: 3, film: 10 };

export const MAKS_FOTO = 3_000_000;
export const MAKS_TEGNING = 60_000;
export const MAKS_MANUSKRIPT = 30_000;
export const MAKS_FIGURER_I_FILM = 3;
export const MAKS_NAVN = 16;
export const MAKS_IDE = 400;
export const MAKS_FILMNAVN = 60;
export const MAKS_BESKRIVELSE = 120;
export const MAKS_TRINTEKST = 80;
