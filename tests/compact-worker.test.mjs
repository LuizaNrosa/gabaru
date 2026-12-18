import test from 'node:test';
import assert from 'node:assert/strict';
import { compactWorker } from '../scripts/lib/compact-worker.mjs';

test('Worker mantém objetos independentes, aspas e conteúdo Unicode',async()=>{
 const raw=JSON.stringify(JSON.stringify({text:"á'\\\"".repeat(5000)}));
 const source='export const a=JSON.parse('+raw+');export const b=JSON.parse('+raw+');';
 const out=compactWorker(source);
 assert.ok(out.length<source.length);
 assert.equal(compactWorker(out),out);
 const {a,b}=await import('data:text/javascript;base64,'+Buffer.from(out).toString('base64'));
 assert.deepEqual(a,b);
 assert.notEqual(a,b);
 assert.equal(a.text,JSON.parse(JSON.parse(raw)).text);
});
test('Worker ignora dados pequenos, comentários e texto sem repetição',()=>{
 const source='// JSON.parse("'+ 'x'.repeat(9000) +'")\nJSON.parse("[]");JSON.parse("[]");';
 assert.equal(compactWorker(source),source);
});
