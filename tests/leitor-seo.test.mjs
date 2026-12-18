import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildPublicCatalog } from '../scripts/lib/catalogo-seo.mjs';

const read = file => JSON.parse(readFileSync('src/data/'+file+'.json', 'utf8'));
const catalog = read('catalogo-v2');
const { families } = buildPublicCatalog({ catalog, sourceDate: '2026-12-18' });
const paths = new Set(families.provas.map(x => x.loc));

test('Leitor e sitemap usam as mesmas URLs de prova sem liberar questões pendentes', () => {
  assert.deepEqual(paths,new Set(read('editorial/provas-indexaveis')));
  const pages = new Set(families.questoes.map(x => x.loc));
  const pending = catalog.questoes.filter(q => q.nivelQualidade === 'nivel-0-quarentena');
  assert.ok(pending.length);
  for (const q of pending) assert.ok(!pages.has('/questoes/'+q.slug),q.id);
  for (const id of Object.keys(read('editorial/bloqueios-catalogo'))) {
    const exam = catalog.cadernos.find(e => e.id === id);
    if (exam) assert.ok(!exam.leitorVerificado);
  }
});

test('Provas com leitor integral permanecem acessíveis mesmo com OCR parcial', () => {
  for (const id of ['etec:2020-1','ifsp:2026-1-tipo1','ifsc:2019-1']) {
    const exam = catalog.cadernos.find(e => e.id === id);
    assert.ok(exam.leitorVerificado,id);
    assert.ok(paths.has(exam.href),id);
  }
});

