# Etapa 2 do Gabaru — implementação e operação

Referência em 4 de dezembro de 2026. O ciclo do pacote v6.2 vai da semana 1 à semana 9. O GitHub concentra revisão, integração e histórico. O GitLab serviu de referência para o fluxo.

| Semana | Entrega no repositório | Critério que exige validação externa |
| --- | --- | --- |
| S1 | Favicon Carimbo, metadados das rotas ETEC e do treino, imagem social do guia em 1200 × 630. | Confirmar o snippet indexado e o preview externo do WhatsApp. Verificar as seis rotas no GSC e guardar as métricas de referência. |
| S2 | FAQ visível e dados estruturados no hub, guias municipais, comparativo e consulta de corte. Breadcrumb visível e estruturado nos modelos de prova. | Inspecionar as URLs publicadas. A elegibilidade de FAQ do Google é reservada a sites conhecidos de saúde e governo. |
| S3–S4 | Guia gratuito com catálogo e capítulos estáticos. Book e Chapter descrevem o conteúdo. Capítulos têm três exercícios autorais, fontes oficiais e um CTA do caderno ETEC 2026/2. | Conferir compartilhamento, indexação e evento de clique após ativar a propriedade. |
| S5 | Nove eventos de uso enviados somente após consentimento e com uma propriedade GA4 configurada. | Validar no DebugView. O evento purchase exige integração com pagamento confirmado e deduplicação. Montar o painel com uma semana cheia de coleta real. |
| S6 | Lote da ETEC 2026/2 comprova 50 coincidências de gabarito, por questão, com os hashes dos PDFs oficiais. | Revisar visualmente enunciado, alternativas, figuras e resolução para ampliar a cobertura editorial. |
| S7 | Verificador agregado e páginas de evidência para as 50 respostas. O link na questão exige publicação editorial e coincidência com a resposta atual. | O veredicto desta rodada cobre o gabarito. Um selo editorial geral exige verificação adicional. As fichas de evidência individuais usam noindex e o verificador agregado entra no sitemap e no llms.txt. |
| S8 | Guia com 12 capítulos. Roteiro de mensagens de sete dias abaixo. | Publicar a preferência específica, configurar o remetente, testar o descadastro e enviar o primeiro ciclo para destinatários de teste autorizados. |
| S9 | Links entre guia, hub, comparativo, questões e caderno. Rotina e CSV GSC preservados. | Exportar e comparar as semanas 1 e 9. Em 4/12/2026 o gabarito de 2027/1 estava previsto para 9/12/2026. Atualizar o acervo quando o CPS publicar os documentos. |

## Medição no Google

- Use a propriedade de produção e configure `NEXT_PUBLIC_GA4_ID` somente após validar o fluxo. Desative a medição aprimorada automática no fluxo GA4 antes de ativar esta coleta. As chamadas da aplicação usam nomes e parâmetros sem e-mail, dados de conta ou parâmetros de URL. A revogação interrompe o envio da aplicação.
- Foram instrumentados `view_prova`, `begin_simulado`, `complete_simulado`, `view_planos`, `begin_checkout`, `click_cta_livro`, `click_verificado`, `view_comparativo` e `use_calculadora`. O relatório de funil usa prova, início e término do simulado, planos e checkout. Acrescente receita depois de instrumentar a confirmação de compra.
- Acompanhe no Search Console `/etec`, `/treino`, `/provas/etec/2026-2`, `/nota-de-corte/etec`, `/quanto-custa-cursinho-etec` e `/guia-etec`. Use o [procedimento GSC](gsc/README.md), compare períodos completos com os mesmos filtros e mantenha as linhas ilustrativas fora dos resultados.
- Documentação oficial sobre [Consent Mode](https://developers.google.com/tag-platform/security/guides/consent?consentmode=basic), [FAQ](https://developers.google.com/search/blog/2023/08/howto-faq-changes) e [calendário do Vestibulinho](https://vestibulinho.etec.sp.gov.br/duvidas-frequentes/).

## Sequência de estudo por e-mail

O consentimento atual cobre um aviso de lançamento. A série precisa de uma preferência própria, com confirmação da inscrição e opção de descadastro em todas as mensagens. Agende só após um teste de envio, cancelamento e retomada com um remetente confirmado. Antes de cada entrega, confira se a preferência está ativa. Registre cada dia por inscrição para evitar duplicidade em caso de nova tentativa.

| Dia | Assunto | Corpo e destino |
| --- | --- | --- |
| 1 | Comece pela prova da ETEC | Reserve um período de estudo. Resolva o primeiro bloco e anote onde precisou reler. [Caderno ETEC 2026/2](https://gabaru.com.br/provas/etec/2026-2). |
| 2 | Encontre a pista certa no texto | Releia duas questões de interpretação. Sublinhe a passagem que sustenta cada alternativa escolhida. [Interpretação de texto](https://gabaru.com.br/guia-etec/interpretacao-de-texto). |
| 3 | Confira a base da porcentagem | Refazer um cálculo ajuda a descobrir se o erro estava no valor de referência. Compare os exemplos antes de voltar ao caderno. [Matemática essencial](https://gabaru.com.br/guia-etec/matematica-essencial). |
| 4 | Leia a escala antes do gráfico | Escolha um gráfico do caderno. Identifique eixos e unidades, depois escreva a relação em uma frase. [Física](https://gabaru.com.br/guia-etec/fisica). |
| 5 | Tire uma dúvida de nota de corte | Escolha unidade, curso e turno. Veja de qual edição veio a referência e use a demanda para entender a concorrência. [Consulta ETEC](https://gabaru.com.br/nota-de-corte/etec). |
| 6 | Planeje as passagens da prova | Reserve tempo para o cartão e defina quando voltar aos itens que exigem mais tempo. [Estratégia de prova](https://gabaru.com.br/guia-etec/estrategia-de-prova). |
| 7 | Use seus erros na próxima revisão | Compare suas tentativas. Transforme o erro mais recorrente em uma atividade para a próxima semana. [Simulados e revisão](https://gabaru.com.br/guia-etec/simulados-e-revisao). |

## Verificação editorial

Execute `node scripts/conferir-gabarito-etec.mjs 2026-2` com os PDFs preparados. A saída deve corresponder a `src/data/verificacao-etec-2026-2.json`. Se um hash ou uma resposta divergir, investigue a fonte e a edição antes de atualizar a evidência. A ficha por questão remete ao documento oficial.

Os preços do comparativo foram consultados em 4/12/2026. Reabra as fontes semanalmente e altere a data exibida depois da conferência.
