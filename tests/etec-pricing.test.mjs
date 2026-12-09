import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ETEC_ACCESS_PLANS, ETEC_DISCOUNTS, ETEC_PLAN_INCLUDES, formatBRL } from '../src/lib/billing/etec-pricing.ts';

test('ETEC: planos de 1, 6 e 12 meses com 10% no Pix e 5% no cartão', () => {
  assert.deepEqual(ETEC_DISCOUNTS, { pixPercent: 10, cardPercent: 5 });
  assert.deepEqual([...ETEC_PLAN_INCLUDES], [
    'Apostila das 10 provas resolvidas',
    'Apostila teórica',
    '50 vídeos',
  ]);
  assert.deepEqual(
    ETEC_ACCESS_PLANS.map((p) => ({
      id: p.id,
      months: p.months,
      days: p.days,
      baseTotalCents: p.baseTotalCents,
      pixPlanId: p.pixPlanId,
      pixTotalCents: p.pixTotalCents,
      cardPlanId: p.cardPlanId,
      cardTotalCents: p.cardTotalCents,
    })),
    [
      { id: '1m', months: 1, days: 30, baseTotalCents: 4000, pixPlanId: 'pix-30', pixTotalCents: 3600, cardPlanId: 'cartao-mensal', cardTotalCents: 3800 },
      { id: '6m', months: 6, days: 180, baseTotalCents: 24000, pixPlanId: 'pix-180', pixTotalCents: 21600, cardPlanId: 'cartao-semestral', cardTotalCents: 22800 },
      { id: '12m', months: 12, days: 365, baseTotalCents: 42000, pixPlanId: 'pix-365', pixTotalCents: 37800, cardPlanId: 'cartao-anual', cardTotalCents: 39900 },
    ],
  );
  assert.match(formatBRL(3600), /36,00/);
});

test('modo em construção fica desligado por padrão (NEXT_PUBLIC_EM_CONSTRUCAO=0)', () => {
  const envSrc = readFileSync('src/env.mjs', 'utf8');
  const construcaoSrc = readFileSync('src/lib/construcao.ts', 'utf8');
  assert.match(envSrc, /NEXT_PUBLIC_EM_CONSTRUCAO:z\.enum\(\['0','1'\]\)\.default\('0'\)/);
  assert.match(construcaoSrc, /env\.NEXT_PUBLIC_EM_CONSTRUCAO === "1"/);
});
