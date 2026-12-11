import { Breadcrumbs } from "@/components/breadcrumbs";
import { ExamYearIndex } from "@/components/exam-year-index";
import { ExamEditorial } from "@/components/exam-editorial";
import { ExamQuestionIndex } from "@/components/exam-question-index";
import type {Metadata} from "next";
import Link from "next/link";
import {notFound} from "next/navigation";
import exams from "@/data/coluni-exams.json";
import {AcervoExamReader} from "@/components/etec-exam-reader";
import {toPaginatedReaderExam} from "@/lib/paginated-reader-exam";
import {metaPagina} from "@/lib/seo";
export function generateStaticParams(){return exams.map(e=>({edition:e.id}));}
export async function generateMetadata({params}:{params:Promise<{edition:string}>}):Promise<Metadata>{const {edition}=await params;const e=exams.find(x=>x.id===edition);return metaPagina({titulo:e?`${e.title}: ${e.questions.length} questões e gabarito oficial`:"Prova COLUNI",descricao:e?`${e.title}: caderno integral com as ${e.questions.length} questões. Responda online e confira o gabarito oficial no Gabaru.`:"Consulte o caderno integral, responda às questões e confira o gabarito oficial no Gabaru.",caminho:`/provas/coluni/${edition}`});}
export default async function Page({params}:{params:Promise<{edition:string}>}){const {edition}=await params;const e=exams.find(x=>x.id===edition);if(!e&&/^\d{4}$/.test(edition))return <ExamYearIndex banca="coluni" year={Number(edition)}/>;if(!e)notFound();return <main id="conteudo-principal" tabIndex={-1} className="gb-container py-10"><Breadcrumbs items={[{nome:"Início",caminho:"/"},{nome:"Vestibulinhos",caminho:"/vestibulinho"},{nome:"Acervo COLUNI",caminho:"/provas/coluni"},{nome:e.title,caminho:`/provas/coluni/${e.id}`}]}/><Link href="/provas/coluni" className="gb-text-link">← Acervo COLUNI</Link><p className="gb-eyebrow mt-8">ACERVO OFICIAL · COLUNI/UFV</p><h1 className="gb-page-title">{e.title}</h1><p className="mt-5 text-lg text-n5">{e.questions.length} questões. Caderno integral e correção pelo gabarito oficial{e.answerKeyRevised?' retificado':''}.</p><details className="mt-4"><summary className="cursor-pointer py-2 text-sm text-n5">Fontes e documentos oficiais</summary><div className="gb-actions"><a className="gb-text-link" href={e.source} target="_blank" rel="noopener noreferrer">Fonte oficial ↗</a></div></details><ExamQuestionIndex prefixo={`/questoes/coluni-${e.id}-q`}/><p className="gb-notice mt-6">Caderno 1 de cada edição. As outras versões não são somadas como novas questões. Produção textual e provas discursivas não recebem correção automática. O resultado do treino conta acertos; não calcula pesos nem a nota oficial.</p><details className="v2-solution"><summary>Caderno original e leitor de imagens</summary><AcervoExamReader key={e.id} exam={toPaginatedReaderExam(e, "coluni")} institution="coluni" alternativeCount={4} catalog={exams.map(x=>({id:x.id,title:x.title,count:x.questions.length}))}/></details><ExamEditorial banca="coluni" edition={e.id} />
</main>}

