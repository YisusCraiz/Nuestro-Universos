create table public.jj_horimiya_room (
 singleton boolean primary key default true check(singleton),
 room_code uuid not null default gen_random_uuid(),
 episode smallint not null check(episode between 1 and 13),
 starts_at timestamptz,
 jesus_ready boolean not null default false,
 julisa_ready boolean not null default false
);
alter table public.jj_horimiya_room enable row level security;
revoke all on public.jj_horimiya_room from public,anon,authenticated;
create function public.jj_horimiya_watch(p_action text,p_episode integer,p_code uuid default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare who text; r public.jj_horimiya_room; begin
 select handle into who from public.profiles where id=auth.uid() and handle in ('jesus','julisa');
 if who is null then raise exception 'access denied' using errcode='42501';end if;
 if p_episode is null or p_episode not between 1 and 13 then raise exception 'episode';end if;
 if p_action='open' then
 insert into public.jj_horimiya_room(episode) values(p_episode) on conflict(singleton) do nothing;
 end if;
 select * into r from public.jj_horimiya_room where singleton for update;
 if not found then return null;end if;
 if p_action not in ('open','read') then
 if p_code is distinct from r.room_code then raise exception 'room changed';end if;
 case p_action
 when 'episode' then
 if r.episode<>p_episode then update public.jj_horimiya_room set room_code=gen_random_uuid(),episode=p_episode,starts_at=null,jesus_ready=false,julisa_ready=false where singleton;end if;
 when 'ready' then update public.jj_horimiya_room set jesus_ready=jesus_ready or who='jesus',julisa_ready=julisa_ready or who='julisa' where singleton;
 when 'start' then update public.jj_horimiya_room set starts_at=coalesce(starts_at,clock_timestamp()+interval '5 seconds') where singleton and jesus_ready and julisa_ready;
 when 'pause' then update public.jj_horimiya_room set starts_at=null,jesus_ready=false,julisa_ready=false where singleton;
 else raise exception 'action';end case;
 end if;
 select * into r from public.jj_horimiya_room where singleton;
 return to_jsonb(r)||jsonb_build_object('server_time',clock_timestamp());end $$;
revoke all on function public.jj_horimiya_watch(text,integer,uuid) from public,anon;
grant execute on function public.jj_horimiya_watch(text,integer,uuid) to authenticated;
