-- Already applied to the Supabase project. Kept for reference / rebuilding.
create table public.owners (user_id uuid primary key references auth.users(id) on delete cascade);
alter table public.owners enable row level security;
revoke all on public.owners from anon, authenticated;
grant select on public.owners to authenticated;
create policy "see own owner row" on public.owners for select to authenticated using (user_id = (select auth.uid()));

create table public.site_content (key text primary key check (key in ('contact','services','milestones')), value jsonb not null);
alter table public.site_content enable row level security;
revoke all on public.site_content from anon, authenticated;
grant select on public.site_content to anon, authenticated;
grant insert, update on public.site_content to authenticated;
create policy "public read" on public.site_content for select to anon, authenticated using (true);
create policy "owner insert" on public.site_content for insert to authenticated with check (exists (select 1 from public.owners where user_id = (select auth.uid())));
create policy "owner update" on public.site_content for update to authenticated using (exists (select 1 from public.owners where user_id = (select auth.uid()))) with check (exists (select 1 from public.owners where user_id = (select auth.uid())));

create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  customer text not null check (char_length(customer) between 1 and 70),
  mobile text not null check (mobile ~ '^[6-9][0-9]{9}$'),
  area text not null check (char_length(area) between 1 and 80),
  service text not null check (char_length(service) between 1 and 120),
  date date not null,
  time text not null check (time ~ '^(09|1[0-9]):(00|15|30|45)$'),
  status text not null default 'Pending' check (status in ('Pending','Confirmed','Completed','Cancelled'))
);
alter table public.bookings enable row level security;
revoke all on public.bookings from anon, authenticated;
grant insert (customer, mobile, area, service, date, time) on public.bookings to anon, authenticated;
grant select, delete on public.bookings to authenticated;
grant update (status) on public.bookings to authenticated;
create policy "anyone can request" on public.bookings for insert to anon, authenticated with check (status = 'Pending' and date + time::time > timezone('Asia/Kolkata', now()));
create policy "owner read" on public.bookings for select to authenticated using (exists (select 1 from public.owners where user_id = (select auth.uid())));
create policy "owner update" on public.bookings for update to authenticated using (exists (select 1 from public.owners where user_id = (select auth.uid()))) with check (exists (select 1 from public.owners where user_id = (select auth.uid())));
create policy "owner delete" on public.bookings for delete to authenticated using (exists (select 1 from public.owners where user_id = (select auth.uid())));

-- Spam protection
create schema if not exists private;
create function private.limit_bookings() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  perform pg_advisory_xact_lock(hashtext('public.bookings.limit'));
  if exists (select 1 from public.bookings where mobile = new.mobile and date = new.date and time = new.time and created_at > now() - interval '1 day') then
    raise exception 'duplicate_booking';
  end if;
  if (select count(*) from public.bookings where mobile = new.mobile and created_at > now() - interval '1 day') >= 3 then
    raise exception 'too_many_requests';
  end if;
  if (select count(*) from public.bookings where created_at > now() - interval '1 hour') >= 20 then
    raise exception 'too_many_requests';
  end if;
  return new;
end $$;
revoke all on function private.limit_bookings() from public, anon, authenticated;
create trigger limit_bookings before insert on public.bookings for each row execute function private.limit_bookings();
create index bookings_created_at_idx on public.bookings (created_at);

insert into public.site_content(key,value) values ('contact','{"phone":"7200968648","email":"dineshprabu1010@gmail.com"}');
