-- ============================================================
-- FOREVER & ALWAYS — Skema Database Supabase
-- Jalankan seluruh file ini di Supabase Dashboard -> SQL Editor.
-- Aman dijalankan berulang (idempotent).
-- ============================================================

-- ---------- 1. TABEL ----------

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'Admin',
  role text not null default 'viewer' check (role in ('admin','viewer')),
  created_at timestamptz not null default now()
);

create table if not exists public.memories_photos (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text default '',
  file_path text not null,
  event_date date,
  display_order int not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.memories_videos (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text default '',
  file_path text not null,
  thumbnail_path text,
  event_date date,
  display_order int not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.journey_timeline (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text default '',
  image_path text,
  event_date date not null,
  display_order int not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.love_letters (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  content text not null,
  letter_date date,
  display_order int not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.music_tracks (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  artist text default '',
  file_path text not null,
  display_order int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.site_settings (
  id uuid primary key default gen_random_uuid(),
  setting_key text not null unique,
  setting_value text not null default '',
  updated_at timestamptz not null default now()
);

-- ---------- 2. INDEX ----------

create index if not exists idx_photos_published_order on public.memories_photos (is_published, display_order, event_date desc);
create index if not exists idx_videos_published_order on public.memories_videos (is_published, display_order, event_date desc);
create index if not exists idx_timeline_published_date on public.journey_timeline (is_published, event_date desc);
create index if not exists idx_letters_published_order on public.love_letters (is_published, display_order, letter_date desc);
create index if not exists idx_music_active_order on public.music_tracks (is_active, display_order);

-- ---------- 3. FUNGSI HELPER ----------

-- updated_at otomatis
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

do $$
declare t text;
begin
  foreach t in array array['memories_photos','memories_videos','journey_timeline','love_letters','music_tracks','site_settings']
  loop
    execute format('drop trigger if exists trg_%s_updated on public.%s', t, t);
    execute format('create trigger trg_%s_updated before update on public.%s for each row execute function public.set_updated_at()', t, t);
  end loop;
end $$;

-- Cek apakah user saat ini adalah admin
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- Auto-buat profile saat user baru sign up (selalu role viewer)
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'display_name','User'))
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- 4. RLS — TABEL ----------

alter table public.profiles enable row level security;
alter table public.memories_photos enable row level security;
alter table public.memories_videos enable row level security;
alter table public.journey_timeline enable row level security;
alter table public.love_letters enable row level security;
alter table public.music_tracks enable row level security;
alter table public.site_settings enable row level security;

-- profiles: admin bisa kelola, user lain hanya baca profil sendiri
create policy "profiles_select_own" on public.profiles
  for select using (id = auth.uid() or public.is_admin());
create policy "profiles_admin_insert" on public.profiles
  for insert with check (public.is_admin() or id = auth.uid());
create policy "profiles_admin_update" on public.profiles
  for update using (public.is_admin() or id = auth.uid());

-- Konten: publik hanya baca yang published/active; admin CRUD penuh
create policy "photos_public_read" on public.memories_photos
  for select using (is_published = true or public.is_admin());
create policy "photos_admin_insert" on public.memories_photos
  for insert with check (public.is_admin());
create policy "photos_admin_update" on public.memories_photos
  for update using (public.is_admin());
create policy "photos_admin_delete" on public.memories_photos
  for delete using (public.is_admin());

create policy "videos_public_read" on public.memories_videos
  for select using (is_published = true or public.is_admin());
create policy "videos_admin_insert" on public.memories_videos
  for insert with check (public.is_admin());
create policy "videos_admin_update" on public.memories_videos
  for update using (public.is_admin());
create policy "videos_admin_delete" on public.memories_videos
  for delete using (public.is_admin());

create policy "timeline_public_read" on public.journey_timeline
  for select using (is_published = true or public.is_admin());
create policy "timeline_admin_insert" on public.journey_timeline
  for insert with check (public.is_admin());
create policy "timeline_admin_update" on public.journey_timeline
  for update using (public.is_admin());
create policy "timeline_admin_delete" on public.journey_timeline
  for delete using (public.is_admin());

create policy "letters_public_read" on public.love_letters
  for select using (is_published = true or public.is_admin());
create policy "letters_admin_insert" on public.love_letters
  for insert with check (public.is_admin());
create policy "letters_admin_update" on public.love_letters
  for update using (public.is_admin());
create policy "letters_admin_delete" on public.love_letters
  for delete using (public.is_admin());

create policy "music_public_read" on public.music_tracks
  for select using (is_active = true or public.is_admin());
create policy "music_admin_insert" on public.music_tracks
  for insert with check (public.is_admin());
create policy "music_admin_update" on public.music_tracks
  for update using (public.is_admin());
create policy "music_admin_delete" on public.music_tracks
  for delete using (public.is_admin());

-- settings: publik baca semua (dibutuhkan website), hanya admin tulis
create policy "settings_public_read" on public.site_settings
  for select using (true);
create policy "settings_admin_insert" on public.site_settings
  for insert with check (public.is_admin());
create policy "settings_admin_update" on public.site_settings
  for update using (public.is_admin());
create policy "settings_admin_delete" on public.site_settings
  for delete using (public.is_admin());

-- ---------- 5. STORAGE BUCKETS ----------

insert into storage.buckets (id, name, public)
values
  ('photos', 'photos', false),
  ('videos', 'videos', false),
  ('music', 'music', false),
  ('thumbnails', 'thumbnails', false)
on conflict (id) do nothing;

-- Storage policies:
-- - anon/authenticated boleh SELECT (dibutuhkan untuk membuat signed URL
--   konten yang dipublikasikan; path file tidak bisa ditebak)
-- - hanya admin yang boleh INSERT/UPDATE/DELETE

do $$
declare b text;
begin
  foreach b in array array['photos','videos','music','thumbnails']
  loop
    execute format('drop policy if exists %I on storage.objects', b || '_public_select');
    execute format(
      'create policy %I on storage.objects for select using (bucket_id = %L)',
      b || '_public_select', b);
    execute format('drop policy if exists %I on storage.objects', b || '_admin_insert');
    execute format(
      'create policy %I on storage.objects for insert with check (bucket_id = %L and public.is_admin())',
      b || '_admin_insert', b);
    execute format('drop policy if exists %I on storage.objects', b || '_admin_update');
    execute format(
      'create policy %I on storage.objects for update using (bucket_id = %L and public.is_admin())',
      b || '_admin_update', b);
    execute format('drop policy if exists %I on storage.objects', b || '_admin_delete');
    execute format(
      'create policy %I on storage.objects for delete using (bucket_id = %L and public.is_admin())',
      b || '_admin_delete', b);
  end loop;
end $$;

-- ---------- 6. DATA AWAL site_settings ----------

insert into public.site_settings (setting_key, setting_value) values
  ('couple_name_1', 'Dia &'),
  ('couple_name_2', 'Kamu'),
  ('relationship_start', ''),
  ('hero_tagline', 'Dua hati, satu cerita yang tak berujung.'),
  ('hero_message', 'Setiap momen bersamamu adalah hadiah terindah dalam hidupku.'),
  ('surprise_message', 'Aku bersyukur bisa menjalaninya bersamamu, hari ini dan selamanya.'),
  ('footer_text', 'Dibuat dengan cinta untuk kita berdua.'),
  ('game_questions', '[]'),
  ('couple_questions', '[]')
on conflict (setting_key) do nothing;
