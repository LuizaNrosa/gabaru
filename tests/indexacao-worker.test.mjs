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

test("Legacy font and public ETEC exams resolve without exposing answer keys", async () => {
  const fetch = url => worker.fetch(new Request(url), {}, {});
  const root = "https://gabaru.com.br";
  const font = await fetch(root + "/_next/static/immutable/media/50a63ac321745c44.p.3gjqgyucvuvvf.woff2");
  assert.equal(font.status, 301);
  assert.equal(font.headers.get("location"), root + "/fonts/atkinson/50a63ac321745c44.p.202x5_1668z2o.woff2");
  const path = "/acervo/etec/2019-2/prova.pdf";
  const pdf = await fetch("https://www.gabaru.com.br" + path);
  assert.equal(pdf.status, 301);
  assert.equal(pdf.headers.get("location"), root + path);
  assert.equal((await fetch("https://www.gabaru.com.br/acervo/etec/2019-2/gabarito.pdf")).status, 404);
});

test("HTTP público aponta para o HTTPS canônico e preserva a consulta", async () => {
  for (const method of ["GET", "HEAD"]) {
    for (const host of ["gabaru.com.br", "www.gabaru.com.br"]) {
      const result = await worker.fetch(new Request("http://"+host+"/etec?tema=fra%C3%A7%C3%A3o",{method}),{},{});
      assert.equal(result.status,301);
      assert.equal(result.headers.get("location"),"https://gabaru.com.br/etec?tema=fra%C3%A7%C3%A3o");
    }
  }
  assert.equal((await worker.fetch(new Request("http://gabaru.com.br/etec"),{STAGING_ACCESS_REQUIRED:"true"},{})).status,401);
});
