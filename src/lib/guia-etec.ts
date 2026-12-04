import type { Book, Chapter, Graph } from "schema-dts";
import { ORIGIN } from "@/lib/seo/schema-graph";
import chapters from "@/data/guia-etec.json";

export { chapters };
export const guidePath = "/guia-etec";
export const guideTitle = "Guia gratuito do Vestibulinho ETEC";
export const guideDescription = "Estude para o Vestibulinho ETEC em 12 capítulos com explicações, exemplos resolvidos e prática com provas oficiais.";
export const guideImage = { url: "/og/guia-etec.png", alt: "Capa do guia do Vestibulinho ETEC" };
export const guideTrail = [{ nome: "Início", caminho: "/" }, { nome: "Vestibulinho ETEC", caminho: "/etec" }, { nome: guideTitle, caminho: guidePath }];

export function guideSchema(slug?: string): Graph {
  const url = ORIGIN + guidePath;
  const book: Book = {
    "@type": "Book", "@id": url + "#book", url, name: guideTitle, description: guideDescription,
    image: ORIGIN + guideImage.url, inLanguage: "pt-BR", isAccessibleForFree: true,
    author: { "@id": ORIGIN + "/#author" }, publisher: { "@id": ORIGIN + "/#organization" },
    hasPart: chapters.map(chapter => ({ "@id": url + "/" + chapter.slug + "#chapter" })),
  };
  const parts: Chapter[] = chapters.flatMap((chapter, index) => {
    if (slug && chapter.slug !== slug) return [];
    const chapterUrl = url + "/" + chapter.slug;
    return [{
      "@type": "Chapter", "@id": chapterUrl + "#chapter", url: chapterUrl,
      name: chapter.title, description: chapter.objective, position: index + 1,
      inLanguage: "pt-BR", isAccessibleForFree: true, isPartOf: { "@id": url + "#book" },
    }];
  });
  return { "@context": "https://schema.org", "@graph": [book, ...parts] };
}
