-- YKS Master: initial secure hosted schema
-- Project ref: nvvlpbfawteqnooilszu
-- Apply only to the dedicated YKS Supabase project.

create table if not exists public.user_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null check (char_length(full_name) between 1 and 60),
  email text not null,
  track text not null default 'SAY' check (track in ('SAY', 'EA', 'SÖZ', 'DİL')),
  created_at timestamptz not null default now()
);

create table if not exists public.yks_results (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  exam_id text not null,
  exam_title text not null,
  exam_type text not null check (exam_type in ('TYT', 'AYT')),
  total_net numeric(6, 2) not null default 0,
  total_correct integer not null default 0 check (total_correct >= 0),
  total_wrong integer not null default 0 check (total_wrong >= 0),
  total_blank integer not null default 0 check (total_blank >= 0),
  duration_used_seconds integer check (duration_used_seconds is null or duration_used_seconds >= 0),
  result_data jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.community_posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  author_name text not null check (char_length(author_name) between 1 and 40),
  author_track text not null default 'SAY' check (author_track in ('SAY', 'EA', 'SÖZ', 'DİL')),
  category text not null check (category in ('Soru Paylaşımı', 'Çalışma Stratejisi', 'TYT Tartışma', 'AYT Tartışma', 'Kaynak Önerisi', 'Motivasyon')),
  subject text,
  title text not null check (char_length(title) between 1 and 140),
  body text not null check (char_length(body) between 1 and 1200),
  likes integer not null default 0 check (likes >= 0),
  solved boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.community_comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.community_posts(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  author_name text not null check (char_length(author_name) between 1 and 40),
  author_track text not null default 'SAY' check (author_track in ('SAY', 'EA', 'SÖZ', 'DİL')),
  body text not null check (char_length(body) between 1 and 600),
  created_at timestamptz not null default now()
);

create table if not exists public.study_goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 120),
  subject text not null default 'Genel',
  target_questions integer check (target_questions is null or target_questions >= 0),
  completed boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.community_post_likes (
  post_id uuid not null references public.community_posts(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);

create index if not exists idx_yks_results_user_created
  on public.yks_results (user_id, created_at desc);
create index if not exists idx_community_posts_created
  on public.community_posts (created_at desc);
create index if not exists idx_community_posts_user
  on public.community_posts (user_id, created_at desc);
create index if not exists idx_community_comments_post_created
  on public.community_comments (post_id, created_at asc);
create index if not exists idx_study_goals_user_created
  on public.study_goals (user_id, created_at desc);

alter table public.user_profiles enable row level security;
alter table public.yks_results enable row level security;
alter table public.community_posts enable row level security;
alter table public.community_comments enable row level security;
alter table public.community_post_likes enable row level security;
alter table public.study_goals enable row level security;

drop policy if exists "user_profiles_select_own" on public.user_profiles;
drop policy if exists "user_profiles_insert_own" on public.user_profiles;
drop policy if exists "user_profiles_update_own" on public.user_profiles;
drop policy if exists "yks_results_select_all" on public.yks_results;
drop policy if exists "yks_results_insert_all" on public.yks_results;
drop policy if exists "yks_results_select_own" on public.yks_results;
drop policy if exists "yks_results_insert_own" on public.yks_results;
drop policy if exists "community_posts_select_all" on public.community_posts;
drop policy if exists "community_posts_insert_all" on public.community_posts;
drop policy if exists "community_posts_update_all" on public.community_posts;
drop policy if exists "community_posts_delete_own" on public.community_posts;
drop policy if exists "community_posts_select_public" on public.community_posts;
drop policy if exists "community_posts_insert_own" on public.community_posts;
drop policy if exists "community_posts_update_own" on public.community_posts;
drop policy if exists "community_posts_delete_own_v2" on public.community_posts;
drop policy if exists "community_comments_select_all" on public.community_comments;
drop policy if exists "community_comments_insert_all" on public.community_comments;
drop policy if exists "community_comments_select_public" on public.community_comments;
drop policy if exists "community_comments_insert_own" on public.community_comments;
drop policy if exists "community_comments_delete_own" on public.community_comments;
drop policy if exists "community_post_likes_select_public" on public.community_post_likes;
drop policy if exists "community_post_likes_insert_own" on public.community_post_likes;
drop policy if exists "community_post_likes_delete_own" on public.community_post_likes;
drop policy if exists "study_goals_all" on public.study_goals;
drop policy if exists "study_goals_select_own" on public.study_goals;
drop policy if exists "study_goals_insert_own" on public.study_goals;
drop policy if exists "study_goals_update_own" on public.study_goals;
drop policy if exists "study_goals_delete_own" on public.study_goals;

create policy "user_profiles_select_own"
  on public.user_profiles for select to authenticated
  using ((select auth.uid()) = id);
create policy "user_profiles_insert_own"
  on public.user_profiles for insert to authenticated
  with check ((select auth.uid()) = id);
create policy "user_profiles_update_own"
  on public.user_profiles for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

create policy "yks_results_select_own"
  on public.yks_results for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "yks_results_insert_own"
  on public.yks_results for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "community_posts_select_public"
  on public.community_posts for select to anon, authenticated
  using (true);
create policy "community_posts_insert_own"
  on public.community_posts for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy "community_posts_update_own"
  on public.community_posts for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
create policy "community_posts_delete_own_v2"
  on public.community_posts for delete to authenticated
  using ((select auth.uid()) = user_id);

create policy "community_comments_select_public"
  on public.community_comments for select to anon, authenticated
  using (true);
create policy "community_comments_insert_own"
  on public.community_comments for insert to authenticated
  with check (
    (select auth.uid()) = user_id
    and exists (
      select 1 from public.community_posts p where p.id = post_id
    )
  );
create policy "community_comments_delete_own"
  on public.community_comments for delete to authenticated
  using ((select auth.uid()) = user_id);

create policy "community_post_likes_select_public"
  on public.community_post_likes for select to anon, authenticated
  using (true);
create policy "community_post_likes_insert_own"
  on public.community_post_likes for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy "community_post_likes_delete_own"
  on public.community_post_likes for delete to authenticated
  using ((select auth.uid()) = user_id);

create policy "study_goals_select_own"
  on public.study_goals for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "study_goals_insert_own"
  on public.study_goals for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy "study_goals_update_own"
  on public.study_goals for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
create policy "study_goals_delete_own"
  on public.study_goals for delete to authenticated
  using ((select auth.uid()) = user_id);

revoke all on public.user_profiles, public.yks_results, public.community_posts,
  public.community_comments, public.community_post_likes, public.study_goals from anon;
grant select, insert, update on public.user_profiles to authenticated;
grant select, insert on public.yks_results to authenticated;
grant select on public.community_posts, public.community_comments, public.community_post_likes to anon, authenticated;
grant insert, update, delete on public.community_posts to authenticated;
grant insert, delete on public.community_comments to authenticated;
grant insert, delete on public.community_post_likes to authenticated;
grant select, insert, update, delete on public.study_goals to authenticated;

-- Topluluk v2 için bu dosyadan sonra supabase/community_v2.sql dosyasını da çalıştırın.
-- Çalışma grupları ve tercihler için supabase/study_groups.sql dosyasını da çalıştırın.
