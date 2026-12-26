-- Each person's custom exercises and lifts. The phone makes the ids, so a row can exist before it syncs.
-- exercise_id is text because preloaded exercises use fixed slugs that live in the app, not here.

create table public.exercises (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  id uuid not null,
  name text not null check (char_length(name) between 1 and 60),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  primary key (user_id, id)
);

create table public.lifts (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  id uuid not null,
  exercise_id text not null check (char_length(exercise_id) between 1 and 64),
  weight numeric(7, 2) not null check (weight >= 0),
  reps integer not null check (reps between 1 and 9999),
  performed_on date not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  primary key (user_id, id)
);

-- Devices download by "changed since", so these match that query.
create index exercises_changes on public.exercises (user_id, updated_at, id);
create index lifts_changes on public.lifts (user_id, updated_at, id);

-- The server sets updated_at on every write, so phone clocks never decide which change is newer.
-- clock_timestamp() gives each row in a bulk upload its own time.
create function public.touch_updated_at() returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := pg_catalog.clock_timestamp();
  return new;
end;
$$;

create trigger exercises_touch before insert or update on public.exercises
  for each row execute function public.touch_updated_at();
create trigger lifts_touch before insert or update on public.lifts
  for each row execute function public.touch_updated_at();

alter table public.exercises enable row level security;
alter table public.lifts enable row level security;

-- No delete policy or grant: deleting is an update that sets deleted_at.
create policy "read own" on public.exercises for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "add own" on public.exercises for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy "change own" on public.exercises for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create policy "read own" on public.lifts for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "add own" on public.lifts for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy "change own" on public.lifts for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

revoke all on public.exercises, public.lifts from anon, authenticated;
grant select, insert, update on public.exercises, public.lifts to authenticated;
revoke execute on function public.touch_updated_at() from public, anon, authenticated;
