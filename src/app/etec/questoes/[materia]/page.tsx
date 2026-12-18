import Link from 'next/link';
import { notFound } from 'next/navigation';
import temas from '@/data/etec-temas.json';
import { questoesIndexaveis, nomeTaxonomia } from '@/lib/catalogo';
import { metaPagina } from '@/lib/seo';

type Props = { params: Promise<{ materia: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return temas.materias.map(([materia]) => ({ materia }));
}
function dados(slug: string) {
  const tema = temas.materias.find(([id]) => id === slug);
  if (!tema) notFound();
  return tema;
}
export async function generateMetadata({ params }: Props) {
  const [slug, nome] = dados((await params).materia);
  return metaPagina({
    titulo: 'Questões de ' + nome + ' da ETEC por assunto',
    descricao: 'Treine ' + nome + ' com questões de provas anteriores do Vestibulinho ETEC. Escolha um assunto, resolva no seu ritmo e confira o gabarito.',
    caminho: '/etec/questoes/' + slug,
  });
}
export default async function Page({ params }: Props) {
  const [slug, nome, dica] = dados((await params).materia);
  const lista = questoesIndexaveis.filter(q => q.banca === 'etec' && q.disciplina === slug &&
    !q.anulada && !temas.revisar.includes(q.id) && q.assunto !== 'a-classificar')
    .sort((a,b) => b.edicao.localeCompare(a.edicao) || a.numero - b.numero);
  if (!lista.length) notFound();
  const assuntos = [...new Set(lista.map(q => q.assunto))].sort();
  return <main className="mx-auto max-w-5xl px-5 py-10">
    <Link href="/etec#disciplinas" className="font-bold underline">← Vestibulinho ETEC</Link>
    <h1 className="my-5 text-4xl font-bold">Questões de {nome} da ETEC</h1>
    <p className="max-w-2xl text-lg">{dica}</p>
    <nav aria-label="Escolha um assunto" className="my-8 rounded-xl bg-[#123e38] p-6 text-white">
      <h2 className="mb-4 text-xl font-bold">{lista.length} questões por assunto</h2>
      <div className="flex flex-wrap gap-3">{assuntos.map(a =>
        <a key={a} href={'#'+a} className="rounded-md border px-3 py-2 hover:underline">{nomeTaxonomia(a)}</a>)}</div>
    </nav>
    {assuntos.map(a => <section key={a} id={a} className="scroll-mt-24 border-b py-6">
      <h2 className="mb-4 text-2xl font-bold">{nomeTaxonomia(a)}</h2>
      <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{lista.filter(q => q.assunto === a).map(q =>
        <li key={q.id}><Link prefetch={false} className="block rounded-md border bg-white p-3 font-semibold text-[#99281c] hover:underline" href={'/questoes/'+q.slug}>
          {q.edicao.replace('etec:', '').replace('-', '/')} · Questão {q.numero}
        </Link></li>)}</ul>
    </section>)}
    <nav aria-label="Outras disciplinas da ETEC" className="my-8 flex flex-wrap gap-5">
      {temas.materias.filter(([id]) => id !== slug).map(([id,n]) =>
        <Link key={id} href={'/etec/questoes/'+id} className="font-bold underline">{n}</Link>)}
    </nav>
  </main>;
}
