import {readFile} from "node:fs/promises";
import assert from "node:assert/strict";
import test from "node:test";

const source = await readFile("worker.cloudflare.mjs","utf8");
const worker = (await import("data:text/javascript,"+encodeURIComponent(source
  .replace('import openNext from "./worker.js";','const openNext={fetch:()=>new Response("fallback")};')
  .replace('export * from "./worker.js";','')))).default;

test("Only public study routes use static delivery", async () => {
  const fetch = (path, headers={}, status=200) => worker.fetch(new Request("https://gabaru.com.br"+path,{headers}),{
    ASSETS:{fetch:req=>new Response(new URL(req.url).pathname,{status})}
  },{});
  assert.equal(await (await fetch("/questoes/etec-2026-2-q001")).text(),"/_study/questoes/etec-2026-2-q001.html");
  assert.equal(await (await fetch("/assunto/acidez-pH-e-indicadores",{rsc:"1"})).text(),"/_study/assunto/acidez-pH-e-indicadores.rsc");
  assert.equal(await (await fetch("/disciplina/matematica",{},404)).text(),"fallback");
  assert.equal(await (await fetch("/painel")).text(),"fallback");
  assert.equal((await fetch("/_study/banca/etec.html")).status,404);
  assert.equal((await worker.fetch(new Request("https://gabaru.com.br/banca/etec"),{STAGING_ACCESS_REQUIRED:"true"},{})).status,401);
});
