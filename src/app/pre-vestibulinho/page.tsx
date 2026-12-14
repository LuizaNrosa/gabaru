import { AvaliarPagina } from "@/components/avaliar-pagina";
import Link from "next/link";
import Image from "next/image";
import type {CSSProperties} from "react";
import {ArrowRight, ArrowUpRight} from "lucide-react";
import {metaPagina} from "@/lib/seo";
import "./cadernos.css";

export const metadata = metaPagina({
 titulo:"Cadernos de questões para o pré-vestibulinho",
 descricao:"Escolha entre ETEC, IFSP, IFSC, COLUNI e Embraer. Questões por matéria e gabarito no final. Cada caderno em PDF custa R$ 10 no Pix.",
 caminho:"/pre-vestibulinho"
});

const livros = [
 ["ETEC","São Paulo",939,19,"#0f3830"],
 ["IFSP","São Paulo",300,10,"#0f3847"],
 ["IFSC","Santa Catarina",436,19,"#511e42"],
 ["COLUNI","Viçosa, MG",582,14,"#113091"],
 ["Embraer","São Paulo",580,10,"#82280e"]
] as const;
const institutos = ["IFAM","IFBA","IFCE","IFMG","IFMT","IFRN","IFRS"];

export default function Page(){
 return <main id="conteudo-principal" tabIndex={-1} className="pv">
 <div className="gb-container">
 <header className="pv-intro">
 <div><p className="pv-label">Pré-vestibulinho <span>/</span> Cadernos de questões</p>
 <h1>Qual prova você vai fazer?</h1>
 <p>Escolha sua escola e treine uma matéria por vez. As questões de várias provas ficam juntas no mesmo PDF, com o gabarito no final.</p></div>
 <div className="pv-price"><strong>R$ 10</strong> por caderno<small>Pix único, sem assinatura</small></div>
 </header>
 <section id="caderno" aria-label="Escolha seu caderno">
 <ul className="pv-grid">{livros.map(([nome,local,total,provas,cor])=>{
 const id=nome.toLowerCase();
 return <li key={id} style={{"--capa":cor} as CSSProperties}>
 <Link href={'/'+id+'/colecao'} className="pv-book">
 <div className="pv-shelf"><Image src={'/capas/'+id+'-'+total+'.png'} width={595} height={842} alt="" unoptimized priority={id==="etec"}/></div>
 <div className="pv-info"><h2>{nome}</h2><p>{local}</p>
 <p className="pv-count">{total} questões · {provas} provas</p>
 <span>{id==="embraer"?"Em revisão":"Ver caderno"} <ArrowRight size={18} aria-hidden/></span></div>
 </Link></li>})}</ul>
 </section>
 <section className="pv-guide"><div><p className="pv-label">Por dentro do PDF</p>
 <h2>Hoje é dia de Matemática?</h2>
 <p>No caderno da ETEC, por exemplo, o índice leva direto às 126 questões de Matemática. Resolva no seu ritmo, confira o gabarito no fim e toque no número para voltar à questão.</p>
 <Link href="/etec/colecao#treino">Experimentar uma prova da ETEC <ArrowRight size={17} aria-hidden/></Link></div>
 <div><h2>Como recebo meu caderno?</h2><p>Entre na sua conta e pague pelo Pix. Depois da confirmação, você tem 30 dias para baixar o PDF no painel. A cópia fica com você.</p>
 <Link href="/painel">Ir para o meu painel <ArrowRight size={17} aria-hidden/></Link></div></section>
 <section id="provas" className="pv-free"><h2>Provas gratuitas</h2>
 <p>Prefere fazer uma prova inteira? Escolha a instituição e abra uma edição do acervo.</p>
 <nav aria-label="Provas gratuitas">{["ETEC","IFSP","IFSC","COLUNI",...institutos].map(nome=>
 <Link key={nome} href={nome==="ETEC"?"/etec/colecao#treino":"/provas/"+nome.toLowerCase()}>{nome}<ArrowUpRight size={15} aria-hidden/></Link>)}</nav>
 <p>As aulas em vídeo estão em produção. Ficou com alguma dúvida? <a href="https://wa.me/5511981803906">Fale com a Luiza no WhatsApp</a>.</p></section>
 <AvaliarPagina pagina="cadernos de pré-vestibulinho" pergunta="Como foi escolher seu caderno?"
   motivos={["Achei meu caderno", "Faltou a minha escola", "Tenho dúvida sobre a compra"]} />
 </div></main>
}
