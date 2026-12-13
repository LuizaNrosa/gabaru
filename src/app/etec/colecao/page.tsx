import Image from 'next/image';
import {Oferta} from './oferta';
import Link from 'next/link';
import {JsonLd} from '@/components/json-ld';
import {produtoDigitalSchema} from '@/lib/seo/produto-schema.mjs';
import {getServerEnv} from '../../../env.mjs';
import {metaPagina,SITE_URL} from '@/lib/seo';
import {ETEC_2026_2} from '@/data/etec-2026-2';
import {Simulado} from './simulado';
import '../../apostilas/apostila.css';
import './colecao.css';

export const metadata=metaPagina({titulo:'939 questões da ETEC por matéria | Caderno em PDF',descricao:'Caderno com 939 questões de 19 provas da ETEC, índice por matéria e gabarito no final. R$ 10 no Pix. Experimente uma prova gratuita.',caminho:'/etec/colecao',imagem:{url:'/capas/etec-939.png',alt:'Caderno de Resolução Gabaru ETEC'}});
export default function Colecao(){return <main id="conteudo-principal" className="gb-container v2-page colecao-etec">
 <JsonLd dados={{'@context':'https://schema.org',...produtoDigitalSchema({siteUrl:SITE_URL,url:SITE_URL+'/etec/colecao',nome:'Caderno de Resolução ETEC · 939 questões oficiais',descricao:String(metadata.description),imagens:['/capas/etec-939.png'],precoCentavos:1000,vendaAberta:getServerEnv().LOJA_ENABLED==='1',sku:'etec939'})}}/>
 <nav aria-label="Trilha"><Link href="/etec">Vestibulinho ETEC</Link> / Coleção de questões</nav>
 <div className="vitrine">
 <div className="livro"><Image src="/capas/etec-939.png" priority unoptimized width={595} height={842} alt="Capa do Caderno de Resolução Gabaru ETEC"/><span>19 PROVAS<br/>2015 — 2026</span></div>
 <header><p className="selo">VESTIBULINHO ETEC · PDF</p><h1>939 questões oficiais, separadas por matéria</h1>
 <p>Hoje é dia de Matemática? Vá direto às 126 questões da matéria. Faça suas contas no espaço da página e confira o gabarito no final. Toque no número para voltar à questão que errou.</p>
 <a className="amostra939" href="#indice939">Ver quantas questões há em cada matéria ↓</a>
 <div id="pedido939" className="preco"><strong>R$ 10</strong><span>Pix único<br/>Sem renovação automática</span></div>
 <Oferta/><p className="detalhe">Você tem 30 dias para baixar o PDF pelo painel. A cópia é sua para guardar. São 951 páginas e 153 MB.</p>
 <div className="atalhos"><a href="#treino">Treinar grátis</a><Link href="/reembolso">Reembolso</Link></div></header></div>
 <aside className="bonus"><strong>Curso em vídeo · 2027</strong><span>Os 100 primeiros compradores recebem o curso de resolução das questões sem custo adicional.</span></aside>
 <section id="indice939" className="indice"><p className="selo">POR DENTRO DO CADERNO</p><h2>Escolha o que revisar</h2>
 <ol>{['Matemática','Português','Biologia','Física','Química','História','Geografia','Ciências e temas integrados'].map((name,i)=><li key={name}><span>{name}</span><b>{[126,166,136,104,96,127,117,67].at(i)}</b></li>)}</ol>
 <p>Uma questão por página, com as figuras e tabelas da prova. Das 939 questões, 936 têm alternativa correta e três levam o carimbo “Anulada”.</p></section>
 <div className="apoio939"><div><strong>Quer estudar no papel?</strong><p>Escolha uma matéria no índice e imprima só as páginas que vai resolver. Você pode guardar o PDF e usar o gabarito pelo celular.</p></div><a className="colecao-botao" href="#pedido939">Voltar à oferta · R$ 10</a></div>
 <section id="treino" className="colecao-instrucoes"><h2>Treino gratuito · prova de 2026/2</h2><ol><li>Abra o caderno oficial em outra aba.</li><li>Resolva as questões e marque suas alternativas abaixo.</li><li>Ao terminar, confira suas respostas com o gabarito oficial.</li></ol><a className="colecao-botao" href={ETEC_2026_2.examUrl} target="_blank" rel="noopener noreferrer">Abrir caderno oficial · ETEC 2026/2 ↗</a><p>Você pode conferir mesmo sem responder todas as questões. Suas respostas ficam nesta página enquanto ela estiver aberta.</p></section>
 <Simulado answerUrl={ETEC_2026_2.answerUrl}/>
  </main>}