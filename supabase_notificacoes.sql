-- Ranking de Tênis LTC 2027 — NOTIFICAÇÕES NO CELULAR
-- Rode este script inteiro UMA vez em: Supabase → SQL Editor → nova aba (+) → colar → Run.
-- Pode rodar de novo sem problema (não apaga dados).

-- 1) Aparelhos que ativaram as notificações (cada pessoa vê e mexe só nos seus)
create table if not exists public.ltc_push_subs (
  endpoint   text primary key,
  user_id    uuid not null references auth.users (id) on delete cascade,
  p256dh     text not null,
  auth       text not null,
  ua         text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists ltc_push_subs_user on public.ltc_push_subs (user_id);
alter table public.ltc_push_subs enable row level security;
drop policy if exists "ltc_push_subs le os seus"     on public.ltc_push_subs;
drop policy if exists "ltc_push_subs cria os seus"   on public.ltc_push_subs;
drop policy if exists "ltc_push_subs altera os seus" on public.ltc_push_subs;
drop policy if exists "ltc_push_subs apaga os seus"  on public.ltc_push_subs;
create policy "ltc_push_subs le os seus"     on public.ltc_push_subs for select to authenticated using (user_id = auth.uid());
create policy "ltc_push_subs cria os seus"   on public.ltc_push_subs for insert to authenticated with check (user_id = auth.uid());
create policy "ltc_push_subs altera os seus" on public.ltc_push_subs for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "ltc_push_subs apaga os seus"  on public.ltc_push_subs for delete to authenticated using (user_id = auth.uid());

-- 2) Chaves de envio (geradas automaticamente pelo servidor no primeiro uso; ninguém lê pela API pública)
create table if not exists public.ltc_push_keys (
  id          integer primary key default 1 check (id = 1),
  public_key  text not null,
  private_key text not null,
  created_at  timestamptz not null default now()
);
alter table public.ltc_push_keys enable row level security;

-- 3) Registro dos envios (evita mandar a mesma notificação duas vezes)
create table if not exists public.ltc_push_log (
  key        text primary key,
  sent       integer not null default 0,
  created_at timestamptz not null default now()
);
alter table public.ltc_push_log enable row level security;

-- 4) Permissões
grant select, insert, update, delete on public.ltc_push_subs to authenticated;
-- o servidor (chave secreta) lê e grava tudo o que precisa:
grant usage on schema public to service_role;
grant all on public.ltc_push_subs, public.ltc_push_keys, public.ltc_push_log to service_role;
grant all on public.ltc_docs, public.ltc_people, public.ltc_admins to service_role;
