import test from'node:test';import assert from'node:assert/strict';import{questionBlocks,parseOfficialKey,cleanOption}from'../scripts/lib/pdf-massivo.mjs';import{examQuality,questionQuality,N0,N1}from'../scripts/lib/qualidade.mjs';
const stem='Um corpo percorre uma distância conhecida durante o intervalo indicado.';
test('números entre chaves, artigo A na prosa e marcadores inline preservam o bloco',()=>{const p=[{text:`{01}\nA pergunta é esta: ${stem}\n(A) um (B) dois (C) três (D) quatro (E) cinco\n#####`}];const b=questionBlocks(p,{bank:'fuvest',expected:5,max:1}).get(1);assert.ok(b);assert.equal(b.alternativas[0].texto,'um');assert.equal(b.alternativas[4].texto,'cinco');});
test('duas sequências A–E no mesmo bloco não comprovam integridade',()=>{const p=[{text:`Questão 1\n${stem}\n(A) a (B) b (C) c (D) d (E) e\n(A) a (B) b (C) c (D) d (E) e`}];assert.equal(questionBlocks(p,{bank:'etec',expected:5,max:1}).size,0);});
test('nota e texto da próxima questão não pertencem à alternativa E',()=>{assert.equal(cleanOption('20 reais Note e adote: g = 10 #####'),'20 reais');assert.equal(cleanOption('R$ 300'),'R$ 300');assert.equal(cleanOption('dez TEXTO PARA AS QUESTÕES 2 E 3 outro artigo'),'dez');});
test('cabeçalho de gabarito ETEC não gera uma resposta fantasma',()=>{assert.deepEqual([...parseOfficialKey('2 E\nQuestão Alternativa\n1 A\n2 B',{bank:'etec',count:2})],[[1,'A'],[2,'B']]);});
test('COLUNI escolhe versão da capa e reconhece anuladas adjacentes',()=>{assert.equal(parseOfficialKey('QUESTÃO 1 2 3 4\n1 ANULADAANULADACD',{bank:'coluni',count:1,cover:'G ABARITO 1'}).get(1),'ANULADA');assert.equal(parseOfficialKey('QUESTÃO 1 2 3 4\n1 ABCD',{bank:'coluni',count:1,cover:'sem versão'}),null);});
test('90% é o limite inclusivo, e abaixo dele o caderno segue em quarentena',()=>{const ids=Array.from({length:10},(_,i)=>String(i));const m=new Map(ids.map((id,i)=>[id,{nivelQualidade:i<9?N1:N0}]));assert.equal(examQuality({total:10,questoes:ids},m).nivelQualidade,N1);m.get('8').nivelQualidade=N0;assert.equal(examQuality({total:10,questoes:ids},m).nivelQualidade,N0);});
test('anulação comprovada permite gabarito nulo, mas glifos matemáticos ilegíveis seguem retidos',()=>{const q={banca:'etec',enunciado:stem,alternativas:'ABCDE'.split('').map(letra=>({letra,texto:'Texto íntegro'})),imagens:[],anulada:true,correta:null};assert.equal(questionQuality(q,{gabaritoVerificado:true}).nivelQualidade,N1);assert.equal(questionQuality({...q,enunciado:stem+' fሺxሻ ൌ xଶ'},{gabaritoVerificado:true}).nivelQualidade,N0);assert.equal(questionQuality(q).nivelQualidade,N0);});

test('não herda alternativas da questão anterior nem desloca o início de página',()=>{
 const choices='(A) um (B) dois (C) três (D) quatro (E) cinco';
 const pages=[{text:'QUESTÃO 15\nNo Texto IX, a autora fala sobre números primos.\n'+choices},
  {text:'QUESTÃO 16\n'+stem+'\n'+choices+'\nQUESTÃO 17\n'+stem},
  {text:choices},{text:'QUESTÃO 18\n'+stem+'\n'+choices}];
 const blocks=questionBlocks(pages,{bank:'ifsc',max:18});
 assert.equal(blocks.get(16).page,2);
 assert.equal(blocks.get(16).context,'');
 assert.equal(blocks.get(17).context,'');
 assert.equal(blocks.get(17).endPage,3);
 assert.equal(blocks.get(18).page,4);
});
test('preserva o texto comum apenas no intervalo indicado',()=>{
 const text='Leia o texto para responder às questões de 1 a 2.\nA viagem durou dois dias.';
 const items=[1,2,3].map(n=>'QUESTÃO '+n+'\n'+stem+'\n(A) um (B) dois (C) três (D) quatro (E) cinco');
 const blocks=questionBlocks([{text:[text,...items].join('\n')}],{bank:'etec',max:3});
 assert.match(blocks.get(2).context,/viagem/);
 assert.equal(blocks.get(3).context,'');
});
