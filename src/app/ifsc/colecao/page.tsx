import Image from 'next/image';
import {Oferta} from '../../etec/colecao/oferta';
import Link from 'next/link';
import {JsonLd} from '@/components/json-ld';
import {produtoDigitalSchema} from '@/lib/seo/produto-schema.mjs';
import {getServerEnv} from '../../../env.mjs';
import {metaPagina,SITE_URL} from '@/lib/seo';
import '../../apostilas/apostila.css';
import '../../etec/colecao/colecao.css';

export const metadata=metaPagina({titulo:'436 questões do IFSC por matéria | Caderno em PDF',descricao:'Caderno com 436 questões de 19 provas do IFSC, índice por matéria e gabarito no final. R$ 10 no Pix. Experimente uma prova gratuita.',caminho:'/ifsc/colecao',imagem:{url:'/capas/ifsc-436.png',alt:'Caderno de Resolução Gabaru IFSC'}});
export default function Colecao(){return <main id="conteudo-principal" className="gb-container v2-page colecao-etec">
 <JsonLd dados={{'@context':'https://schema.org',...produtoDigitalSchema({siteUrl:SITE_URL,url:SITE_URL+'/ifsc/colecao',nome:'Caderno de Resolução IFSC · 436 questões oficiais',descricao:String(metadata.description),imagens:['/capas/ifsc-436.png'],precoCentavos:1000,vendaAberta:getServerEnv().LOJA_ENABLED==='1',sku:'ifsc436'})}}/>
 <nav aria-label="Trilha"><Link href="/pre-vestibulinho">Pré-vestibulinho</Link> / Coleção de questões</nav>
 <div className="vitrine">
 <div className="livro" style={{background:"#eadde5"}}><Image src="/capas/ifsc-436.png" priority unoptimized width={595} height={842} alt="Capa do Caderno de Resolução Gabaru IFSC"/><span>19 PROVAS<br/>2017 — 2027</span></div>
 
<header><p className="selo">IFSC · Técnico integrado ao Ensino Médio</p>
<h1>436 questões do IFSC para resolver no seu ritmo</h1>
<p>Hoje você pode treinar com gráficos. Amanhã, interpretação de texto. O índice leva direto à matéria e à prova escolhida, com os textos e as figuras junto das questões.</p>
<div className="preco"><strong>R$ 10</strong><span>Pix único<br/>Sem renovação automática</span></div>
<Oferta ifsc/><p className="detalhe">São 530 páginas em PDF (111 MB). Você tem 30 dias para baixar pelo painel e pode guardar sua cópia.</p>
<div className="atalhos"><Link href="/provas/ifsc">Ver provas grátis</Link><Link href="/reembolso">Reembolso</Link></div></header></div>
<section className="indice"><p className="selo">19 provas · 2017.1 a 2027.1</p><h2>Por dentro do caderno</h2>
<ol>{['Matemática · 168','Português · 168','História · 28','Geografia · 27','Biologia · 16','Física · 14','Química · 11','Ciências humanas · 3','Ciências · 1'].map(item=><li key={item}>{item}</li>)}</ol>
<p>São 19 provas, incluindo a reaplicação de Itajaí em 2024.1. Das 436 questões, 426 têm alternativa correta e dez estão marcadas como anuladas. Resolva primeiro e use o gabarito no final para conferir. Toque no número para voltar à questão.</p></section></main>}
