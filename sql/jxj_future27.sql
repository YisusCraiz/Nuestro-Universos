create table jj_collect.future27(
 goal uuid primary key references public.shared_goals(id) on delete cascade,
 jesus int not null default 0 check(jesus between 0 and 100),
 julisa int not null default 0 check(julisa between 0 and 100),
 place text not null default '' check(length(place)<=90),
 photo text check(length(photo)<=160000 and photo ~ '^data:image/jpeg;base64,[A-Za-z0-9+/]+=*$'),
 letter text check(length(letter) between 1 and 1200),
 opens date, writer text, rev int not null default 0, medal boolean not null default false);
alter table jj_collect.future27 enable row level security;
revoke all on jj_collect.future27 from public,anon,authenticated;
create function public.jxj_future27(g uuid,op text default 'read',v int default -1,changes jsonb default '{}')
returns jsonb language plpgsql security definer set search_path='' as $$
declare h text; r jj_collect.future27; today date:=(now() at time zone 'America/Matamoros')::date; n int;
begin
 select who into h from public.jxj_midnight27 where uid=auth.uid();
 if h is null or h not in ('jesus','julisa') or (select count(*) from public.jxj_midnight27 where finished is not null)<>2 then raise exception 'LOCKED'; end if;
 if not exists(select 1 from public.shared_goals where id=g) then raise exception 'MISSING'; end if;
 if op='save' then
 insert into jj_collect.future27(goal) values(g) on conflict do nothing;
 select * into r from jj_collect.future27 where goal=g for update;
 if r.rev<>v then raise exception 'STALE';end if;
 n:=(changes->>'value')::int;
 if changes ? 'letter' then
 if r.opens is not null or nullif(trim(changes->>'letter'),'') is null or coalesce((changes->>'opens')::date,today)<=today then raise exception 'CAPSULE';end if;
 r.opens:=(changes->>'opens')::date;r.letter:=changes->>'letter';r.writer:=h;
 end if;
 update jj_collect.future27 set jesus=case when h='jesus' then n else jesus end,
 julisa=case when h='julisa' then n else julisa end,
 place=trim(changes->>'place'), photo=case when changes ? 'photo' then changes->>'photo' else photo end,
 letter=r.letter,opens=r.opens,writer=r.writer,rev=rev+1,
 medal=medal or (n=100 and (case when h='jesus' then julisa else jesus end)=100)
 where goal=g returning * into r;
 else select * into r from jj_collect.future27 where goal=g;
 end if;
 return (coalesce(to_jsonb(r),'{}'::jsonb)-'letter')||jsonb_build_object('today',today,'letter',case when r.opens<=today then r.letter end);
end $$;
revoke all on function public.jxj_future27(uuid,text,int,jsonb) from public,anon;
grant execute on function public.jxj_future27(uuid,text,int,jsonb) to authenticated;
