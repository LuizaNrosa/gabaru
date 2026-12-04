# Auditoria editorial Gabaru · Ciências da Natureza

## Decisão de abertura

Ciências reúne 163 de 490 itens (33,3%) na classificação por assunto principal do repositório para as dez edições do recorte. Biologia tem 72, Física 52 e Química 39. História e Geografia somam 86. Isso sustenta a prioridade de Ciências entre os volumes pendentes.

O código BI03, que agrupa saúde, alimentação, doenças e prevenção, tem 20 itens em nove edições. O capítulo abre pelo recorte **saúde, transmissão e prevenção**, com nutrição prevista para um capítulo próprio. Os 20 itens medem o grupo amplo. A seleção de quatro questões para o capítulo foi conferida diretamente no caderno e no gabarito da respectiva edição.

## Cruzamento de provas e respostas

| Edição | Itens | Ciências | BI03 | Gabarito consultado |
|---|---:|---:|---:|---|
| 2020/1 | 50 | 19 | 2 | Retificado |
| 2022/2 | 50 | 11 | 2 | Publicado |
| 2023/1 | 40 | 15 | 1 | Publicado |
| 2023/2 | 50 | 14 | 0 | Publicado |
| 2024/1 | 50 | 13 | 1 | Publicado |
| 2024/2 | 50 | 22 | 4 | Retificado |
| 2025/1 | 50 | 17 | 2 | Publicado |
| 2025/2 | 50 | 11 | 3 | Publicado, bloco de ingresso de 50 questões |
| 2026/1 | 50 | 21 | 2 | Publicado |
| 2026/2 | 50 | 20 | 3 | Publicado |
| **Total** | **490** | **163** | **20** | **489 alternativas e 1 anulação** |

A identificação por edição e número cruza os dez TXT em `provas-oficiais`, o catálogo e a classificação prévia do repositório (commit `ba855235`) e os PDFs dos gabaritos. A matriz registra as duas respostas, a versão consultada, a página catalogada e os links. As 490 entradas coincidem com os PDFs lidos. A questão 23 de 2020/1 consta como anulada e está fora da classificação por assunto. A questão 25 de 2024/2 tem a letra B marcada como retificada no PDF. Os códigos temáticos e as páginas dos demais itens foram herdados do catálogo e ainda admitem revisão individual. A série descreve este recorte histórico.

Fontes: [acervo do Centro Paula Souza](https://www.cps.sp.gov.br/etec/vestibulinho/), [retificação 2020/1](https://bkpsitecpsnew.blob.core.windows.net/uploadsitecps/sites/1/2019/12/gab-vestibulinho-1o-sem-2020-retificado.pdf) e [retificação 2024/2](https://bkpsitecpsnew.blob.core.windows.net/uploadsitecps/sites/1/2024/06/GABARITO-RETIFICADO-VESTIBULINHO-2o-SEMESTRE-2024.pdf).

## O que cada material oferece

| Material | Evidência localizada | Decisão editorial |
|---|---|---|
| Material bruto autoral Gabaru, 366 páginas de PDF | Sumário de Ciências na p. 2 do PDF, separador na p. 257. Tratamento de água, IST, contracepção e corpo humano no sumário, com paginação impressa 369, 379, 383 e 389. | Reaproveitar a seleção de conteúdos e reescrever a explicação para o 9º ano. Atualizar DST para IST. Conferir créditos de figuras, textos citados e exercícios já encontrados dentro do material. |
| Pré-IF Popular 2024, 395 páginas | Bloco Saúde e Saneamento nas pp. 106–113 do PDF e gabarito na p. 132. | Referência para variar o tipo de exercício, como interpretação de situações de saneamento e identificação de vetores. Questões de IF ficam fora da contagem ETEC. |
| Apostila Estratégica Pré-IF, 14 páginas | Planejamento na p. 2 e recorte de incidência de Português na p. 4 do PDF. | Referência para orientar o aluno e compactar o estudo. Os percentuais da referência pertencem à amostra dela. |
| Gabaru Português e Matemática | Português completo com 237 páginas e capítulo de 26 páginas. A cópia de Matemática localizada em `Downloads\matematica final` tem 454 páginas e traz a sequência didática no guia rápido. | Manter abertura com situação do cotidiano, intertítulos em forma de pergunta, armadilhas, exemplos, prática e revisão. A cópia de Matemática usada difere da edição de 424 páginas descrita inicialmente. |
| Repositório e identidade visual Gabaru | JSON de Ciências com 13 unidades, gerador HTML → PDF existente, SVG fornecido pelo usuário e identidade observada no PDF de Português. | Aproveitar a pauta existente e a linguagem visual. Na revisão de diagramação, o capítulo passou a seguir a edição de Matemática de 424 páginas enviada pelo usuário, com fundo marfim, acentos vermelhos, tipografia Archivo e Inter e quatro partes numeradas. O PDF inclui tags, marcadores de navegação e links. |

O caminho citado para `Relatorio-Auditoria.md` e para os Markdown de Português v2 continua sem confirmação. A auditoria de cobertura de Português encontrada no Git é uma peça diferente. [Repositório Gabaru](https://github.com/LuizaNrosa/gabaru).

Referências técnicas para o capítulo: [malária, Ministério da Saúde](https://www.gov.br/saude/pt-br/assuntos/saude-de-a-a-z/m/malaria), [guia de doenças infecciosas e parasitárias, Ministério da Saúde](https://www.gov.br/saude/pt-br/centrais-de-conteudo/publicacoes/svsa/doencas-diarreicas-agudas/doencas-infecciosas-e-parasitarias_-guia-de-bolso.pdf/%40%40download/file) e [informe sobre teníase e cisticercose](https://www.saude.ms.gov.br/wp-content/uploads/2026/04/Informe-Tecnico-em-Saude-Unica_Teniase.pdf).

## Roteiro de produção do volume

A ordem abaixo é editorial. Ela parte do acervo de Ciências e permite reaproveitar partes do livro bruto. A prioridade temática de cada capítulo deve ser aferida na matriz antes da redação.

| Cap. | Pergunta do aluno | Base a cruzar |
|---|---|---|
| 1 | Como o corpo se protege de doenças? | BI03, IST e saneamento. Capítulo redigido. |
| 2 | O que acontece com a comida depois que a gente come? | BI02 e BI03, sistemas do corpo e nutrição. |
| 3 | Como as células formam o corpo? | Citologia e organização dos seres vivos, Pré-IF Popular como apoio. |
| 4 | Para onde vai a energia numa cadeia alimentar? | Relações ecológicas e níveis em ecologia no bruto. |
| 5 | Como preservar um ecossistema? | Sustentabilidade, reciclagem e biodiversidade. |
| 6 | Por que filhos se parecem com os pais? | Reprodução, hereditariedade, evolução e diversidade. |
| 7 | Como calcular a velocidade e entender uma força? | Velocidade média, Newton e pressão. |
| 8 | O que muda entre calor e temperatura? | Temperatura, calor e mudanças de estado. |
| 9 | Como funciona um circuito e para onde vai a energia? | Circuitos elétricos e fontes de energia. |
| 10 | Como o som e a luz chegam até nós? | Ondas, som, luz e astronomia no conteúdo do repositório. |
| 11 | Como ler a tabela periódica e uma fórmula química? | Elementos, íons e fórmulas. |
| 12 | Como separar uma mistura e reconhecer uma reação? | Substâncias, tratamento de água e transformações da matéria. |
| 13 | Como atmosfera, clima e solo se relacionam? | Conteúdos do repositório e questões interdisciplinares do acervo. |

Cada capítulo segue a estrutura do capítulo 1. A produção registra a edição, a questão e a versão do gabarito na matriz, redige a solução em palavras próprias e distribui as letras dos exercícios novos. O texto do aluno e a matriz são arquivos independentes.
