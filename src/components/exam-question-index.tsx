import Link from "next/link";
import { questoesPublicasPorPrefixo } from "@/lib/seo/questoes-publicas";

/**
 * Índice de links internos para as questões públicas de uma edição.
 * Servido dentro de <details>: fecha o layout para pessoas e mantém
 * os links rastreáveis para crawlers — questões deixam de ser órfãs.
 * Quando a edição tem vários cadernos (fases, versões, aplicações),
 * os links são agrupados por caderno.
 */
export function ExamQuestionIndex({ prefixo }: { prefixo: string }) {
  const questoes = questoesPublicasPorPrefixo(prefixo);
  const grupos = new Map<string, { numero: string; href: string }[]>();
  for (const { href } of questoes) {
    // Cauda após o prefixo: "q001" ou "fase1-v1-q002" ou "regular-<id>-q069".
    const cauda = href.slice(prefixo.replace(/-q$/, "-").length).replace(/^-/, "");
    const m = cauda.match(/^(?:([a-z0-9][a-z0-9-]*?)-)?q(\d+)(?:-en|-es)?$/i);
    if (!m) continue;
    const chave = m[1] ?? "prova";
    if (!grupos.has(chave)) grupos.set(chave, []);
    grupos.get(chave)!.push({ numero: m[2], href });
  }
  if (!grupos.size) return null;
  const total = [...grupos.values()].reduce((n, itens) => n + itens.length, 0);
  const unica = grupos.size === 1;
  return (
    <details className="mt-4">
      <summary className="cursor-pointer py-2 text-sm text-n5">
        Índice das {total} questões desta edição
      </summary>
      {[...grupos].map(([idCaderno, itens]) => (
        <div key={idCaderno} className="mt-3">
          {!unica && (
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-n4">
              {idCaderno.replace(/-/g, " ")}
            </p>
          )}
          <ol className="mt-1 flex flex-wrap gap-x-4 gap-y-2" role="list">
            {itens.map((q) => (
              <li key={q.href}>
                <Link prefetch={false} className="gb-text-link text-sm" href={q.href}>
                  Questão {Number(q.numero)}
                </Link>
              </li>
            ))}
          </ol>
        </div>
      ))}
    </details>
  );
}
