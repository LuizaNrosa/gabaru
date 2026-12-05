import { PageFaq } from "@/components/page-faq";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/json-ld";
import { CONTAINER, PageHero } from "@/components/ui";
import { metaPagina } from "@/lib/seo";
import { schemaGraph } from "@/lib/seo/schema-graph";

const catalogoVestibulinho = "https://vestibulinho.etec.sp.gov.br/unidades-cursos/default.asp";

const cities = [
  {
    slug: "sao-jose-dos-campos",
    name: "São José dos Campos",
    schools: [
      {
        name: "Etec Professora Ilza Nascimento Pintus",
        source: "https://www.cps.sp.gov.br/etecs/etec-profa-ilza-nascimento-pintus/",
        courses: ["Administração", "Automação Industrial", "Desenvolvimento de Sistemas"],
      },
    ],
  },
  {
    slug: "campinas",
    name: "Campinas",
    schools: [
      {
        name: "Etec Bento Quirino",
        source: "https://www.cps.sp.gov.br/etecs/etec-bento-quirino/",
        courses: ["Automação Industrial", "Desenvolvimento de Sistemas", "Mecânica"],
      },
      {
        name: "Etec Conselheiro Antônio Prado",
        source: "https://www.cps.sp.gov.br/etecs/etec-conselheiro-antonio-prado/",
        courses: ["Alimentos", "Meio Ambiente", "Química"],
      },
    ],
  },
];

type Props = { params: Promise<{ cidade: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return cities.map(city => ({ cidade: city.slug }));
}

async function getCity(params: Props["params"]) {
  const { cidade } = await params;
  const city = cities.find(item => item.slug === cidade);
  if (!city) notFound();
  return city;
}

export async function generateMetadata({ params }: Props) {
  const city = await getCity(params);
  return metaPagina({
    titulo: `ETEC em ${city.name}: unidades, cursos e provas`,
    descricao: `Confira as Etecs em ${city.name}, exemplos de cursos na fonte oficial e onde consultar provas anteriores e notas de corte.`,
    caminho: `/etec/${city.slug}`,
  });
}

export default async function EtecCidadePage({ params }: Props) {
  const city = await getCity(params);
  const title = `ETEC em ${city.name}`;
  return (
    <main id="conteudo-principal" tabIndex={-1}>
      <JsonLd dados={schemaGraph({
        path: `/etec/${city.slug}`,
        title,
        breadcrumbs: [
          { name: "Início", path: "/" },
          { name: "Vestibulinho ETEC", path: "/etec" },
          { name: city.name, path: `/etec/${city.slug}` },
        ],
      })} />
      <PageHero eyebrow="Vestibulinho ETEC" titulo={title}>
        <p>Conheça as unidades do Centro Paula Souza na cidade e confira como consultar as ofertas da sua edição e se preparar para a prova.</p>
      </PageHero>
      <section className={`${CONTAINER} py-8`} aria-labelledby="unidades-titulo">
        <h2 id="unidades-titulo" className="gb-section-title">Unidades e exemplos de cursos</h2>
        <p className="mt-3 max-w-2xl text-n5">Os cursos abaixo aparecem no catálogo oficial. A oferta de vagas, turnos e modalidades pode variar por edição e deve ser confirmada no edital.</p>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {city.schools.map(school => (
            <article key={school.name} className="gb-content-card">
              <h3 className="text-xl font-bold">{school.name}</h3>
              <ul className="mt-3 list-disc space-y-1 ps-5">{school.courses.map(course => <li key={course}>{course}</li>)}</ul>
              <p className="mt-4"><a className="gb-text-link underline" href={school.source}>Ficha da {school.name} no Centro Paula Souza</a></p>
            </article>
          ))}
        </div>
        <p className="mt-5">
          <a className="gb-text-link underline" href={catalogoVestibulinho + "?" + new URLSearchParams({ cid: city.name })}>
            Consultar unidades e cursos em {city.name} no Vestibulinho ETEC
          </a>
        </p>
      </section>
      <section className={`${CONTAINER} pb-12`} aria-labelledby="preparo-titulo">
        <h2 id="preparo-titulo" className="gb-section-title">Inscrição e preparação</h2>
        <p className="mt-3 max-w-2xl text-n5">
          Escolha a edição no portal oficial para conferir datas, edital e vagas. No Gabaru, selecione a unidade,
          o curso e o turno para consultar os dados disponíveis de corte ou demanda.
        </p>
        <div className="gb-actions">
          <Link href="/provas/etec" className="gb-button">Consultar provas anteriores</Link>
          <Link href="/nota-de-corte/etec" className="gb-text-link">Consultar notas de corte</Link>
          <a href="https://vestibulinho.etec.sp.gov.br/" className="gb-text-link underline">Portal oficial do Vestibulinho</a>
        </div>
      </section>
      <div className={CONTAINER + " pb-10"}>
        <PageFaq items={[
          { pergunta: "Onde confirmar os cursos e turnos com inscrição aberta?", resposta: "Consulte o portal oficial do Vestibulinho e selecione a unidade na edição desejada. A oferta pode mudar entre processos seletivos." },
          { pergunta: "Qual prova devo usar para estudar?", resposta: "Escolha no acervo um caderno da modalidade em que você pretende ingressar. Os cadernos anteriores e seus gabaritos estão organizados por edição." },
        ]} />
      </div>
    </main>
  );
}
