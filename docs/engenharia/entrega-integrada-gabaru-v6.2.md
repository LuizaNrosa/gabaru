# Gabaru — entrega integrada das etapas 0 a 6

Referência de planejamento: pacote Gabaru v6.2, comparativo de cursinhos e estado do repositório em 4 de dezembro de 2026. As etapas 4 a 6 abaixo detalham verificação bibliográfica, medição e expansão, que o pacote distribui entre o ciclo editorial e o roadmap.

## Parte 1 — O entregável

| Etapa | Entrega e situação | Critério de conclusão |
| --- | --- | --- |
| 0 · Acessibilidade | PR #149 mesclado. Treino com título e alternativa sem JavaScript, contraste de controles, alertas, feedback de cópia e melhorias nas tabelas e leitores. | A amostra de 12 rotas passou na auditoria SSR. O axe passou nas 36 combinações locais. Login e Pix foram testados com serviços simulados. Falta a conferência manual com leitor de tela e a medição pós-deploy. |
| 1 · Fundação técnica | Lotes 1 a 7 mesclados. Rota ETEC, cabeçalhos de APIs e PDFs auxiliares, robots, tokens, rotina GSC e correções do acervo no Windows. As 20 questões do IFSC 2019/2 estão em rascunho, com gabarito conferido e textos-base referenciados. As questões 06 e 16 permanecem anuladas. | Publicar transcrições com proveniência, revisão independente, conferência do gabarito e compatibilidade com o catálogo. A caixa do domínio exige acesso externo. O fluxo do repositório é feito no GitHub. |
| 2 · Descoberta ETEC | PR #150 mesclado com comparativo de preços, guias de Campinas e São José dos Campos, favicon Carimbo e ajuste para distinguir zero de campo vazio na calculadora existente. | As três páginas novas responderam 200 em produção, com canonical, sitemap e llms.txt conferidos. O comparativo inclui a data da consulta e os valores publicados. Os guias apontam para o CPS e o edital, sem projetar vagas ou notas. Rever os preços semanalmente quando o comparativo estiver publicado. |
| 3 · Livro e aprendizagem | Dois rascunhos de capítulos e o roteiro de 12 foram preparados em [Livro 1 ETEC](../acervo-gabaru/editorial/livro-1-etec/README.md). A apostila já existente é a referência de estrutura, acesso e slugs. O piloto IFSC é material de treino em preparação. | Mapear sobreposição, revisar exemplos e incidência, conferir os links de questões, formar cada capítulo com objetivo, teoria, exemplo, checklist e uma ação seguinte. Reservar o capítulo 7 na S8. Manter a publicação condicionada à revisão editorial. |
| 4 · Verificação de fontes | O piloto IFSC registra hash, edição, páginas, letras oficiais e resoluções editoriais. O piloto offline da ETEC 2026/2 confirmou 50 de 50 respostas, com validação dos dois PDFs oficiais por hash. O código do Motor Bibliografia permanece em avaliação. | Validar o contrato e executar lote fechado com fonte oficial por questão. Registrar divergências ou resultados inconclusivos. Um selo público exige fonte localizada, citação conferida e o critério de confiança definido pelo motor. |
| 5 · Medição e qualidade | CSV GSC versionado. O verificador HTTP passa a ler todas as partes do sitemap e a comparar URL e lastmod com o manifesto. O auditor de acessibilidade tem modo estrito. | Medir o comparativo com dados reais, uma mudança por página em cada rodada. Definir eventos GA4 somente depois de confirmar propriedade, consentimento e coleta. Comparar as janelas do plano quando houver tráfego suficiente. |
| 6 · Expansão | Roadmap organizado em guias, biblioteca e aulas acessíveis, autoridade com fontes e só então novas frentes de escala. | Validar demanda e custo operacional antes de publicar novos produtos. Para aulas, exigir transcrição e página estável. Para expansão editorial, usar a mesma revisão, critérios de indexação e verificação das outras etapas. |

### Ordem para continuar

1. Acompanhar as métricas reais das rotas novas e revisar o comparativo com as fontes oficiais mantidas na página.
2. Revisar a transcrição do caderno IFSC 2019/2 e garantir uma alternativa em texto para as questões que dependem dos artigos e das figuras de terceiros.
3. Revisar os dois rascunhos ETEC do pacote contra a apostila e o acervo editorial já existentes, antes de escolher o destino de cada capítulo.
4. Com o comparativo publicado, conferir a primeira janela real do GSC. As linhas de demonstração do CSV ficam identificadas como exemplos.
5. Estender a conferência bibliográfica para enunciados, alternativas e citações antes de habilitar selo ou processamento recorrente.
6. Reavaliar o roadmap pelo retorno medido. As janelas de uma semana, nove semanas e longo prazo do pacote precisam de tempo de observação.

### Ciclo editorial e medição

| Janela | Trabalho | Evidência esperada |
| --- | --- | --- |
| S1 | Conferir favicon e páginas ETEC publicadas. Selecionar as seis URLs para revisar metadados a partir do GSC. | Linha de base por URL e consulta, com os títulos atuais guardados. |
| S2 | Revisar perguntas recorrentes nos hubs e os breadcrumbs das provas. | Respostas visíveis com fontes e marcação consistente com a página. |
| S3–S4 | Revisar capítulos 3–6 do guia, integrar os aprovados ao leitor e preparar a imagem social do livro. | Links para questões existentes, origem de cada item oficial e aprovação editorial. |
| S5 | Avançar nos capítulos 8–9 e definir eventos e funil com a propriedade GA4 correta. | Dicionário de eventos, configuração de consentimento testada e dados reais antes de montar o painel. |
| S6–S7 | Conferir enunciados, alternativas, gabaritos e citações no piloto bibliográfico. | Fontes rastreáveis por questão, divergências registradas e revisão antes de usar selo. |
| S8 | Revisar capítulos 7, 10, 11 e 12 e preparar o fluxo de e-mail com consentimento. | Capítulos aprovados e ciclo demonstrado com destinatários de teste antes de ativação. |
| S9 | Atualizar os cadernos da edição alvo, links internos e dados de comparação. | Comparativo GSC das janelas válidas e decisão por URL baseada em impressões, cliques, CTR e posição. |

A execução das semanas S1–S9 e as validações externas pendentes estão na [entrega e operação da etapa 2](etapa-2-verificacao-e-operacao.md).

## Parte 2 — Mapa de premissas

- A Etapa 0 e o P0 correspondem a 0 e 1. As frentes 2 a 6 separam descoberta, aprendizagem, verificação, medição e expansão.
- A main e seu catálogo publicado orientam rotas e slugs. Novos dados localizam a fonte, a data ou a edição.
- A revisão semanal dos preços é mais conservadora para o comparativo público. Valores sem confirmação ficam como não publicados.
- A proporção de acertos, a demanda e a nota oficial são conceitos distintos. A ferramenta só usa corte quando existe uma lista oficial correspondente.
- Os rascunhos dos anexos e as transcrições parciais seguem fora do índice e do catálogo público até revisão.
- As credenciais, a confirmação humana em leitor de tela e as janelas de medição são dependências reais.

## Parte 3 — Decisões pendentes para amanhã

- Confirmar o provedor e a caixa de destino de contato@gabaru.com.br. O MX consultado era nulo e a zona não estava visível na conexão Cloudflare disponível.
- Exportar a propriedade correta do GSC e confirmar a propriedade GA4, o consentimento e a política de eventos.
- Confirmar a responsabilidade pela revisão independente do IFSC e dos capítulos ETEC. Os exemplos do pacote serão avaliados contra os originais antes de entrar no catálogo.
- Priorizar a expansão de longo prazo com os primeiros resultados. A decisão sobre livro adicional, aulas e monetização depende de demanda e capacidade editorial.

### Evidências técnicas

- Etapa 0 e links públicos: [PR #149](https://github.com/LuizaNrosa/gabaru/pull/149).
- Comparativo, cidades, favicon e consulta: [PR #150](https://github.com/LuizaNrosa/gabaru/pull/150).
- [Piloto IFSC 2019/2](../acervo-gabaru/editorial/ifsc/transcricao-2019-2-piloto.md) e [rotina GSC](gsc/README.md).
- Verificação de rastreamento e piloto IFSC: [PR #151](https://github.com/LuizaNrosa/gabaru/pull/151).
- Conferência offline ETEC e capítulos em revisão: [PR #152](https://github.com/LuizaNrosa/gabaru/pull/152).
- A auditoria do sitemap conferiu 3.378 URLs únicas e 3.208 questões em seis arquivos no build integrado.
