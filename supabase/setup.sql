-- Kwibo Pals colouring library: run once in Supabase > SQL Editor (in a NEW project, not the Kwillit one).
-- Private by design: each family signs up with their own email, but the library only opens for emails
-- you have approved in the approved_emails table. Nobody can write to anything from the app.

create table if not exists public.approved_emails (email text primary key);
alter table public.approved_emails enable row level security;   -- no policies: the app can never read or change this list

create or replace function public.is_approved() returns boolean
language sql security definer set search_path = public stable as $$
  select exists (select 1 from public.approved_emails e where lower(e.email) = lower(coalesce(auth.jwt() ->> 'email', '')))
$$;
-- Approve yourself (and each family) like this, any time, in the SQL Editor or Table Editor:
-- insert into public.approved_emails (email) values ('you@example.com'), ('friend@example.com') on conflict do nothing;

create table if not exists public.pages (
  id          text primary key,
  grp         text not null,           -- Comics, Cartoons, Games, Places, Objects
  topic       text not null,
  title       text not null,
  canvas_path text not null,
  thumbnail   text not null,
  mime        text not null default 'image/png',
  ages        int[] not null default '{}',
  audience    text[] not null default '{}',
  difficulty  text not null default 'medium',
  data        jsonb not null default '{}'::jsonb   -- the full catalog row, source/licence notes included
);
create index if not exists pages_topic_idx on public.pages (grp, topic);

alter table public.pages enable row level security;
drop policy if exists "family can read pages" on public.pages;
create policy "family can read pages" on public.pages for select to authenticated using (public.is_approved());
-- no insert/update/delete policies: only the service_role key (your computer, upload script) can write.

insert into storage.buckets (id, name, public) values ('coloring', 'coloring', false) on conflict (id) do update set public = false;
drop policy if exists "family can read colouring files" on storage.objects;
create policy "family can read colouring files" on storage.objects for select to authenticated using (bucket_id = 'coloring' and public.is_approved());
