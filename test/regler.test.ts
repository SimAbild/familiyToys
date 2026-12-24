/* Appen og modtageren kører hver for sig, så de har hver deres regler. Testen holder dem ens. */
import assert from "node:assert/strict";
import { test } from "node:test";
import { FIGURER } from "../app/figur/figurer.js";
import { MAKS_TEGNING } from "../app/figur/tegningsrens.js";
import { VINKLER } from "../app/figur/vinkler.js";
import { KRAEFTER } from "../app/kraft/kraefter.js";
import * as modtagerens from "../server/modtager/regler.ts";

test("appen og modtageren har de samme regler", () => {
  assert.deepEqual(Object.keys(VINKLER), [...modtagerens.VINKLER]);
  assert.deepEqual(Object.keys(KRAEFTER), modtagerens.KRAEFTER);
  assert.deepEqual(Object.keys(FIGURER), modtagerens.INDBYGGEDE_FIGURER);
  assert.equal(MAKS_TEGNING, modtagerens.MAKS_TEGNING);
});
