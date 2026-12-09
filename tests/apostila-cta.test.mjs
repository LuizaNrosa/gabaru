// © 2026 Luiza Nascimento Rosa. Todos os direitos reservados.
import test from 'node:test';
import assert from 'node:assert/strict';
import {ctaApostilaParaQuestao} from '../src/lib/seo/apostila-cta.mjs';

test('retorna null para questões que não são da ETEC', () => {
  assert.equal(
    ctaApostilaParaQuestao({
      banca: 'enem',
      disciplina: 'matematica',
      assunto: 'porcentagem',
      tema: 'Porcentagem',
      enunciado: 'Calcule 20% de 100.',
    }),
    null,
  );
});

test('mapeia questão de porcentagem da ETEC para o Capítulo 3', () => {
  const cta = ctaApostilaParaQuestao({
    banca: 'etec',
    disciplina: 'matematica',
    assunto: 'porcentagem',
    tema: 'Descontos sucessivos',
    enunciado: 'Uma loja oferece desconto de 15% no pagamento à vista.',
  });
  assert.ok(cta);
  assert.equal(cta.capitulo?.numero, 3);
  assert.equal(cta.href, '/apostilas/matematica-etec');
  assert.match(cta.amostraHref, /^\/apostilas\/matematica-etec\//);
});

test('mapeia questão de Pitágoras da ETEC (mesmo a-classificar) para o Capítulo 11', () => {
  const cta = ctaApostilaParaQuestao({
    banca: 'etec',
    disciplina: 'a-classificar',
    assunto: 'a-classificar',
    tema: 'Triângulo retângulo',
    enunciado: 'Pelo Teorema de Pitágoras, a hipotenusa mede 10 cm e um cateto mede 6 cm.',
  });
  assert.ok(cta);
  assert.equal(cta.capitulo?.numero, 11);
});

test('retorna CTA geral da apostila ETEC para questão de história sem falsos positivos de capítulo', () => {
  const cta = ctaApostilaParaQuestao({
    banca: 'etec',
    disciplina: 'historia',
    assunto: 'escravidao-e-atlantico',
    tema: 'Comércio triangular',
    enunciado: 'O tráfico atlântico ligava três continentes em larga escala.',
  });
  assert.ok(cta);
  assert.equal(cta.capitulo, null);
  assert.equal(cta.href, '/apostilas/matematica-etec');
  assert.match(cta.amostraHref, /^\/apostilas\/matematica-etec\//);
});
