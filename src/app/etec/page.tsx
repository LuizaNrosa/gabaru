import Link from "next/link";
import { JsonLd } from "@/components/json-ld";
import { PreparacaoLink } from "@/components/preparacao-link";
import { ETEC_ACCESS_PLANS, ETEC_DISCOUNTS, ETEC_PLAN_INCLUDES, formatBRL } from "@/lib/billing/etec-pricing";
import { CONTAINER, PageHero } from "@/components/ui";
import { metaPagina } from "@/lib/seo";
import { schemaGraph } from "@/lib/seo/schema-graph";
import exams from "@/data/etec-exams.json";

const examSource = "https://vestibulinho.etec.sp.gov.br/duvidas-frequentes/?c=17";
const questions = [
  {
    question: "Quando é a prova do Vestibulinho ETEC 2027/1?",
    answer: "A prova do primeiro semestre de 2027 está marcada para domingo, 6 de dezembro de 2026. O exame começa às 13h30 e tem duração de quatro horas. Confira o local e as orientações de chegada no portal do Vestibulinho.",
  },
  {
    question: "Quantas questões tem a prova da ETEC?",
    answer: "Na edição 2027/1, o exame para ingresso no Ensino Médio ou no primeiro módulo do Ensino Técnico tem 50 questões objetivas. A prova de Especialização Técnica tem 30 questões.",
  },
  {
    question: "Existe uma nota de corte única para a ETEC?",
    answer: "A referência depende da unidade, do curso, do turno e da edição. Na consulta do Gabaru, a demanda mostra a concorrência por vaga. O corte histórico aparece quando existe uma lista oficial conferida para a combinação.",
  },
  {
    question: "Onde posso resolver provas anteriores da ETEC?",
    answer: "O acervo do Gabaru reúne cadernos anteriores com gabaritos oficiais. Você pode escolher uma edição, fazer a prova no leitor e usar o gabarito para identificar os temas que precisa revisar.",
  },
];

export const metadata = metaPagina({
  titulo: "Vestibulinho ETEC: provas e preparação gratuita",
  descricao: "Resolva provas anteriores da ETEC, confira o gabarito oficial e consulte nota de corte e demanda por curso.",
  caminho: "/etec",
});

export default function EtecPage() {
  return (
    <main id="conteudo-principal" tabIndex={-1}>
      <JsonLd dados={schemaGraph({
        path: "/etec",
        title: "Vestibulinho ETEC",
        breadcrumbs: [{ name: "Início", path: "/" }, { name: "Vestibulinho ETEC", path: "/etec" }],
        faq: questions,
      })} />
      <PageHero eyebrow="Vestibulinho ETEC" titulo={<>Faça a prova da ETEC. <mark>Prepare-se para a próxima.</mark></>}>
        <p>O acesso de estudo da ETEC reúne provas anteriores no leitor do Gabaru, com marcação de respostas e correção pelo gabarito oficial.</p>
        <div className="gb-actions">
          <Link href="/provas/etec" className="gb-button">Consultar o catálogo de provas</Link>
          <Link href="/nota-de-corte/etec" className="gb-text-link">Consultar nota de corte e demanda</Link>
          <Link href="/guia-etec" className="gb-text-link">Abrir o guia gratuito em 12 capítulos</Link>
          <Link href="/quanto-custa-cursinho-etec" className="gb-text-link">Comparar custos de cursinhos</Link>
        </div>
        <section id="planos-etec" aria-labelledby="planos-etec-titulo" className="mt-6 rounded-lg border border-n2 bg-white/80 p-5">
          <h2 id="planos-etec-titulo" className="text-lg font-bold">
            Acesso Vestibulinho ETEC — 1, 6 ou 12 meses
          </h2>
          <p className="mt-1 text-sm text-n5">
            Direito de acesso pelo período escolhido, com {ETEC_DISCOUNTS.pixPercent}% de desconto no Pix ou{" "}
            {ETEC_DISCOUNTS.cardPercent}% de desconto no cartão de crédito.
          </p>
          <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm font-medium" aria-label="Conteúdo incluído">
            {ETEC_PLAN_INCLUDES.map((item) => (
              <li key={item}>· {item}</li>
            ))}
          </ul>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            {ETEC_ACCESS_PLANS.map((plan) => (
              <article key={plan.id} className="rounded-md border border-n2 bg-white p-4">
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="font-bold">{plan.label}</h3>
                  {plan.badge && <span className="text-xs font-semibold text-n5">{plan.badge}</span>}
                </div>
                <p className="mt-1 text-xs text-n5">Base: {formatBRL(plan.baseMonthlyCents)}/mês</p>
                <dl className="mt-3 space-y-1 text-sm">
                  <div>
                    <dt className="font-semibold">Pix ({ETEC_DISCOUNTS.pixPercent}% OFF)</dt>
                    <dd className="text-n5">
                      {formatBRL(plan.pixTotalCents)}
                      {plan.months > 1 ? ` (${formatBRL(plan.pixMonthlyCents)}/mês)` : ""}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-semibold">Cartão ({ETEC_DISCOUNTS.cardPercent}% OFF)</dt>
                    <dd className="text-n5">
                      {formatBRL(plan.cardTotalCents)}
                      {plan.months > 1 ? ` (${formatBRL(plan.cardMonthlyCents)}/mês)` : ""}
                    </dd>
                  </div>
                </dl>
              </article>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap gap-4 text-sm">
            <Link href="/planos" className="gb-text-link inline-flex min-h-11 items-center font-semibold">
              Escolher plano
            </Link>
            <Link href="/quanto-custa-cursinho-etec" className="gb-text-link inline-flex min-h-11 items-center">
              Comparar com outros cursinhos
            </Link>
          </div>
        </section>
        <p className="gb-footnote">{exams.length} cadernos no catálogo do Gabaru.</p>
      </PageHero>
      <section className={`${CONTAINER} py-6`} aria-labelledby="etec-cidades">
        <h2 id="etec-cidades" className="gb-section-title">ETEC por cidade</h2>
        <ul className="mt-4 flex flex-wrap gap-4">
          <li><Link href="/etec/sao-jose-dos-campos" className="gb-text-link">São José dos Campos</Link></li>
          <li><Link href="/etec/campinas" className="gb-text-link">Campinas</Link></li>
        </ul>
      </section>
      <section className={`${CONTAINER} py-8`} aria-labelledby="etec-duvidas">
        <h2 id="etec-duvidas" className="gb-section-title">Dúvidas sobre o Vestibulinho ETEC</h2>
        <dl className="mt-6 max-w-3xl space-y-6">
          {questions.map(({ question, answer }) => (
            <div key={question}>
              <dt className="font-bold">{question}</dt>
              <dd className="mt-2 text-n5">{answer}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-5">
          <a href={examSource} className="gb-text-link underline">Conferir as orientações oficiais sobre o exame</a>
        </p>
      </section>
      <PreparacaoLink objetivo="etec" />
      <section className={`${CONTAINER} py-10`} aria-labelledby="etec-acompanhamento">
        <div className="rounded-lg border border-n2 bg-gold-soft p-6 sm:p-8">
          <p className="gb-eyebrow">Em preparação</p>
          <h2 id="etec-acompanhamento" className="gb-section-title mt-3">Saiba o que revisar depois da prova.</h2>
          <p className="mt-4 max-w-2xl text-n5">
            Estamos preparando o relatório de acertos e erros por matéria e um espaço para enviar dúvidas a um professor na própria questão.
          </p>
        </div>
      </section>
    </main>
  );
}
