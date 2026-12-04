# Auditoria aberta do Gabaru — lote 1

Linha de base de 4 de dezembro de 2026. Os testes cobrem o domínio público e deixam os relatórios brutos fora do repositório da aplicação.

## Ferramentas e evidência

- OpenSEO. O repositório [every-app/open-seo](https://github.com/every-app/open-seo/tree/956421868597) orientou o recorte por famílias de página. O crawler executado foi o [alexsilver8/open-seo](https://github.com/alexsilver8/open-seo/tree/27108f406a65), com limite de 45 páginas. O relatório inicial marcou 96% de saúde, três páginas com descrição compartilhada, 13 com menos de 200 palavras e duas provas com `noindex`. A contagem de palavras é uma triagem. As provas marcadas são ETEC 2025/2 e COLUNI 2025. O critério editorial continua controlando a entrada delas no índice.
- GEO. O [GEO Optimizer](https://github.com/Auriti-Labs/geo-optimizer-skill/tree/8c1d632874c2) registrou 71/100 na página inicial, na sua escala de prontidão técnica. A regra do índice de links encontrou zero links Markdown no `llms.txt` anterior. O arquivo novo emite 52 links, incluindo o sitemap e o catálogo detalhado. A pontuação depende da rubrica da ferramenta.
- AEO. O AEO Toolkit mediu 91/100 no total e 82,9/100 na categoria AEO no rastreamento inicial de 18 páginas. A rubrica mede sinais do HTML, indexabilidade e descoberta.
- Acessibilidade. O [axe-core](https://github.com/dequelabs/axe-core) rodou em 26 rotas, com larguras de 320 e 1.440 pixels. O teste de teclado segue a [técnica G1 do W3C](https://github.com/w3c/wcag/blob/2766fae25fc8/techniques/general/G1.html). Sete rotas usam agora um alvo de foco explícito para o atalho de pular navegação, com regressão Playwright sem JavaScript. A [coleção Web Accessibility](https://github.com/collections/web-accessibility) e [Accessibility-Master](https://github.com/Laura-A11y/Accessibility-Master) orientam a escolha de ferramentas para os próximos fluxos.
- Links. O [Linkinator](https://github.com/JustinBeckwith/linkinator) conferiu 692 referências internas e 11 externas com sucesso, incluindo fragmentos na amostra. Cinco verificações de URLs do Centro Paula Souza terminaram sem status HTTP e exigem nova tentativa por outra origem. O rodapé dá acesso direto ao Vestibulinho ETEC e ao guia gratuito.

## Datas no sitemap

A exportação inicial tinha 3.393 URLs com a mesma data do último deploy. O XML agora usa `src/data/editorial/atualizacoes-publicas.json` apenas onde a data da alteração foi conferida no Git. A publicação de 4/12 vem dos PRs #155 e #156. As demais URLs continuam no sitemap, com o campo de data omitido. Registre novas datas nesta lista quando mudar conteúdo que importa para busca.

## Repetição da auditoria

1. Gere o build, inicie o servidor e execute `npm run validar:crawl` com `VERIFY_BASE_URL` apontando para ele. O teste compara o índice e as seis partes com o manifesto, confere acesso a rotas públicas por agentes de busca e valida os links Markdown do `llms.txt`.
2. Execute `npx playwright test atalho-conteudo.spec.ts` no build local. O teste verifica que o atalho recebe o primeiro foco e o transfere ao elemento principal, em desktop e mobile, sem JavaScript.
3. Rode o crawler do OpenSEO com `pnpm crawl https://gabaru.com.br --pages 45 --json` no clone identificado acima. Compare também diretamente as três URLs corrigidas, pois links de navegação podem alterar as páginas que entram na amostra.
4. Para GEO, execute `uvx --from geo-optimizer-skill==4.31.2 geo audit --url https://gabaru.com.br --format json --no-plugins`. Para AEO secundário, use o [AEO Toolkit](https://github.com/Advance-Labs/aeo-toolkit/tree/c8668b0a5eaf) com `--pages 18 --json`. Guarde a versão, o recorte e a data de cada relatório.
5. Compare impressões, cliques, CTR e posição no [Search Console](gsc/README.md) quando houver uma janela pós-publicação completa. O sitemap mede o catálogo de URLs candidatas à indexação. A cobertura do Google requer dados da propriedade. Citações reais por IA e backlinks de terceiros exigem fontes específicas.

A decisão de alterar a política de crawlers de treinamento tem efeito diferente de liberar a descoberta das páginas públicas. Este lote verifica a configuração existente. A leitura por NVDA ou VoiceOver e o teste de fluxos de autenticação com tecnologias assistivas ficam na fila de acessibilidade.
