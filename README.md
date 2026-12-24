# Legetøjsfilm

Børns legetøj bliver til figurer i en 2D-tegnefilm. Familien bruger appen på iPad uden konto. Nyt legetøj og frie historier
sendes til Claude, som tegner og skriver.

```
iPad (GitHub Pages) -> modtager (Supabase Edge Function) -> Claude (planlagt opgave) -> modtager -> iPad
```

| Mappe | Ansvar |
|---|---|
| `app/app.js` | Samler delene og siger, hvem der får besked om hvad |
| `app/side/` | Skærmen: afspiller, billedkort, filmliste, formularer og snak med modtageren |
| `app/film/` | Fra manuskript til billede: rens, plan, tilstand, kamera og lærred |
| `app/film/handlinger.js` | Hvad figurer kan gøre. Hver handling kender selv sine regler |
| `app/kort/` | Billedkort, der bliver til film uden AI |
| `app/figur/` | Figurerne og rensning af tegninger fra Claude |
| `app/kraft/` | Lava, is, lyn, spøgelse og magi |
| `app/scene/` | Steder, tider og ting |
| `server/modtager/` | `familieside` er familiens adgang, `arbejdsside` er Claudes, og `bestillinger` styrer forløbet |
| `vaerksted/` | Claudes opgave, forbilleder og kontrolværktøj |
| `test/` | Facit for film og regler, der skal være ens i app og modtager |

## Her udvides der

- **Ny handling:** skriv den i `app/film/handlinger.js`, og beskriv den i `vaerksted/OPGAVE.md`.
- **Nyt sted:** `app/scene/steder.js` og `vaerksted/OPGAVE.md`.
- **Ny kraft:** `app/kraft/kraefter.js`, `server/modtager/regler.ts`, databasens regel i `server/skema.sql` og `vaerksted/OPGAVE.md`.
- **Nyt kort:** `app/kort/kort.js`.

## Beslutninger

- **Familiekode i linket** i stedet for login. Den ligger efter `#`, så den ikke sendes til GitHub.
- **Tabellerne er lukkede** (RLS uden regler). Kun modtageren kan læse og skrive.
- **Claude får ingen nøgle til databasen**, kun en arbejdskode til én bestilling. Koden dør, når bestillingen er afsluttet.
- **Tegninger renses i appen**, hver gang de hentes. Kun kendte former og værdier slipper igennem.
- **Loft pr. døgn:** 3 figurer og 10 film, så forbruget ikke løber løbsk.
- **Fotos slettes**, når figuren er tegnet, eller det mislykkes.

## Opsætning

1. Kør `server/skema.sql`, og udrul `server/modtager` med navnet `modtager` og uden JWT-krav. Funktionen tjekker selv koden.
2. Læg hash af familiekoden i `familiekode`.
3. Skriv modtagerens adresse i `app/opsaetning.js`.
4. Opret den planlagte opgave i Claude med `vaerksted/OPGAVE.md`, og giv den en API-start.
5. Læg `CLAUDE_START_URL` og `CLAUDE_START_NOEGLE` i Supabase under Edge Functions, Secrets.

## Test

```
node --experimental-transform-types --test test/*.test.* server/modtager/*.test.ts
python3 vaerksted/tjek.py figur vaerksted/forbillede/hans
```

Filmtesten sammenligner 3.872 film med `test/facit.json`. Er en ændring af filmene med vilje, så lav et nyt facit med
`OPDATER_FACIT=1 node --test test/film.test.js`.

## Overlevering

- `main` er live: Siden udgives med det samme, og Claude henter `vaerksted/` derfra ved hver bestilling.
- Modtageren udrulles for sig. Alle `.ts`-filer i `server/modtager/` undtagen test og `lager_i_hukommelsen.ts` skal med.
- Mangler: Supabase sætter gratis projekter på pause efter cirka en uge uden brug. Der er endnu intet, der holder det vågent.
