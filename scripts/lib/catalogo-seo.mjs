import {createHash} from 'node:crypto';import {readFileSync} from 'node:fs';
export const ORIGIN='https://gabaru.com.br';
const guideChapters = JSON.parse(readFileSync('src/data/guia-etec.json', 'utf8'));
export const stage2Paths = ['/etec', '/etec/colecao','/ifsp/colecao','/ifsc/colecao','/coluni/colecao','/embraer/colecao','/pre-vestibulinho', '/verificador', '/guia-etec', ...guideChapters.map(chapter => '/guia-etec/' + chapter.slug)];
export const FAMILIES=['hubs','provas','disciplinas','questoes','livros'];
export const digest=value=>createHash('sha256').update(typeof value==='string'?value:JSON.stringify(value)).digest('hex');
export function partUrls(kind,total){return Array.from({length:Math.ceil(total/2000)},(_,i)=>`/sitemap-${kind}${i?'-'+i:''}.xml`);}
export function buildPublicCatalog({catalog,books=[],previous,sourceDate,pageFingerprints={},commonFingerprint=''}){
 const date=new Date(Math.floor(new Date(sourceDate).getTime()/1000)*1000).toISOString();
 const old=new Map(Object.values(previous?.families??{}).flat().map(x=>[x.loc,x]));
 const families=Object.fromEntries(FAMILIES.map(k=>[k,[]])),seen=new Set();
 function add(kind,loc,payload,priority=0.6,changefreq='monthly'){
  if(seen.has(loc))throw Error('URL duplicada no catálogo SEO: '+loc);seen.add(loc);
  const fingerprint=digest({payload,template:pageFingerprints[loc]??'',common:commonFingerprint});
  const prior=old.get(loc);const lastmod=prior?.fingerprint===fingerprint?prior.lastmod:date;
  families[kind].push({loc,lastmod,changefreq,priority,fingerprint});
 }
 const questions=catalog.questoes.filter(q=>q.tier!=='tier-0-quarentena'&&q.nivelQualidade!=='nivel-0-quarentena'&&(['tier-1-gabarito-oficial','tier-2-completa'].includes(q.tier)||['nivel-1-gabarito-oficial','nivel-2-resolucao-comentada'].includes(q.nivelQualidade)));
 const temas=JSON.parse(readFileSync('src/data/etec-temas.json','utf8'));
 for(const materia of temas.materias){
  const items=questions.filter(q=>q.banca==='etec'&&q.disciplina===materia[0]&&!q.anulada&&!temas.revisar.includes(q.id)&&q.assunto!=='a-classificar');
  if(items.length)add('hubs','/etec/questoes/'+materia[0],{materia,items},0.8,'weekly');
 }
 const bookMetadata=books.map(b=>({slug:b.slug,titulo:b.titulo,descricao:b.descricao??'',capa:`/capas/livro-${b.slug}.svg`,social:`/capas/social-livro-${b.slug}.svg`,capitulos:(b.capitulos??[]).map(c=>({slug:c.slug,titulo:c.titulo,status:c.status??'preparacao'}))}));
 for(const loc of ['/etec','/etec/colecao','/ifsp/colecao','/ifsc/colecao','/coluni/colecao','/embraer/colecao','/pre-vestibulinho','/verificador','/','/sobre','/privacidade','/termos','/reembolso','/enem','/vestibulinho','/vestibulares','/provas','/questoes','/videoaulas','/nota-de-corte','/nota-de-corte/etec','/quanto-custa-cursinho-etec','/etec/sao-jose-dos-campos','/etec/campinas'])add('hubs',loc,{path:loc,...(['/questoes','/provas'].includes(loc)?{catalog:questions}: {})},loc==='/'?1:0.7,['/sobre','/privacidade','/termos','/reembolso'].includes(loc)?'monthly':'weekly');
 for(const b of catalog.bancas.filter(b=>catalog.cadernos.some(e=>e.banca===b.slug)))add('hubs','/banca/'+b.slug,{b,exams:catalog.cadernos.filter(e=>e.banca===b.slug)},0.7);
 for(const slug of new Set(catalog.cadernos.map(e=>e.banca))){
  if(/^[a-z0-9-]+$/.test(slug))add('hubs','/provas/'+slug,catalog.cadernos.filter(e=>e.banca===slug),0.8,'weekly');
 }
 const exams=new Map();for(const e of catalog.cadernos.filter(e=>e.leitorVerificado||['nivel-1-gabarito-oficial','nivel-2-resolucao-comentada'].includes(e.nivelQualidade)))if(e.href)exams.set(e.href,e);
 for(const [loc,e] of exams)add('provas',loc,{e,questions:questions.filter(q=>q.edicao===e.id||e.questoes?.includes(q.id))},0.8);
 for(const kind of ['disciplina','assunto'])for(const slug of [...new Set(questions.map(q=>q[kind]).filter(s=>s&&s!=='a-classificar'))].sort())add('disciplinas',`/${kind}/${slug}`,questions.filter(q=>q[kind]===slug),0.6);
 for(const q of questions)add('questoes','/questoes/'+q.slug,q,q.tier==='tier-2-completa'?0.9:0.8);
 add('livros','/livros',bookMetadata,0.7,'weekly');
 // Página de venda da Apostila de Matemática ETEC (os capítulos exigem conta e ficam fora do índice).
 add('livros','/apostilas/matematica-etec',JSON.parse(readFileSync('content/apostilas/matematica-etec/indice.json','utf8')),0.9,'weekly');
 const amostraCiencias = '/amostras/ciencias/amostra.html';
 add('livros', amostraCiencias, readFileSync('public' + amostraCiencias, 'utf8'), 0.7);
 add('livros','/guia-etec',guideChapters,0.9,'weekly');
 for(const chapter of guideChapters)add('livros','/guia-etec/'+chapter.slug,chapter,0.8);
 return {version:1,origin:ORIGIN,books:bookMetadata,families};
}
