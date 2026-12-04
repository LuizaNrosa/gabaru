import evidence from "@/data/verificacao-etec-2026-2.json";

export const verification = evidence;
export const verificationEntries = evidence.questoes.filter(row =>
  row.resultado === "conferido" && row.slug && row.gabaritoOficial === row.gabaritoCatalogo,
);
export const verificationBySlug = new Map(verificationEntries.map(row => [row.slug, row]));
