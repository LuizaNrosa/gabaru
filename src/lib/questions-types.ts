export type Question = {
  id: string;
  ano: number;
  dia: number | null;
  numero: number;
  disciplina: string;
  subtopico: string;
  habilidade: string;
  tema: string;
  img: string;
  w: number;
  h: number;
  // Gabarito oficial (INEP) casado por caderno/número; null enquanto a
  // edição não tiver casamento provado (ex.: 2000–2008). "ANULADA" quando
  // o gabarito oficial marca a questão como anulada.
  gabarito: "A" | "B" | "C" | "D" | "E" | "ANULADA" | null;
};
