export type SisuAreas = {
  red: number;
  lin: number;
  mat: number;
  hum: number;
  nat: number;
};

export type SisuMinimas = SisuAreas & {
  media: number;
};

export type SisuCalculoResultado = {
  media: number;
  mediaSemBonus: number;
  somaPesos: number;
  bloqueios: string[];
};

export function calcularMediaSisu(
  notas: SisuAreas,
  pesos: SisuAreas,
  minimas: SisuMinimas,
  bonusPercent?: number,
): SisuCalculoResultado;
