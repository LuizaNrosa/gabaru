import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { buildPublicCatalog } from "../scripts/lib/catalogo-seo.mjs";

const readJson = file => JSON.parse(readFileSync(file, "utf8"));
const guide = readJson("src/data/guia-etec.json");
const catalog = readJson("src/data/catalogo-v2.json");
const evidence = readJson("src/data/verificacao-etec-2026-2.json");

test("o guia lista 12 capítulos distintos com três exemplos e URLs públicas", () => {
  assert.equal(guide.length, 12);
  assert.equal(new Set(guide.map(chapter => chapter.slug)).size, 12);
  const { families } = buildPublicCatalog({ catalog, sourceDate: "2026-12-04" });
  assert.ok(families.hubs.some(entry => entry.loc === "/verificador"));
  for (const chapter of guide) {
    assert.equal(chapter.examples.length, 3);
    assert.ok(families.livros.some(entry => entry.loc === "/guia-etec/" + chapter.slug));
  }
});

test("as 50 evidências correspondem às respostas da edição atual no catálogo", () => {
  assert.equal(evidence.total, 50);
  assert.equal(evidence.conferidas, 50);
  assert.equal(evidence.questoes.length, 50);
  assert.deepEqual(evidence.questoesInesperadas, []);
  const questions = new Map(catalog.questoes.filter(q => q.edicao === "etec:2026-2").map(q => [q.slug, q]));
  const published = new Set(evidence.questoes.map(({ slug }) => slug));
  assert.equal(published.size, 50);
  for (const [index, row] of evidence.questoes.entries()) {
    assert.equal(row.numero, index + 1);
    assert.equal(row.resultado, "conferido");
    assert.equal(row.gabaritoOficial, row.gabaritoCatalogo);
    assert.equal(row.gabaritoOficial, questions.get(row.slug)?.correta);
  }
});
