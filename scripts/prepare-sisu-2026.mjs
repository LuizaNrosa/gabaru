#!/usr/bin/env node
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');

const CORTES_CSV = process.env.SISU_CORTES_CSV ?? 'C:/Users/felip/Downloads/sisu-2026-notas-de-corte.csv';
const VAGAS_CSV = process.env.SISU_VAGAS_CSV ?? 'C:/Users/felip/Downloads/sisu-2026-vagas-ofertadas.csv';
const OUT_DIR = resolve(ROOT, 'public/dados/sisu-2026');
const IES_DIR = resolve(OUT_DIR, 'ies');

function parseCsvRecords(text) {
  const records = [];
  let row = [];
  let field = '';
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text.charCodeAt(i);
    if (inQuotes) {
      if (ch === 34) {
        if (text.charCodeAt(i + 1) === 34) {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += text[i];
      }
    } else if (ch === 34) {
      inQuotes = true;
    } else if (ch === 44) {
      row.push(field);
      field = '';
    } else if (ch === 13) {
      if (text.charCodeAt(i + 1) === 10) i++;
      row.push(field);
      if (row.length > 1 || row[0] !== '') records.push(row);
      row = [];
      field = '';
    } else if (ch === 10) {
      row.push(field);
      if (row.length > 1 || row[0] !== '') records.push(row);
      row = [];
      field = '';
    } else {
      field += text[i];
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    if (row.length > 1 || row[0] !== '') records.push(row);
  }
  return records;
}

function toNum(v) {
  if (v === undefined || v === null) return null;
  const clean = String(v).trim().replace(',', '.');
  if (!clean) return null;
  const n = Number(clean);
  return Number.isFinite(n) ? n : null;
}

function toPosCorte(v) {
  const n = toNum(v);
  return n !== null && n > 0 ? Math.round(n * 100) / 100 : null;
}

function toInt(v) {
  const n = toNum(v);
  return n !== null && n >= 0 ? Math.trunc(n) : 0;
}

function colIndex(header) {
  const map = new Map();
  header.forEach((h, i) => map.set(h.trim().replace(/^\uFEFF/, ''), i));
  return (name) => {
    const idx = map.get(name);
    if (idx === undefined) throw new Error(`Missing CSV column: ${name}`);
    return idx;
  };
}

console.log(`Lendo vagas ofertadas: ${VAGAS_CSV}`);
const vagasRecords = parseCsvRecords(readFileSync(VAGAS_CSV, 'utf8'));
const vIdx = colIndex(vagasRecords[0]);
const vCol = {
  coIes: vIdx('CO_IES'),
  coCurso: vIdx('CO_IES_CURSO'),
  tpCota: vIdx('TP_COTA'),
  pesoRed: vIdx('PESO_REDACAO'),
  minRed: vIdx('NOTA_MINIMA_REDACAO'),
  pesoLin: vIdx('PESO_LINGUAGENS'),
  minLin: vIdx('NOTA_MINIMA_LINGUAGENS'),
  pesoMat: vIdx('PESO_MATEMATICA'),
  minMat: vIdx('NOTA_MINIMA_MATEMATICA'),
  pesoHum: vIdx('PESO_CIENCIAS_HUMANAS'),
  minHum: vIdx('NOTA_MINIMA_CIENCIAS_HUMANAS'),
  pesoNat: vIdx('PESO_CIENCIAS_NATUREZA'),
  minNat: vIdx('NOTA_MINIMA_CIENCIAS_NATUREZA'),
  minMedia: vIdx('NU_MEDIA_MINIMA_ENEM'),
};

const regraExata = new Map();
const regraCurso = new Map();
for (let i = 1; i < vagasRecords.length; i++) {
  const r = vagasRecords[i];
  const coIes = (r[vCol.coIes] ?? '').trim();
  const coCurso = (r[vCol.coCurso] ?? '').trim();
  const tpCota = (r[vCol.tpCota] ?? '').trim();
  if (!coIes || !coCurso) continue;
  const regra = {
    pesos: {
      red: toNum(r[vCol.pesoRed]) ?? 1,
      lin: toNum(r[vCol.pesoLin]) ?? 1,
      mat: toNum(r[vCol.pesoMat]) ?? 1,
      hum: toNum(r[vCol.pesoHum]) ?? 1,
      nat: toNum(r[vCol.pesoNat]) ?? 1,
    },
    minimas: {
      red: toNum(r[vCol.minRed]) ?? 0,
      lin: toNum(r[vCol.minLin]) ?? 0,
      mat: toNum(r[vCol.minMat]) ?? 0,
      hum: toNum(r[vCol.minHum]) ?? 0,
      nat: toNum(r[vCol.minNat]) ?? 0,
      media: toNum(r[vCol.minMedia]) ?? 0,
    },
  };
  const cursoKey = `${coIes}|${coCurso}`;
  if (!regraCurso.has(cursoKey)) regraCurso.set(cursoKey, regra);
  if (tpCota) {
    const exactKey = `${cursoKey}|${tpCota}`;
    if (!regraExata.has(exactKey)) regraExata.set(exactKey, regra);
  }
}

console.log(`Lendo notas de corte: ${CORTES_CSV}`);
const cortesRecords = parseCsvRecords(readFileSync(CORTES_CSV, 'utf8'));
const cIdx = colIndex(cortesRecords[0]);
const cCol = {
  coIes: cIdx('CO_IES'),
  noIes: cIdx('NO_IES'),
  sgIes: cIdx('SG_IES'),
  categoria: cIdx('DS_CATEGORIA_ADM'),
  campus: cIdx('NO_CAMPUS'),
  cidade: cIdx('NO_MUNICIPIO_CAMPUS'),
  uf: cIdx('SG_UF_CAMPUS'),
  coCurso: cIdx('CO_IES_CURSO'),
  noCurso: cIdx('NO_CURSO'),
  grau: cIdx('DS_GRAU'),
  turno: cIdx('DS_TURNO'),
  tpMod: cIdx('TP_MOD_CONCORRENCIA'),
  tipoConc: cIdx('TIPO_CONCORRENCIA'),
  dsMod: cIdx('DS_MOD_CONCORRENCIA'),
  bonus: cIdx('NU_PERCENTUAL_BONUS'),
  vagas: cIdx('QT_VAGAS_CONCORRENCIA'),
  corte: cIdx('NU_NOTACORTE'),
  inscritos: cIdx('QT_INSCRICAO'),
};

const iesMap = new Map();
let totalOfertas = 0;
let totalComCorte = 0;

for (let i = 1; i < cortesRecords.length; i++) {
  const r = cortesRecords[i];
  const id = (r[cCol.coIes] ?? '').trim();
  const cod = (r[cCol.coCurso] ?? '').trim();
  if (!id || !cod) continue;

  const nomeIes = (r[cCol.noIes] ?? '').trim();
  const siglaIes = (r[cCol.sgIes] ?? '').trim() || nomeIes;
  const uf = (r[cCol.uf] ?? '').trim();
  const categoria = (r[cCol.categoria] ?? '').trim();
  const campus = (r[cCol.campus] ?? '').trim();
  const cidade = (r[cCol.cidade] ?? '').trim();
  const nomeCurso = (r[cCol.noCurso] ?? '').trim();
  const grau = (r[cCol.grau] ?? '').trim();
  const turno = (r[cCol.turno] ?? '').trim();
  const tipo = (r[cCol.tpMod] ?? '').trim();
  const mod = (r[cCol.tipoConc] ?? '').trim();
  const desc = (r[cCol.dsMod] ?? '').trim();
  const bonus = toNum(r[cCol.bonus]) ?? 0;
  const vagas = toInt(r[cCol.vagas]);
  const inscritos = toInt(r[cCol.inscritos]);
  const corte = toPosCorte(r[cCol.corte]);

  totalOfertas++;
  if (corte !== null) totalComCorte++;

  let iesEntry = iesMap.get(id);
  if (!iesEntry) {
    iesEntry = {
      id,
      sigla: siglaIes,
      nome: nomeIes,
      uf,
      categoria,
      descList: [],
      descIndex: new Map(),
      cursosMap: new Map(),
      comCorte: 0,
    };
    iesMap.set(id, iesEntry);
  }
  if (corte !== null) iesEntry.comCorte++;

  let descId = iesEntry.descIndex.get(desc);
  if (descId === undefined) {
    descId = iesEntry.descList.length;
    iesEntry.descList.push(desc);
    iesEntry.descIndex.set(desc, descId);
  }

  const cursoKey = `${cod}|${campus}|${turno}`;
  let cursoEntry = iesEntry.cursosMap.get(cursoKey);
  if (!cursoEntry) {
    const fallbackRegra = regraCurso.get(`${id}|${cod}`) ?? {
      pesos: { red: 1, lin: 1, mat: 1, hum: 1, nat: 1 },
      minimas: { red: 0, lin: 0, mat: 0, hum: 0, nat: 0, media: 0 },
    };
    const exactRegra = regraExata.get(`${id}|${cod}|${mod}`) ?? fallbackRegra;
    cursoEntry = {
      cod,
      nome: nomeCurso,
      grau,
      turno,
      campus,
      cidade,
      pesos: exactRegra.pesos,
      minimas: exactRegra.minimas,
      modalidades: [],
    };
    iesEntry.cursosMap.set(cursoKey, cursoEntry);
  }

  cursoEntry.modalidades.push({
    tipo,
    mod,
    descId,
    bonus,
    vagas,
    inscritos,
    corte,
  });
}

rmSync(OUT_DIR, { recursive: true, force: true });
mkdirSync(IES_DIR, { recursive: true });

const iesResumo = [];
const ufsSet = new Set();
let totalCursos = 0;

for (const ies of iesMap.values()) {
  if (ies.uf) ufsSet.add(ies.uf);
  const cursos = [...ies.cursosMap.values()].sort((a, b) =>
    a.nome.localeCompare(b.nome, 'pt-BR') ||
    a.campus.localeCompare(b.campus, 'pt-BR') ||
    a.turno.localeCompare(b.turno, 'pt-BR')
  );
  for (const c of cursos) {
    c.modalidades.sort((a, b) => {
      if (a.mod === 'AC' && b.mod !== 'AC') return -1;
      if (b.mod === 'AC' && a.mod !== 'AC') return 1;
      return a.mod.localeCompare(b.mod, 'pt-BR');
    });
  }
  totalCursos += cursos.length;
  iesResumo.push({
    id: ies.id,
    sigla: ies.sigla,
    nome: ies.nome,
    uf: ies.uf,
    categoria: ies.categoria,
    cursos: cursos.length,
    comCorte: ies.comCorte,
  });
  writeFileSync(
    resolve(IES_DIR, `${ies.id}.json`),
    JSON.stringify({
      id: ies.id,
      sigla: ies.sigla,
      nome: ies.nome,
      uf: ies.uf,
      categoria: ies.categoria,
      descricoes: ies.descList,
      cursos,
    }),
    'utf8'
  );
}

iesResumo.sort((a, b) =>
  a.uf.localeCompare(b.uf, 'pt-BR') || a.sigla.localeCompare(b.sigla, 'pt-BR') || a.nome.localeCompare(b.nome, 'pt-BR')
);

const ufs = [...ufsSet].sort((a, b) => a.localeCompare(b, 'pt-BR'));
writeFileSync(
  resolve(OUT_DIR, 'indice.json'),
  JSON.stringify({
    edicao: '2026',
    chamada: 'regular',
    fontePortal: 'https://acessounico.mec.gov.br/sisu',
    fonteDados: 'https://dadosabertos.mec.gov.br/sisu',
    dataColeta: '2026-12-09',
    totalIes: iesResumo.length,
    totalUfs: ufs.length,
    totalCursos,
    totalOfertas,
    totalComCorte,
    ufs,
    ies: iesResumo,
  }),
  'utf8'
);

console.log(
  JSON.stringify({
    totalIes: iesResumo.length,
    totalUfs: ufs.length,
    totalCursos,
    totalOfertas,
    totalComCorte,
  })
);
