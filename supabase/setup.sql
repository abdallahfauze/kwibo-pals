-- Kwibo Pals colouring library: run once in Supabase > SQL Editor (in a NEW project, not the Kwillit one).
-- Each family signs up with their own email (confirmed by email) and can then read the library.
-- Nobody can read without being signed in, and nobody can write from the app.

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

grant usage on schema public to anon, authenticated, service_role;
grant select, insert, update, delete on public.pages to service_role;
grant select on public.pages to authenticated;

alter table public.pages enable row level security;
drop policy if exists "family can read pages" on public.pages;
create policy "family can read pages" on public.pages for select to authenticated using (true);
-- no insert/update/delete policies: only the service_role key (your computer, upload script) can write.

insert into storage.buckets (id, name, public) values ('coloring', 'coloring', false) on conflict (id) do update set public = false;
drop policy if exists "family can read colouring files" on storage.objects;
create policy "family can read colouring files" on storage.objects for select to authenticated using (bucket_id = 'coloring');
