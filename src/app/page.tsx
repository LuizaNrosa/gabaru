import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Simbolo } from "@/components/logo";
import type { Metadata } from "next";
import { metaHome } from "@/lib/seo";

export const metadata: Metadata = metaHome();

const caminhos = [
  { titulo: "ETEC", texto: "Conheça o caderno de 939 questões, treine com provas anteriores e consulte notas de corte.", href: "/etec" },
  { titulo: "Institutos Federais", texto: "Encontre provas e gabaritos do seu IF por estado.", href: "/institutos-federais" },
  { titulo: "ENEM", texto: "Pratique por disciplina e explore as provas por ano.", href: "/enem" },
  { titulo: "Vestibulares paulistas", texto: "Estude para a FUVEST, Unesp (Vunesp) e Unicamp.", href: "/vestibulares-paulistas" },
];

export default function Home() {
  return (
    <main id="conteudo-principal" tabIndex={-1} className="gb-home">
      <section className="gb-hero gb-container" aria-labelledby="gb-title">
        <div className="gb-hero-copy">
          <h1 id="gb-title">Estude com <em>provas anteriores</em></h1>
          <p className="gb-lead">Prepare-se para ETEC, Institutos Federais, ENEM e vestibulares paulistas com provas oficiais e questões de edições anteriores.</p>
          <div className="gb-actions">
            <a className="gb-button" href="#gb-titulo-escolha">Escolher minha prova <ArrowRight className="inline size-4" aria-hidden="true" /></a>
            <Link className="gb-text-link" href="/etec/colecao">ETEC · Ver 939 questões por matéria <ArrowRight className="inline size-4" aria-hidden="true" /></Link>
          </div>
          <p className="gb-footnote">Consulte as provas e comece o treino do ENEM de graça, sem cadastro.</p>
        </div>
        <div className="gb-hero-board">
          {/* section nomeada por título (1.3.1): aria-label em div é ignorado
              por leitores de tela; a região precisa de um papel semântico. */}
          <section className="gb-hero-choice" aria-labelledby="gb-titulo-escolha">
            <div className="gb-hero-choice-heading">
              <Simbolo />
            </div>
            <h2 id="gb-titulo-escolha" tabIndex={-1}>Qual prova você vai fazer?</h2>
            <div className="gb-choice-list">
              {caminhos.map((item) => <Link key={item.href} href={item.href} className="gb-choice">
                <span><strong>{item.titulo}</strong><small>{item.texto}</small></span>
                <span className="gb-choice-arrow" aria-hidden="true"><ArrowRight size={20} strokeWidth={2.25} /></span>
              </Link>)}
            </div>
          </section>
        </div>
      </section>
      <section className="gb-home-next"><div className="gb-container gb-home-next-inner"><div><h2>Acervo de provas por edição</h2><p>Consulte os cadernos por instituição e ano. Cada edição indica os recursos disponíveis, como PDF oficial, gabarito e questões comentadas.</p></div><Link href="/provas" className="gb-button gb-button-light">Ver acervo de provas <ArrowRight className="inline size-4" aria-hidden="true" /></Link></div></section>
      <section className="gb-section gb-container gb-home-materials"><div><h2>Materiais para continuar estudando</h2></div><div className="gb-actions"><Link href="/materiais-gratuitos" className="gb-button">Ver materiais gratuitos <ArrowRight className="inline size-4" aria-hidden="true" /></Link><Link href="/planos" className="gb-text-link">Conhecer os planos</Link></div></section>
    </main>
  );
}
