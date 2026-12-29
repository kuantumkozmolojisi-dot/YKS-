-- Çalışma grupları, üyelik, canlı durum ve günlük süreler; profil tercihleri.
alter table public.user_profiles add column if not exists preferences jsonb not null default '{}'::jsonb;

create table if not exists public.study_groups (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  code text not null unique,
  name text not null check (char_length(name) between 2 and 30),
  description text not null default '' check (char_length(description) <= 200),
  category text not null default 'Genel' check (category in ('Genel','TYT','SAY','EA','SÖZ','DİL')),
  goal_minutes integer not null default 240 check (goal_minutes between 30 and 960),
  max_members integer not null default 20 check (max_members between 2 and 50),
  member_count integer not null default 0,
  is_public boolean not null default true,
  created_at timestamptz not null default now()
);
create table if not exists public.study_group_members (
  group_id uuid not null references public.study_groups(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (group_id, user_id)
);
create table if not exists public.study_status (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 40),
  track text not null default 'SAY',
  character text not null default 'kedi' check (char_length(character) <= 20),
  day date not null,
  seconds integer not null default 0 check (seconds between 0 and 86400),
  subject text not null default 'tarih' check (char_length(subject) <= 30),
  studying_since timestamptz,
  studying_until timestamptz,
  updated_at timestamptz not null default now()
);
create table if not exists public.study_days (
  user_id uuid not null references auth.users(id) on delete cascade,
  day date not null,
  seconds integer not null default 0 check (seconds between 0 and 86400),
  primary key (user_id, day)
);
create index if not exists idx_study_group_members_user on public.study_group_members (user_id);
create index if not exists idx_study_groups_public on public.study_groups (is_public, member_count desc);
create index if not exists idx_study_groups_owner on public.study_groups (owner_id);

create or replace function public.is_study_member(gid uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.study_group_members where group_id = gid and user_id = auth.uid())
$$;
create or replace function public.shares_study_group(other uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.study_group_members a
    join public.study_group_members b on a.group_id = b.group_id
    where a.user_id = auth.uid() and b.user_id = other)
$$;

create or replace function public.study_member_count() returns trigger
language plpgsql security definer set search_path = '' as $$
declare gid uuid := case when tg_op = 'DELETE' then old.group_id else new.group_id end;
begin
  update public.study_groups set member_count =
    (select count(*) from public.study_group_members where group_id = gid) where id = gid;
  return null;
end $$;
drop trigger if exists study_member_count on public.study_group_members;
create trigger study_member_count after insert or delete on public.study_group_members
  for each row execute function public.study_member_count();

-- Aynı günün süresi başka cihazdan küçük değerle ezilmez.
create or replace function public.study_keep_max() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.day = old.day then new.seconds := greatest(new.seconds, old.seconds); end if;
  return new;
end $$;
drop trigger if exists study_days_keep_max on public.study_days;
create trigger study_days_keep_max before update on public.study_days
  for each row execute function public.study_keep_max();
drop trigger if exists study_status_keep_max on public.study_status;
create trigger study_status_keep_max before update on public.study_status
  for each row execute function public.study_keep_max();

create or replace function public.join_study_group(p_code text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare g public.study_groups; me uuid := auth.uid();
begin
  if me is null then raise exception 'login_required'; end if;
  select * into g from public.study_groups where code = upper(trim(p_code)) for update;
  if not found then raise exception 'group_not_found'; end if;
  if exists (select 1 from public.study_group_members where group_id = g.id and user_id = me) then return g.id; end if;
  if (select count(*) from public.study_group_members where group_id = g.id) >= g.max_members then raise exception 'group_full'; end if;
  if (select count(*) from public.study_group_members where user_id = me) >= 10 then raise exception 'too_many_groups'; end if;
  insert into public.study_group_members (group_id, user_id) values (g.id, me);
  return g.id;
end $$;

create or replace function public.create_study_group(p_name text, p_description text, p_category text, p_goal int, p_max int, p_public boolean)
returns uuid language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); gid uuid; new_code text;
begin
  if me is null then raise exception 'login_required'; end if;
  if (select count(*) from public.study_groups where owner_id = me) >= 5 then raise exception 'too_many_groups'; end if;
  new_code := upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6));
  insert into public.study_groups (owner_id, code, name, description, category, goal_minutes, max_members, is_public)
  values (me, new_code, trim(p_name), trim(p_description), p_category, p_goal, p_max, p_public) returning id into gid;
  insert into public.study_group_members (group_id, user_id) values (gid, me);
  return gid;
end $$;

revoke execute on function public.study_member_count(), public.study_keep_max() from public, anon, authenticated;
revoke execute on function public.is_study_member(uuid), public.shares_study_group(uuid),
  public.join_study_group(text), public.create_study_group(text,text,text,int,int,boolean) from public, anon;
grant execute on function public.is_study_member(uuid), public.shares_study_group(uuid),
  public.join_study_group(text), public.create_study_group(text,text,text,int,int,boolean) to authenticated;

alter table public.study_groups enable row level security;
alter table public.study_group_members enable row level security;
alter table public.study_status enable row level security;
alter table public.study_days enable row level security;

drop policy if exists "study_groups_select" on public.study_groups;
create policy "study_groups_select" on public.study_groups for select to authenticated
  using (is_public or public.is_study_member(id));
drop policy if exists "study_groups_delete_own" on public.study_groups;
create policy "study_groups_delete_own" on public.study_groups for delete to authenticated
  using ((select auth.uid()) = owner_id);
drop policy if exists "study_members_select" on public.study_group_members;
create policy "study_members_select" on public.study_group_members for select to authenticated
  using (public.is_study_member(group_id));
drop policy if exists "study_members_delete" on public.study_group_members;
create policy "study_members_delete" on public.study_group_members for delete to authenticated
  using ((select auth.uid()) = user_id or exists (select 1 from public.study_groups g where g.id = group_id and g.owner_id = (select auth.uid())));
drop policy if exists "study_status_select" on public.study_status;
create policy "study_status_select" on public.study_status for select to authenticated
  using ((select auth.uid()) = user_id or public.shares_study_group(user_id));
drop policy if exists "study_status_insert" on public.study_status;
create policy "study_status_insert" on public.study_status for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists "study_status_update" on public.study_status;
create policy "study_status_update" on public.study_status for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
drop policy if exists "study_days_select" on public.study_days;
create policy "study_days_select" on public.study_days for select to authenticated
  using ((select auth.uid()) = user_id or public.shares_study_group(user_id));
drop policy if exists "study_days_insert" on public.study_days;
create policy "study_days_insert" on public.study_days for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists "study_days_update" on public.study_days;
create policy "study_days_update" on public.study_days for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

revoke all on public.study_groups, public.study_group_members, public.study_status, public.study_days from anon, authenticated;
grant select, delete on public.study_groups, public.study_group_members to authenticated;
grant select, insert, update on public.study_status, public.study_days to authenticated;
