import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { metaPagina } from "@/lib/seo";
import { verification, verificationBySlug, verificationEntries } from "@/lib/verificacao-etec";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => verificationEntries.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const row = verificationBySlug.get(slug);
  if (!row) notFound();
  return metaPagina({
    titulo: "Gabarito ETEC 2026/2: questão " + row.numero,
    descricao: "Confira a resposta oficial e a evidência documental da questão " + row.numero + " da ETEC 2026/2.",
    caminho: "/verificado/" + row.slug,
    semIndice: true,
  });
}

export default async function VerifiedAnswerPage({ params }: Props) {
  const { slug } = await params;
  const row = verificationBySlug.get(slug);
  if (!row) notFound();
  const title = "Gabarito conferido: questão " + row.numero;
  return (
    <main id="conteudo-principal" tabIndex={-1} className="gb-container py-10">
      <Breadcrumbs items={[
        { nome: "Início", caminho: "/" }, { nome: "Verificador", caminho: "/verificador" },
        { nome: title, caminho: "/verificado/" + row.slug },
      ]} />
      <h1 className="gb-page-title">{title}</h1>
      <p className="mt-5">Vestibulinho ETEC 2026/2</p>
      <dl className="mt-4 grid gap-3 sm:grid-cols-2">
        <div><dt className="font-bold">Resposta no PDF oficial</dt><dd>{row.gabaritoOficial}</dd></div>
        <div><dt className="font-bold">Resposta no catálogo</dt><dd>{row.gabaritoCatalogo}</dd></div>
      </dl>
      <p className="mt-5 max-w-2xl">As respostas coincidem. Enunciado, alternativas e resolução têm verificação editorial própria.</p>
      <section className="mt-8" aria-labelledby="evidencias">
        <h2 id="evidencias" className="gb-section-title">Documentos oficiais</h2>
        <ul className="mt-4 space-y-4">
          {([["Prova", verification.prova], ["Gabarito", verification.gabarito]] as const).map(([label, source]) => (
              <li key={label}>
                <a className="gb-text-link underline" href={source.url}>{label} (PDF)</a>
                <p className="break-all text-sm">SHA-256 {source.sha256}</p>
              </li>
          ))}
        </ul>
      </section>
      <Link href={"/questoes/" + row.slug} className="gb-button mt-8">Abrir questão no Gabaru</Link>
    </main>
  );
}
