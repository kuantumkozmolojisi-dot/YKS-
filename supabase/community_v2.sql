-- Topluluk v2: sunucu sayaçları, en iyi cevap, kaydetme, şikayet, hız sınırı.
alter table public.community_posts
  add column if not exists comment_count integer not null default 0,
  add column if not exists solution_comment_id uuid,
  add column if not exists hidden boolean not null default false,
  add column if not exists edited_at timestamptz,
  add column if not exists hot_score double precision not null default 0;
alter table public.community_comments
  add column if not exists hidden boolean not null default false;

create table if not exists public.community_bookmarks (
  user_id uuid not null references auth.users(id) on delete cascade,
  post_id uuid not null references public.community_posts(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, post_id)
);
create table if not exists public.community_reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references auth.users(id) on delete cascade,
  post_id uuid not null references public.community_posts(id) on delete cascade,
  comment_id uuid references public.community_comments(id) on delete cascade,
  created_at timestamptz not null default now()
);
create unique index if not exists community_reports_once
  on public.community_reports (reporter_id, post_id, coalesce(comment_id, post_id));
create index if not exists idx_community_posts_hot on public.community_posts (hot_score desc);
create index if not exists idx_community_bookmarks_post on public.community_bookmarks (post_id);

create or replace function public.community_hot(likes int, comments int, created timestamptz)
returns double precision language sql immutable set search_path = '' as
$$ select log(likes + 2 * comments + 1) + extract(epoch from created) / 90000.0 $$;

-- Sayaçları, sıralama puanını ve çözüm tutarlılığını sunucu belirler.
create or replace function public.community_post_guard()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    if (select count(*) from public.community_posts
        where user_id = new.user_id and created_at > now() - interval '10 minutes') >= 5 then
      raise exception 'rate_limit';
    end if;
    new.likes := 0; new.comment_count := 0; new.hidden := false;
    new.solved := false; new.solution_comment_id := null;
    new.edited_at := null; new.created_at := now();
  else
    if new.title is distinct from old.title or new.body is distinct from old.body then
      new.edited_at := now();
    end if;
    if new.solution_comment_id is distinct from old.solution_comment_id
       and new.solution_comment_id is not null then
      if not exists (select 1 from public.community_comments c
                     where c.id = new.solution_comment_id and c.post_id = new.id) then
        raise exception 'invalid_solution';
      end if;
      new.solved := true;
    end if;
  end if;
  new.hot_score := public.community_hot(new.likes, new.comment_count, new.created_at);
  return new;
end $$;

create or replace function public.community_comment_guard()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.community_comments
      where user_id = new.user_id and created_at > now() - interval '10 minutes') >= 20 then
    raise exception 'rate_limit';
  end if;
  new.hidden := false; new.created_at := now();
  return new;
end $$;

create or replace function public.community_sync_counts()
returns trigger language plpgsql security definer set search_path = '' as $$
declare pid uuid := case when tg_op = 'DELETE' then old.post_id else new.post_id end;
begin
  if tg_table_name = 'community_post_likes' then
    update public.community_posts set likes =
      (select count(*) from public.community_post_likes where post_id = pid) where id = pid;
  else
    update public.community_posts set comment_count =
      (select count(*) from public.community_comments where post_id = pid and not hidden) where id = pid;
    if tg_op = 'DELETE' then
      update public.community_posts set solution_comment_id = null, solved = false
        where id = pid and solution_comment_id = old.id;
    end if;
  end if;
  return null;
end $$;

-- 3 farklı kullanıcı şikayet ederse içerik gizlenir (sahibi görmeye devam eder).
create or replace function public.community_apply_report()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.community_reports
      where post_id = new.post_id and comment_id is not distinct from new.comment_id) >= 3 then
    if new.comment_id is null then
      update public.community_posts set hidden = true where id = new.post_id;
    else
      update public.community_comments set hidden = true where id = new.comment_id and post_id = new.post_id;
    end if;
  end if;
  return null;
end $$;

revoke execute on function public.community_post_guard(), public.community_comment_guard(),
  public.community_sync_counts(), public.community_apply_report() from public, anon, authenticated;

drop trigger if exists community_post_guard on public.community_posts;
create trigger community_post_guard before insert or update on public.community_posts
  for each row execute function public.community_post_guard();
drop trigger if exists community_comment_guard on public.community_comments;
create trigger community_comment_guard before insert on public.community_comments
  for each row execute function public.community_comment_guard();
drop trigger if exists community_like_counts on public.community_post_likes;
create trigger community_like_counts after insert or delete on public.community_post_likes
  for each row execute function public.community_sync_counts();
drop trigger if exists community_comment_counts on public.community_comments;
create trigger community_comment_counts after insert or delete or update of hidden on public.community_comments
  for each row execute function public.community_sync_counts();
drop trigger if exists community_report_apply on public.community_reports;
create trigger community_report_apply after insert on public.community_reports
  for each row execute function public.community_apply_report();

drop policy if exists "community_posts_select_public" on public.community_posts;
create policy "community_posts_select_public" on public.community_posts
  for select to anon, authenticated using (not hidden or (select auth.uid()) = user_id);
drop policy if exists "community_comments_select_public" on public.community_comments;
create policy "community_comments_select_public" on public.community_comments
  for select to anon, authenticated using (not hidden or (select auth.uid()) = user_id);

alter table public.community_bookmarks enable row level security;
alter table public.community_reports enable row level security;
drop policy if exists "community_bookmarks_own" on public.community_bookmarks;
create policy "community_bookmarks_own" on public.community_bookmarks for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
drop policy if exists "community_reports_insert_own" on public.community_reports;
create policy "community_reports_insert_own" on public.community_reports for insert to authenticated
  with check ((select auth.uid()) = reporter_id);

revoke all on public.community_bookmarks, public.community_reports from anon, authenticated;
grant select, insert, delete on public.community_bookmarks to authenticated;
grant insert on public.community_reports to authenticated;
revoke update, truncate, references, trigger on public.community_posts, public.community_comments from authenticated;
grant update (title, body, category, subject, solved, solution_comment_id) on public.community_posts to authenticated;

do $$ begin
  alter publication supabase_realtime add table public.community_posts;
exception when duplicate_object then null; end $$;
