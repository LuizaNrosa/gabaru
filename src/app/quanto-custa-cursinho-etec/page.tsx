import { PageFaq } from "@/components/page-faq";
import Link from "next/link";
import { JsonLd } from "@/components/json-ld";
import { CONTAINER, PageHero } from "@/components/ui";
import { metaPagina } from "@/lib/seo";
import { schemaGraph } from "@/lib/seo/schema-graph";

const path = "/quanto-custa-cursinho-etec";
const title = "Quanto custa cursinho para a ETEC?";
const description = "Compare preços publicados, modalidades e condições de cursinhos para a ETEC e veja como começar com provas e treino gratuitos.";
const checkedAt = "2026-12-04";

const options = [
  {
    name: "Instituto Sol — Programa Aurora",
    cost: "Gratuito",
    conditions: "Programa social com processo seletivo. Consulte as condições da edição.",
    source: "https://www.institutosol.org.br/",
  },
  {
    name: "AprovaETEC — Método APROVA",
    cost: "R$ 47,00 em pagamento único",
    conditions: "Curso online com acesso imediato e garantia anunciada de sete dias.",
    source: "https://aprovaetec.com.br/",
  },
  {
    name: "Passaporte ETEC",
    cost: "R$ 115,10 à vista no Pix ou R$ 142,80 no total em 12× de R$ 11,90",
    conditions: "Acesso por um ano a videoaulas, materiais e simulados.",
    source: "https://passaporteetec.com.br/",
  },
  {
    name: "Aprova ETEC — Aprova Cursinho",
    cost: "Não publicado na página consultada",
    conditions: "Curso online com aulas ao vivo. A escola encaminha a inscrição pelo WhatsApp.",
    source: "https://aprovacursinho.com/",
  },
];

export const metadata = metaPagina({ titulo: title, descricao: description, caminho: path });

export default function CustoCursinhoEtecPage() {
  return (
    <main id="conteudo-principal" tabIndex={-1}>
      <JsonLd dados={schemaGraph({
        path,
        title,
        breadcrumbs: [
          { name: "Início", path: "/" },
          { name: "Vestibulinho ETEC", path: "/etec" },
          { name: "Quanto custa um cursinho", path },
        ],
      })} />
      <PageHero eyebrow="Vestibulinho ETEC" titulo={title}>
        <p>Há programas gratuitos e cursos pagos. Compare o custo total, o formato das aulas e o tipo de acompanhamento antes de escolher.</p>
      </PageHero>
      <section className={`${CONTAINER} py-8`} aria-labelledby="custos-titulo">
        <h2 id="custos-titulo" className="gb-section-title">Preços e condições publicados</h2>
        <p className="mt-3 max-w-2xl text-n5">
          Consulta às páginas dos preparatórios em <time dateTime={checkedAt}>4 de dezembro de 2026</time>.
          As condições podem mudar. Confirme o valor final, a duração do acesso e as regras de cancelamento na fonte.
        </p>
        <div className="mt-6 overflow-x-auto rounded-lg border border-n2" role="region" aria-label="Tabela comparativa de custos" tabIndex={0}>
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <caption className="sr-only">Amostra de cursos para o Vestibulinho ETEC com preço, condições e fonte</caption>
            <thead className="bg-n1">
              <tr>{["Preparatório", "Preço anunciado", "Formato e condições", "Fonte"].map(label =>
                <th key={label} scope="col" className="p-4">{label}</th>,
              )}</tr>
            </thead>
            <tbody>
              {options.map(option => (
                <tr key={option.name} className="border-t border-n2 align-top">
                  <th scope="row" className="p-4">{option.name}</th>
                  <td className="p-4">{option.cost}</td>
                  <td className="p-4">{option.conditions}</td>
                  <td className="p-4"><a className="gb-text-link underline" href={option.source}>Página de {option.name}</a></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <section className={`${CONTAINER} pb-12`} aria-labelledby="estudar-titulo">
        <h2 id="estudar-titulo" className="gb-section-title">Como começar de graça</h2>
        <p className="mt-3 max-w-2xl text-n5">Resolva uma prova anterior, confira o gabarito e anote os temas em que errou. Se você precisa de horários fixos, aulas ao vivo ou acompanhamento, considere esses serviços ao comparar os cursinhos.</p>
        <div className="gb-actions">
          <Link href="/etec#planos-etec" className="gb-text-link">Ver planos Gabaru ETEC (1, 6 e 12 meses)</Link>
          <Link href="/provas/etec" className="gb-button">Consultar provas da ETEC</Link>
          <Link href="/nota-de-corte/etec" className="gb-text-link">Consultar notas de corte</Link>
        </div>
      </section>
      <div className={CONTAINER + " pb-10"}>
        <PageFaq items={[
          { pergunta: "Vale a pena pagar por um cursinho para a ETEC?", resposta: "Faça um caderno oficial e identifique seus erros antes de decidir. Um curso pode ajudar se você precisa de aulas ao vivo, rotina e correção com orientação. Compare esse apoio, a duração do acesso e o custo total." },
          { pergunta: "Posso me preparar sem gastar?", resposta: "Comece com uma prova anterior e seu gabarito. Registre os assuntos em que errou e refaça os itens depois de revisar." },
        ]} />
        <p className="mt-5"><Link href="/guia-etec" className="gb-text-link underline">Ler o guia gratuito de preparação</Link></p>
      </div>
    </main>
  );
}
