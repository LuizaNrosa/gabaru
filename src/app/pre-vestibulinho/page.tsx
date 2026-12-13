import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, BookOpen, PlayCircle } from "lucide-react";
import { metaPagina } from "@/lib/seo";
import "./cadernos.css";

export const metadata=metaPagina({
 titulo:"Cadernos de questões para vestibulinhos | ETEC, IFs, COLUNI e Embraer",
 descricao:"Escolha sua instituição, treine com provas gratuitas e conheça os cadernos por matéria com gabarito. Cada PDF custa R$ 10.",
 caminho:"/pre-vestibulinho"
});

const escolas=[
 ["ETEC","São Paulo","Disponível"],
 ["IFSC","Santa Catarina","Disponível"],
 ["IFSP","São Paulo","Disponível"],
 ["COLUNI","Minas Gerais · UFV","Disponível"],
 ["Embraer","São Paulo","Disponível"],
 ["IFAM","Amazonas"],["IFBA","Bahia"],["IFCE","Ceará"],["IFMG","Minas Gerais"],
 ["IFMT","Mato Grosso"],["IFRN","Rio Grande do Norte"],["IFRS","Rio Grande do Sul"]
];

export default function Page(){
 return <main id="conteudo-principal" tabIndex={-1} className="pv">
 <div className="gb-container">
 <header className="pv-intro"><div>
 <p className="pv-label">Gabaru / Pré-vestibulinho</p>
 <h1>Qual prova você vai fazer?</h1>
 <p>Escolha sua escola e encontre as provas anteriores. Se quiser revisar uma matéria de cada vez, já fizemos a separação para você nos cadernos do Gabaru.</p>
 <a href="#provas" className="pv-button">Encontrar minha instituição ↓</a>
 </div>
 <div className="pv-paper"><span className="pv-label">Cadernos de questões</span>
 <strong>Uma matéria por vez.</strong>
 <p>Escolha um assunto no índice, resolva no papel e confira o gabarito só no final.</p>
 <div><b>R$ 10</b> por caderno em PDF</div>
 </div></header>
 <section id="provas" aria-labelledby="institutos-titulo">
 <p className="pv-label">Escolha por instituição</p>
 <h2 id="institutos-titulo">Provas e cadernos</h2>
 <p>As provas avulsas são gratuitas. Cada instituição terá seu próprio caderno. Veja quais já estão prontos.</p>
 <ul className="pv-grid">{escolas.map(([nome,estado,status])=>
 <li key={nome}><div><h3>{nome}</h3><small>{estado}</small></div>
 <span className={status?'pv-status':'pv-plano'}>{status||'Caderno previsto'}</span>
 {nome==='Embraer'?<Link className="pv-buy" href="/embraer/colecao">Ver PDF · R$ 10</Link>:<Link href={'/provas/'+nome.toLowerCase()}>Provas de {nome} <ArrowUpRight size={16} aria-hidden/></Link>}
 {nome==='IFSC'&&<Link className="pv-buy" href="/ifsc/colecao">Ver PDF · R$ 10</Link>}
 {nome==='COLUNI'&&<Link className="pv-buy" href="/coluni/colecao">Ver PDF · R$ 10</Link>}
 {nome==='IFSP'&&<Link className="pv-buy" href="/ifsp/colecao">Ver PDF · R$ 10</Link>}
 {nome==='ETEC'&&<a href="#caderno" className="pv-buy">Ver PDF · R$ 10</a>}
 </li>)}</ul>
 </section>
 <section className="pv-feature mb-8" style={{background:'#82290e'}}>
 <Image src="/capas/embraer-580.png" alt="Caderno de Resolução Embraer" width={595} height={842} unoptimized/>
 <div><p className="pv-label">Colégios Embraer · Turmas 2014 a 2023</p><h2>580 questões em oito seções</h2>
 <p>Comece por uma matéria, marque o que precisa revisar e confira suas respostas no fim. O gabarito segue a compilação do Curso Santos Dumont, sem confirmação direta da Vunesp.</p>
 <Link className="pv-button" href="/embraer/colecao">Conhecer o caderno · R$ 10</Link><small>Pix único. Baixe em até 30 dias e guarde o PDF.</small></div></section>
 <section className="pv-feature mb-8" style={{background:'#153a98'}}>
 <Image src="/capas/coluni-582.png" alt="Capa do Caderno de Resolução COLUNI" width={595} height={842} unoptimized/>
 <div><p className="pv-label">Viçosa · COLUNI/UFV</p><h2>582 questões em seis disciplinas</h2>
 <p>Escolha uma matéria e treine com as provas de 2013 a 2026. Marque suas respostas e confira o gabarito no final.</p>
 <Link className="pv-button" href="/coluni/colecao">Conhecer o caderno · R$ 10</Link><small>Pix único. Baixe em até 30 dias e guarde o PDF.</small>
 <Link href="/provas/coluni">Ver provas gratuitas →</Link></div></section>
 <section className="pv-feature mb-8" style={{background:'#521f42'}}>
 <Image src="/capas/ifsc-436.png" alt="Capa do Caderno de Resolução IFSC" width={595} height={842} unoptimized/>
 <div><p className="pv-label">Santa Catarina · IFSC</p><h2>436 questões em nove seções</h2>
 <p>Escolha a matéria que quer revisar, de Matemática a Biologia. Reunimos 19 provas, incluindo a reaplicação de Itajaí. O gabarito oficial fica no final.</p>
 <Link className="pv-button" href="/ifsc/colecao">Conhecer o caderno · R$ 10</Link><small>Pix único. Baixe em até 30 dias e guarde o PDF.</small>
 <Link href="/provas/ifsc">Ver provas gratuitas →</Link></div></section>
 <section className="pv-feature mb-8">
 <Image src="/capas/ifsp-300.png" alt="Capa do Caderno de Resolução IFSP" width={595} height={842} unoptimized/>
 <div><p className="pv-label">Disponível agora · IFSP</p><h2>Matemática e Português em 10 provas do IFSP</h2>
 <p>São 150 questões de cada matéria. Os textos, gráficos e tirinhas acompanham os exercícios. Resolva primeiro e confira o gabarito oficial no fim.</p>
 <Link className="pv-button" href="/ifsp/colecao">Conhecer o caderno · R$ 10</Link><small>Pix único. Baixe em até 30 dias e guarde o PDF.</small>
 <Link href="/provas/ifsp">Ver provas gratuitas →</Link></div></section>
 <section id="caderno" className="pv-feature">
 <Image src="/capas/etec-939.png" alt="Capa do Caderno de Resolução ETEC" width={595} height={842} unoptimized/>
 <div><p className="pv-label">Disponível agora · ETEC</p>
 <h2>19 provas em um só caderno</h2>
 <p>Vai treinar Matemática hoje? Abra o índice e vá direto às 126 questões da matéria. Quando quiser revisar Português, há outras 166 esperando por você.</p>
 <p>São 939 questões em oito seções, com espaço para as contas. As três anuladas estão sinalizadas. No gabarito, toque no número para voltar à questão.</p>
 <Link className="pv-button" href="/etec/colecao">Conhecer o caderno · R$ 10</Link>
 <small>Pix único, sem renovação. Baixe em até 30 dias e guarde o PDF.</small>
 <Link href="/etec/colecao#treino">Experimentar a prova grátis →</Link></div>
 </section>
 <section className="pv-end"><div><BookOpen aria-hidden/><h2>Seu IF ainda não tem caderno?</h2><p>Comece pelas provas gratuitas. Já temos cadernos para ETEC, Embraer, COLUNI, IFSC e IFSP. As outras coleções serão lançadas à medida que os gabaritos forem conferidos.</p><Link href="/provas/if">Ver outros Institutos Federais →</Link></div>
 <div><PlayCircle aria-hidden/><h2>Aulas online e cursos em vídeo</h2><p>Estamos preparando aulas para acompanhar a resolução das questões. Por enquanto, você pode estudar com os cadernos e as provas anteriores.</p><a href="https://wa.me/5511981803906" rel="noopener noreferrer" target="_blank">Tirar uma dúvida com a Luiza ↗</a></div></section>
 </div></main>
}
