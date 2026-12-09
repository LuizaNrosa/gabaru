/**
 * Cálculo oficial da nota ponderada do Sisu/ENEM com pesos, notas mínimas e bônus regional/ação afirmativa.
 */

export function calcularMediaSisu(notas, pesos, minimas, bonusPercent = 0) {
  const campos = [
    { key: 'red', label: 'Redação', nota: Number(notas.red), peso: Number(pesos.red ?? 1), min: Number(minimas?.red ?? 0) },
    { key: 'lin', label: 'Linguagens e Códigos', nota: Number(notas.lin), peso: Number(pesos.lin ?? 1), min: Number(minimas?.lin ?? 0) },
    { key: 'mat', label: 'Matemática', nota: Number(notas.mat), peso: Number(pesos.mat ?? 1), min: Number(minimas?.mat ?? 0) },
    { key: 'hum', label: 'Ciências Humanas', nota: Number(notas.hum), peso: Number(pesos.hum ?? 1), min: Number(minimas?.hum ?? 0) },
    { key: 'nat', label: 'Ciências da Natureza', nota: Number(notas.nat), peso: Number(pesos.nat ?? 1), min: Number(minimas?.nat ?? 0) },
  ];

  let somaPonderada = 0;
  let somaPesos = 0;
  const bloqueios = [];

  for (const c of campos) {
    if (!Number.isFinite(c.nota) || c.nota < 0 || c.nota > 1000) {
      throw new Error(`Nota inválida para ${c.label}`);
    }
    if (c.min > 0 && c.nota < c.min) {
      bloqueios.push(`${c.label}: sua nota (${c.nota.toLocaleString('pt-BR', { maximumFractionDigits: 2 })}) ficou abaixo da nota mínima exigida (${c.min.toLocaleString('pt-BR', { maximumFractionDigits: 2 })}).`);
    }
    somaPonderada += c.nota * c.peso;
    somaPesos += c.peso;
  }

  if (somaPesos <= 0) {
    throw new Error('Soma dos pesos deve ser positiva.');
  }

  const mediaSemBonus = Math.round((somaPonderada / somaPesos) * 100) / 100;
  const minMedia = Number(minimas?.media ?? 0);
  if (minMedia > 0 && mediaSemBonus < minMedia) {
    bloqueios.push(`Média mínima do ENEM: ${mediaSemBonus.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ficou abaixo de ${minMedia.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}.`);
  }

  const fatorBonus = bonusPercent > 0 ? 1 + bonusPercent / 100 : 1;
  const media = Math.round(mediaSemBonus * fatorBonus * 100) / 100;

  return {
    media,
    mediaSemBonus,
    somaPesos: Math.round(somaPesos * 100) / 100,
    bloqueios,
  };
}
