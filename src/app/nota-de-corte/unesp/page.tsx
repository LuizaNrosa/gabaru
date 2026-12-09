import type { Metadata } from "next";
import Link from "next/link";
import { NotaCorteUnespTool } from "@/components/nota-corte-unesp-tool";
import { metaPagina } from "@/lib/seo";

export const metadata: Metadata = metaPagina({
  titulo: "Nota de corte Unesp 2027 e 2026: segunda fase por curso e cidade",
  descricao:
    "Consulte os acertos mínimos oficiais para a segunda fase da Unesp 2027 e 2026 por curso, turno, cidade e sistema de vagas e compare com sua pontuação.",
  caminho: "/nota-de-corte/unesp",
});

export default function NotaDeCorteUnesp() {
  return (
    <main id="conteudo-principal" tabIndex={-1} className="gb-container py-10">
      <p className="gb-eyebrow">NOTA DE CORTE · UNESP 2027 E 2026</p>
      <h1 className="gb-page-title">
        Quantos acertos para a <mark>segunda fase da Unesp?</mark>
      </h1>
      <p className="mt-5 max-w-2xl text-lg leading-relaxed text-n5">
        Escolha edição, curso, cidade e sistema de vagas. Compare seus acertos com os números mínimos publicados pela Vunesp/Unesp para convocação à segunda fase.
      </p>
      <p className="mt-3 max-w-2xl text-n5">
        Corte de 1ª fase não é nota final de aprovação: a aprovação depende da 2ª fase e das regras do edital.
      </p>
      <div className="mt-8">
        <NotaCorteUnespTool />
      </div>
      <p className="mt-8">
        <Link href="/nota-de-corte" className="gb-text-link">
          ← Consultar outras provas
        </Link>
      </p>
    </main>
  );
}
