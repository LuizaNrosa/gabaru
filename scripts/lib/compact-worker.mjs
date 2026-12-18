import acorn from 'next/dist/compiled/acorn/acorn.js';
import {gzipSync} from 'node:zlib';

// Only share immutable string literals. Each JSON.parse still returns its own objects.
export function compactWorker(source) {
  const literals = new Map();
  const prefix = '__gabaruWorkerJson_';
  if (source.includes(prefix)) return source;
  const tokens = acorn.tokenizer(source, { ecmaVersion: 'latest', sourceType: 'module' });
  const last = [];
  for (const token of tokens) {
    if (token.type.label === 'string' && token.end - token.start >= 8192 &&
        last.map(t => source.slice(t.start,t.end)).join('') === 'JSON.parse(') {
      const raw = source.slice(token.start,token.end);
      const offsets = literals.get(raw) ?? [];
      offsets.push(token.start);
      literals.set(raw, offsets);
    }
    last.push(token);
    if (last.length > 4) last.shift();
  }
  const replacements = [], declarations = [];
  for (const [raw, offsets] of literals) {
    if (offsets.length < 2) continue;
    const name = prefix + declarations.length;
    declarations.push('const '+name+'='+raw+';');
    for (const start of offsets) replacements.push({start,end:start+raw.length,name});
  }
  if (!replacements.length) return source;
  const parts = [...declarations, '\n'];
  let cursor = 0;
  for (const {start,end,name} of replacements.sort((a,b)=>a.start-b.start)) {
    parts.push(source.slice(cursor,start),name);
    cursor = end;
  }
  parts.push(source.slice(cursor));
  const result=parts.join('');
  const saved=gzipSync(source).length-gzipSync(result).length;
  console.log('Worker: redução gzip de', saved, 'bytes em', declarations.length, 'textos repetidos');
  return saved > 0 ? result : source;
}

