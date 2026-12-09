#!/usr/bin/env node
// © 2026 Luiza Nascimento Rosa. Todos os direitos reservados.
import {existsSync, readFileSync, readdirSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const WAVE1 = ['2026-2', '2026-1', '2025-2', '2025-1', '2024-2'];

const exams = JSON.parse(readFileSync(path.join(repoRoot, 'src/data/etec-exams.json'), 'utf8'));
const catalogo = JSON.parse(readFileSync(path.join(repoRoot, 'src/data/catalogo-v2.json'), 'utf8'));

const localTextoPath = 'C:/site/GABARU/ETEC - GABARU/provas-oficiais/questoes-texto.json';
const localTexto = existsSync(localTextoPath)
  ? JSON.parse(readFileSync(localTextoPath, 'utf8'))
  : null;

console.log('=== AUDITORIA ONDA 1 ETEC (2026-2, 2026-1, 2025-2, 2025-1, 2024-2) ===\n');

for (const id of WAVE1) {
  const exam = exams.find((e) => e.id === id);
  const total = exam ? exam.questions.length : 0;
  const comTextoExam = exam
    ? exam.questions.filter((q) => typeof q.statement === 'string' && q.statement.trim().length > 20).length
    : 0;

  const ingPath = path.join(repoRoot, 'src/data/ingestao', `etec-${id}.json`);
  const temIngestao = existsSync(ingPath);
  const ing = temIngestao ? JSON.parse(readFileSync(ingPath, 'utf8')) : null;
  const aceitasIng = ing?.aceitas ? Object.keys(ing.aceitas).length : 0;

  const catQs = catalogo.questoes.filter((q) => q.edicao === `etec:${id}`);
  const n2 = catQs.filter((q) => q.nivelQualidade === 'nivel-2-resolucao-comentada').length;
  const n1 = catQs.filter((q) => q.nivelQualidade === 'nivel-1-gabarito-oficial').length;
  const n0 = catQs.filter((q) => q.nivelQualidade === 'nivel-0-quarentena').length;
  const classif = catQs.filter((q) => q.disciplina && q.disciplina !== 'a-classificar').length;

  const provaPdf = existsSync(path.join(repoRoot, 'public/acervo/etec', id, 'prova.pdf'));
  const gabPdf = existsSync(path.join(repoRoot, 'public/acervo/etec', id, 'gabarito.pdf'));
  const webpDir = path.join(repoRoot, 'public/acervo/etec', id);
  const webps = existsSync(webpDir) ? readdirSync(webpDir).filter((f) => f.endsWith('.webp')).length : 0;

  let localCount = 0;
  if (localTexto) {
    const prefix = `etec-${id}-`;
    localCount = Object.keys(localTexto).filter((k) => k.startsWith(prefix)).length;
  }

  const faltamTexto = Math.max(0, total - aceitasIng);
  const faltamResolucao = Math.max(0, total - n2);

  console.log(
    `${id.padEnd(7)} | total=${String(total).padStart(2)} | PDF=${provaPdf && gabPdf ? 'OK' : 'FALTA'} | webp=${String(webps).padStart(2)}` +
      ` | etec-exams.stmt=${String(comTextoExam).padStart(2)} | ingestao=${String(aceitasIng).padStart(2)}` +
      ` | localTexto=${String(localCount).padStart(2)} | cat(N2=${n2}, N1=${n1}, N0=${n0}, classif=${classif})` +
      ` | faltam(texto/fig=${faltamTexto}, resolucao=${faltamResolucao})`,
  );
}
