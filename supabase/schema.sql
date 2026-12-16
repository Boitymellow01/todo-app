-- Run this once in Supabase: SQL Editor -> New query -> paste -> Run.
-- Safe to re-run. It creates the tables and the Row Level Security (RLS)
-- policies that make sure one user can never read or change another user's data.

create extension if not exists pgcrypto;

create table if not exists public.todo_lists (
  id         uuid primary key default gen_random_uuid(),
  owner_id   uuid not null references auth.users (id) on delete cascade,
  name       text not null check (char_length(btrim(name)) between 1 and 100),
  created_at timestamptz not null default now()
);

create table if not exists public.todo_items (
  id         uuid primary key default gen_random_uuid(),
  list_id    uuid not null references public.todo_lists (id) on delete cascade,
  text       text not null check (char_length(btrim(text)) between 1 and 500),
  done       boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists todo_lists_owner_idx on public.todo_lists (owner_id);
create index if not exists todo_items_list_idx  on public.todo_items (list_id);

alter table public.todo_lists enable row level security;
alter table public.todo_items enable row level security;

-- Lists: a user can only see and change their own rows
drop policy if exists "lists_select_own" on public.todo_lists;
drop policy if exists "lists_insert_own" on public.todo_lists;
drop policy if exists "lists_update_own" on public.todo_lists;
drop policy if exists "lists_delete_own" on public.todo_lists;

create policy "lists_select_own" on public.todo_lists
  for select to authenticated using (owner_id = (select auth.uid()));
create policy "lists_insert_own" on public.todo_lists
  for insert to authenticated with check (owner_id = (select auth.uid()));
create policy "lists_update_own" on public.todo_lists
  for update to authenticated
  using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));
create policy "lists_delete_own" on public.todo_lists
  for delete to authenticated using (owner_id = (select auth.uid()));

-- Items: allowed only when the parent list belongs to the user
drop policy if exists "items_select_own" on public.todo_items;
drop policy if exists "items_insert_own" on public.todo_items;
drop policy if exists "items_update_own" on public.todo_items;
drop policy if exists "items_delete_own" on public.todo_items;

create policy "items_select_own" on public.todo_items
  for select to authenticated using (
    exists (select 1 from public.todo_lists l
            where l.id = todo_items.list_id and l.owner_id = (select auth.uid())));
create policy "items_insert_own" on public.todo_items
  for insert to authenticated with check (
    exists (select 1 from public.todo_lists l
            where l.id = todo_items.list_id and l.owner_id = (select auth.uid())));
create policy "items_update_own" on public.todo_items
  for update to authenticated
  using (exists (select 1 from public.todo_lists l
                 where l.id = todo_items.list_id and l.owner_id = (select auth.uid())))
  with check (exists (select 1 from public.todo_lists l
                      where l.id = todo_items.list_id and l.owner_id = (select auth.uid())));
create policy "items_delete_own" on public.todo_items
  for delete to authenticated using (
    exists (select 1 from public.todo_lists l
            where l.id = todo_items.list_id and l.owner_id = (select auth.uid())));
