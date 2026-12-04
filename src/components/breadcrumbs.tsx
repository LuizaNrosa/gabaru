import Link from "next/link";
import { JsonLd } from "@/components/json-ld";
import { jsonLd } from "@/lib/seo";

export function Breadcrumbs({ items }: { items: { nome: string; caminho: string }[] }) {
  return (
    <nav aria-label="Trilha de navegação" className="mb-5 text-sm">
      <JsonLd dados={jsonLd.trilhas(items)} />
      <ol className="flex flex-wrap gap-x-2 gap-y-1">
        {items.map(({ nome, caminho }, index) => (
          <li key={caminho} className="flex gap-2">
            {index > 0 && <span aria-hidden="true">/</span>}
            {index === items.length - 1
              ? <span aria-current="page">{nome}</span>
              : <Link href={caminho} className="underline">{nome}</Link>}
          </li>
        ))}
      </ol>
    </nav>
  );
}
