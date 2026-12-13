import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import katex from 'katex';
import {questionSchema} from '../src/lib/seo/schema-graph.ts';
const read=path=>JSON.parse(readFileSync(path,'utf8'));
const questions=read('src/data/catalogo-v2.json').questoes;
const ids=Object.keys(read('src/data/editorial/revisao-92.json'));
const catalog=new Map(questions.map(q=>[q.slug,q]));
test('O texto de apoio não incorpora um bloco de cinco alternativas',()=>{
 for(const q of questions){
  if(q.nivelQualidade==='nivel-0-quarentena')continue;
  assert.doesNotMatch(q.textoBase?.texto??'',/\(A\).*\(B\).*\(C\).*\(D\).*\(E\)/s,q.slug);
 }
});
test('Revisões preservam alternativas, arquivos e expressões válidas',()=>{
 assert.equal(ids.length,92);
 for(const id of ids){
  const q=catalog.get(id);
  assert.equal(q.statusPublicacao,'completa',id);
  assert.equal(q.alternativas.map(a=>a.letra).join(''),'ABCDE',id);
  for(const img of q.imagens)assert.ok(existsSync('public'+img.src),img.src);
  for(const s of [q.textoBase?.texto??'',q.enunciado,...q.alternativas.map(a=>a.texto)]){
   assert.doesNotMatch(s,/MINISTÉRIO DA EDUCAÇÃO|DEPARTAMENTO DE INGRESSO|[\u0b00-\u0bff]|∑\s*[!"#$%&]|^o$/u,id);
   const parts=s.split('$$');
   assert.equal(parts.length%2,1,id);
   for(let j=1;j<parts.length;j+=2)katex.renderToString(parts[j],{throwOnError:true,trust:false});
  }
 }
});
test('IFSC 2023.2 mantém questões independentes e potências no Quiz',()=>{
 const q16=catalog.get('ifsc-2023-2-q016'),q17=catalog.get('ifsc-2023-2-q017');
 assert.equal(q16.correta,'E');
 assert.equal(q17.correta,'C');
 const t16=questionSchema(q16).text,t17=questionSchema(q17).text;
 assert.doesNotMatch(t16+t17,/Texto IX|Flavia|primos/);
 assert.doesNotMatch(t16,/Apyterewa/);
 assert.doesNotMatch(t17,/Big Wheel/);
 assert.ok(t16.includes('$$\\pi=3$$'));
 assert.ok(t17.includes('$$x^2 + 0{,}7x$$'));
 assert.ok(t17.includes('$$2{,}82 \\cdot 10^{8}$$'));
 assert.equal(q17.tabelas[0].linhas.length,11);
 assert.ok(t17.includes('Maranhão | 282'));
 assert.equal(q17.imagens.length,2);
});
