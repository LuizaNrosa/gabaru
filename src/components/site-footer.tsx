import { AnalyticsConsent } from "@/components/analytics-consent";
import Link from "next/link";
import { env } from "@/env.mjs";
import { Wordmark } from "@/components/logo";
export function SiteFooter() {
  return (
    <footer className="gb-footer">
      <div className="gb-container gb-footer-grid">
        <div>
          <Wordmark />
          <p className="mt-5 max-w-xs text-sm text-n5">
            Vestibulinhos, ENEM e vestibulares: encontre provas anteriores,
            questões e ferramentas para preparar seu próximo passo.
          </p>
          <p className="mt-3 text-xs text-n4">
            © {new Date().getFullYear()} Luiza Nascimento Rosa.
          </p>
        </div>
        <nav aria-label="Caminhos">
          <h2>Caminhos</h2>
          <Link href="/pre-vestibulinho">Vestibulinhos</Link>
          <Link href="/pre-vestibular">Vestibulares</Link>
          <Link href="/enem">ENEM</Link>
          <Link href="/etec">Vestibulinho ETEC</Link>
          <Link href="/concursos">Concursos</Link>
        </nav>
        <nav aria-label="Estudar">
          <h2>Estudar</h2>
          <Link href="/nota-de-corte/etec">Nota de corte ETEC</Link>
          <Link href="/nota-de-corte/fuvest">Nota de corte FUVEST</Link>
          <Link href="/nota-de-corte/unicamp">Nota de corte Unicamp</Link>
          <Link href="/provas">Acervo de provas</Link>
          <Link href="/provas/etec">Provas anteriores ETEC</Link>
          <Link href="/apostilas/matematica-etec">Apostila de Matemática ETEC</Link>
          <Link href="/guia-etec">Guia gratuito da ETEC</Link>
          <Link href="/treino">Treino gratuito</Link>
          <Link href="/questoes">Banco de questões</Link>
          <Link href="/vestibulinho">Vestibulinhos por banca</Link>
          <Link href="/vestibulares">Vestibulares por banca</Link>
          <Link href="/materiais-gratuitos">Materiais e fontes</Link>
          <Link href="/disciplinas/matematica">Disciplinas</Link>
        </nav>
        <nav aria-label="Gabaru">
          <h2>Gabaru</h2>
          <Link href="/sobre">Sobre o projeto</Link>
          <Link href="/privacidade">Privacidade</Link>
          <Link href="/termos">Termos de uso</Link>
          <Link href="/reembolso">Cancelamento e reembolso</Link>
          <Link href="/planos">Materiais e videoaulas</Link>
          <Link href="/login">Área do aluno</Link>
          <a href={`mailto:${env.NEXT_PUBLIC_SUPPORT_EMAIL}`}>{env.NEXT_PUBLIC_SUPPORT_EMAIL}</a>
        </nav>
      </div>
      <div className="gb-footer-bottom">
        <div className="gb-container">
          © {new Date().getFullYear()} Luiza Nascimento Rosa · gabaru.com.br ·
          Projeto independente, sem vínculo com as instituições dos exames.
        </div>
      </div>
      <div data-nosnippet="" className="gb-consent"><AnalyticsConsent /></div>
    </footer>
  );
}

