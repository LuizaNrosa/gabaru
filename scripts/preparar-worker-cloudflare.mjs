import { compactWorker } from "./lib/compact-worker.mjs";
import { stat, link, copyFile, mkdir, readFile, writeFile } from "node:fs/promises";

const entry = new URL("../.open-next/worker.stage.mjs", import.meta.url);
const handler = new URL("../.open-next/server-functions/default/handler.mjs", import.meta.url);
const requireShim = 'import { createRequire as createWorkerRequire } from "node:module";\nconst require = createWorkerRequire(import.meta.url);\n';

await copyFile(new URL("../worker.cloudflare.mjs", import.meta.url), entry);
const code = await readFile(handler, "utf8");
const compact = compactWorker(code);
await writeFile(handler, code.includes(requireShim) ? compact : requireShim + compact);

const searchAssetDir = new URL("../.open-next/assets/questoes/", import.meta.url);
await mkdir(searchAssetDir, { recursive: true });
await copyFile(
  new URL("../.next/server/app/questoes/indice-busca.body", import.meta.url),
  new URL("indice-busca", searchAssetDir),
);

// Serve immutable build output through ASSETS without instantiating the Next renderer.
const routes = JSON.parse(await readFile(new URL("../.next/routes-manifest.json", import.meta.url), "utf8"));
const rules = routes.headers.find(rule => rule.source === "/:path*").headers;
const headers = Object.fromEntries(rules.map(({key,value}) => [key,value]));
if (!headers["Content-Security-Policy"]) throw new Error("CSP ausente");
const worker = await readFile(entry, "utf8");
await writeFile(entry, worker.replace("{}; // BUILD_PUBLIC_HEADERS", () => JSON.stringify(headers) + ";"));
const { families } = JSON.parse(await readFile(new URL("../src/data/seo-publico.json", import.meta.url), "utf8"));
const study = new URL("../.open-next/assets/_study/", import.meta.url);
const app = new URL("../.next/server/app/", import.meta.url);
let count = 0;
// Include exam readers linked from public questions, retaining their editorial noindex.
const catalog = JSON.parse(await readFile(new URL("../src/data/catalogo-v2.json", import.meta.url), "utf8"));
const editions = new Set(catalog.questoes.filter(q => q.nivelQualidade !== "nivel-0-quarentena").map(q => q.edicao));
const paths = new Set(Object.values(families).flat().map(x => x.loc));
for (const exam of catalog.cadernos) if (editions.has(exam.id)) paths.add(exam.href);
// Os leitores antigos do ENEM usam arquivos locais indisponíveis no Worker.
// Entregue o HTML e RSC pré-renderizados sem mudar a política de indexação.
const enem = JSON.parse(await readFile(new URL("../src/data/enem-exams.json", import.meta.url), "utf8"));
for (const { id } of enem) paths.add("/provas/enem/" + id);
for (const loc of paths) {
  if (!/^\/(?:(?:etec|ifsp|ifsc|coluni|embraer)\/colecao|etec\/questoes\/[a-z-]+|verificador|pre-vestibulinho|nota-de-corte\/etec|(?:questoes|assunto|disciplina|banca|provas)\/[A-Za-z0-9-]+(?:\/[a-z0-9-]+)?)$/.test(loc)) continue;
  const key = loc.slice(1);
  await mkdir(new URL("./", new URL(key, study)), {recursive:true});
  for (const ext of [".html", ".rsc"]) {
    const source = new URL(key + ext, app);
    const target = new URL(key + ext, study);
    try { await link(source, target); }
    catch (error) {
      if (error.code === "EEXIST") {
        if ((await stat(source, {bigint:true})).ino === (await stat(target, {bigint:true})).ino) continue;
        const { unlink } = await import("node:fs/promises");
        await unlink(target);
      }
      await copyFile(source, target);
    }
  }
  count++;
}
console.log(count, "páginas públicas preparadas");
