import {metaPagina} from '@/lib/seo';
import {JsonLd} from '@/components/json-ld';
import {schemaGraph} from '@/lib/seo/schema-graph';
import {LaunchAccess} from '@/components/launch-access';
import {PainelMetricas} from '@/components/painel-metricas';
import {questoesIndexaveis} from '@/lib/catalogo';
import {billingDb} from '@/lib/firebase/billing-db';
import {verifySessionCookie} from '@/lib/firebase/admin';
import {cookies} from 'next/headers';
import {redirect} from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import {ArrowDownToLine,ArrowRight,BookOpen,MessageCircle} from 'lucide-react';
import './painel.css';
export const dynamic='force-dynamic';
export const metadata=metaPagina({titulo:'Seu painel de estudo',descricao:'Encontre suas apostilas e continue sua preparação no Gabaru.',caminho:'/painel',semIndice:true});
export default async function Page(){
 const cookie=(await cookies()).get('__session')?.value,user=cookie?await verifySessionCookie(cookie):null;
 if(!user)redirect('/login');
 let acesso:'sim'|'nao'|'indisponivel'='indisponivel';
 try{const doc=(await (await billingDb()).collection('billing_entitlements').doc(user.uid).get()).data();acesso=typeof doc?.produtos?.['apostila-matematica-etec']?.grantedAt==='number'?'sim':'nao';}catch{/* Não presumir que a pessoa não comprou quando o banco está indisponível. */}
 const nome=typeof user.name==='string'?user.name.trim().split(/\s+/)[0]:'';
 return <main id="conteudo-principal" className="aluno-page"><JsonLd dados={schemaGraph({path:'/painel',title:'Painel de estudo',breadcrumbs:[{name:'Início',path:'/'},{name:'Painel',path:'/painel'}]})}/>
  <header className="aluno-welcome"><div className="aluno-wrap"><p className="aluno-label">SUA ÁREA NO GABARU</p><h1>{nome?`Olá, ${nome}.`:'Olá, estudante.'}</h1><p>Seu material e seus próximos passos, em um só lugar. Vamos estudar juntos?</p></div></header>
  <div className="aluno-wrap aluno-body"><section aria-labelledby="biblioteca-titulo"><div className="aluno-heading"><div><p className="aluno-label aluno-red">SEU MATERIAL</p><h2 id="biblioteca-titulo">Minha biblioteca</h2></div><Link href="/livros" className="aluno-link">Explorar materiais <ArrowRight size={17} aria-hidden="true"/></Link></div>
   {acesso==='sim'?<article className="aluno-book"><div className="aluno-cover"><Image src="/capas/apostila-matematica-etec-capa.jpg" width={1200} height={1697} alt="Capa da apostila de Matemática ETEC" unoptimized/></div><div className="aluno-book-content"><span className="aluno-badge">ACESSO LIBERADO</span><h3>Apostila de Matemática ETEC</h3><p>Sua apostila completa está pronta para estudar. Baixe o PDF ou leia os capítulos aqui no Gabaru.</p><div className="aluno-actions"><a href="/api/loja/apostila-matematica" download className="aluno-button"><ArrowDownToLine size={19} aria-hidden="true"/> Baixar meu PDF</a><Link href="/apostilas/matematica-etec/base-numerica-operacoes-fracoes-mmc-mdc-e-conjuntos" className="aluno-secondary"><BookOpen size={18} aria-hidden="true"/> Ler no site</Link></div><p className="aluno-small">Acesso individual, disponível na sua conta.</p></div></article>:acesso==='nao'?<div className="aluno-empty"><BookOpen size={28} aria-hidden="true"/><div><h3>Sua biblioteca está pronta para começar.</h3><p>Quando sua compra for confirmada, sua apostila ficará disponível aqui. Enquanto isso, conheça a Matemática ETEC e leia o primeiro capítulo gratuitamente.</p><Link href="/apostilas/matematica-etec" className="aluno-button">Conhecer a apostila <ArrowRight size={18} aria-hidden="true"/></Link></div></div>:<div className="aluno-empty" role="status"><BookOpen size={28} aria-hidden="true"/><div><h3>Não foi possível consultar sua biblioteca agora.</h3><p>Tente atualizar a página em instantes. Se precisar, a Luiza pode ajudar pelo WhatsApp.</p></div></div>}
  </section>
  {user.email_verified&&user.email?.toLowerCase()==='meugabaru@gmail.com'&&<section className="aluno-details"><Link href="/painel/funil">Ver funil de vendas e pagamentos Pix</Link></section>}
  <section className="aluno-explore"  aria-labelledby="estudar-titulo"><div><p className="aluno-label">CONTINUE ESTUDANDO</p><h2 id="estudar-titulo">Um pouco por dia faz diferença.</h2><p>Pratique com questões e conheça as provas anteriores da ETEC.</p></div><div className="aluno-explore-links"><Link href="/questoes">Resolver questões <ArrowRight size={18} aria-hidden="true"/></Link><Link href="/provas/etec">Explorar provas ETEC <ArrowRight size={18} aria-hidden="true"/></Link></div></section>
  <details className="aluno-details"><summary>Meu progresso e diagnóstico</summary><PainelMetricas uid={user.uid} iniciais={[]} catalogo={questoesIndexaveis.map(({id,banca,ano,disciplina,assunto,habilidade})=>({id,banca,ano,disciplina,assunto,...(habilidade?{habilidade}:{})}))}/></details>
  <section className="aluno-details"><Link href="/embraer/colecao">Caderno Embraer · 580 questões — acessar ou conferir meu Pix</Link></section><section className="aluno-details"><Link href="/coluni/colecao">Caderno COLUNI · 582 questões — acessar ou conferir meu Pix</Link></section><section className="aluno-details"><Link href="/ifsc/colecao">Caderno IFSC · 436 questões — acessar ou conferir meu Pix</Link></section><section className="aluno-details"><Link href="/ifsp/colecao">Caderno IFSP · 300 questões — acessar ou conferir meu Pix</Link></section><section className="aluno-details"><Link href="/etec/colecao">Caderno ETEC · 939 questões — acessar ou conferir meu Pix</Link></section>
  <details className="aluno-details"><summary>Meu objetivo de estudo e novidades</summary><LaunchAccess/></details>
  <section className="aluno-help"><MessageCircle aria-hidden="true"/><div><h2>Precisa de uma mão?</h2><p>Escreva para a Luiza. Teremos o maior prazer em ajudar.</p></div><a href="https://wa.me/5511981803906" target="_blank" rel="noopener noreferrer">Falar no WhatsApp <ArrowRight size={17} aria-hidden="true"/></a></section>
 </div></main>;
}
