import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { calcularMediaSisu } from '../src/lib/nota-corte/sisu-calc.mjs';

const ROOT = new URL('../', import.meta.url);

test('SISU 2026: índice nacional completo (136 IES, 26 UFs) e arquivos por IES válidos', async () => {
  const indice = JSON.parse(await readFile(new URL('public/dados/sisu-2026/indice.json', ROOT), 'utf8'));
  assert.equal(indice.edicao, '2026');
  assert.equal(indice.fontePortal, 'https://acessounico.mec.gov.br/sisu');
  assert.equal(indice.fonteDados, 'https://dadosabertos.mec.gov.br/sisu');
  assert.equal(indice.totalIes, 136);
  assert.equal(indice.ies.length, 136);
  assert.equal(indice.totalUfs, 26);
  assert.equal(indice.ufs.length, 26);
  assert.ok(indice.totalComCorte >= 46000, `esperado >= 46000 cortes, veio ${indice.totalComCorte}`);

  for (const item of indice.ies) {
    const fileUrl = new URL(`public/dados/sisu-2026/ies/${item.id}.json`, ROOT);
    assert.ok(existsSync(fileUrl), `arquivo faltando para IES ${item.id} (${item.sigla})`);
  }

  const ufc = JSON.parse(await readFile(new URL('public/dados/sisu-2026/ies/583.json', ROOT), 'utf8'));
  assert.equal(ufc.uf, 'CE');
  assert.ok(ufc.cursos.length > 0);
  const primeiroCurso = ufc.cursos[0];
  assert.ok(primeiroCurso.pesos.red > 0);
  assert.ok(Array.isArray(ufc.descricoes));
  assert.ok(primeiroCurso.modalidades.length > 0);
});

test('SISU 2026: cálculo ponderado oficial, bônus e bloqueio por nota mínima', () => {
  const pesos = { red: 2, lin: 1.5, mat: 3, hum: 1, nat: 2.5 };
  const minimas = { red: 500, lin: 400, mat: 450, hum: 400, nat: 450, media: 550 };
  const notasBoas = { red: 800, lin: 700, mat: 850, hum: 680, nat: 760 };
  const res = calcularMediaSisu(notasBoas, pesos, minimas, 0);
  assert.equal(res.somaPesos, 10);
  assert.equal(res.mediaSemBonus, 778);
  assert.equal(res.media, 778);
  assert.deepEqual(res.bloqueios, []);

  const resBonus = calcularMediaSisu(notasBoas, pesos, minimas, 10);
  assert.equal(resBonus.mediaSemBonus, 778);
  assert.equal(resBonus.media, 855.8);

  const notasRedBaixa = { red: 480, lin: 700, mat: 850, hum: 680, nat: 760 };
  const resBloq = calcularMediaSisu(notasRedBaixa, pesos, minimas, 0);
  assert.equal(resBloq.bloqueios.length, 1);
  assert.match(resBloq.bloqueios[0], /Redação/);
});

test('UNESP 2027: 182 ofertas oficiais, URLs reais e 4 benchmarks validados', async () => {
  const d = JSON.parse(await readFile(new URL('src/data/unesp-2027-cortes.json', ROOT), 'utf8'));
  assert.equal(d.edicao, 2027);
  assert.equal(d.totalQuestoes, 90);
  assert.equal(d.fonte, 'https://documento.vunesp.com.br/documento/stream/ODEyMzg1MQ%3d%3d');
  assert.equal(d.projeto, 'https://www.vunesp.com.br/VNSP2514');
  assert.equal(d.registros.length, 182);
  assert.equal(new Set(d.registros.map((r) => r.codigo)).size, 182);

  for (const r of d.registros) {
    assert.ok(r.su >= 1 && r.su <= 90, `SU fora do intervalo em ${r.codigo}`);
    assert.ok(r.srvebp >= 1 && r.srvebp <= 90, `SRVEBP fora do intervalo em ${r.codigo}`);
  }

  const med = d.registros.find((r) => r.codigo === '132');
  assert.equal(med?.curso, 'Medicina');
  assert.equal(med?.cidade, 'Botucatu');
  assert.equal(med?.su, 77);
  assert.equal(med?.srvebp, 56);

  const aero = d.registros.find((r) => r.codigo === '052');
  assert.equal(aero?.curso, 'Engenharia Aeronáutica');
  assert.equal(aero?.cidade, 'São João da Boa Vista');
  assert.equal(aero?.su, 60);

  const dir = d.registros.find((r) => r.codigo === '041');
  assert.equal(dir?.curso, 'Direito');
  assert.equal(dir?.cidade, 'Franca');
  assert.equal(dir?.turno, 'matutino');
  assert.equal(dir?.su, 55);

  const psi = d.registros.find((r) => r.codigo === '160');
  assert.equal(psi?.curso, 'Psicologia');
  assert.equal(psi?.cidade, 'Bauru');
  assert.equal(psi?.su, 53);
});
