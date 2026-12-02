create table public.jj_december3_settings (
 id integer primary key check(id=1),
 early_open boolean not null default false
);
insert into public.jj_december3_settings(id) values(1);
alter table public.jj_december3_settings enable row level security;
revoke all on public.jj_december3_settings from anon, authenticated;
grant select on public.jj_december3_settings to authenticated;
grant update(early_open) on public.jj_december3_settings to authenticated;
create policy d3_couple_read on public.jj_december3_settings for select to authenticated using (exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.handle in ('jesus','julisa')));
create policy d3_owner_update on public.jj_december3_settings for update to authenticated using (exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.handle='jesus')) with check (exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.handle='jesus'));
create table public.jj_december3_progress (
 user_id uuid primary key references public.profiles(id) on delete cascade,
 stage integer not null default 0 check(stage between 0 and 5),
 thread integer not null default 0 check(thread between 0 and 6),
 claimed boolean not null default false,
 check(stage>=2 or thread=0),
 check(stage<=2 or thread=6),
 check(not claimed or (thread=6 and stage=5))
);
alter table public.jj_december3_progress enable row level security;
revoke all on public.jj_december3_progress from anon, authenticated;
grant select,insert,update on public.jj_december3_progress to authenticated;
create policy d3_progress_read on public.jj_december3_progress for select to authenticated using (user_id=(select auth.uid()) and exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.handle in ('jesus','julisa')));
create policy d3_progress_insert on public.jj_december3_progress for insert to authenticated with check (user_id=(select auth.uid()) and exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.handle in ('jesus','julisa')));
create policy d3_progress_update on public.jj_december3_progress for update to authenticated using (user_id=(select auth.uid()) and exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.handle in ('jesus','julisa'))) with check (user_id=(select auth.uid()) and exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.handle in ('jesus','julisa')));