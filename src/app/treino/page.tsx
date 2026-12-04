import type { Metadata } from "next";
import Link from "next/link";
import { TreinoApp } from "@/components/treino-app";
import { metaPagina } from "@/lib/seo";

export const metadata: Metadata = metaPagina({
  titulo: "Treino ENEM grátis com questões oficiais",
  descricao:
    "Treine com questões oficiais do ENEM, escolhendo quantas quer fazer hoje e a disciplina. Sem cadastro para começar.",
  caminho: "/treino",
});

export default function Treino() {
  return (
    <main
      id="conteudo-principal"
      tabIndex={-1}
      className="mx-auto w-full max-w-3xl px-5 py-10 sm:px-8 sm:py-14"
    >
      {/*
        Cabeçalho renderizado no servidor (4.1 e 1.3.1): o h1, a proposta e o
        caminho em texto existem mesmo antes — ou sem — do JavaScript. O
        TreinoApp cuida apenas da parte interativa (filtros e sessão).
      */}
      <p className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-n4">
        Treino grátis
      </p>
      <h1
        id="treino-titulo"
        tabIndex={-1}
        className="mt-3 text-4xl font-bold leading-tight tracking-tight sm:text-5xl"
      >
        Treino do dia
      </h1>
      <p className="mt-4 text-lg text-n5">
        Escolha quantas questões quer fazer hoje e a disciplina. Sem cadastro
        para começar.
      </p>
      <TreinoApp />
      <noscript>
        <p className="gb-notice mt-8">
          Este treino interativo precisa de JavaScript. Para estudar sem
          JavaScript, use o{" "}
          <Link href="/questoes" prefetch={false} className="font-semibold underline">
            banco de questões em texto
          </Link>
          , que traz enunciados, alternativas e resoluções lidas pela
          plataforma.
        </p>
      </noscript>
    </main>
  );
}
