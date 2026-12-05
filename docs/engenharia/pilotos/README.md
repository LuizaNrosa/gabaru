# Execução da estratégia de repositórios

## 1. Acessibilidade

No IBM Equal Access, a consulta pública registrou uma violação no vínculo de nome da região. A versão corrigida registrou zero violações confirmadas, antes e depois de escolher Unicamp. axe-core não encontrou violações automáticas nesses estados locais. A regressão Playwright passou em desktop e celular. Os sinalizadores automatizados que exigem revisão manual incluem contraste e foco. As varreduras cobrem os estados auditados.

## 2. Descoberta

A produção apresentou 6 sitemaps e 3.393 URLs únicas. As 18 páginas amostradas retornaram HTTP 200, canônica própria e sem noindex. O robots.txt aponta para um índice e declara políticas para Googlebot, Bingbot, OAI-SearchBot e outros agentes. A amostra foi incluída no sitemap de livros, com URL canônica e link na biblioteca.

Lychee encontrou 83 sucessos em 95 referências do inventário técnico, com 50 redirecionamentos seguidos, 7 erros e 5 timeouts. Cinco dos erros apontam para endpoints de pagamento fora da navegação de estudo. Os dois externos restantes são bloqueio automatizado da Vunesp e certificado TLS do IFAM. Os cinco timeouts ocorreram em páginas do Centro Paula Souza. Esses resultados são do instante da medição. A leitura do sitemap mede a capacidade de descoberta. Indexação efetiva, tráfego e presença em respostas de IA dependem de dados dos mecanismos de busca.

## 3. Desempenho e código

Lighthouse, perfil móvel simulado, três execuções na produção por URL. Mediana de LCP de 0,912 s na consulta e 0,914 s na questão do ENEM. Mediana de TBT de 54 ms e 72 ms, respectivamente. Acessibilidade e SEO ficaram em 100 nas seis execuções. As medições fornecem uma referência de laboratório para depois do deploy.

Knip, com o mesmo escopo de análise, passou de 12 para 1 arquivo apontado. Foram removidos 11 arquivos sem chamadores. Os scripts de demanda passaram a usar um parser CSV comum, e os tipos compartilhados de questões foram separados da implementação. O arquivo remanescente é src/data/enem-matriz.ts. Ele fica disponível para a revisão editorial do material do ENEM.

## 4. Didática

O piloto usa o gráfico da apostila de Ciências, Lote 17. A amostra ensina a ler os eixos, distinguir posição, distância e deslocamento e calcular rapidez média e velocidade média. Foi compilada em Quarto 1.11.9, com PDF pelo Typst. O PDF tem duas páginas, texto pesquisável, idioma pt-BR e árvore de estrutura. O HTML foi verificado em 320 px, com texto alternativo, tabela e zero violações automáticas pelo axe-core.

Para gerar novamente, execute na pasta de fontes:

```sh
quarto render amostra.qmd --to html
quarto render amostra.qmd --to typst
```

## 5. Vídeo

A questão ENEM 2025, segundo dia, nº 167, ganhou uma resolução em Manim Community 0.22.1. O MP4 tem 18,5 s, 1280 × 720 e 30 quadros por segundo. O player fica junto da resolução, com controles, texto na tela e transcrição. A animação entra recolhida para o aluno poder tentar resolver antes de ver a resposta.

Para gerar novamente:

```sh
manim -qm tarifa.py GabaruTarifa
```
