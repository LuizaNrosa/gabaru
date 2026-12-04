import fs from 'node:fs';
const m=JSON.parse(fs.readFileSync('src/data/seo-publico.json','utf8'));
const catalog=JSON.parse(fs.readFileSync('src/data/catalogo-v2.json','utf8'));
const questions=new Map(catalog.questoes.map(q=>['/questoes/'+q.slug,q]));
const intro = `# Gabaru

> Plataforma brasileira de estudo com provas anteriores, gabaritos oficiais, questões, guias e ferramentas de nota de corte.

Origem canônica: ${m.origin}. Autoria e curadoria: Luiza Nascimento Rosa.

`;
const guide = JSON.parse(fs.readFileSync('src/data/guia-etec.json', 'utf8'));
const titles = new Map([
  ['/','Página inicial'], ['/etec','Vestibulinho ETEC'], ['/enem','Provas e questões do ENEM'],
  ['/vestibulinho','Vestibulinhos por banca'], ['/vestibulares','Vestibulares por banca'],
  ['/provas','Acervo de provas anteriores'], ['/questoes','Banco de questões'], ['/livros','Livros e apostilas'],
  ['/guia-etec','Guia gratuito do Vestibulinho ETEC'], ['/verificador','Conferência de gabaritos oficiais'],
  ['/nota-de-corte','Consulta de notas de corte'], ['/nota-de-corte/etec','Nota de corte da ETEC'],
  ['/quanto-custa-cursinho-etec','Preços de cursinhos para a ETEC'],
  ['/etec/campinas','ETEC em Campinas'], ['/etec/sao-jose-dos-campos','ETEC em São José dos Campos'],
  ...guide.map(chapter => ['/guia-etec/' + chapter.slug, chapter.title]),
]);
const link = path => `- [${titles.get(path) ?? path}](${m.origin}${path})`;
const sections = [
  ['Páginas e ferramentas', m.families.hubs],
  ['Guias de estudo', m.families.livros],
];
const text = sections.map(([name, entries]) => `## ${name}\n\n${entries.map(entry => link(entry.loc)).join('\n')}`).join('\n\n');
fs.writeFileSync('public/llms.txt', intro + text + `\n\n## Optional\n\n- [Catálogo detalhado](${m.origin}/llms-full.txt)\n- [Sitemap XML](${m.origin}/sitemap.xml)\n`);
const editorialDates = JSON.parse(fs.readFileSync('src/data/editorial/atualizacoes-publicas.json', 'utf8'));
let full=intro+'Somente URLs do mesmo catálogo público dos sitemaps. Questões Tier 0 são excluídas; Tier 1 tem texto/alternativas/gabarito oficial conferidos e Tier 2 acrescenta resolução. Não são atribuídos gabaritos ou habilidades ausentes.\n\nO guia gratuito da ETEC tem capítulos públicos. A leitura pessoal das apostilas da biblioteca usa autenticação. Capítulos em preparação aparecem no sumário. Não há download PDF/EPUB autoral.\n\n## Livros\n'+m.books.map(b=>`- ${b.titulo}: ${b.capitulos.length} capítulos no sumário. Capa: ${b.capa??"não cadastrada"}.`).join('\n')+'\n';
for(const [kind,entries] of Object.entries(m.families)){full+='\n## '+kind+'\n';for(const e of entries){const q=questions.get(e.loc);full+=`- ${m.origin}${e.loc}${q?`; ${q.banca.toUpperCase()} ${q.ano}, questão ${q.numero}; ${q.disciplina}; ${q.assunto}; ${q.nivelQualidade}`:''}${editorialDates[e.loc] ? `; atualização ${editorialDates[e.loc]}` : ''}.\n`;}}
fs.writeFileSync('public/llms-full.txt',full);console.log('llms.txt e llms-full.txt sincronizados com seo-publico.json.');
