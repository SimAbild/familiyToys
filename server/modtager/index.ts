import { startClaude } from "./claude.ts";
import { Modtager } from "./modtager.ts";
import { supabaselager } from "./supabaselager.ts";

const APPENS_SIDE = "https://simabild.github.io";
const HOVEDER = {
  "access-control-allow-origin": APPENS_SIDE,
  "access-control-allow-headers": "content-type, x-familiekode",
  "access-control-allow-methods": "GET, POST, OPTIONS",
};

const modtager = new Modtager(supabaselager, startClaude);

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: HOVEDER });
  const sti = new URL(req.url).pathname.replace(/^\/modtager/, "");
  const { status, data } = await modtager.haandter(req, sti);
  return Response.json(data, { status, headers: HOVEDER });
});
