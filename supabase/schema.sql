-- YKS Master PWA - Supabase PostgreSQL Şeması
-- Bu SQL kodunu Supabase Dashboard > SQL Editor bölümünde çalıştırın.
--
-- E-POSTA DOĞRULAMASI OLMADAN DİREKT KAYIT İÇİN:
-- Supabase Dashboard > Authentication > Providers > Email bölümünde
-- "Confirm email" seçeneğini KAPALI (OFF) konuma getirin.
-- Böylece öğrenciler kayıt oldukları anda doğrulama linki beklemeden oturum açar.

-- 0. Kullanıcı Profilleri (Supabase Auth ile eşleşir)
create table if not exists public.user_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null check (char_length(full_name) between 1 and 60),
  email text not null,
  track text not null default 'SAY' check (track in ('SAY', 'EA', 'SÖZ', 'DİL')),
  created_at timestamptz not null default now()
);

-- 1. Deneme Sonuçları Tablosu
create table if not exists public.yks_results (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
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
alter table public.yks_results add column if not exists user_id uuid references auth.users(id) on delete set null;

-- 2. Öğrenci Topluluğu Gönderileri
create table if not exists public.community_posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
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
alter table public.community_posts add column if not exists user_id uuid references auth.users(id) on delete set null;

-- 3. Topluluk Yorumları
create table if not exists public.community_comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.community_posts(id) on delete cascade,
  user_id uuid references auth.users(id) on delete set null,
  author_name text not null check (char_length(author_name) between 1 and 40),
  author_track text not null default 'SAY',
  body text not null check (char_length(body) between 1 and 600),
  created_at timestamptz not null default now()
);
alter table public.community_comments add column if not exists user_id uuid references auth.users(id) on delete set null;

-- 4. Çalışma Hedefleri
create table if not exists public.study_goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  title text not null check (char_length(title) between 1 and 120),
  subject text not null default 'Genel',
  target_questions integer,
  completed boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.study_goals add column if not exists user_id uuid references auth.users(id) on delete set null;

-- İndeksler
create index if not exists idx_yks_results_created_at on public.yks_results (created_at desc);
create index if not exists idx_yks_results_user_id on public.yks_results (user_id);
create index if not exists idx_community_posts_created_at on public.community_posts (created_at desc);
create index if not exists idx_community_comments_post_id on public.community_comments (post_id);
create index if not exists idx_study_goals_created_at on public.study_goals (created_at desc);
create index if not exists idx_study_goals_user_id on public.study_goals (user_id);

-- Satır Düzeyi Güvenlik (RLS)
alter table public.user_profiles enable row level security;
alter table public.yks_results enable row level security;
alter table public.community_posts enable row level security;
alter table public.community_comments enable row level security;
alter table public.study_goals enable row level security;

-- Profil politikaları: Herkes kendi profilini yönetebilir
drop policy if exists "user_profiles_select_own" on public.user_profiles;
create policy "user_profiles_select_own" on public.user_profiles for select using (auth.uid() = id);
drop policy if exists "user_profiles_insert_own" on public.user_profiles;
create policy "user_profiles_insert_own" on public.user_profiles for insert with check (auth.uid() = id);
drop policy if exists "user_profiles_update_own" on public.user_profiles;
create policy "user_profiles_update_own" on public.user_profiles for update using (auth.uid() = id);

-- Deneme sonuçları: Kullanıcı kendi kayıtlarını görür/ekler (anonim kayıtlar da desteklenir)
drop policy if exists "yks_results_select_all" on public.yks_results;
create policy "yks_results_select_all" on public.yks_results for select using (user_id is null or auth.uid() = user_id);
drop policy if exists "yks_results_insert_all" on public.yks_results;
create policy "yks_results_insert_all" on public.yks_results for insert with check (user_id is null or auth.uid() = user_id);

-- Topluluk politikaları
drop policy if exists "community_posts_select_all" on public.community_posts;
create policy "community_posts_select_all" on public.community_posts for select using (true);
drop policy if exists "community_posts_insert_all" on public.community_posts;
create policy "community_posts_insert_all" on public.community_posts for insert with check (true);
drop policy if exists "community_posts_update_all" on public.community_posts;
create policy "community_posts_update_all" on public.community_posts for update using (true);
drop policy if exists "community_posts_delete_own" on public.community_posts;
create policy "community_posts_delete_own" on public.community_posts for delete using (user_id is null or auth.uid() = user_id);

drop policy if exists "community_comments_select_all" on public.community_comments;
create policy "community_comments_select_all" on public.community_comments for select using (true);
drop policy if exists "community_comments_insert_all" on public.community_comments;
create policy "community_comments_insert_all" on public.community_comments for insert with check (true);

-- Çalışma hedefleri
drop policy if exists "study_goals_all" on public.study_goals;
create policy "study_goals_all" on public.study_goals for all using (user_id is null or auth.uid() = user_id) with check (user_id is null or auth.uid() = user_id);
