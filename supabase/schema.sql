-- YKS Master PWA - Supabase PostgreSQL Şeması
-- Bu SQL kodunu Supabase Dashboard > SQL Editor bölümünde çalıştırın.

-- 1. Deneme Sonuçları Tablosu
create table if not exists public.yks_results (
  id uuid primary key default gen_random_uuid(),
  exam_id text not null,
  exam_title text not null,
  exam_type text not null check (exam_type in ('TYT', 'AYT')),
  total_net numeric(6, 2) not null default 0,
  total_correct integer not null default 0,
  total_wrong integer not null default 0,
  total_blank integer not null default 0,
  duration_used_seconds integer,
  result_data jsonb,
  created_at timestamptz not null default now()
);

-- 2. Öğrenci Topluluğu Gönderileri
create table if not exists public.community_posts (
  id uuid primary key default gen_random_uuid(),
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

-- 3. Topluluk Yorumları
create table if not exists public.community_comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.community_posts(id) on delete cascade,
  author_name text not null check (char_length(author_name) between 1 and 40),
  author_track text not null default 'SAY',
  body text not null check (char_length(body) between 1 and 600),
  created_at timestamptz not null default now()
);

-- 4. Çalışma Hedefleri
create table if not exists public.study_goals (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 120),
  subject text not null default 'Genel',
  target_questions integer,
  completed boolean not null default false,
  created_at timestamptz not null default now()
);

-- İndeksler
create index if not exists idx_yks_results_created_at on public.yks_results (created_at desc);
create index if not exists idx_community_posts_created_at on public.community_posts (created_at desc);
create index if not exists idx_community_comments_post_id on public.community_comments (post_id);
create index if not exists idx_study_goals_created_at on public.study_goals (created_at desc);

-- Satır Düzeyi Güvenlik (RLS)
alter table public.yks_results enable row level security;
alter table public.community_posts enable row level security;
alter table public.community_comments enable row level security;
alter table public.study_goals enable row level security;

-- Not: Kullanıcı girişi (Supabase Auth) eklediğinizde politikaları `auth.uid() = user_id` ile daraltın.
-- Şu anki anonim/topluluk modunda kontrollü okuma ve yazma politikaları:
drop policy if exists "yks_results_select_all" on public.yks_results;
create policy "yks_results_select_all" on public.yks_results for select using (true);
drop policy if exists "yks_results_insert_all" on public.yks_results;
create policy "yks_results_insert_all" on public.yks_results for insert with check (true);

drop policy if exists "community_posts_select_all" on public.community_posts;
create policy "community_posts_select_all" on public.community_posts for select using (true);
drop policy if exists "community_posts_insert_all" on public.community_posts;
create policy "community_posts_insert_all" on public.community_posts for insert with check (true);
drop policy if exists "community_posts_update_all" on public.community_posts;
create policy "community_posts_update_all" on public.community_posts for update using (true);
drop policy if exists "community_posts_delete_all" on public.community_posts;
create policy "community_posts_delete_all" on public.community_posts for delete using (true);

drop policy if exists "community_comments_select_all" on public.community_comments;
create policy "community_comments_select_all" on public.community_comments for select using (true);
drop policy if exists "community_comments_insert_all" on public.community_comments;
create policy "community_comments_insert_all" on public.community_comments for insert with check (true);

drop policy if exists "study_goals_all" on public.study_goals;
create policy "study_goals_all" on public.study_goals for all using (true) with check (true);
