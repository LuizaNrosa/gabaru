import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Simbolo } from "@/components/logo";
import type { Metadata } from "next";
import { metaHome } from "@/lib/seo";

export const metadata: Metadata = metaHome();

const caminhos = [
  { titulo: "ETEC", texto: "Resolva provas anteriores e consulte a nota de corte por curso.", href: "/etec" },
  { titulo: "Institutos Federais", texto: "Encontre provas e gabaritos do seu IF por estado.", href: "/institutos-federais" },
  { titulo: "COLUNI / UFV", texto: "Escolha uma edição e confira o gabarito depois do treino.", href: "/provas/coluni" },
  { titulo: "ENEM", texto: "Pratique por disciplina e explore as provas por ano.", href: "/enem" },
  { titulo: "Vestibulares paulistas", texto: "Estude para a FUVEST, Unesp (Vunesp) e Unicamp.", href: "/vestibulares-paulistas" },
];

export default function Home() {
  return (
    <main id="conteudo-principal" tabIndex={-1} className="gb-home">
      <section className="gb-hero gb-container" aria-labelledby="gb-title">
        <div className="gb-hero-copy">
          <p className="gb-eyebrow"><span className="gb-live-dot" /> VESTIBULINHOS · ETEC, IFs E COLUNI</p>
          <h1 id="gb-title">Vestibulinho à vista? <em>Treine com provas anteriores.</em></h1>
          <p className="gb-lead">Escolha sua escola, resolva uma prova e confira o gabarito. Depois, volte às questões que errou para decidir o que revisar.</p>
          <div className="gb-actions">
            <a className="gb-button" href="#gb-titulo-escolha">Escolher minha prova <ArrowRight className="inline size-4" aria-hidden="true" /></a>
            <Link className="gb-text-link" href="/nota-de-corte/etec">Consultar nota de corte da ETEC <ArrowRight className="inline size-4" aria-hidden="true" /></Link>
          </div>
          <p className="gb-footnote">Consulte provas e gabaritos grátis, sem cadastro.</p>
        </div>
        <div className="gb-hero-board">
          {/* section nomeada por título (1.3.1): aria-label em div é ignorado
              por leitores de tela; a região precisa de um papel semântico. */}
          <section className="gb-hero-choice" aria-labelledby="gb-titulo-escolha">
            <div className="gb-hero-choice-heading">
              <p className="gb-eyebrow">ESCOLHA SEU CAMINHO</p>
              <Simbolo />
            </div>
            <h2 id="gb-titulo-escolha" tabIndex={-1}>Qual é a sua próxima prova?</h2>
            <div className="gb-choice-list">
              {caminhos.map((item) => <Link key={item.href} href={item.href} className="gb-choice">
                <span><strong>{item.titulo}</strong><small>{item.texto}</small></span>
                <span className="gb-choice-arrow" aria-hidden="true"><ArrowRight size={20} strokeWidth={2.25} /></span>
              </Link>)}
            </div>
          </section>
        </div>
      </section>
      <section className="gb-home-proof" aria-label="O que você encontra no Gabaru">
        <div className="gb-container gb-proof-grid">
          <div><strong>Provas anteriores</strong><span>Escolha por instituição e edição.</span></div>
          <div><strong>Questões por matéria</strong><span>Treine por disciplina no seu ritmo.</span></div>
          <div><strong>Gabaritos</strong><span>Confira as respostas depois de tentar.</span></div>
        </div>
      </section>
      <section className="gb-home-next"><div className="gb-container gb-home-next-inner"><div><p className="gb-eyebrow">ESTUDO GRATUITO</p><h2>Uma matéria de cada vez.</h2><p>Se uma questão deu trabalho, procure outras do mesmo assunto. Tente resolver sem consultar a resposta e compare os caminhos que usou.</p></div><Link href="/questoes" className="gb-button gb-button-light">Buscar questões <ArrowRight className="inline size-4" aria-hidden="true" /></Link></div></section>
      <section className="gb-section gb-container gb-home-materials"><div><p className="gb-eyebrow">PARA SEGUIR ESTUDANDO</p><h2>Mais caminhos para aprender.</h2><p>Conheça os materiais gratuitos e as ferramentas disponíveis no Gabaru.</p></div><div className="gb-actions"><Link href="/materiais-gratuitos" className="gb-button">Ver materiais gratuitos <ArrowRight className="inline size-4" aria-hidden="true" /></Link><Link href="/planos" className="gb-text-link">Materiais e videoaulas</Link></div></section>
    </main>
  );
}
