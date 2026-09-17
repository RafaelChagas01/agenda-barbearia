# Agenda para barbearia

Sistema de agendamento online para barbearias. O cliente marca pelo link da barbearia, sem precisar de conta, e o barbeiro acompanha a agenda num painel com login.

Site: https://agenda-barbearia-navalha.vercel.app

Na página inicial tem o botão **Entrar na demonstração**, que abre o painel da Barbearia Navalha (dados de exemplo). A página do cliente dela é `/b/navalha`. Os dados da demonstração voltam ao original todo dia às 3h.

## Funcionalidades

**Cliente**
- Escolhe serviço, dia e horário, e informa nome e WhatsApp
- Só aparecem horários livres de verdade, considerando a duração do serviço, o horário de funcionamento e os dias de folga

**Barbeiro**
- Agenda por dia, com navegação pela semana e total previsto do dia
- Marca atendimento como atendido ou cancelado, com link direto pro WhatsApp do cliente
- Cadastra serviços (duração e preço) e pausa os que não oferece mais
- Configura nome, endereço da página, horário, intervalo da agenda e dias de funcionamento

## Stack

- Next.js 16 (App Router, Server Actions) e TypeScript
- Supabase: Postgres, Auth e Row Level Security
- Tailwind CSS 4, zod, Vitest
- Deploy na Vercel

## Como a agenda evita conflito

A regra mais importante fica no banco, não só no front:

- A tabela `appointments` tem uma **exclusion constraint** (`tstzrange ... with &&`) que impede dois agendamentos ativos sobrepostos na mesma barbearia. Mesmo que dois clientes confirmem o mesmo horário no mesmo segundo, só um entra.
- O cliente não escreve direto na tabela. O agendamento passa pela função `book_appointment`, que confere se o serviço é da barbearia, se o horário está na grade e livre, valida nome e telefone, limita 3 horários futuros por telefone e segura rajadas de agendamento.
- `available_slots` calcula os horários livres no fuso de Brasília.

## Segurança

- RLS em todas as tabelas. Cada dono só lê e altera os dados da própria barbearia (testado simulando outro usuário logado)
- Permissão de update por coluna: o dono muda o status de um agendamento, mas não o nome, telefone ou horário que o cliente informou; e não consegue trocar o `owner_id` da barbearia
- As duas funções públicas usam `security definer` com `search_path` vazio e devolvem só o necessário, sem dados de outros clientes. O linter do Supabase avisa sobre elas; é intencional, porque o cliente agenda sem login
- Todo acesso ao Supabase acontece no servidor. A chave não vai pro navegador e as páginas protegidas usam `getClaims()`, que valida a assinatura do JWT
- Toda Server Action confere a sessão e valida a entrada com zod antes de tocar no banco
- CSP com nonce por requisição, HSTS, `X-Frame-Options` e demais headers aplicados no `proxy.ts`
- Mensagem genérica no login, pra não revelar se um email tem conta
- Conta demo com senha só em variável de ambiente; se um visitante trocar a senha, ela volta na restauração diária
- Actions do CI fixadas por hash de commit, `npm audit` no CI

## Rodando local

```bash
npm install
cp .env.example .env.local   # preencha com os dados do seu projeto Supabase
npm run dev
```

Banco: aplique os arquivos de `supabase/migrations` em ordem (pelo SQL Editor ou `supabase db push`).

Pra ter a conta de demonstração, crie um usuário em Authentication, depois rode:

```sql
insert into private.demo_account (user_id, password_hash)
select id, encrypted_password from auth.users where email = 'email-da-conta-demo';

select private.reset_demo();
```

## Scripts

```bash
npm run lint
npm test          # vitest
npm run build
npm run typecheck
```

## Estrutura

```
src/
  proxy.ts                  sessao do Supabase, rotas protegidas e headers de seguranca
  app/
    page.tsx                pagina inicial
    entrar/, cadastro/      login e cadastro
    auth/confirm/           confirmacao de email
    painel/                 agenda, servicos, configuracoes (com login)
    b/[slug]/               pagina publica de agendamento
  lib/
    supabase/server.ts      cliente do Supabase no servidor
    validation.ts           schemas zod
    format.ts               datas no fuso de Brasilia, telefone, preco
supabase/migrations/        tabelas, RLS e funcoes
```
