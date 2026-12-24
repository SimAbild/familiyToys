// Kør: node --experimental-transform-types --test server/modtager/modtager.test.ts
import assert from "node:assert/strict";
import { test } from "node:test";
import { lagerIHukommelsen } from "./lager_i_hukommelsen.ts";
import { sha256 } from "./koder.ts";
import { Modtager } from "./modtager.ts";
import { VINKLER } from "./regler.ts";

const KODE = "familie",
  JPEG = new Blob([new Uint8Array([0xff, 0xd8, 0xff, 0xe0])], { type: "image/jpeg" });
const TEGNINGER = Object.fromEntries(VINKLER.map((v) => [v, "<svg></svg>"]));

async function opstil(startClaude?: (t: string) => Promise<void>, nu?: () => number) {
  const lager = lagerIHukommelsen(await sha256(KODE)),
    startet: string[] = [];
  const modtager = new Modtager(
    lager.lager,
    startClaude ??
      (async (t) => {
        startet.push(t);
      }),
    nu,
  );
  const kald = (metode: string, sti: string, krop?: BodyInit, hoveder: Record<string, string> = { "x-familiekode": KODE }) =>
    modtager.haandter(new Request("http://t" + sti, { method: metode, body: krop, headers: hoveder }), sti);
  const figur = (navn: string, foto: Blob = JPEG) => {
    const f = new FormData();
    f.set("navn", navn);
    VINKLER.forEach((v) => f.set(v, foto, v + ".jpg"));
    return kald("POST", "/figur", f);
  };
  const noegler = () =>
    Object.fromEntries(
      startet
        .at(-1)!
        .split(" ")
        .map((d) => d.split("=")),
    ) as { bestilling: string; arbejdskode: string };
  const claude = (metode: string, handling = "", krop?: unknown, kode = noegler().arbejdskode) =>
    kald(metode, `/arbejde/${noegler().bestilling}${handling}`, krop ? JSON.stringify(krop) : undefined, { "x-arbejdskode": kode });
  return { ...lager, kald, figur, claude, startet };
}

test("forkert familiekode afvises", async () => {
  const { kald, startet } = await opstil();
  assert.equal((await kald("GET", "/indhold", undefined, { "x-familiekode": "gæt" })).status, 401);
  assert.equal((await kald("POST", "/film", "{}", {})).status, 401);
  assert.equal(startet.length, 0);
});

test("en figur går hele vejen, og billederne slettes", async () => {
  const { kald, figur, claude, fotos, figurer } = await opstil();
  assert.equal((await figur("Lava <b>Bo</b>")).status, 201);
  assert.equal(fotos.size, 4);
  const seddel = (await claude("GET")).data as { navn: string; fotos: object };
  assert.equal(seddel.navn, "Lava bBob");
  assert.equal(Object.keys(seddel.fotos).length, 4);
  await claude("POST", "/fremdrift", { procent: 40, trin: "Tegner siden" });
  await claude("POST", "/fremdrift", { procent: 20, trin: "Tegner forsiden" });
  const paaVej = ((await kald("GET", "/indhold")).data as { bestillinger: Record<string, unknown>[] }).bestillinger[0];
  assert.deepEqual([paaVej.procent, paaVej.trin, "arbejdskode_hash" in paaVej], [40, "Tegner forsiden", false]);
  assert.equal((await claude("POST", "/faerdig", { kilder: { side: "<svg/>" } })).status, 400);
  assert.equal((await claude("POST", "/faerdig", { om: "en okse", kraft: "atom", kilder: TEGNINGER })).status, 200);
  assert.equal(fotos.size, 0);
  assert.equal(figurer[0].kraft, null);
  assert.equal((await claude("POST", "/faerdig", { kilder: TEGNINGER })).status, 410);
});

test("Claude skal bruge den rigtige arbejdskode", async () => {
  const { figur, claude } = await opstil();
  await figur("Bo");
  assert.equal((await claude("GET", "", undefined, "forkert")).status, 401);
});

test("dårlige billeder, brugte navne og dagens loft afvises", async () => {
  const { figur } = await opstil();
  assert.equal((await figur("Bo", new Blob(["<svg>"]))).status, 400);
  assert.equal((await figur("Frede")).status, 409);
  for (const navn of ["A", "B", "C"]) assert.equal((await figur(navn)).status, 201);
  const afvist = await figur("D");
  assert.equal(afvist.status, 429);
  assert.match(JSON.stringify(afvist), /for mange figurer.*24 timer/);
});

test("kan Claude ikke startes, får familien besked, og billederne slettes", async () => {
  const { figur, fotos, bestillinger } = await opstil(async () => {
    throw new Error("lukket");
  });
  assert.equal((await figur("Bo")).status, 503);
  assert.equal(fotos.size, 0);
  assert.equal([...bestillinger.values()][0].status, "fejlet");
});

test("en bestilling, der er gået i stå, vises som fejlet", async () => {
  let forskydning = 0;
  const { kald, figur, fotos } = await opstil(undefined, () => Date.now() + forskydning);
  await figur("Bo");
  forskydning = 2 * 3_600_000;
  assert.equal(((await kald("GET", "/indhold")).data as { bestillinger: { status: string }[] }).bestillinger[0].status, "fejlet");
  assert.equal(fotos.size, 0);
});
