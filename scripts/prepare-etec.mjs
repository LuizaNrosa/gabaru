import { readFile, mkdir, writeFile, rename } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';

const paginate = process.argv.includes('--paginar');
const pagination = paginate ? await import('./paginar-etec.mjs') : null;
const exams = JSON.parse(await readFile('src/data/etec-exams.json', 'utf8'));
for (const exam of exams.filter(e => e.pageImagesOnly)) {
  if (!/^\d{4}-\d(?:-extra\d+)?$/.test(exam.id) || exam.pages.length !== exam.pageCount) {
    throw new Error('Caderno paginado inválido: ' + exam.id);
  }
  for (const [index, page] of exam.pages.entries()) {
    const expected = `/acervo/etec/${exam.id}/pagina-${String(index + 1).padStart(2, '0')}.webp`;
    if (page.number !== index + 1 || page.image !== expected) throw new Error('Página inválida: ' + expected);
    await readFile('public' + expected);
  }
}
const jobs = exams.filter(e => !e.pageImagesOnly).flatMap(e => [
  { id: e.id, name: 'prova', url: e.examUrl, hash: e.examSha256 },
  { id: e.id, name: 'gabarito', url: e.answerUrl, hash: e.answerSha256 },
]);
const digest = b => createHash('sha256').update(b).digest('hex');
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
let complete = 0;
for (const job of jobs) {
  if (!/^\d{4}-\d(?:-extra\d+)?$/.test(job.id)) throw new Error("Identificador inválido");
  const dir = path.join('public', 'acervo', 'etec', job.id);
  const file = path.join(dir, job.name + '.pdf');
  try {
    if (digest(await readFile(file)) === job.hash) { complete++; continue; }
  } catch {}
  const url = new URL(job.url);
  if (url.protocol !== 'https:' || !['fatweb.s3.amazonaws.com', 'vestibulinho.etec.sp.gov.br'].includes(url.hostname))
    throw new Error('Fonte não permitida: ' + job.id);
  if (pagination && await pagination.readVerifiedSource(
    file, path.join(pagination.etecPdfCache, job.id, job.name + '.pdf'), job.hash,
  )) { complete++; continue; }
  let bytes;
  for (let attempt = 0; attempt < 2; attempt++) {
    // The legacy archive can reject rapid parallel downloads from hosting IPs.
    if (url.hostname === 'vestibulinho.etec.sp.gov.br') await wait(1500);
    let response;
    try {
      let current = url;
      for (let redirects = 0; ; redirects++) {
        if (current.protocol !== "https:" || !["fatweb.s3.amazonaws.com", "vestibulinho.etec.sp.gov.br"].includes(current.hostname) || current.port || current.username || current.password) throw new Error("Redirecionamento para fonte não permitida");
        response = await fetch(current, {
        redirect: "manual",
        signal: AbortSignal.timeout(45000),
        headers: {
          'User-Agent': 'Gabaru official examination archive (+https://gabaru.com.br)',
          'Referer': 'https://vestibulinho.etec.sp.gov.br/provas-gabaritos/',
        },
      });
        if ([301, 302, 303, 307, 308].includes(response.status)) {
          const location = response.headers.get("location");
          await response.body?.cancel();
          if (!location || redirects >= 3) throw new Error("Redirecionamento inválido");
          current = new URL(location, current);
          continue;
        }
        break;
      }
      if (!response.ok) {
        await response.body?.cancel();
        const error = new Error('HTTP ' + response.status);
        error.retryable = response.status === 429 || response.status >= 500;
        throw error;
      }
      bytes = Buffer.from(await response.arrayBuffer());
    } catch (error) {
      if (attempt === 1 || error.retryable === false) throw new Error(`${job.id}/${job.name}: ${error.message}`);
      console.warn(`ETEC ${job.id}/${job.name}: nova tentativa após falha de acesso (${error.message}).`);
      await wait(5000);
      continue;
    }
    if (bytes.subarray(0, 4).toString() !== '%PDF' || digest(bytes) !== job.hash)
      throw new Error(`${job.id}/${job.name}: integridade inválida`);
    break;
  }
  await mkdir(dir, { recursive: true });
  await writeFile(file + '.tmp', bytes);
  await rename(file + '.tmp', file);
  complete++;
  console.log(`ETEC ${complete}/${jobs.length}: ${job.id}/${job.name}`);
}
console.log(`ETEC: ${complete} PDFs oficiais verificados.`);

if (pagination) {
  for (const exam of exams.filter(e => !e.pageImagesOnly)) {
    await pagination.paginateExam(exam);
  }
  for (const exam of exams.filter(e => e.pageImagesOnly)) {
    const cacheDir = path.join(pagination.etecPdfCache, exam.id);
    await mkdir(cacheDir, { recursive: true });
    for (const file of ['prova.pdf', 'gabarito.pdf']) {
      await rename(
        path.join('public', 'acervo', 'etec', exam.id, file),
        path.join(cacheDir, file),
      ).catch(error => {
        if (error.code !== 'ENOENT') throw error;
      });
    }
  }
  console.log('Cadernos ETEC paginados para publicação.');
}
