import Image from 'next/image';
import {Oferta} from '../../etec/colecao/oferta';
import Link from 'next/link';
import {JsonLd} from '@/components/json-ld';
import {produtoDigitalSchema} from '@/lib/seo/produto-schema.mjs';
import {getServerEnv} from '../../../env.mjs';
import {metaPagina,SITE_URL} from '@/lib/seo';
import '../../apostilas/apostila.css';
import '../../etec/colecao/colecao.css';

export const metadata=metaPagina({titulo:'580 questões da Embraer por matéria | Caderno em PDF',descricao:'Caderno com 580 questões de 10 provas da Embraer, índice por matéria e gabarito compilado no final. R$ 10 no Pix.',caminho:'/embraer/colecao',imagem:{url:'/capas/embraer-580.png',alt:'Caderno de Resolução Gabaru EMBRAER'}});
export default function Colecao(){return <main id="conteudo-principal" className="gb-container v2-page colecao-etec">
 <JsonLd dados={{'@context':'https://schema.org',...produtoDigitalSchema({siteUrl:SITE_URL,url:SITE_URL+'/embraer/colecao',nome:'Caderno de Resolução EMBRAER · 580 questões por matéria',descricao:String(metadata.description),imagens:['/capas/embraer-580.png'],precoCentavos:1000,vendaAberta:getServerEnv().LOJA_ENABLED==='1',sku:'embraer580'})}}/>
 <nav aria-label="Trilha"><Link href="/pre-vestibulinho">Pré-vestibulinho</Link> / Coleção de questões</nav>
 <div className="vitrine">
 <div className="livro" style={{background:"#f7e2d3"}}><Image src="/capas/embraer-580.png" priority unoptimized width={595} height={842} alt="Capa do Caderno de Resolução Gabaru EMBRAER"/><span>10 PROVAS<br/>2014 — 2023</span></div>
 
<header><p className="selo">Colégios Embraer · Ensino Médio</p>
<h1>580 questões da Embraer para resolver no seu ritmo</h1>
<p>Quer treinar Matemática? Abra a disciplina e resolva as questões de 10 turmas em sequência, sem procurar cada uma em um PDF diferente.</p>
<p>Gabarito conferido com a compilação do Curso Santos Dumont, sem confirmação direta da Vunesp. Duas questões ficam fora da pontuação.</p><div className="preco"><strong>R$ 10</strong><span>Pix único<br/>Sem renovação automática</span></div>
<Oferta embraer/><p className="detalhe">São 821 páginas em PDF (62 MB). Você tem 30 dias para baixar pelo painel e pode guardar sua cópia.</p>
<div className="atalhos"><Link href="#materias">Ver matérias</Link><Link href="/reembolso">Reembolso</Link></div></header></div>
<section id="materias" className="indice"><p className="selo">10 provas · turmas 2014 a 2023</p><h2>Por dentro do caderno</h2>
<ol>{['Português · 190','Matemática · 190','Geografia · 50','História · 50','Biologia · 43','Física · 23','Química · 22','Interdisciplinar · 12'].map(item=><li key={item}>{item}</li>)}</ol>
<p>Ao corrigir, deixe de fora a questão 49 da turma de 2016, anulada, e a 24 da turma de 2017, registrada como “CD” na compilação. Resolva primeiro e use o gabarito compilado no final para conferir. Toque no número para voltar à questão.</p></section></main>}
