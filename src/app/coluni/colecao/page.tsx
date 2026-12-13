import Image from 'next/image';
import {Oferta} from '../../etec/colecao/oferta';
import Link from 'next/link';
import {JsonLd} from '@/components/json-ld';
import {produtoDigitalSchema} from '@/lib/seo/produto-schema.mjs';
import {getServerEnv} from '../../../env.mjs';
import {metaPagina,SITE_URL} from '@/lib/seo';
import '../../apostilas/apostila.css';
import '../../etec/colecao/colecao.css';

export const metadata=metaPagina({titulo:'582 questões do COLUNI por matéria | Caderno em PDF',descricao:'Caderno com 582 questões de 14 provas do COLUNI, índice por matéria e gabarito no final. R$ 10 no Pix. Experimente uma prova gratuita.',caminho:'/coluni/colecao',imagem:{url:'/capas/coluni-582.png',alt:'Caderno de Resolução Gabaru COLUNI'}});
export default function Colecao(){return <main id="conteudo-principal" className="gb-container v2-page colecao-etec">
 <JsonLd dados={{'@context':'https://schema.org',...produtoDigitalSchema({siteUrl:SITE_URL,url:SITE_URL+'/coluni/colecao',nome:'Caderno de Resolução COLUNI · 582 questões oficiais',descricao:String(metadata.description),imagens:['/capas/coluni-582.png'],precoCentavos:1000,vendaAberta:getServerEnv().LOJA_ENABLED==='1',sku:'coluni582'})}}/>
 <nav aria-label="Trilha"><Link href="/pre-vestibulinho">Pré-vestibulinho</Link> / Coleção de questões</nav>
 <div className="vitrine">
 <div className="livro" style={{background:"#dae6ff"}}><Image src="/capas/coluni-582.png" priority unoptimized width={595} height={842} alt="Capa do Caderno de Resolução Gabaru COLUNI"/><span>14 PROVAS<br/>2013 — 2026</span></div>
 
<header><p className="selo">COLUNI · UFV · Ensino Médio</p>
<h1>582 questões do COLUNI para resolver no seu ritmo</h1>
<p>Quer treinar Matemática? Abra a disciplina e resolva as questões de 14 edições em sequência, sem procurar cada uma em um PDF diferente.</p>
<div className="preco"><strong>R$ 10</strong><span>Pix único<br/>Sem renovação automática</span></div>
<Oferta coluni/><p className="detalhe">São 338 páginas em PDF (26 MB). Você tem 30 dias para baixar pelo painel e pode guardar sua cópia.</p>
<div className="atalhos"><Link href="/provas/coluni">Ver provas grátis</Link><Link href="/reembolso">Reembolso</Link></div></header></div>
<section className="indice"><p className="selo">14 provas · 2013 a 2026</p><h2>Por dentro do caderno</h2>
<ol>{['Português · 140','Matemática · 140','Ciências · 142','Geografia · 71','História · 71','Inglês · 18'].map(item=><li key={item}>{item}</li>)}</ol>
<p>Das 582 questões objetivas, 549 têm resposta e 33 estão marcadas como anuladas. Resolva primeiro e use o gabarito no final para conferir. Toque no número para voltar à questão.</p></section></main>}
