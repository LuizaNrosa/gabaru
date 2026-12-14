import { AvaliarPagina } from "@/components/avaliar-pagina";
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
      <section aria-labelledby="treinar-etec" className="my-10 grid items-center gap-6 rounded-xl bg-[#0f3830] p-6 text-white sm:grid-cols-[1fr_auto] sm:p-9">
        <div className="max-w-xl">
          <p className="text-xs font-bold uppercase tracking-widest text-[#f1da9e]">Vestibulinho ETEC · Treino</p>
          <h2 id="treinar-etec" className="mt-3 text-2xl font-bold">Quantas você acertaria hoje?</h2>
          <p className="mt-3 leading-relaxed">Faça a prova de 2026/2 e confira o gabarito no fim. Anote os assuntos que você quer revisar.</p>
          <Link prefetch={false} className="mt-4 inline-block py-2 font-bold underline underline-offset-4" href="/etec/colecao#treino">Fazer a prova grátis →</Link>
        </div>
        <div className="max-w-xs border-t border-white/30 pt-5 sm:border-l sm:border-t-0 sm:pl-6 sm:pt-0">
          <h3 className="font-bold">Prefere estudar por matéria?</h3>
          <p className="my-3 text-sm leading-relaxed">O PDF reúne 939 questões de 19 provas, com índice por matéria e gabarito no final.</p>
          <Link prefetch={false} className="inline-block rounded-lg bg-[#f1da9e] px-4 py-3 font-bold text-[#0f3830] hover:underline" href="/etec/colecao">Ver caderno · R$ 10</Link>
          <p className="mt-2 text-sm">Pix único, sem assinatura</p>
        </div>
      </section>
      <PageFaq items={[
        { pergunta: "O que é demanda por vaga?", resposta: "É a quantidade de candidatos inscritos para cada vaga na combinação consultada." },
        { pergunta: "O que significa corte em coleta?", resposta: "A ferramenta ainda não tem um corte conferido em lista oficial para essa combinação. A demanda disponível pode ser consultada separadamente." },
      ]} />
      <AvaliarPagina pagina="nota de corte da ETEC" pergunta="Você encontrou o que precisava?"
        motivos={["Encontrei o que precisava", "Não achei meu curso", "Tenho dúvida sobre a nota"]} />
    </main>
  );
}
