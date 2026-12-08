// © 2026 Luiza Nascimento Rosa. Todos os direitos reservados.
export interface ApostilaCta {
  titulo: string;
  descricao: string;
  ctaTexto: string;
  href: string;
  amostraTexto: string;
  amostraHref: string;
  capitulo: {
    numero: number;
    slug: string;
    titulo: string;
  } | null;
}

export declare function ctaApostilaParaQuestao(q: {
  banca: string;
  disciplina?: string;
  assunto?: string;
  tema?: string;
  enunciado?: string;
}): ApostilaCta | null;
