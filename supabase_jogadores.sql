-- Ranking de Tênis LTC 2027 — ATUALIZAÇÃO: contas de jogadores, CPF e lançamento pelo mandante
-- Rode este script inteiro UMA vez em: Supabase → SQL Editor → nova aba (+) → colar → Run.
-- Pode rodar de novo sem problema (ele não apaga dados).

-- 1) Controle de versão dos documentos (evita que um lançamento sobrescreva outro)
alter table public.ltc_docs add column if not exists rev integer not null default 0;

-- 2) Dados pessoais dos inscritos (privados: só o administrador lê e grava)
create table if not exists public.ltc_people (
  player_id  text primary key,
  cls        text not null check (cls in ('A', 'B')),
  name       text not null,
  email      text,
  cpf        text check (cpf is null or cpf ~ '^[0-9]{11}$'),
  phone      text not null default '',
  user_id    uuid unique references auth.users (id) on delete set null,
  linked_at  timestamptz,
  updated_at timestamptz not null default now()
);
create unique index if not exists ltc_people_email_uq on public.ltc_people (lower(email)) where email is not null and email <> '';
create unique index if not exists ltc_people_cpf_uq   on public.ltc_people (cpf)         where cpf is not null and cpf <> '';
alter table public.ltc_people enable row level security;

drop policy if exists "ltc_people admin le"      on public.ltc_people;
drop policy if exists "ltc_people admin insere"  on public.ltc_people;
drop policy if exists "ltc_people admin altera"  on public.ltc_people;
drop policy if exists "ltc_people admin exclui"  on public.ltc_people;
drop policy if exists "ltc_people jogador le o seu" on public.ltc_people;
create policy "ltc_people admin le"      on public.ltc_people for select to authenticated using (public.ltc_is_admin());
create policy "ltc_people admin insere"  on public.ltc_people for insert to authenticated with check (public.ltc_is_admin());
create policy "ltc_people admin altera"  on public.ltc_people for update to authenticated using (public.ltc_is_admin()) with check (public.ltc_is_admin());
create policy "ltc_people admin exclui"  on public.ltc_people for delete to authenticated using (public.ltc_is_admin());
create policy "ltc_people jogador le o seu" on public.ltc_people for select to authenticated using (user_id = auth.uid());

-- 3) Cadastro do jogador: confere se e-mail + CPF pertencem a uma inscrição sem conta
create or replace function public.ltc_signup_check(p_email text, p_cpf text)
returns text language plpgsql stable security definer set search_path = public as $$
declare r public.ltc_people;
begin
  select * into r from public.ltc_people
   where lower(email) = lower(trim(coalesce(p_email, '')))
     and cpf = regexp_replace(coalesce(p_cpf, ''), '[^0-9]', '', 'g');
  if not found then return 'nao_encontrado'; end if;
  if r.user_id is not null then return 'ja_cadastrado'; end if;
  return 'ok';
end $$;

-- 4) Quem sou eu (e vínculo automático da conta à inscrição, conferindo e-mail + CPF)
create or replace function public.ltc_whoami()
returns jsonb language plpgsql volatile security definer set search_path = public as $$
declare
  v_uid   uuid := auth.uid();
  v_email text := lower(coalesce(auth.jwt() ->> 'email', ''));
  v_cpf   text := regexp_replace(coalesce(auth.jwt() -> 'user_metadata' ->> 'cpf', ''), '[^0-9]', '', 'g');
  r public.ltc_people;
begin
  if v_uid is null then return jsonb_build_object('role', 'visitor'); end if;
  select * into r from public.ltc_people where user_id = v_uid;
  if r.player_id is null and v_cpf <> '' then
    update public.ltc_people set user_id = v_uid, linked_at = now()
     where lower(email) = v_email and cpf = v_cpf and user_id is null
     returning * into r;
  end if;
  if exists (select 1 from public.ltc_admins where user_id = v_uid) then
    return jsonb_build_object('role', 'admin', 'email', v_email, 'player_id', r.player_id);
  end if;
  if r.player_id is null then return jsonb_build_object('role', 'unlinked', 'email', v_email); end if;
  return jsonb_build_object('role', 'player', 'email', v_email, 'player_id', r.player_id, 'cls', r.cls, 'name', r.name);
end $$;

-- 5) Validação de placar (mesmas regras do app)
create or replace function public.ltc_int(v jsonb) returns integer language sql immutable as $$
  select case when jsonb_typeof(v) = 'number' and (v #>> '{}')::numeric = trunc((v #>> '{}')::numeric) then (v #>> '{}')::integer end;
$$;
create or replace function public.ltc_valid_set(s jsonb) returns boolean language plpgsql immutable as $$
declare a int; b int; w int; l int;
begin
  if jsonb_typeof(s) <> 'array' or jsonb_array_length(s) <> 2 then return false; end if;
  a := public.ltc_int(s -> 0); b := public.ltc_int(s -> 1);
  if a is null or b is null or a < 0 or b < 0 then return false; end if;
  w := greatest(a, b); l := least(a, b);
  return (w = 6 and l <= 4) or (w = 7 and l in (5, 6));
end $$;
create or replace function public.ltc_valid_mtb(s jsonb) returns boolean language plpgsql immutable as $$
declare a int; b int; w int; l int;
begin
  if jsonb_typeof(s) <> 'array' or jsonb_array_length(s) <> 2 then return false; end if;
  a := public.ltc_int(s -> 0); b := public.ltc_int(s -> 1);
  if a is null or b is null or a < 0 or b < 0 then return false; end if;
  w := greatest(a, b); l := least(a, b);
  if w < 10 or w - l < 2 then return false; end if;
  if w > 10 and w - l <> 2 then return false; end if;
  return true;
end $$;

-- 6) Lançamento de resultado pelo MANDANTE (uma vez; correções só pelo administrador)
create or replace function public.ltc_submit_result(p_cls text, p_n integer, p_result jsonb)
returns jsonb language plpgsql volatile security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid(); v_pid text; v_pname text;
  v_core jsonb; v_game jsonb; v_hp int; v_ap int; v_map jsonb; v_home text; v_away text;
  v_res_id text := 'ltc/res_' || p_cls; v_res jsonb;
  v_today date := (now() at time zone 'America/Sao_Paulo')::date;
  v_type text; v_month int; v_date text; v_d date; s1 jsonb; s2 jsonb; tb jsonb; v_win text;
  v_now text := to_char(now() at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"');
  v_code text; v_r jsonb; v_entry jsonb; v_chunk_id text; v_chunk jsonb; v_num int;
begin
  if v_uid is null then raise exception 'Faça login para lançar resultados.'; end if;
  if p_cls not in ('A', 'B') or p_n is null or p_n < 1 or p_n > 378 then raise exception 'Partida inválida.'; end if;
  select player_id, name into v_pid, v_pname from public.ltc_people where user_id = v_uid;
  if v_pid is null then raise exception 'Sua conta não está vinculada a uma inscrição.'; end if;

  select data into v_core from public.ltc_docs where id = 'ltc/core';
  if v_core is null or (v_core -> 'classes' -> p_cls ->> 'status') is distinct from 'publicado' then
    raise exception 'Lançamentos da Classe % não estão liberados (calendário não publicado ou temporada encerrada).', p_cls;
  end if;
  v_game := v_core -> 'base' -> 'games' -> (p_n - 1);
  v_hp := (v_game ->> 1)::int; v_ap := (v_game ->> 2)::int;
  select d -> 'map' into v_map from jsonb_array_elements(v_core -> 'draws') d
   where d ->> 'cls' = p_cls and d ->> 'status' = 'vigente' limit 1;
  v_home := v_map ->> (v_hp - 1); v_away := v_map ->> (v_ap - 1);
  if v_home is null or v_away is null then raise exception 'Partida contra Bye não recebe resultado.'; end if;
  if v_home <> v_pid then raise exception 'Somente o mandante pode lançar o resultado desta partida.'; end if;

  select data into v_res from public.ltc_docs where id = v_res_id for update;
  if v_res is null then v_res := '{"items":{}}'::jsonb; end if;
  if (v_res -> 'items') ? p_n::text then raise exception 'Esta partida já tem resultado. Correções somente pelo administrador.'; end if;

  v_type := p_result ->> 'type';
  v_month := public.ltc_int(p_result -> 'month');
  if v_month is null or v_month < 0 or v_month > 8 then raise exception 'Informe o mês de realização (março a novembro de 2027).'; end if;
  if make_date(2027, v_month + 3, 1) > v_today then raise exception 'Mês de realização futuro.'; end if;
  v_date := coalesce(p_result ->> 'date', '');
  if v_date <> '' then
    begin v_d := v_date::date; exception when others then raise exception 'Data inválida.'; end;
    if extract(year from v_d) <> 2027 or extract(month from v_d) <> v_month + 3 then raise exception 'A data deve estar dentro do mês de realização.'; end if;
    if v_d > v_today then raise exception 'Data futura.'; end if;
  end if;

  if v_type = 'wo' then
    v_win := p_result ->> 'woWinner';
    if v_win is null or v_win not in ('H', 'A') then raise exception 'Identifique o vencedor do W.O.'; end if;
    s1 := case when v_win = 'H' then '[6,0]'::jsonb else '[0,6]'::jsonb end; s2 := s1; tb := 'null'::jsonb;
  elsif v_type = 'played' then
    s1 := p_result -> 's1'; s2 := p_result -> 's2'; tb := coalesce(p_result -> 'tb', 'null'::jsonb);
    if not public.ltc_valid_set(s1) or not public.ltc_valid_set(s2) then raise exception 'Placar de set inválido (válidos: 6x0 a 6x4, 7x5, 7x6).'; end if;
    if ((s1 ->> 0)::int > (s1 ->> 1)::int) = ((s2 ->> 0)::int > (s2 ->> 1)::int) then
      if jsonb_typeof(tb) <> 'null' then raise exception 'Partida 2x0: não preencha o match tie-break.'; end if;
      v_win := case when (s1 ->> 0)::int > (s1 ->> 1)::int then 'H' else 'A' end;
    else
      if jsonb_typeof(tb) = 'null' or not public.ltc_valid_mtb(tb) then raise exception 'Match tie-break inválido (mín. 10 pontos e diferença de 2).'; end if;
      v_win := case when (tb ->> 0)::int > (tb ->> 1)::int then 'H' else 'A' end;
    end if;
  else
    raise exception 'Tipo de resultado inválido.';
  end if;

  v_code := p_cls || '-' || lpad(p_n::text, 3, '0');
  v_r := jsonb_build_object(
    'id', 'R' || upper(substr(md5(random()::text || clock_timestamp()::text), 1, 16)),
    'n', p_n, 'month', v_month, 'date', v_date, 'type', v_type, 's1', s1, 's2', s2, 'tb', tb,
    'winnerId', case when v_win = 'H' then v_home else v_away end,
    'wo', v_type = 'wo', 'woWinner', case when v_type = 'wo' then to_jsonb(v_win) else 'null'::jsonb end,
    'obs', left(coalesce(p_result ->> 'obs', ''), 500), 'createdAt', v_now, 'updatedAt', v_now,
    'by', jsonb_build_object('role', 'mandante', 'playerId', v_pid, 'name', v_pname, 'at', v_now));

  insert into public.ltc_docs (id, data, rev, updated_at)
  values (v_res_id, jsonb_set(v_res, array['items', p_n::text], v_r, true), 1, now())
  on conflict (id) do update set data = excluded.data, rev = public.ltc_docs.rev + 1, updated_at = now();

  -- histórico (mesmo formato do app, em blocos de 150)
  v_entry := jsonb_build_object('id', 'L' || upper(substr(md5(random()::text || clock_timestamp()::text), 1, 16)), 'ts', v_now,
    'op', 'Inclusão de resultado (lançado pelo mandante)', 'entity', v_code, 'before', null, 'after', v_r, 'reason', 'Lançado por ' || v_pname);
  select id, data into v_chunk_id, v_chunk from public.ltc_docs where id ~ '^ltc/audit_[0-9]{4}$' order by id desc limit 1 for update;
  if v_chunk_id is null or jsonb_array_length(coalesce(v_chunk -> 'items', '[]'::jsonb)) >= 150 then
    v_num := coalesce(substr(v_chunk_id, 11)::int, 0) + 1;
    insert into public.ltc_docs (id, data, rev, updated_at) values ('ltc/audit_' || lpad(v_num::text, 4, '0'), jsonb_build_object('items', jsonb_build_array(v_entry)), 1, now());
  else
    update public.ltc_docs set data = jsonb_set(v_chunk, '{items}', coalesce(v_chunk -> 'items', '[]'::jsonb) || jsonb_build_array(v_entry)), rev = rev + 1, updated_at = now()
     where id = v_chunk_id;
  end if;
  return v_r;
end $$;

-- 7) Permissões de acesso pela API (necessárias neste projeto)
grant select on public.ltc_docs to anon, authenticated;
grant insert, update, delete on public.ltc_docs to authenticated;
grant select, insert, update, delete on public.ltc_people to authenticated;
grant execute on function public.ltc_signup_check(text, text) to anon, authenticated;
grant execute on function public.ltc_whoami() to anon, authenticated;
grant execute on function public.ltc_submit_result(text, integer, jsonb) to authenticated;
revoke execute on function public.ltc_submit_result(text, integer, jsonb) from public, anon;
