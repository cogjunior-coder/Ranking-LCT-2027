-- Ranking de Tênis LTC 2027 — estrutura do banco no Supabase
-- Rode este script inteiro em: Supabase → SQL Editor → New query → Run

-- 1) Documentos do ranking (mesma estrutura do artefato: ltc/core, ltc/sch_A, ltc/res_A, ltc/audit_0001, ltc/photo_...)
create table if not exists public.ltc_docs (
  id         text primary key,
  data       jsonb not null,
  updated_at timestamptz not null default now()
);

-- 2) Administradores (quem pode gravar)
create table if not exists public.ltc_admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

-- 3) Segurança (RLS): todos leem, só administradores gravam
alter table public.ltc_docs   enable row level security;
alter table public.ltc_admins enable row level security;

create or replace function public.ltc_is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.ltc_admins where user_id = auth.uid());
$$;

drop policy if exists "ltc_docs leitura publica" on public.ltc_docs;
create policy "ltc_docs leitura publica" on public.ltc_docs
  for select to anon, authenticated using (true);

drop policy if exists "ltc_docs admin insere" on public.ltc_docs;
create policy "ltc_docs admin insere" on public.ltc_docs
  for insert to authenticated with check (public.ltc_is_admin());

drop policy if exists "ltc_docs admin altera" on public.ltc_docs;
create policy "ltc_docs admin altera" on public.ltc_docs
  for update to authenticated using (public.ltc_is_admin()) with check (public.ltc_is_admin());

drop policy if exists "ltc_docs admin exclui" on public.ltc_docs;
create policy "ltc_docs admin exclui" on public.ltc_docs
  for delete to authenticated using (public.ltc_is_admin());

drop policy if exists "ltc_admins ve a si mesmo" on public.ltc_admins;
create policy "ltc_admins ve a si mesmo" on public.ltc_admins
  for select to authenticated using (user_id = auth.uid());

-- 4) Depois de criar o seu usuário em Authentication → Users → Add user,
--    troque o e-mail abaixo pelo seu e rode só esta linha:
-- insert into public.ltc_admins (user_id) select id from auth.users where email = 'seu-email@exemplo.com';

-- 5) Permissões de acesso pela API (necessárias em projetos novos do Supabase)
grant usage on schema public to anon, authenticated;
grant select on public.ltc_docs to anon, authenticated;
grant insert, update, delete on public.ltc_docs to authenticated;
grant select on public.ltc_admins to authenticated;
grant execute on function public.ltc_is_admin() to anon, authenticated;

-- 6) Depois deste arquivo, rode também o supabase_jogadores.sql (contas de jogadores, CPF e lançamento pelo mandante).
