# AGENTS.md — Instruções para Agentes de IA no Gabaru

Este arquivo define as regras inegociáveis para qualquer agente (Antigravity, Claude Code, Codex, Cursor, Copilot) que trabalhe neste repositório (`LuizaNrosa/gabaru`). Leia também [docs/AI_CONTEXT.md](docs/AI_CONTEXT.md) antes de propor arquitetura ou editar infraestrutura.

## 1. Arquitetura Real em Produção
- **Hospedagem:** Netlify Free (`https://gabaru.com.br`, `netlify.toml` com `NODE_VERSION = "22"`).
- **DNS:** Cloudflare com proxy **desligado** (nuvem cinza) para `@` (`A 75.2.60.5`) e `www` (`CNAME gabaru.netlify.app`), preservando renovação Let's Encrypt na Netlify.
- **Autenticação e Banco:** Firebase (`gabaru-aca23`), Auth no cliente e `firebase-admin` apenas em rotas Node de servidor (`src/app/api/**`).
- **Pagamentos:** Mercado Pago Checkout Transparente (kill-switches `NEXT_PUBLIC_BILLING_ENABLED` e `BILLING_ENABLED` controlam ativação em produção).

## 2. Regras Inegociáveis (Evitam Quebras Recorrentes)
1. **Netlify Edge (`src/proxy.ts`):** `src/proxy.ts` roda como Edge Function. **NUNCA** importe `firebase-admin`, `src/env.mjs` ou `@/lib/seguranca` (que importa `env.mjs`) em `src/proxy.ts` — o empacotador Edge arrasta referências a `FIREBASE_ADMIN_PRIVATE_KEY` e falha no Secrets Scanner da Netlify. Use apenas módulos puros como `@/lib/security/bucket` e `@/lib/security/input`.
2. **Git & PDFs locais:** **NUNCA** execute `git add -A` nem `git add .`. Existem PDFs restaurados localmente em `public/acervo/etec/**/*.pdf` (fora do Git; o versionado fica em `acervo-parts/`). Sempre adicione arquivos nominalmente e confira `git diff --cached --name-only` antes de cada commit.
3. **Honestidade de Dados & Fontes Oficiais:**
   - **Nunca** invente ou estime notas de corte, demanda ou gabaritos.
   - Corte de 1.ª fase (FUVEST, Unicamp, Unesp) deve declarar explicitamente que não é nota final de aprovação/matrícula.
   - Na Unesp, `SRVEBP` e `SRVEBP + PPI` são publicados em coluna conjunta no documento oficial; declarar isso sempre.
   - Toda ferramenta/página de corte deve linkar para as URLs oficiais reais (`target="_blank" rel="noopener noreferrer"`).
4. **React 19 & ESLint estrito:**
   - **Nunca** chame `setState` de forma síncrona dentro de `useEffect` (`react-hooks/set-state-in-effect`). Carregue dados sob demanda dentro de handlers (`onChange` com controle de sequência via `useRef`) ou use callbacks assíncronos no `.then()/.catch()`.
   - Evite indexação dinâmica de objetos (`obj[chave]`) para não acionar `security/detect-object-injection`; prefira `Map`, `.at()` ou `switch`.
5. **Padrão Visual & Acessibilidade:**
   - Mantenha o padrão visual Gabaru: `<CarimboResultado>`, `.gb-eyebrow`, `.gb-notice`, `.gb-button`, `.gb-text-link`, `.gb-actions`, `useId()` em `<label>`/`<select>`/`<input>`, e `aria-live="polite"` nos resultados.
   - Em tabelas roláveis com `role="region"`, use `aria-label` único (regra `landmark-unique` do axe-core).
6. **Segredos:** **Nunca** leia, imprima, peça no chat ou comite `FIREBASE_ADMIN_PRIVATE_KEY`, tokens do Mercado Pago, senhas ou chaves `.json` de conta de serviço.

## 3. Verificação Antes de Commitar
- Lint rápido em Rust (Oxlint): `npm run check:oxlint` (auto-fix seguro: `npm run fix:oxlint`)
- Código morto e órfãos (Knip): `npm run check:knip`
- TypeScript e ESLint completos: `npm run typecheck` e `npm run lint`
- Testes direcionados: `node --test tests/nota-corte-sisu-unesp.test.mjs tests/seo-checklist-20.test.mjs tests/etec-pricing.test.mjs`
