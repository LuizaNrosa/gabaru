# AI_CONTEXT — Mapa Vivo do Repositório Gabaru

Última atualização: 2026-12-09. Este documento segue o padrão `AI_CONTEXT` + `readable-repo-standard` para dar visão global imediata a qualquer sessão nova sem re-explorar todo o repositório.

## 1. Visão Geral e Domínio
- **Produto:** Gabaru (`https://gabaru.com.br`) — plataforma de preparação gratuita + apostilas/planos para Vestibulinho ETEC, vestibulinhos técnicos (COLUNI, IFSC, IFRN, IFSP, COTUCA, etc.), ENEM/Sisu e vestibulares paulistas (FUVEST, Unicamp, Unesp).
- **Contato oficial:** `meugabaru@gmail.com`

## 2. Mapa de Arquitetura
- **`src/app/`**: rotas App Router (SSR + geração estática incremental):
  - `/etec`, `/provas/etec/[edicao]`, `/questoes/[slug]` (Onda 1 completa com 249/250 questões N2 de 2024-2 a 2026-2 + apostila CTA contextual).
  - `/nota-de-corte` e subrotas (`/sisu`, `/fuvest`, `/unicamp`, `/unesp`, `/etec`, `/cotuca`, `/ifrn`, `/nota-de-corte-coluni`, `/nota-de-corte-ifsc`).
  - `/planos` e `/api/billing/**`: checkout transparente Mercado Pago + Firestore `subscriptions/{uid}`.
- **`public/dados/sisu-2026/`**: base nacional particionada do Sisu 2026 (136 IES, 26 UFs, 7.390 ofertas curso/campus/turno, 46.996 cortes oficiais, pesos das 5 provas e notas mínimas), gerada por `scripts/prepare-sisu-2026.mjs`. Carregada sob demanda (`indice.json` + `ies/<CO_IES>.json`) para manter o bundle leve.
- **`src/data/`**: JSONs oficiais versionados (`fuvest-2026/2027-cortes.json`, `unicamp-2027-cortes.json`, `unesp-2026/2027-cortes.json`, `etec-demanda-cortes.json`, `coluni-demanda-cortes.json`, `ifsc-demanda-cortes.json`, `ifrn-2026-cortes.json`, `ifsp-2027-demanda.json`, `ifce-fortaleza-2026-cortes.json`).
- **`src/lib/nota-corte/sisu-calc.mjs`**: cálculo puro de média ponderada ENEM/Sisu com checagem de notas mínimas e bônus.
- **`src/proxy.ts`**: middleware Edge da Netlify (rate limit em memória para `/api/:path*`). Sem dependências Node pesadas nem imports de `env.mjs`.
- **`acervo-parts/`**: partes binárias versionadas dos PDFs oficiais restaurados em build via `scripts/restore-acervo-parts.mjs`.

## 3. Decisões Arquiteturais (ADR Resumido)
1. **Migração Vercel Hobby → Netlify Free (2026-12):** Vercel Hobby pausou por Fast Origin Transfer (10 GB). Netlify Free oferece 100 GB/mês com `Netlify Durable` cache e DNS via Cloudflare (nuvem cinza para Let's Encrypt).
2. **`proxy.ts` isolado com `RateBucket` direto (2026-12):** `src/lib/seguranca.ts` importa `getServerEnv()` de `src/env.mjs`; por isso `src/proxy.ts` instancia `RateBucket` direto de `src/lib/security/bucket.ts`, evitando bloqueio do Secrets Scanner da Netlify Edge.
3. **SISU 2026 particionado em `public/dados/sisu-2026/` (2026-12):** Em vez de embutir 27 MB de CSV no bundle JS, o gerador produz `indice.json` (~21 KB) + 136 arquivos por IES (~7,5 MB ao todo).
4. **Guardrails determinísticos (2026-12):** `AGENTS.md` + `docs/AI_CONTEXT.md` (memória), `knip.json` (código morto/órfãos) e `.github/workflows/guardrails.yml` (`oxlint` + `knip`).

## 4. Pendências Conhecidas
- Cadastro das 3 credenciais secretas do Mercado Pago na Netlify e ativação dos kill-switches de billing (`NEXT_PUBLIC_BILLING_ENABLED=true`, `BILLING_ENABLED=1`) para o teste ao vivo de Pix.
- Onda 2 de Notas de Corte: integrar lotes 2026/2027 de ETEC (EAD + Top 10), COLUNI 2027, IFSC 2027, IFRN 2027, IFCE/IFMG/IFBA, SENAI-SP e UEL 2027.
- Aprovações/cortes finais de 2027 após liberação dos resultados oficiais (Unesp 27/01/2027, ETEC 2027-1, etc.).
