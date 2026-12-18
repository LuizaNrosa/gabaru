import temasEtec from '@/data/etec-temas.json';
import { verificationBySlug } from "@/lib/verificacao-etec";
import { QualityBadge } from '@/components/quality-badge';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { catalogo,questoesIndexaveis,questaoPorSlug,nomeTaxonomia } from '@/lib/catalogo';
import { metaPagina } from '@/lib/seo';
import { schemaGraph } from '@/lib/seo/schema-graph';
import { JsonLd } from '@/components/json-ld';
import { QuestionWorkspace } from '@/components/question-workspace';
import { EditorialByline } from '@/components/editorial-byline';
import { ctaApostilaParaQuestao } from '@/lib/seo/apostila-cta.mjs';
type Props={params:Promise<{slug:string}>};
export function generateStaticParams(){return [...questoesIndexaveis].sort((a,b)=>Number(b.nivelQualidade==='nivel-2-resolucao-comentada')-Number(a.nivelQualidade==='nivel-2-resolucao-comentada')||b.ano-a.ano).map(q=>({slug:q.slug}));}
function tituloProva(q:{banca:string;ano:number;edicao:string}){const t=catalogo.cadernos.find(e=>e.id===q.edicao)?.titulo.split(' · ').filter(p=>!/^[a-z0-9]+(-[a-z0-9]+)+$/.test(p)).join(' · ');return t||`${q.banca.toUpperCase()} ${q.ano}`;}
export async function generateMetadata({params}:Props){const q=questaoPorSlug.get((await params).slug);const prova=q?tituloProva(q):'';return metaPagina({titulo:q?`${q.banca.toUpperCase()} ${q.ano} · Questão ${q.numero} · ${prova.replace(/^.*?\d{4}/,"").replace(/^[ ·—.-]+/,"")} ${/^Questão \d+$/.test(q.tema)?"":q.tema}`:'Questão não encontrada',descricao:q?`${prova}. ${q.enunciado.slice(0,155-prova.length-2)}`:'Consulte o banco de questões do Gabaru.',caminho:`/questoes/${q?.slug??''}`,semIndice:!q||q.nivelQualidade==='nivel-0-quarentena'});}
export default async function Page({params}:Props){const q=questaoPorSlug.get((await params).slug);if(!q)notFound();const exam=catalogo.cadernos.find(e=>e.id===q.edicao);const sequence=questoesIndexaveis.filter(r=>r.edicao===q.edicao).sort((a,b)=>a.numero-b.numero);
 const pos=sequence.findIndex(r=>r.id===q.id);
 const previous=sequence[pos-1], next=pos>=0?sequence[pos+1]:undefined;
 const peers=q.assunto==='a-classificar'?[]:questoesIndexaveis.filter(r=>
   r.assunto===q.assunto && r.disciplina===q.disciplina && r.id!==q.id &&
   r.id!==previous?.id && r.id!==next?.id && r.enunciado!==q.enunciado
 ).sort((a,b)=>a.slug<b.slug?-1:a.slug>b.slug?1:0);
 // Distribui os links entre edições em vez de sempre apontar para as três primeiras.
 const offset=peers.length ? Math.max(0,peers.findIndex(r=>r.slug>q.slug)) : 0;
 const ordered=peers.slice(offset).concat(peers.slice(0,offset));
 const related=[...ordered.filter(r=>r.banca===q.banca),...ordered.filter(r=>r.banca!==q.banca)]
  .filter((r,i,list)=>list.findIndex(a=>a.enunciado===r.enunciado)===i).slice(0,3);
 const apostilaCta=ctaApostilaParaQuestao(q);const title=`${q.banca.toUpperCase()} ${q.ano} — Questão ${q.numero}`;
 return <main tabIndex={-1} id="conteudo-principal" className="gb-container v2-page"><nav aria-label="Trilha de navegação" className="v2-breadcrumb"><Link href="/questoes">Questões</Link><span aria-hidden="true">/</span><Link href={`/banca/${q.banca}`}>{q.banca.toUpperCase()}</Link>{q.disciplina!=="a-classificar"&&<><span aria-hidden="true">/</span><Link href={`/disciplina/${q.disciplina}`}>{nomeTaxonomia(q.disciplina)}</Link></>}</nav><h1 className="gb-page-title">{title}</h1><p className="v2-lead">{q.tema}{q.assunto!=="a-classificar"&&<> · <Link className="underline" href={`/assunto/${q.assunto}`}>{nomeTaxonomia(q.assunto)}</Link></>} · Dificuldade: {nomeTaxonomia(q.dificuldade)}.</p>
 {q.nivelQualidade==='nivel-0-quarentena'&&<p className="gb-notice">Transcrição em revisão editorial. Confira textos e figuras no caderno oficial; esta página não é enviada aos buscadores no sitemap.</p>}
 <JsonLd dados={schemaGraph({path:`/questoes/${q.slug}`,title,questions:q.statusPublicacao==='completa'?[q]:[],breadcrumbs:[{name:'Início',path:'/'},{name:'Questões',path:'/questoes'},{name:title,path:`/questoes/${q.slug}`}]})}/>
 <QualityBadge nivel={q.nivelQualidade} carimbo />
 {q.nivelQualidade!=='nivel-0-quarentena' && verificationBySlug.get(q.slug)?.gabaritoOficial === q.correta &&
  <p><Link className="gb-text-link underline" data-analytics-verification={q.slug} href={"/verificado/" + q.slug}>Ver evidência do gabarito conferido</Link></p>}
 <QuestionWorkspace id={q.id} questions={[q]} durationMinutes={5}/><EditorialByline source={q.fonte} complete={q.nivelQualidade==='nivel-2-resolucao-comentada'} official={q.nivelQualidade==='nivel-1-gabarito-oficial'}/>
 {q.slug === 'enem-2025-d2-q167' && (
  <details className="my-6">
   <summary className="cursor-pointer font-semibold">Ver a resolução em vídeo e texto</summary>
   <video
    aria-label="Resolução visual da questão sobre tarifa de água"
    className="mt-4 h-auto w-full max-w-2xl"
    controls
    playsInline
    preload="none"
    poster="/videoaulas/pilotos/enem-2025-d2-q167.png"
   >
    <source src="/videoaulas/pilotos/enem-2025-d2-q167.mp4" type="video/mp4" />
   </video>
   <p className="mt-4 font-semibold">Transcrição do vídeo</p>
   <ol className="list-decimal space-y-2 pl-6">
    <li>O eixo horizontal mostra o consumo em metros cúbicos e o vertical mostra o valor em reais. Até 5 m³, a tarifa é de R$ 40 e o gráfico fica horizontal.</li>
    <li>Depois de 5 m³, cada metro cúbico excedente acrescenta R$ 12. O gráfico sobe a partir do ponto de consumo 5 m³ e valor R$ 40.</li>
    <li>Com 7 m³, há 2 m³ excedentes. O total é R$ 40 + 2 × R$ 12 = R$ 64.</li>
    <li>Para x maior que 5, o excesso é x − 5 e o valor é V = 40 + 12(x − 5) = 12x − 20. A resposta é a alternativa A.</li>
   </ol>
  </details>
 )}
 <nav className="v2-actions my-6" aria-label="Navegar pela prova">
 {q.banca==='etec' && temasEtec.materias.filter(([slug])=>slug===q.disciplina).map(([slug,nome])=><Link className="gb-text-link" key={slug} href={'/etec/questoes/'+slug}>Mais questões de {nome} da ETEC</Link>)}
 {previous&&<Link prefetch={false} className="gb-text-link" href={`/questoes/${previous.slug}`}>← Questão {previous.numero}</Link>}
 {next&&<Link prefetch={false} className="gb-text-link" href={`/questoes/${next.slug}`}>Questão {next.numero} →</Link>}
 {['etec','ifsp','ifsc','coluni'].includes(q.banca)&&<Link className="gb-text-link" href={`/${q.banca}/colecao`}>Caderno {q.banca.toUpperCase()} por disciplina</Link>}
 </nav>
 {exam&&<Link className="v2-source" href={exam.href}>Abrir o caderno completo: {exam.titulo}</Link>}
 {apostilaCta&&<aside aria-label="Estude para a ETEC com a apostila" className="gb-study-cta"><p className="gb-eyebrow">APOSTILA ETEC · GABARU</p><h2 className="text-xl font-bold">{apostilaCta.titulo}</h2><p className="mt-2">{apostilaCta.descricao}</p><div className="mt-4 flex flex-wrap items-center gap-4"><Link className="gb-button gb-button-primary" href={apostilaCta.href}>{apostilaCta.ctaTexto}</Link><Link className="underline" href={apostilaCta.amostraHref}>{apostilaCta.amostraTexto}</Link></div></aside>}
 {related.length>0&&<section aria-labelledby="relacionadas-titulo"><h2 id="relacionadas-titulo" className="v2-subtitle">Continue no mesmo assunto</h2><ul className="v2-results mt-5">{related.map(r=><li className="v2-result" key={r.id}><Link prefetch={false} href={`/questoes/${r.slug}`}>{tituloProva(r)} · Questão {r.numero}</Link></li>)}</ul></section>}
 </main>;
}
