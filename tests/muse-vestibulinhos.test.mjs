import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read = file => JSON.parse(readFileSync(file,'utf8'));
const tags = read('src/data/editorial/muse-vestibulinhos.json');
test('Lotes Muse usam identificadores únicos, fontes e classificações válidas',()=>{
 for(const [id,tag] of Object.entries(tags)){
  assert.match(id,/^(etec|coluni|ifsp|ifsc)-[a-z0-9-]+$/);
  assert.match(tag.fingerprint,/^[a-f0-9]{64}$/);
  assert.ok(Number.isInteger(tag.pagina) && tag.pagina>0);
  for(const key of ['disciplina','assunto']){
   assert.match(tag[key],/^[a-z0-9]+(-[a-z0-9]+)*$/);
   assert.notEqual(tag[key],'a-classificar');
  }
  const doc=tag.conferencia;
  if(!doc)continue;
  for(const key of ['provaSha256','gabaritoSha256'])assert.match(doc[key],/^[a-f0-9]{64}$/);
  for(const key of ['fonteProva','fonteGabarito'])assert.equal(new URL(doc[key]).protocol,'https:');
  assert.match(doc.resposta,/^[ABCDE]$/);
  assert.ok(doc.paginaGabarito>0);
 }
});
