-- Kwibo Pals family sync: run once in Supabase > SQL Editor, AFTER setup.sql. Safe to re-run.
-- One family account = one row in families; its kids and scorecards hang off it.
-- Row security: a signed-in grown-up can only ever see and change rows whose uid is their own.

create table if not exists public.families (
  uid        uuid primary key references auth.users(id) on delete cascade,
  created_at bigint not null,
  consent    jsonb not null check ((consent->>'adult')::boolean is true and consent ? 'at' and consent ? 'version'),
  parent     jsonb check (parent is null or (parent ? 'salt' and parent ? 'hash'))
);
create table if not exists public.kids (
  uid uuid not null references public.families(uid) on delete cascade,
  id  text not null check (id ~ '^[a-z0-9]{1,16}$'),
  doc jsonb not null,
  primary key (uid, id)
);
create table if not exists public.scores (
  uid uuid not null references public.families(uid) on delete cascade,
  key text not null check (key ~ '^[a-z0-9]{1,16}~[a-z0-9]{1,16}$'),
  doc jsonb not null check (jsonb_typeof(doc->'games') = 'object'),
  primary key (uid, key)
);

-- Rules the old Firestore rules enforced: max 8 kids, sensible kid fields, consent can never change.
create or replace function public.check_kid() returns trigger language plpgsql as $$
begin
  if (select count(*) from public.kids where uid = new.uid and id <> new.id) >= 8 then raise exception 'A family can have at most 8 kids' using errcode = '23514'; end if;
  if length(coalesce(new.doc->>'name','')) not between 1 and 12 then raise exception 'Bad kid name' using errcode = '23514'; end if;
  if coalesce((new.doc->>'age')::int, 0) not between 4 and 12 then raise exception 'Bad kid age' using errcode = '23514'; end if;
  if coalesce((new.doc->>'pinLen')::int, 0) not in (3, 4) then raise exception 'Bad PIN length' using errcode = '23514'; end if;
  return new;
end $$;
drop trigger if exists kids_check on public.kids;
create trigger kids_check before insert or update on public.kids for each row execute function public.check_kid();

create or replace function public.keep_consent() returns trigger language plpgsql as $$
begin
  if new.consent is distinct from old.consent or new.created_at <> old.created_at then raise exception 'Consent cannot be changed' using errcode = '23514'; end if;
  return new;
end $$;
drop trigger if exists families_consent on public.families;
create trigger families_consent before update on public.families for each row execute function public.keep_consent();

alter table public.families enable row level security;
alter table public.kids     enable row level security;
alter table public.scores   enable row level security;
drop policy if exists "own family" on public.families;
drop policy if exists "own kids"   on public.kids;
drop policy if exists "own scores" on public.scores;
create policy "own family" on public.families for all to authenticated using (uid = auth.uid()) with check (uid = auth.uid());
create policy "own kids"   on public.kids     for all to authenticated using (uid = auth.uid()) with check (uid = auth.uid());
create policy "own scores" on public.scores   for all to authenticated using (uid = auth.uid()) with check (uid = auth.uid());
grant select, insert, update, delete on public.families, public.kids, public.scores to authenticated;

-- "Delete my account": removes the login; the family rows go with it.
create or replace function public.delete_my_account() returns void language plpgsql security definer set search_path = public, auth as $$
begin delete from auth.users where id = auth.uid(); end $$;
revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
