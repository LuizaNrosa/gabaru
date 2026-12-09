import Link from "next/link";
import { NotaCorteSisuUfcTool } from "@/components/nota-corte-sisu-ufc-tool";
import { metaPagina } from "@/lib/seo";

export const metadata = metaPagina({
  titulo: "Nota de corte Sisu 2026: 136 universidades e simulador ENEM",
  descricao:
    "Consulte as 46.996 notas de corte oficiais do Sisu 2026 em 136 universidades de 26 estados, com pesos e notas mínimas do MEC.",
  caminho: "/nota-de-corte/sisu",
});

export default function Page() {
  return (
    <main id="conteudo-principal" tabIndex={-1} className="gb-container py-10">
      <Link href="/nota-de-corte" className="gb-text-link">
        ← Todas as notas de corte
      </Link>
      <p className="gb-eyebrow mt-8">FERRAMENTA GRATUITA · ENEM E SISU 2026</p>
      <h1 className="gb-page-title">
        Qual foi a nota de corte <mark>do seu curso?</mark>
      </h1>
      <p className="mt-5 max-w-2xl text-lg leading-relaxed text-n5">
        Consulte a chamada regular do Sisu 2026 nas 136 universidades e institutos públicos de 26 estados. Selecione estado, instituição, curso e modalidade e simule sua média ponderada com os pesos e notas mínimas oficiais do MEC.
      </p>
      <div className="mt-8">
        <NotaCorteSisuUfcTool />
      </div>
    </main>
  );
}
