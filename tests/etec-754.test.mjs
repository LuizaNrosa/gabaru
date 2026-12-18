import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { contentFingerprint } from '../scripts/lib/qualidade.mjs';
import { buildPublicCatalog } from '../scripts/lib/catalogo-seo.mjs';

const read = name => JSON.parse(readFileSync('src/data/' + name + '.json', 'utf8'));
const catalog = read('catalogo-v2');
const { materias, revisar } = read('etec-temas');

test('ETEC aplica as 754 classificações ao conteúdo correspondente', () => {
  const tags = Object.entries(read('editorial/etec-754'));
  const questions = new Map(catalog.questoes.map(q => [q.id, q]));
  assert.equal(tags.length, 754);
  for (const [id, tag] of tags) {
    const q = questions.get(id);
    assert.equal(q.banca, 'etec', id);
    assert.equal(contentFingerprint(q), tag.fingerprint, id);
    assert.equal(q.disciplina, tag.disciplina, id);
    assert.equal(q.assunto, tag.assunto, id);
    assert.ok(q.assunto && q.assunto !== 'a-classificar', id);
    assert.ok(materias.some(([slug]) => slug === q.disciplina), id);
  }
});

test('ETEC só publica páginas de disciplinas com exercícios disponíveis', () => {
  const paths = questoes => buildPublicCatalog({
    catalog: { ...catalog, questoes }, sourceDate: '2026-12-18'
  }).families.hubs.map(x => x.loc).filter(x => x.startsWith('/etec/questoes/')).sort();
  assert.deepEqual(paths(catalog.questoes), materias.map(([slug]) => '/etec/questoes/' + slug).sort());
  const q = catalog.questoes.find(x => x.banca === 'etec' && x.disciplina === 'matematica' && !x.anulada && x.tier === 'tier-1-gabarito-oficial');
  assert.ok(q);
  assert.deepEqual(paths([q]), ['/etec/questoes/matematica']);
  assert.deepEqual(paths([{ ...q, assunto: 'a-classificar' }]), []);
  assert.deepEqual(paths([{ ...q, banca: 'ifsp' }]), []);
  assert.deepEqual(paths([{ ...q, anulada: true }, { ...q, id: revisar[0], slug: revisar[0] }]), []);
});
