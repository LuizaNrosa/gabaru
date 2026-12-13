import Image from 'next/image';
import {Oferta} from '../../etec/colecao/oferta';
import Link from 'next/link';
import {JsonLd} from '@/components/json-ld';
import {produtoDigitalSchema} from '@/lib/seo/produto-schema.mjs';
import {getServerEnv} from '../../../env.mjs';
import {metaPagina,SITE_URL} from '@/lib/seo';
import '../../apostilas/apostila.css';
import '../../etec/colecao/colecao.css';

export const metadata=metaPagina({titulo:'300 questões do IFSP por matéria | Caderno em PDF',descricao:'Caderno com 300 questões de 10 provas do IFSP, índice por matéria e gabarito no final. R$ 10 no Pix. Experimente uma prova gratuita.',caminho:'/ifsp/colecao',imagem:{url:'/capas/ifsp-300.png',alt:'Caderno de Resolução Gabaru IFSP'}});
export default function Colecao(){return <main id="conteudo-principal" className="gb-container v2-page colecao-etec">
 <JsonLd dados={{'@context':'https://schema.org',...produtoDigitalSchema({siteUrl:SITE_URL,url:SITE_URL+'/ifsp/colecao',nome:'Caderno de Resolução IFSP · 300 questões oficiais',descricao:String(metadata.description),imagens:['/capas/ifsp-300.png'],precoCentavos:1000,vendaAberta:getServerEnv().LOJA_ENABLED==='1',sku:'ifsp300'})}}/>
 <nav aria-label="Trilha"><Link href="/pre-vestibulinho">Pré-vestibulinho</Link> / Coleção de questões</nav>
 <div className="vitrine">
 <div className="livro"><Image src="/capas/ifsp-300.png" priority unoptimized width={595} height={842} alt="Capa do Caderno de Resolução Gabaru IFSP"/><span>10 PROVAS<br/>2022 — 2027</span></div>
 
<header><p className="selo">IFSP · Técnico integrado ao Ensino Médio</p>
<h1>300 questões do IFSP para resolver no seu ritmo</h1>
<p>Hoje você pode treinar com gráficos. Amanhã, interpretação de texto. O índice leva direto à matéria e à prova escolhida, com os textos e as figuras junto das questões.</p>
<div className="preco"><strong>R$ 10</strong><span>Pix único<br/>Sem renovação automática</span></div>
<Oferta ifsp/><p className="detalhe">São 466 páginas em PDF (63 MB). Você tem 30 dias para baixar pelo painel e pode guardar sua cópia.</p>
<div className="atalhos"><Link href="/provas/ifsp">Ver provas grátis</Link><Link href="/reembolso">Reembolso</Link></div></header></div>
<section className="indice"><p className="selo">10 provas · 2022.1 a 2027.1</p><h2>Por dentro do caderno</h2>
<ol><li>Matemática <b>150 questões</b></li><li>Língua Portuguesa <b>150 questões</b></li></ol>
<p>Deixe o gabarito para o final. Ao conferir, toque no número para voltar à questão. Das 300 questões, 292 têm alternativa correta e oito estão marcadas como anuladas. Desconsidere essas oito ao calcular seus acertos.</p></section>
</main>}

