import test from 'node:test';import assert from 'node:assert/strict';
import {getServerSideSitemap,getServerSideSitemapIndex} from 'next-sitemap';
import {partUrls} from '../scripts/lib/catalogo-seo.mjs';
test('next-sitemap serializa campos ISO e índice sem alias duplicado',async()=>{
 const xml=await(await getServerSideSitemap([{loc:'https://gabaru.com.br/questoes/teste',lastmod:'2026-11-17T00:00:00.000Z',changefreq:'monthly',priority:0.8}])).text();
 assert.match(xml,/<lastmod>2026-11-17T00:00:00.000Z<\/lastmod>/);assert.match(xml,/<priority>0.8<\/priority>/);
 const parts=partUrls('questoes',4501);assert.equal(parts.length,3);assert.ok(!parts.some(p=>p.includes('/sitemaps/questoes/1')));
 const index=await(await getServerSideSitemapIndex(parts.map(p=>'https://gabaru.com.br'+p))).text();assert.equal((index.match(/<sitemap>/g)??[]).length,3);
});

test('robots mantém o índice único e protege áreas restritas para os novos agentes',async()=>{
 const {default:config}=await import('../next-sitemap.config.js');
 for(const userAgent of ['Amazonbot','Applebot-Extended']){
  const policy=config.robotsTxtOptions.policies.find(p=>p.userAgent===userAgent);
  assert.ok(policy,userAgent);
  for(const path of ['/api/','/painel','/perfil','/checkout/']) assert.ok(policy.disallow.includes(path),path);
 }
 const robots=await config.robotsTxtOptions.transformRobotsTxt(config,'User-agent: *\nHost: antigo.example\nSitemap: https://antigo.example/sitemap.xml\n');
 assert.doesNotMatch(robots,/^Host:/im);
 assert.deepEqual(robots.match(/^Sitemap:.*$/gm),['Sitemap: https://gabaru.com.br/sitemap.xml']);
});

test('sitemap de livros inclui a amostra pública de Ciências uma única vez', async () => {
 const { readFile } = await import('node:fs/promises');
 const { families } = JSON.parse(await readFile('src/data/seo-publico.json', 'utf8'));
 const path = '/amostras/ciencias/amostra.html';
 assert.equal(Object.values(families).flat().filter(({ loc }) => loc === path).length, 1);
 const sample = families.livros.find(({ loc }) => loc === path);
 assert.ok(sample);
 const html = await readFile('public' + path, 'utf8');
 assert.ok(html.includes('<link rel="canonical" href="https://gabaru.com.br' + path + '">'));
 const xml = await (await getServerSideSitemap([{ ...sample, loc: 'https://gabaru.com.br' + path }])).text();
 assert.ok(xml.includes('<loc>https://gabaru.com.br' + path + '</loc>'));
});
