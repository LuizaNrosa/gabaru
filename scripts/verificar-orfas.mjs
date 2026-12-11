#!/usr/bin/env node
/**
 * verificar-orfas.mjs — detector de páginas órfãs do Gabaru.
 *
 * Uma página órfã está no sitemap (elegível a indexação) mas não recebe
 * nenhum link interno de outra página do sitemap nem da home — crawlers
 * e pessoas dependem de links para chegar até ela.
 *
 * Como funciona: baixa todas as URLs do sitemap público (seo-publico.json),
 * extrai os links internos de cada uma e compara com a lista indexável.
 * Rotas de conta (painel, perfil, login, cadastro, checkout) e arquivos
 * estáticos são ignorados por não serem páginas de conteúdo.
 *
 * Uso:
 *   node scripts/verificar-orfas.mjs [--base=http://127.0.0.1:3000] [--limite=3000]
 * Relatório: docs/engenharia/total/orfas.json (exit 1 apenas com --estrito)
 */
import { readFile, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";

const args = process.argv.slice(2);
const opt = (name, fallback) => {
  const hit = args.find((a) => a.startsWith(`--${name}=`));
  return hit ? hit.slice(name.length + 3) : fallback;
};
const base = (opt("base") ?? `http://127.0.0.1:3000`).replace(/\/$/, "");
const limite = Number(opt("limite", "3000"));
const estrito = args.includes("--estrito");

const manifest = JSON.parse(await readFile("src/data/seo-publico.json", "utf8"));
const urlsSitemap = new Set();
for (const [familia, entradas] of Object.entries(manifest.families)) {
  for (const { loc } of entradas) {
    const absoluta = loc.startsWith("http") ? loc : `${manifest.origin}${loc}`;
    urlsSitemap.add(new URL(absoluta).pathname);
  }
}

const ignorarPrefixo = ["/painel", "/perfil", "/login", "/cadastro", "/checkout", "/api", "/_next", "/fonts", "/acervo", "/marca", "/capas", "/og", "/apostilas/matematica-etec/"];
const aceitavel = (path) =>
  path.startsWith("/") &&
  !ignorarPrefixo.some((p) => path === p || path.startsWith(`${p}/`) || path.startsWith(p)) &&
  !path.includes(".") &&
  !path.includes("?");

// Grafo de links: alvo -> origens
const inbound = new Map();
const falhas = [];
let analisadas = 0;

const extrair = (html) => {
  const links = new Set();
  for (const m of html.matchAll(/(?:href|src)="(\/[^"<>]*)"/g)) {
    const p = m[1].replaceAll("&amp;", "&").split("#")[0].split("?")[0];
    if (aceitavel(p)) links.add(p);
  }
  return links;
};

const processar = async (path) => {
  try {
    const r = await fetch(base + path, { redirect: "follow" });
    if (!r.ok) {
      falhas.push({ path, status: r.status });
      return;
    }
    analisadas++;
    const html = await r.text();
    for (const alvo of extrair(html)) {
      if (alvo === path) continue;
      if (!inbound.has(alvo)) inbound.set(alvo, new Set());
      inbound.get(alvo).add(path);
    }
  } catch (e) {
    falhas.push({ path, erro: e.message });
  }
};

// Fase 1: todas as URLs do sitemap público.
const fila = [...urlsSitemap].slice(0, limite);
let cursor = 0;
await Promise.all(Array.from({ length: 10 }, () => {
  const passo = async () => {
    while (cursor < fila.length) {
      const path = fila[cursor++];
      await processar(path);
    }
  };
  return passo();
}));

// Fase 2: páginas descobertas na fase 1 que não estão no sitemap
// (ex.: edições históricas noindex,follow — seus links valem para descoberta).
const extras = [...inbound.keys()].filter((p) => !urlsSitemap.has(p) && aceitavel(p)).slice(0, limite);
cursor = 0;
await Promise.all(Array.from({ length: 10 }, () => {
  const passo = async () => {
    while (cursor < extras.length) {
      const path = extras[cursor++];
      await processar(path);
    }
  };
  return passo();
}));

const orfas = [...urlsSitemap]
  .filter((path) => (inbound.get(path)?.size ?? 0) === 0)
  .sort();
const fracamenteLigadas = [...urlsSitemap]
  .filter((path) => (inbound.get(path)?.size ?? 0) === 1)
  .sort();

const relatorio = {
  geradoEm: new Date().toISOString(),
  base,
  urlsSitemap: urlsSitemap.size,
  paginasAnalisadas: analisadas,
  orfas: orfas.length,
  fracamenteLigadas: fracamenteLigadas.length,
  falhasRequisicao: falhas,
  listaOrfas: orfas,
  listaFracamenteLigadas: fracamenteLigadas,
};
const destino = "docs/engenharia/total/orfas.json";
if (!existsSync("docs/engenharia/total")) await writeFile(destino, JSON.stringify(relatorio, null, 2) + "\n");
else await writeFile(destino, JSON.stringify(relatorio, null, 2) + "\n");
console.log(JSON.stringify({
  urlsSitemap: urlsSitemap.size,
  paginasAnalisadas: analisadas,
  orfas: orfas.length,
  fracamenteLigadas: fracamenteLigadas.length,
  falhas: falhas.length,
  relatorio: destino,
}, null, 2));
if (estrito && (orfas.length > 0 || falhas.length > 0)) process.exitCode = 1;
