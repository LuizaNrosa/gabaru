import temasEtec from '@/data/etec-temas.json';
import Link from 'next/link';

import { ArrowDownRight, ArrowRight, BookOpen, CheckCircle2, FileText, MapPin, MessageCircle } from 'lucide-react';
import { JsonLd } from '@/components/json-ld';
import { metaPagina } from '@/lib/seo';
import { schemaGraph } from '@/lib/seo/schema-graph';
import exams from '@/data/etec-exams.json';
import './etec.css';

const examSource='https://vestibulinho.etec.sp.gov.br/duvidas-frequentes/?c=17';
const questions=[
 {question:'Quando foi a prova do Vestibulinho ETEC 2027/1?',answer:'A prova do primeiro semestre de 2027 foi realizada no domingo, 6 de dezembro de 2026. O exame começou às 13h30 e teve duração de quatro horas. Para as próximas edições, confira o calendário no portal oficial do Vestibulinho.'},
 {question:'Quantas questões tem a prova da ETEC?',answer:'Na edição 2027/1, o exame para ingresso no Ensino Médio ou no primeiro módulo do Ensino Técnico teve 50 questões objetivas. A prova de Especialização Técnica teve 30 questões.'},
 {question:'Existe uma nota de corte única para a ETEC?',answer:'A referência depende da unidade, do curso, do turno e da edição. Na consulta do Gabaru, a demanda mostra a concorrência por vaga. O corte histórico aparece quando existe uma lista oficial conferida para a combinação.'},
 {question:'Onde posso resolver provas anteriores da ETEC?',answer:'O acervo do Gabaru reúne cadernos anteriores com gabaritos oficiais. Você pode escolher uma edição, fazer a prova no leitor e usar o gabarito para identificar os temas que precisa revisar.'},
];
export const metadata=metaPagina({titulo:'Preparação para o Vestibulinho ETEC | Gabaru',descricao:'Pratique com provas anteriores do Vestibulinho ETEC, confira os gabaritos e consulte a demanda por vaga e a nota de corte por curso e unidade.',caminho:'/etec'});
export default function EtecPage(){return <main id="conteudo-principal" className="etec-page" tabIndex={-1}>
 <JsonLd dados={schemaGraph({path:'/etec',title:'Vestibulinho ETEC',breadcrumbs:[{name:'Início',path:'/'},{name:'Vestibulinho ETEC',path:'/etec'}],faq:questions})}/>
 <section className="etec-hero" aria-labelledby="etec-titulo"><div className="etec-wrap etec-hero-grid">
  <div className="etec-hero-copy"><p className="etec-kicker">GABARU · VESTIBULINHO ETEC</p><h1 id="etec-titulo">Provas e gabaritos da ETEC</h1><p className="etec-intro">Faça uma prova anterior do Vestibulinho, confira suas respostas e separe as questões que quer refazer.</p><div className="etec-actions"><Link href="/provas/etec" className="etec-button etec-button-light">Escolher uma prova <ArrowRight size={18} aria-hidden="true"/></Link><Link href="/nota-de-corte/etec" className="etec-hero-link">Consultar nota de corte <ArrowDownRight size={18} aria-hidden="true"/></Link></div></div>
  <div className="mx-auto w-full max-w-sm"><div className="rounded-xl bg-[#faf5e9] p-7 text-[#10382f]">
    <p className="text-sm font-bold uppercase tracking-widest">Treino gratuito · 2026/2</p>
    <h2 className="my-4 text-3xl font-bold">50 questões</h2>
    <p>Reserve um tempo sem interrupções. Marque as respostas e confira o gabarito quando terminar.</p>
    <Link className="mt-5 inline-block py-2 font-bold underline" href="/provas/etec/2026-2">Abrir a prova de 2026/2 →</Link>
  </div></div>
 </div></section>
 <section className="etec-wrap etec-introduction" aria-labelledby="etec-caminho"><div><p className="etec-kicker etec-red">UM PASSO DE CADA VEZ</p><h2 id="etec-caminho">Estudar fica mais leve quando você sabe por onde começar.</h2></div><p>O Gabaru reúne material para você conhecer a prova, praticar e voltar aos assuntos que precisam de mais atenção. Tudo no seu tempo, pelo celular ou computador.</p></section>
 <section className="etec-tools" aria-labelledby="etec-praticar"><div className="etec-wrap"><div className="etec-section-head"><div><p className="etec-kicker">SEU PRÓXIMO PASSO</p><h2 id="etec-praticar">Da primeira questão à prova.</h2></div><p>Conheça o exame, pratique com provas anteriores e descubra o caminho que faz sentido para você.</p></div><div className="etec-tool-list"><Link href="/provas/etec"><FileText aria-hidden="true"/><span><b>Resolva provas anteriores</b><small>{exams.length} cadernos no catálogo, com gabaritos oficiais.</small></span><ArrowRight aria-hidden="true"/></Link><Link href="/guia-etec"><BookOpen aria-hidden="true"/><span><b>Comece pelo guia gratuito</b><small>Um ponto de partida em 12 capítulos para organizar seus estudos.</small></span><ArrowRight aria-hidden="true"/></Link><Link href="/nota-de-corte/etec"><MapPin aria-hidden="true"/><span><b>Consulte nota de corte e demanda</b><small>Encontre informações por unidade, curso, turno e edição.</small></span><ArrowRight aria-hidden="true"/></Link></div></div></section>
 <section className="etec-wrap py-10" aria-labelledby="treino-etec" id="disciplinas">
 <p className="etec-kicker etec-red">TREINO GRATUITO</p>
 <h2 id="treino-etec" className="text-3xl font-bold">Questões da ETEC por disciplina</h2>
 <p className="my-4">Escolha o assunto que quer revisar. Tente resolver a questão antes de conferir o gabarito.</p>
 <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{temasEtec.materias.map(([slug,nome])=><Link key={slug} href={'/etec/questoes/'+slug} prefetch={false} className="flex items-center justify-between rounded-lg border border-current p-4 font-bold hover:underline">{nome}<ArrowRight size={18} aria-hidden="true"/></Link>)}</div>
 </section>
 <section className="etec-wrap etec-faq" aria-labelledby="etec-duvidas"><div className="etec-faq-heading"><p className="etec-kicker etec-red">A GENTE AJUDA</p><h2 id="etec-duvidas">Dúvidas sobre o Vestibulinho ETEC</h2><p>As regras e datas podem mudar a cada edição. Confira sempre as informações no portal oficial.</p><a className="etec-text-link" href={examSource}>Conferir orientações oficiais <ArrowRight size={17} aria-hidden="true"/></a></div><dl>{questions.map(({question,answer})=><div key={question}><dt>{question}</dt><dd>{answer}</dd></div>)}</dl></section>
 <section className="etec-wrap py-8" data-nosnippet=""><h2 className="text-2xl font-bold">Material por matéria</h2><p className="my-3">Prefere revisar um assunto de cada vez? O caderno em PDF reúne 939 questões de 19 provas da ETEC.</p><Link href="/etec/colecao" className="gb-text-link">Conhecer o caderno de questões →</Link></section>
 <section className="etec-wrap etec-book" aria-labelledby="etec-apostila"><div className="etec-book-art"><div className="etec-sheet"><span>APOSTILA GABARU</span><strong>Matemática</strong><p>Teoria, exemplos e prática para o Vestibulinho ETEC.</p><div className="etec-stamp" aria-label="Preparação ETEC">GABARU<br/>ETEC<br/>ESTUDE JUNTO</div></div></div><div className="etec-book-copy"><p className="etec-kicker etec-red">PARA CONHECER E ESTUDAR</p><h2 id="etec-apostila">A Matemática explicada do começo.</h2><p>Uma apostila pensada para quem quer entender de verdade: linguagem próxima, contas feitas passo a passo e questões para praticar o que acabou de aprender.</p><ul className="etec-checks"><li><CheckCircle2 size={18} aria-hidden="true"/>13 capítulos de teoria e exemplos resolvidos</li><li><CheckCircle2 size={18} aria-hidden="true"/>Exercícios de fixação e questões com gabarito comentado</li><li><CheckCircle2 size={18} aria-hidden="true"/>Primeiro capítulo gratuito para quem tem conta</li></ul><Link className="etec-button etec-button-red" href="/apostilas/matematica-etec">Conhecer a apostila de Matemática <ArrowRight size={18} aria-hidden="true"/></Link><p className="etec-small">A leitura acontece aqui no Gabaru, no celular ou no computador.</p></div></section>
 <section className="etec-wrap etec-next" aria-labelledby="etec-preparacao"><div><p className="etec-kicker">EM PREPARAÇÃO</p><h2 id="etec-preparacao">Tem mais coisa boa a caminho.</h2><p>Estamos preparando materiais, videoaulas, exercícios resolvidos, um relatório de acertos e erros por matéria e um espaço para enviar dúvidas a um professor na própria questão.</p><Link href="/planos#etec" className="etec-next-link">Conhecer a preparação ETEC <ArrowRight size={18} aria-hidden="true"/></Link></div><div className="etec-help"><MessageCircle size={26} aria-hidden="true"/><h3>Ficou com alguma dúvida?</h3><p>Escreva para a Luiza. Teremos o maior prazer em ajudar você.</p><a href="https://wa.me/5511981803906" target="_blank" rel="noopener noreferrer">Conversar no WhatsApp <ArrowRight size={16} aria-hidden="true"/></a></div></section>

 </main>}
