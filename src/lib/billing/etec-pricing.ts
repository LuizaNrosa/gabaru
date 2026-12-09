// © 2026 Luiza Nascimento Rosa. Todos os direitos reservados.
import type {BillingPlan} from './types';

export const ETEC_DISCOUNTS = {
  pixPercent: 10,
  cardPercent: 5,
} as const;

export const ETEC_PLAN_INCLUDES = [
  'Apostila das 10 provas resolvidas',
  'Apostila teórica',
  '50 vídeos',
] as const;

export type EtecAccessPlan = {
  id: '1m' | '6m' | '12m';
  label: string;
  months: 1 | 6 | 12;
  days: 30 | 180 | 365;
  baseMonthlyCents: number;
  baseTotalCents: number;
  pixPlanId: BillingPlan;
  pixTotalCents: number;
  pixMonthlyCents: number;
  cardPlanId: BillingPlan;
  cardTotalCents: number;
  cardMonthlyCents: number;
  badge?: string;
};

export const ETEC_ACCESS_PLANS: readonly EtecAccessPlan[] = [
  {
    id: '1m',
    label: '1 mês',
    months: 1,
    days: 30,
    baseMonthlyCents: 4000,
    baseTotalCents: 4000,
    pixPlanId: 'pix-30',
    pixTotalCents: 3600,
    pixMonthlyCents: 3600,
    cardPlanId: 'cartao-mensal',
    cardTotalCents: 3800,
    cardMonthlyCents: 3800,
  },
  {
    id: '6m',
    label: '6 meses',
    months: 6,
    days: 180,
    baseMonthlyCents: 4000,
    baseTotalCents: 24000,
    pixPlanId: 'pix-180',
    pixTotalCents: 21600,
    pixMonthlyCents: 3600,
    cardPlanId: 'cartao-semestral',
    cardTotalCents: 22800,
    cardMonthlyCents: 3800,
    badge: 'Mais equilibrado',
  },
  {
    id: '12m',
    label: '12 meses',
    months: 12,
    days: 365,
    baseMonthlyCents: 3500,
    baseTotalCents: 42000,
    pixPlanId: 'pix-365',
    pixTotalCents: 37800,
    pixMonthlyCents: 3150,
    cardPlanId: 'cartao-anual',
    cardTotalCents: 39900,
    cardMonthlyCents: 3325,
    badge: 'Menor valor mensal',
  },
];

export function formatBRL(cents: number): string {
  return (cents / 100).toLocaleString('pt-BR', {style: 'currency', currency: 'BRL'});
}
