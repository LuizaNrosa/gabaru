import publico from "@/data/seo-publico.json";

/**
 * Questões públicas (presentes no sitemap) derivadas do manifest SEO.
 * O manifest (seo-publico.json) é a fonte única de verdade das URLs
 * indexáveis — questões em quarentena editorial nunca aparecem aqui,
 * então esta lista só linka páginas que o Google pode indexar.
 *
 * Prefixo típico: "/questoes/etec-2026-2-q" (com ou sem o "-q" final,
 * aceita cadernos intermediários, ex.: "fase1-v1-q002").
 */
type Manifesto = { origin: string; families: Record<string, { loc: string }[]> };
const manifesto = publico as unknown as Manifesto;

const locs: string[] = Object.values(manifesto.families)
  .flatMap((familia) => familia.map((entrada) => entrada.loc))
  .map((loc) => (loc.startsWith("http") ? loc.slice(manifesto.origin.length) : loc));

export function questoesPublicasPorPrefixo(prefixo: string): { href: string }[] {
  return locs
    .filter((loc) => loc.startsWith(prefixo))
    .map((href) => ({ href }))
    .sort((a, b) => a.href.localeCompare(b.href));
}
