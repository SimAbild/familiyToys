# Legetøjsfilm

Børns legetøj bliver til figurer i en 2D-tegnefilm. Familien bruger appen på iPad uden konto. Nyt legetøj og frie historier
sendes til Claude, som tegner og skriver.

```
iPad (GitHub Pages) -> modtager (Supabase Edge Function) -> Claude (planlagt opgave) -> modtager -> iPad
```

| Mappe | Ansvar |
|---|---|
| `app/figurer.js` | Frede og Hans: tegninger og drejepunkter |
| `app/scene.js` | Steder, tider og ting |
| `app/motor.js` | Regner ud, hvad der sker hvornår, og tegner det |
| `app/kraefter.js` | Lava, is, lyn, spøgelse og magi |
| `app/manuskript.js` | Renser manuskripter, uanset hvor de kommer fra |
| `app/tegning.js` | Renser tegninger fra Claude og klargør fotos |
| `app/kort.js` | Billedkort, der bliver til film uden AI |
| `app/server.js` | Al snak med modtageren |
| `app/app.js` | Skærmbilledet |
| `server/` | Databaseskema, modtager og test |
| `vaerksted/` | Claudes opgave, forbilleder og kontrolværktøj |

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
node --experimental-transform-types --test server/modtager/modtager.test.ts
python3 vaerksted/tjek.py figur vaerksted/forbillede/hans
```
