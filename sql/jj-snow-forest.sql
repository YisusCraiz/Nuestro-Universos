alter table jxj_christmas_private.campaign add column trail jsonb not null default '{"r":0,"ready":[],"scores":{},"gate":0,"keys":[],"start":0}';
create function jxj_christmas_private.trail_action(a text,r int,n int,v int) returns jsonb language plpgsql security definer set search_path='' as $$
declare h text; d jsonb; t bigint; k text; speed int; elapsed int; g int; j int; pts int;
begin
select handle into h from public.profiles where id=auth.uid();
if h is null or h not in ('jesus','julisa') or not exists(select from public.section_visibility where section='christmas_jxj_2026' and visible) then raise exception 'HIDDEN';end if;
select trail into d from jxj_christmas_private.campaign where id=1 and round=3 and end_at<=now() for update;
if d is null then raise exception 'LOCKED';end if;
t:=floor(extract(epoch from clock_timestamp())*1000); j:=(d->>'r')::int;g:=(d->>'gate')::int;
speed:=2400-300*j;elapsed:=least(999999,t-(d->>'start')::bigint);
if a='read' then null;
elsif r is distinct from j then raise exception 'STALE';
elsif a='ready' and j<3 and elapsed>=speed*20 then
 if not (d->'ready' ? h) then d:=jsonb_set(d,'{ready}',(d->'ready')||to_jsonb(h));end if;
 if jsonb_array_length(d->'ready')=2 then d:=d||jsonb_build_object('r',j+1,'start',t+4500,'ready','[]'::jsonb);end if;
elsif a='move' and j>0 and n between 0 and 19 and v in (0,1) and elapsed between (n+1)*speed-850 and (n+1)*speed-1 then
 k:=j||':'||h;
 if coalesce((d->'scores'->k->>'last')::int,-1)<n then
 pts:=coalesce((d->'scores'->k->>'score')::int,0)+case when v=mod(n*n/3+n+j*5+n/4,2) then 100 else 0 end;
 d:=jsonb_set(d,array['scores',k],jsonb_build_object('last',n,'score',pts));end if;
elsif a='key' and j=3 and elapsed>=30000 and g=n and g<3 then
 if v is distinct from (array[3142,2413,4231])[g+1] then raise exception 'MISS';end if;
 if not (d->'keys' ? h) then d:=jsonb_set(d,'{keys}',(d->'keys')||to_jsonb(h));end if;
 if jsonb_array_length(d->'keys')=2 then d:=d||jsonb_build_object('gate',g+1,'keys','[]'::jsonb);end if;
else raise exception 'STALE';end if;
if a<>'read' then update jxj_christmas_private.campaign set trail=d where id=1;end if;
return d||jsonb_build_object('time',t);
end $$;
revoke all on function jxj_christmas_private.trail_action(text,int,int,int) from public,anon;
grant execute on function jxj_christmas_private.trail_action(text,int,int,int) to authenticated;
create function public.jj_snow(a text,r int,n int,v int) returns jsonb language sql security invoker set search_path='' as $$select jxj_christmas_private.trail_action(a,r,n,v)$$;
revoke all on function public.jj_snow(text,int,int,int) from public,anon;
grant execute on function public.jj_snow(text,int,int,int) to authenticated;