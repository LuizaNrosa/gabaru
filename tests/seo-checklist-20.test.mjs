import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('SEO checklist 20 itens: Organization e Person possuem sameAs, logo e contato', () => {
  const graph = readFileSync('src/lib/seo/schema-graph.ts', 'utf8');
  const seo = readFileSync('src/lib/seo.ts', 'utf8');
  assert.match(graph, /sameAs:\s*\['https:\/\/github\.com\/LuizaNrosa\/gabaru'\]/);
  assert.match(graph, /logo:\s*`\$\{ORIGIN\}\/marca\/gabaru-logo-512\.png`/);
  assert.match(graph, /email:\s*'meugabaru@gmail\.com'/);
  assert.match(graph, /url:\s*`\$\{ORIGIN\}\/sobre#criadores`/);
  assert.match(seo, /sameAs:\s*\["https:\/\/github\.com\/LuizaNrosa\/gabaru"\]/);
  assert.match(seo, /email:\s*"meugabaru@gmail\.com"/);
});

test('SEO checklist 20 itens: bio de autoria clara e linkagem interna sem texto de construção', () => {
  const byline = readFileSync('src/components/editorial-byline.tsx', 'utf8');
  const footer = readFileSync('src/components/site-footer.tsx', 'utf8');
  assert.match(byline, /\/sobre#criadores/);
  assert.match(byline, /Luiza Nascimento Rosa/);
  assert.doesNotMatch(footer, /Plataforma em construção/);
  assert.match(footer, /href="\/provas\/etec"/);
  assert.match(footer, /href="\/apostilas\/matematica-etec"/);
});

test('SEO checklist 20 itens: sem noindex global esquecido e redirects diretos 301', () => {
  const envSrc = readFileSync('src/env.mjs', 'utf8');
  const nextCfg = readFileSync('next.config.ts', 'utf8');
  assert.match(envSrc, /NEXT_PUBLIC_INDEXAR:z\.enum\(\['0','1'\]\)\.default\('1'\)/);
  assert.match(nextCfg, /statusCode:\s*301/);
});

test('Netlify deploy: netlify.toml configurado e bots raspadores bloqueados no robots.txt', () => {
  const toml = readFileSync('netlify.toml', 'utf8');
  const sitemapCfg = readFileSync('next-sitemap.config.js', 'utf8');
  assert.match(toml, /command\s*=\s*"npm run build"/);
  assert.match(toml, /publish\s*=\s*"\.next"/);
  assert.match(sitemapCfg, /Googlebot/);
  assert.match(sitemapCfg, /OAI-SearchBot/);
  assert.match(sitemapCfg, /PerplexityBot/);
  assert.match(sitemapCfg, /GPTBot/);
  assert.match(sitemapCfg, /Bytespider/);
  assert.match(sitemapCfg, /CCBot/);
  assert.match(sitemapCfg, /disallow:\s*\['\/'/);
});
