-- =====================================================================
-- Lincastle Technologies — Supabase schema (as applied to project "lincastle")
-- Already applied. Kept here as documentation / for rebuilding the project.
-- =====================================================================

-- Admin allow-list: only users listed here can manage content or read leads
create table if not exists public.admins (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  email      text,
  created_at timestamptz not null default now()
);

-- is_admin() lives in a private schema that the public API does not expose
create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated;

create or replace function private.is_admin()
returns boolean language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.admins where user_id = (select auth.uid())); $$;
revoke all on function private.is_admin() from public, anon;
grant execute on function private.is_admin() to authenticated;

create or replace function public.touch_updated_at()
returns trigger language plpgsql set search_path = ''
as $$ begin new.updated_at = now(); return new; end; $$;

-- LEADS — quote / contact requests
create table if not exists public.leads (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  name        text not null check (char_length(name) between 2 and 120),
  organisation text check (char_length(organisation) <= 160),
  email       text check (email is null or email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  phone       text check (char_length(phone) <= 40),
  service     text check (char_length(service) <= 120),
  budget      text check (char_length(budget) <= 60),
  location    text check (char_length(location) <= 160),
  message     text not null check (char_length(message) between 5 and 4000),
  source      text default 'website' check (char_length(source) <= 60),
  status      text not null default 'new' check (status in ('new','contacted','quoted','won','lost','spam')),
  notes       text check (char_length(notes) <= 8000),
  constraint leads_contact_required check (email is not null or phone is not null)
);
create trigger leads_touch before update on public.leads for each row execute function public.touch_updated_at();
create index if not exists leads_created_idx on public.leads (created_at desc);
create index if not exists leads_status_idx  on public.leads (status);

-- PROJECTS — portfolio / case studies (body is Markdown)
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null, client text, category text,
  division text not null default 'smart' check (division in ('smart','cyber')),
  year int, status text not null default 'completed' check (status in ('completed','ongoing','live')),
  summary text, body text, tags text[] not null default '{}', metrics jsonb not null default '[]'::jsonb,
  cover_url text, featured boolean not null default false, published boolean not null default false,
  sort_order int not null default 100
);
create trigger projects_touch before update on public.projects for each row execute function public.touch_updated_at();

-- POSTS — insights / blog (body is Markdown)
create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null, excerpt text, body text, tags text[] not null default '{}',
  cover_url text, published boolean not null default false, published_at timestamptz
);
create trigger posts_touch before update on public.posts for each row execute function public.touch_updated_at();
create index if not exists posts_pub_idx on public.posts (published, published_at desc);

-- ROW LEVEL SECURITY
alter table public.admins   enable row level security;
alter table public.leads    enable row level security;
alter table public.projects enable row level security;
alter table public.posts    enable row level security;

create policy admins_read on public.admins for select to authenticated using (user_id = (select auth.uid()));

create policy leads_public_insert on public.leads for insert to anon, authenticated with check (status = 'new' and notes is null);
create policy leads_admin_select  on public.leads for select to authenticated using ((select private.is_admin()));
create policy leads_admin_update  on public.leads for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy leads_admin_delete  on public.leads for delete to authenticated using ((select private.is_admin()));

create policy projects_anon_read     on public.projects for select to anon using (published);
create policy projects_auth_read     on public.projects for select to authenticated using (published or (select private.is_admin()));
create policy projects_admin_insert  on public.projects for insert to authenticated with check ((select private.is_admin()));
create policy projects_admin_update  on public.projects for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy projects_admin_delete  on public.projects for delete to authenticated using ((select private.is_admin()));

create policy posts_anon_read     on public.posts for select to anon using (published and published_at <= now());
create policy posts_auth_read     on public.posts for select to authenticated using ((published and published_at <= now()) or (select private.is_admin()));
create policy posts_admin_insert  on public.posts for insert to authenticated with check ((select private.is_admin()));
create policy posts_admin_update  on public.posts for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy posts_admin_delete  on public.posts for delete to authenticated using ((select private.is_admin()));

-- Privileges: the public may insert leads but never read them back
revoke all on public.leads from anon;
grant insert (name, organisation, email, phone, service, budget, location, message, source) on public.leads to anon;
grant select, insert, update, delete on public.leads to authenticated;
revoke insert, update, delete on public.projects, public.posts, public.admins from anon;
grant select on public.projects, public.posts to anon;
grant select, insert, update, delete on public.projects, public.posts to authenticated;
revoke insert, update, delete on public.admins from authenticated;
grant select on public.admins to authenticated;

-- STORAGE — public "media" bucket (served by public URL; only admins write)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 5242880, array['image/jpeg','image/png','image/webp','image/gif'])
on conflict (id) do nothing;
create policy media_admin_insert on storage.objects for insert to authenticated with check (bucket_id = 'media' and (select private.is_admin()));
create policy media_admin_update on storage.objects for update to authenticated using (bucket_id = 'media' and (select private.is_admin()));
create policy media_admin_delete on storage.objects for delete to authenticated using (bucket_id = 'media' and (select private.is_admin()));

-- Make a user an admin (after creating them under Authentication → Users):
--   insert into public.admins (user_id, email)
--   select id, email from auth.users where email = 'you@example.com';
