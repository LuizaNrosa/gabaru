# Estratégia de repositórios para o Gabaru

A prioridade é melhorar a jornada do aluno nas páginas que ele já usa. A ordem é consulta e navegação acessíveis, descoberta do conteúdo, manutenção de código e pilotos editoriais. O projeto já tem Next.js, Playwright, ESLint e geração de sitemaps. As ferramentas abaixo entram na frente em que conseguem medir ou corrigir um problema demonstrável.

| Ordem | Repositórios | Aplicação no Gabaru | Evidência para decidir |
| --- | --- | --- | --- |
| 1. Acessibilidade | [axe-core](https://github.com/dequelabs/axe-core), [Playwright](https://github.com/microsoft/playwright) e [WCAG](https://github.com/w3c/wcag) | Exercitar busca, consulta de cortes e leitura de enunciados em seus estados inicial e interativo. Complementar a automação com teclado, contraste e leitor de tela. | Teste reproduzível, atributo ou elemento afetado e resultado depois da correção. |
| 2. Descoberta | [Lychee](https://github.com/lycheeverse/lychee), [Linkinator](https://github.com/JustinBeckwith/linkinator) e [Google robots.txt](https://github.com/google/robotstxt) | Usar o Lychee em amostras HTTP e manter o Linkinator nos fluxos que já o utilizam. Usar o parser do Google para verificar regras de rastreamento quando mudarem. Conferir conteúdo principal em HTML, canônicos, códigos HTTP e links internos. | Taxa de páginas válidas por família do sitemap, lista de redirecionamentos e páginas de origem. Indexação efetiva requer dados do Search Console. |
| 3. Desempenho e código | [Lighthouse](https://github.com/GoogleChrome/lighthouse) e [Knip](https://github.com/webpro-nl/knip) | Medir home, busca, questão com imagem e consulta de cortes em mobile. Auditar órfãos em mudanças de arquitetura, respeitando rotas dinâmicas e scripts manuais. | Comparação antes e depois para as mesmas rotas e condições. Conferência de consumidores antes de remover código. |
| 4. Didática | [Quarto](https://github.com/quarto-dev/quarto-cli) | Testar um exemplo da apostila de Ciências em HTML e PDF, com tabela, figura, explicação textual e fórmulas. Manter o fluxo editorial atual até conhecer o resultado do piloto. | Fidelidade dos dois formatos, leitura em 320 px, links e tempo de edição comparados com a fonte atual. |
| 5. Vídeo | [Manim Community](https://github.com/ManimCommunity/manim) | Piloto de uma questão com gráfico, usando a mesma solução da página e do material didático. Planejar roteiro e descrição textual antes de animar. | Legendas revisadas, narração coerente com a figura, transcrição pesquisável e tempo de produção. |

Para SEO, AEO e GEO, o conteúdo da página é o ponto de partida. Uma resposta curta deve ter fonte, edição ou data quando aplicável e levar à explicação completa. Dados estruturados devem refletir o conteúdo visível. A presença em um sitemap indica uma URL candidata a descoberta. Visibilidade em buscadores e respostas generativas depende de medições próprias.

## Primeira aplicação

- Na consulta de notas de corte, o seletor referenciava um título ausente. A região agora recebe o nome de um título visível com identificador próprio.
- O atalho da página completa estava dentro do bloco destinado às instituições que ainda não têm ferramenta. A ligação passou para o bloco que exibe as ferramentas disponíveis. O teste de regressão cobre a seleção da Unicamp e o destino do link.
- O teste com Playwright e axe passou em desktop e mobile. Ele verifica o nome da região, o estado inicial do seletor, a escolha pelo teclado e o destino do atalho.

## Linha de base pública

Na medição de 5 de dezembro de 2026, `robots.txt` apontou para o índice de sitemaps. Os seis sitemaps filhos responderam HTTP 200 e declararam 3.393 entradas no total. Foram verificadas a primeira, a intermediária e a última URL de cada arquivo. As 18 responderam HTTP 200, tinham canônico próprio e não apresentaram `noindex` no HTML examinado.

O Lychee analisou cinco páginas de notas de corte, livros e videoaulas. Registrou 345 ocorrências de links, sendo 340 concluídas com sucesso e cinco excluídas. Seguiu 62 redirecionamentos e registrou zero erros e zero timeouts. O resultado vale para a amostra e o momento da consulta.
