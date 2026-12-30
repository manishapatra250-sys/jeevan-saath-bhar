-- Run in Supabase SQL Editor. Review with your developer before production.
create extension if not exists pgcrypto;
create table if not exists public.profiles (
 id uuid primary key references auth.users(id) on delete cascade,
 display_name text not null check (char_length(display_name) between 2 and 60),
 age int not null check (age >= 18 and age <= 100),
 city text not null,
 bio text check (char_length(coalesce(bio,'')) <= 500),
 interests text[] default '{}',
 is_active boolean not null default true,
 created_at timestamptz not null default now()
);
create table if not exists public.likes (
 id uuid primary key default gen_random_uuid(),
 from_user uuid not null references auth.users(id) on delete cascade,
 to_user uuid not null references auth.users(id) on delete cascade,
 created_at timestamptz not null default now(),
 unique(from_user,to_user), check(from_user <> to_user)
);
create table if not exists public.matches (
 id uuid primary key default gen_random_uuid(),
 user_one uuid not null references auth.users(id) on delete cascade,
 user_two uuid not null references auth.users(id) on delete cascade,
 created_at timestamptz not null default now(),
 check(user_one <> user_two), unique(user_one,user_two)
);
create table if not exists public.messages (
 id uuid primary key default gen_random_uuid(),
 match_id uuid not null references public.matches(id) on delete cascade,
 sender_id uuid not null references auth.users(id) on delete cascade,
 body text not null check(char_length(body) between 1 and 2000),
 created_at timestamptz not null default now()
);
create table if not exists public.blocks (
 blocker_id uuid not null references auth.users(id) on delete cascade,
 blocked_id uuid not null references auth.users(id) on delete cascade,
 created_at timestamptz not null default now(),
 primary key(blocker_id,blocked_id), check(blocker_id <> blocked_id)
);
create table if not exists public.reports (
 id uuid primary key default gen_random_uuid(),
 reporter_id uuid not null references auth.users(id) on delete cascade,
 reported_user_id uuid not null references auth.users(id) on delete cascade,
 reason text not null check(char_length(reason) between 3 and 1000),
 status text not null default 'open' check(status in ('open','reviewing','closed')),
 created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
alter table public.likes enable row level security;
alter table public.matches enable row level security;
alter table public.messages enable row level security;
alter table public.blocks enable row level security;
alter table public.reports enable row level security;
create policy "active profiles visible to signed-in adults" on public.profiles for select to authenticated using (is_active=true);
create policy "users insert own profile" on public.profiles for insert to authenticated with check (auth.uid()=id and age>=18);
create policy "users update own profile" on public.profiles for update to authenticated using (auth.uid()=id) with check (auth.uid()=id and age>=18);
create policy "users send own likes" on public.likes for insert to authenticated with check(auth.uid()=from_user and from_user<>to_user);
create policy "users see likes involving them" on public.likes for select to authenticated using(auth.uid()=from_user or auth.uid()=to_user);
create policy "matched users see their matches" on public.matches for select to authenticated using(auth.uid()=user_one or auth.uid()=user_two);
create policy "participants read messages" on public.messages for select to authenticated using(exists(select 1 from public.matches m where m.id=match_id and (m.user_one=auth.uid() or m.user_two=auth.uid())));
create policy "participants send messages" on public.messages for insert to authenticated with check(sender_id=auth.uid() and exists(select 1 from public.matches m where m.id=match_id and (m.user_one=auth.uid() or m.user_two=auth.uid())));
create policy "users manage own blocks" on public.blocks for all to authenticated using(blocker_id=auth.uid()) with check(blocker_id=auth.uid());
create policy "users submit own reports" on public.reports for insert to authenticated with check(reporter_id=auth.uid() and reporter_id<>reported_user_id);
create policy "reporters view own reports" on public.reports for select to authenticated using(reporter_id=auth.uid());
-- Match creation trigger: create a match only when both users like each other.
create or replace function public.create_mutual_match() returns trigger language plpgsql security definer set search_path=public as $$
begin
 if exists(select 1 from public.likes where from_user=new.to_user and to_user=new.from_user) then
   insert into public.matches(user_one,user_two)
   values(least(new.from_user,new.to_user),greatest(new.from_user,new.to_user))
   on conflict(user_one,user_two) do nothing;
 end if;
 return new;
end; $$;
drop trigger if exists mutual_match_after_like on public.likes;
create trigger mutual_match_after_like after insert on public.likes for each row execute function public.create_mutual_match();
-- Production note: add server-side age/identity checks, anti-spam/rate limits,
-- block-aware discovery, moderation/admin roles, data retention and account deletion workflows.
