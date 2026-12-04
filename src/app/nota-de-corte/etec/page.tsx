import { PageFaq } from "@/components/page-faq";
import type { Metadata } from "next";
import Link from "next/link";
import { NotaCorteTool } from "@/components/nota-corte-tool";
import { metaPagina } from "@/lib/seo";

export const metadata: Metadata = metaPagina({
  titulo: "Nota de corte ETEC: consulte por curso e unidade",
  descricao: "Consulte gratuitamente a nota de corte do Vestibulinho ETEC por unidade, curso e turno. Veja também a demanda oficial quando houver dados.",
  caminho: "/nota-de-corte/etec",
});

export default function NotaDeCorteEtecPage() {
  return (
    <main id="conteudo-principal" tabIndex={-1} className="gb-container py-10">
      <Link href="/nota-de-corte" className="gb-text-link">Todas as notas de corte</Link>
      <h1 className="gb-page-title mt-8">Nota de corte do <mark>Vestibulinho ETEC</mark></h1>
      <p className="mt-5 max-w-2xl text-lg text-n5">
        Escolha a unidade, o curso e o turno para consultar as notas de corte conferidas nas listas
        oficiais. Quando o corte ainda estiver em coleta, você pode consultar a demanda disponível.
      </p>
      <div className="mt-8"><NotaCorteTool /></div>
      <PageFaq items={[
        { pergunta: "O que é demanda por vaga?", resposta: "É a quantidade de candidatos inscritos para cada vaga na combinação consultada." },
        { pergunta: "O que significa corte em coleta?", resposta: "A ferramenta ainda não tem um corte conferido em lista oficial para essa combinação. A demanda disponível pode ser consultada separadamente." },
      ]} />
    </main>
  );
}
