import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";

const entry = new URL("../.open-next/worker.stage.mjs", import.meta.url);
const handler = new URL("../.open-next/server-functions/default/handler.mjs", import.meta.url);
const requireShim = 'import { createRequire as createWorkerRequire } from "node:module";\nconst require = createWorkerRequire(import.meta.url);\n';

await copyFile(new URL("../worker.cloudflare.mjs", import.meta.url), entry);
const code = await readFile(handler, "utf8");
if (!code.startsWith(requireShim)) await writeFile(handler, requireShim + code);

const searchAssetDir = new URL("../.open-next/assets/questoes/", import.meta.url);
await mkdir(searchAssetDir, { recursive: true });
await copyFile(
  new URL("../.next/server/app/questoes/indice-busca.body", import.meta.url),
  new URL("indice-busca", searchAssetDir),
);
