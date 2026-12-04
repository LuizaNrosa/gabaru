import Link from "next/link";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { JsonLd } from "@/components/json-ld";
import { metaPagina } from "@/lib/seo";
import { chapters, guideDescription, guideImage, guidePath, guideSchema, guideTitle, guideTrail } from "@/lib/guia-etec";

export const metadata = metaPagina({
  titulo: guideTitle, descricao: guideDescription, caminho: guidePath, imagem: guideImage,
});

export default function GuidePage() {
  return (
    <main id="conteudo-principal" tabIndex={-1} className="gb-container py-10">
      <Breadcrumbs items={guideTrail} />
      <JsonLd dados={guideSchema()} />
      <h1 className="gb-page-title">{guideTitle}</h1>
      <p className="mt-5 max-w-2xl text-lg text-n5">{guideDescription}</p>
      <section className="mt-8" aria-labelledby="sumario">
        <h2 id="sumario" className="gb-section-title">Sumário</h2>
        <ol className="mt-5 list-decimal space-y-5 pl-6">
          {chapters.map(chapter => (
            <li key={chapter.slug}>
              <Link href={guidePath + "/" + chapter.slug} className="gb-text-link underline">{chapter.title}</Link>
              <p className="mt-1 text-n5">{chapter.objective}</p>
            </li>
          ))}
        </ol>
      </section>
    </main>
  );
}
