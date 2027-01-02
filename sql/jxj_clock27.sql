create table public.jxj_midnight27 (
 uid uuid primary key, who text unique not null, seen timestamptz, step int default 0,
 answers jsonb default '{}', finished timestamptz
);
alter table public.jxj_midnight27 enable row level security;
revoke all on public.jxj_midnight27 from public, anon, authenticated;
insert into public.jxj_midnight27(uid,who)
 select id,handle from public.profiles where handle in ('jesus','julisa');

create function public.jxj_clock27(action text default 'read',stage int default -1, entries jsonb default '[]')
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 u uuid:=auth.uid(); t timestamptz:=now(); midnight timestamptz:='2027-01-01 00:00 America/Matamoros';
 s int; mine int; both_here boolean; done boolean; result jsonb;
begin
 if not exists(select from public.jxj_midnight27 where uid=u) then raise exception 'pair only'; end if;
 if action in ('join','send','leave') then
 perform pg_advisory_xact_lock(20270101);
 update public.jxj_midnight27 set seen=case when action='leave' then null else t end where uid=u and finished is null and t>=midnight-interval '15 minutes';
 end if;
 select min(step),max(step) filter(where uid=u),count(*)=2 and count(*) filter(where seen>t-interval '15 seconds')=2,bool_and(finished is not null)
 into s,mine,both_here,done from public.jxj_midnight27;
 if action='send' and not done then
 if not both_here or stage is distinct from s or mine<>s or (s=4 and t<midnight) then raise exception 'wait'; end if;
 if entries is null or jsonb_array_length(entries)<> (array[1,6,1,1,0])[s+1] or exists(select from jsonb_array_elements(entries) x where jsonb_typeof(x)<>'string' or length(btrim(x#>>'{}')) not between 1 and 600) then raise exception 'invalid';end if;
 update public.jxj_midnight27 set step=s+1,answers=answers||jsonb_build_object(s::text,entries) where uid=u;
 select min(step),max(step) filter(where uid=u) into s,mine from public.jxj_midnight27;
 if s=5 then update public.jxj_midnight27 set finished=t where step=5 and finished is null and who in ('jesus','julisa'); done:=true;end if;
 end if;
 select jsonb_build_object('time',extract(epoch from t)*1000,'target',extract(epoch from midnight)*1000,'step',s,'sent',mine>s,'pair',both_here,'done',done,
 'book',jsonb_object_agg(who, (select coalesce(jsonb_object_agg(key,value),'{}') from jsonb_each(answers) where key::int<s and (key<>'2' or t>='2027-12-31 00:00 America/Matamoros'::timestamptz))))
 into result from public.jxj_midnight27;
 return result;
end $$;
revoke all on function public.jxj_clock27(text,int,jsonb) from public,anon;
grant execute on function public.jxj_clock27(text,int,jsonb) to authenticated;