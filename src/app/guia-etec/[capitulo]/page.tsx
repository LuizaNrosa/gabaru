import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { JsonLd } from "@/components/json-ld";
import { metaPagina } from "@/lib/seo";
import { chapters, guideImage, guidePath, guideSchema, guideTrail } from "@/lib/guia-etec";

type Props = { params: Promise<{ capitulo: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => chapters.map(({ slug }) => ({ capitulo: slug }));

export async function generateMetadata({ params }: Props) {
  const { capitulo } = await params;
  const chapter = chapters.find(({ slug }) => slug === capitulo);
  if (!chapter) notFound();
  return metaPagina({ titulo: chapter.title + " para a ETEC", descricao: chapter.objective, caminho: guidePath + "/" + chapter.slug, imagem: guideImage });
}
export default async function ChapterPage({ params }: Props) {
  const { capitulo } = await params;
  const chapter = chapters.find(({ slug }) => slug === capitulo);
  if (!chapter) notFound();

  return (
    <main id="conteudo-principal" tabIndex={-1} className="gb-container py-10">
      <Breadcrumbs items={[...guideTrail, { nome: chapter.title, caminho: guidePath + "/" + chapter.slug }]} />
      <JsonLd dados={guideSchema(chapter.slug)} />
      <article className="gb-chapter max-w-3xl">
        <h1 className="gb-page-title">{chapter.title}</h1>
        <p className="mt-5 text-lg"><strong>{chapter.objective}</strong></p>
        <section aria-labelledby="metodo">
          <h2 id="metodo">Como estudar o tema</h2>
          <ol className="list-decimal space-y-3 pl-6">
            {chapter.theory.map(step => <li key={step}>{step}</li>)}
          </ol>
        </section>
        <section aria-labelledby="exemplo">
          <h2 id="exemplo">Exemplos resolvidos</h2>
          <ol className="list-decimal space-y-4 pl-6">
            {chapter.examples.map(({ prompt, solution }) => (
              <li key={prompt}><p><strong>{prompt}</strong></p><p>{solution}</p></li>
            ))}
          </ol>
        </section>
        <section aria-labelledby="conferencia">
          <h2 id="conferencia">Antes de seguir</h2>
          <p>{chapter.check}</p>
        </section>
        <div className="gb-study-cta">
          <Link className="gb-button" data-analytics-chapter={chapter.slug} href="/provas/etec/2026-2">Praticar com a prova ETEC 2026/2</Link>
        </div>
        <p>Exemplos autorais. Consulte <a className="underline" href="https://vestibulinho.etec.sp.gov.br/provas-gabaritos/?processo=1">os cadernos e gabaritos oficiais do Centro Paula Souza</a>.</p>
      </article>
    </main>
  );
}
