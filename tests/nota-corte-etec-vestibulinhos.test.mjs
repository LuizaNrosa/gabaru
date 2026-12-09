import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";

const root = process.cwd();
const readJson = (rel) =>
  JSON.parse(readFileSync(path.join(root, rel), "utf8"));

test("ETEC inclui os 7 cursos EaD (2027.1 e 2026.2) e Top 10 presencial 2026.1 com fontes CPS", () => {
  const etec = readJson("src/data/etec-demanda-cortes.json");
  assert.equal(etec.meta.totalCombinacoes, etec.combinacoes.length);

  const ead = etec.combinacoes.filter((c) => c.modalidade === "ead");
  assert.equal(ead.length, 7);
  for (const combo of ead) {
    assert.equal(combo.unidade, "ETEC Online (EaD)");
    assert.equal(combo.corte, null);
    assert.equal(combo.demanda[0].edicao, "2027.1");
    assert.equal(combo.demanda[1].edicao, "2026.2");
    assert.match(combo.demanda[0].fonteUrl, /^https:\/\/vestibulinho\.etec\.sp\.gov\.br\/demanda\/online-2027-1sem\.asp$/);
    assert.match(combo.demanda[1].fonteUrl, /^https:\/\/vestibulinho\.etec\.sp\.gov\.br\/demanda\/online-2026-2sem\.asp$/);
  }

  const top10Oficiais = etec.combinacoes.filter((c) =>
    c.demanda.some(
      (d) =>
        d.edicao === "2026.1" &&
        d.fonteUrl === "https://vestibulinho.etec.sp.gov.br/cursos-mais-procurados/2026-1sem.asp",
    ),
  );
  assert.equal(top10Oficiais.length, 10);

  const guarulhosDs = etec.combinacoes.find(
    (c) => c.unidade === "Etec de Guarulhos" && c.corte?.notaCorte === 45,
  );
  assert.ok(guarulhosDs, "Deve preservar corte real de Etec de Guarulhos DS");
  assert.equal(guarulhosDs.demanda[0].inscritos, 1008);
});

test("COLUNI 2027 inclui demanda oficial e corte parcial objetivas separado da escala 73", () => {
  const coluni = readJson("src/data/coluni-demanda-cortes.json");
  const e2027 = coluni.edicoes.find((e) => e.edicao === 2027);
  assert.ok(e2027, "Deve conter edição 2027");
  assert.equal(e2027.vagasTotal, 150);
  assert.equal(e2027.demanda.inscritos, 2263);
  assert.equal(e2027.modalidades.length, 9);
  assert.equal(e2027.corteParcialObjetivas.escala, 58);
  assert.equal(e2027.corteParcialObjetivas.ac, 45);
  assert.equal(e2027.corteParcialObjetivas.reserva, 33);
  for (const mod of e2027.modalidades) {
    assert.equal(mod.corte1aChamada, null, "Não misturar corte parcial 58 pts em corte1aChamada de 73 pts");
  }
});

test("IFSC 2027.1 inclui amostra oficial candidato/vaga aguardando 1a chamada", () => {
  const ifsc = readJson("src/data/ifsc-demanda-cortes.json");
  const e2027 = ifsc.edicoes.find((e) => e.edicao === "2027.1");
  assert.ok(e2027, "Deve conter edição 2027.1");
  assert.equal(e2027.questoes, 28);
  assert.equal(e2027.vagasTotais, 1949);
  assert.equal(e2027.aguardandoResultadoEm, "2026-12-17");
  assert.equal(e2027.cursos.length, 6);
  for (const c of e2027.cursos) {
    assert.deepEqual(c.referencias, []);
    assert.match(c.demanda.fonteUrl, /edital-05-relacao-candidato-vaga-2027_1_integrado/);
  }
});
