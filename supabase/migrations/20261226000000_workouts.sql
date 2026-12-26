-- Plans, and the workouts in each. A workout is an ordered list of exercises.
-- exercise_ids is text because preloaded exercises use fixed slugs that live in the app, not here.

create table public.plans (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  id uuid not null,
  name text not null check (char_length(name) between 1 and 60),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  primary key (user_id, id)
);

create table public.workouts (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  id uuid not null,
  plan_id uuid not null,
  name text not null check (char_length(name) between 1 and 60),
  exercise_ids text[] not null check (cardinality(exercise_ids) between 1 and 100),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  primary key (user_id, id)
);

create index plans_changes on public.plans (user_id, updated_at, id);
create index workouts_changes on public.workouts (user_id, updated_at, id);

create trigger plans_touch before insert or update on public.plans
  for each row execute function public.touch_updated_at();
create trigger workouts_touch before insert or update on public.workouts
  for each row execute function public.touch_updated_at();

alter table public.plans enable row level security;
alter table public.workouts enable row level security;

-- No delete policy or grant: deleting is an update that sets deleted_at.
create policy "read own" on public.plans for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "add own" on public.plans for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy "change own" on public.plans for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create policy "read own" on public.workouts for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "add own" on public.workouts for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy "change own" on public.workouts for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

revoke all on public.plans, public.workouts from anon, authenticated;
grant select, insert, update on public.plans, public.workouts to authenticated;
