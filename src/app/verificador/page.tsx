import Link from "next/link";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { metaPagina } from "@/lib/seo";
import { verification, verificationEntries } from "@/lib/verificacao-etec";

const path = "/verificador";
const title = "Verificador de gabaritos do Gabaru";
export const metadata = metaPagina({
  titulo: title, caminho: path,
  descricao: "Consulte as evidências da conferência das 50 respostas do gabarito oficial da ETEC 2026/2.",
});

export default function VerifierPage() {
  return (
    <main id="conteudo-principal" tabIndex={-1} className="gb-container py-10">
      <Breadcrumbs items={[{ nome: "Início", caminho: "/" }, { nome: "Verificador", caminho: path }]} />
      <h1 className="gb-page-title">{title}</h1>
      <p className="mt-5 max-w-3xl">{verification.conferidas} de {verification.total} respostas da ETEC 2026/2 conferidas. O processo compara as respostas do catálogo com o PDF oficial, após validar o SHA-256 do caderno e do gabarito. A conferência cobre a letra da resposta.</p>
      <section className="mt-8" aria-labelledby="respostas">
        <h2 className="gb-section-title" id="respostas">Respostas por questão</h2>
        <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {verificationEntries.map(row => (
            <li key={row.slug}><Link className="gb-text-link underline" href={"/verificado/" + row.slug}>Questão {row.numero} · {row.gabaritoOficial}</Link></li>
          ))}
        </ul>
      </section>
    </main>
  );
}
