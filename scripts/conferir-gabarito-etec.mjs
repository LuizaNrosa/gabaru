import { readFile } from "node:fs/promises";
import { PDFParse } from "pdf-parse";
import { readVerifiedSource } from "./paginar-etec.mjs";
import { officialKey } from "./lib/resgate-v3.mjs";

const [edition] = process.argv.slice(2);
if (!/^\d{4}-[12]$/.test(edition ?? "")) {
  console.error("Uso: node scripts/conferir-gabarito-etec.mjs <edição, ex. 2026-2>");
  process.exit(1);
}

const readJson = async path => JSON.parse(await readFile(path, "utf8"));
const exams = await readJson("src/data/etec-exams.json");
const exam = exams.find(item => item.id === edition);
if (!exam) throw new Error(`Edição ETEC desconhecida: ${edition}`);

const publicBase = `public/acervo/etec/${edition}`;
const cacheBase = `.next/cache/etec-pdfs/${edition}`;
const [examPdf, keyPdf] = await Promise.all([
  readVerifiedSource(`${publicBase}/prova.pdf`, `${cacheBase}/prova.pdf`, exam.examSha256),
  readVerifiedSource(`${publicBase}/gabarito.pdf`, `${cacheBase}/gabarito.pdf`, exam.answerSha256),
]);
if (!examPdf || !keyPdf) {
  throw new Error("PDF oficial ausente ou com hash divergente. Prepare o acervo com npm run acervo:prepare.");
}

const parser = new PDFParse({ data: keyPdf });
let key;
try {
  key = officialKey((await parser.getText()).text, exam, "etec");
} finally {
  await parser.destroy();
}
if (!key) throw new Error("Não foi possível confirmar a versão do gabarito oficial.");

const catalog = await readJson("src/data/catalogo-v2.json");
const questions = catalog.questoes.filter(question => question.edicao === `etec:${edition}`);
const rows = exam.questions.map(({ number }) => {
  const matches = questions.filter(question => question.numero === number);
  const official = key.get(number);
  if (matches.length !== 1 || !official) {
    return { numero: number, resultado: "inconclusivo" };
  }
  const question = matches[0];
  const catalogAnswer = question.anulada ? "ANULADA" : question.correta;
  const officialAnswer = official === "*" ? "ANULADA" : official;
  return {
    numero: number,
    slug: question.slug,
    gabaritoOficial: officialAnswer,
    gabaritoCatalogo: catalogAnswer,
    resultado: officialAnswer === catalogAnswer ? "conferido" : "divergente",
  };
});

const expectedNumbers = new Set(exam.questions.map(question => question.number));
const unexpected = questions.filter(question => !expectedNumbers.has(question.numero));
console.log(JSON.stringify({
  banca: "ETEC",
  edicao: edition,
  escopo: "Conferência do gabarito. Enunciado, resolução e selo editorial exigem revisão própria.",
  prova: { url: exam.examUrl, sha256: exam.examSha256 },
  gabarito: { url: exam.answerUrl, sha256: exam.answerSha256 },
  total: rows.length,
  conferidas: rows.filter(row => row.resultado === "conferido").length,
  questoesInesperadas: unexpected.map(question => question.slug),
  questoes: rows,
}, null, 2));

if (unexpected.length || rows.some(row => row.resultado !== "conferido")) {
  process.exitCode = 1;
}
