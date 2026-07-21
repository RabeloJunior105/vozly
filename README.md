# Vozly — SaaS de transcrição e tradução de áudio

SaaS de transcrição e tradução de áudio: **Next.js 15 + TypeScript + Tailwind v4 + shadcn/ui + Supabase + Abacate Pay**.

## Funcionalidades

- Auth (e-mail/senha) via Supabase — todo usuário novo entra no plano Free
- Transcrição via OpenAI Whisper (detecção automática de idioma)
- Tradução para 12 idiomas com GPT-4o-mini
- Medição de uso por minutos, com limite por plano
- Assinaturas mensais via Stripe (Checkout + webhooks de renovação/cancelamento)
- Histórico de transcrições salvo no banco (RLS: cada usuário só vê o seu)

## Planos

| Plano    | Preço     | Minutos/mês |
| -------- | --------- | ----------- |
| Free     | R$ 0      | 10          |
| Pro      | R$ 19,90  | 300         |
| Business | R$ 49,90  | 1.500       |

Custo de Whisper ≈ R$ 0,03/min — margem confortável em todos os planos.

## Setup

### 1. Dependências

```bash
npm install
```

### 2. Variáveis de ambiente

```bash
cp .env.example .env.local
```

Preencha:

- `OPENAI_API_KEY` — https://platform.openai.com/api-keys
- `SUPABASE_SERVICE_ROLE_KEY` — Dashboard Supabase (projeto `transcritor-audio`) > Project Settings > API keys > `service_role`
- `STRIPE_SECRET_KEY` — https://dashboard.stripe.com/apikeys

(URL e anon key do Supabase já estão preenchidas no `.env.example`.)

### 3. Feature flag de billing

`NEXT_PUBLIC_BILLING_ENABLED=false` (padrão) → assinar um plano **ativa direto por 30 dias, sem pagamento** (modo teste). Coloque `true` quando quiser cobrar de verdade via Stripe (aí o passo 4 é obrigatório).

### 4. Webhook da Stripe (só com billing ligado)

Em dev, use a CLI da Stripe:

```bash
stripe listen --forward-to localhost:3000/api/webhooks/stripe
```

Copie o `whsec_...` impresso para `STRIPE_WEBHOOK_SECRET`. Em produção, cadastre o endpoint `https://SEU_DOMINIO/api/webhooks/stripe` no dashboard da Stripe com os eventos: `checkout.session.completed`, `invoice.paid`, `customer.subscription.deleted`.

Não é preciso criar produtos no dashboard — o checkout usa `price_data` dinâmico a partir de `lib/plans.ts`.

### 6. Rodar

```bash
npm run dev
```

Abra http://localhost:3000 — você será redirecionado para `/login`.

> Dica: para testes sem confirmação de e-mail, desative "Confirm email" em
> Supabase > Authentication > Sign In / Up > Email.

## Estrutura

- `app/page.tsx` — app de transcrição (protegido)
- `app/login/page.tsx` — login/cadastro
- `app/planos/page.tsx` — pricing + checkout
- `app/api/transcribe` — Whisper + verificação de limite + registro de uso
- `app/api/translate` — GPT + salva tradução no histórico
- `app/api/usage` — uso do período atual
- `app/api/billing/checkout` — cria Stripe Checkout Session (assinatura mensal)
- `app/api/webhooks/stripe` — confirma/renova/cancela assinaturas (assinatura verificada + idempotência)
- `middleware.ts` — proteção de rotas + refresh de sessão
- `lib/plans.ts` — definição dos planos e regras de período
- Banco (Supabase): `plans`, `profiles`, `subscriptions`, `transcriptions`, `webhook_events` — RLS habilitado; trigger cria profile + assinatura free no signup

## Limites e custos

- Whisper aceita arquivos de até 25 MB (~US$ 0,006/minuto)
- Tradução usa gpt-4o-mini (custo baixo)
