create table profiles (
  id uuid primary key references auth.users on delete cascade,
  name text not null default ''
);
create table lesson_progress (
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  level text not null check (level in ('N5','N4','N3','N2','N1')),
  lesson int not null,
  completed_at timestamptz not null default now(),
  primary key (user_id, level, lesson)
);
create table attempts (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  kind text not null,
  label text not null,
  level text,
  score int not null check (score between 0 and 100),
  created_at timestamptz not null default now()
);

alter table profiles enable row level security;
alter table lesson_progress enable row level security;
alter table attempts enable row level security;

create policy "profil sendiri" on profiles for all to authenticated
  using (auth.uid() = id) with check (auth.uid() = id);
create policy "progres sendiri" on lesson_progress for all to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "riwayat: baca" on attempts for select to authenticated
  using (auth.uid() = user_id);
create policy "riwayat: tambah" on attempts for insert to authenticated
  with check (auth.uid() = user_id);

-- buat profil otomatis saat ada pengguna baru
create function handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, name)
  values (new.id, coalesce(new.raw_user_meta_data->>'name', ''));
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function handle_new_user();
