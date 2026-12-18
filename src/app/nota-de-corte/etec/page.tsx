import { AvaliarPagina } from "@/components/avaliar-pagina";
import { PageFaq } from "@/components/page-faq";
import type { Metadata } from "next";
import Link from "next/link";
import { NotaCorteTool } from "@/components/nota-corte-tool";
import { metaPagina } from "@/lib/seo";

export const metadata: Metadata = metaPagina({
  titulo: "Nota de corte ETEC: consulte por curso e unidade",
  descricao: "Pesquise a nota de corte da ETEC por unidade, curso e turno. Consulte a concorrência por vaga e veja o corte histórico quando houver lista conferida.",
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
      <section aria-labelledby="treinar-etec" className="my-10 rounded-xl bg-[#0f3830] p-6 text-white">
        <h2 id="treinar-etec" className="text-2xl font-bold">Quantas você acertaria hoje?</h2>
        <p className="mt-3 max-w-xl">Resolva a prova da ETEC de 2026/2 e confira o gabarito no fim. Use os erros para escolher o que revisar.</p>
        <Link prefetch={false} className="mt-3 inline-block py-2 font-bold underline underline-offset-4" href="/provas/etec/2026-2">Fazer a prova grátis →</Link>
      </section>
      <AvaliarPagina pagina="nota de corte da ETEC" pergunta="Você encontrou o que precisava?"
        motivos={["Encontrei o que precisava", "Não achei meu curso", "Tenho dúvida sobre a nota"]} />
    </main>
  );
}
