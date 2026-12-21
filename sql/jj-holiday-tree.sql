alter table jxj_christmas_private.campaign add column holiday jsonb not null default '{"i":0,"votes":[],"tree":{},"lit":false,"rev":0}';
create function jxj_christmas_private.decorate(a text,n int,v int,rev int) returns jsonb language plpgsql security definer set search_path='' as $$
declare h text; d jsonb; i int; votes jsonb;
begin
select handle into h from public.profiles where id=auth.uid();
if h is null or h not in ('jesus','julisa') or not exists(select from public.section_visibility where section='christmas_jxj_2026' and visible) then raise exception 'HIDDEN';end if;
select holiday into d from jxj_christmas_private.campaign where id=1 and trail->>'gate'='3' for update;
if d is null then raise exception 'LOCKED';end if;
if a='read' then return d;end if;
i:=(d->>'i')::int;votes:=d->'votes';
if i<6 and n=i and a in ('next','skip') then
 if not(votes ? h) then votes:=votes||to_jsonb(h);end if;
 if a='skip' or jsonb_array_length(votes)=2 then i:=i+1;votes:='[]';end if;
 d:=d||jsonb_build_object('i',i,'votes',votes);
elsif i=6 and rev=(d->>'rev')::int and a='place' and n between 0 and 29 and v between -1 and 11 then
 if v=-1 then d:=d#-array['tree',n::text];else d:=jsonb_set(d,array['tree',n::text],to_jsonb(v));end if;
 d:=jsonb_set(d,'{votes}','[]');
elsif i=6 and a='light' and rev=(d->>'rev')::int and (select count(*) from jsonb_object_keys(d->'tree'))>=5 then
 if not(votes ? h) then votes:=votes||to_jsonb(h);end if;
 d:=d||jsonb_build_object('votes',votes,'lit',true=(jsonb_array_length(votes)=2) or (d->>'lit')::boolean);
else raise exception 'STALE';end if;
d:=jsonb_set(d,'{rev}',to_jsonb((d->>'rev')::int+1));
update jxj_christmas_private.campaign set holiday=d where id=1;return d;end $$;
revoke all on function jxj_christmas_private.decorate(text,int,int,int) from public,anon;
grant execute on function jxj_christmas_private.decorate(text,int,int,int) to authenticated;
create function public.jj_decorate(a text,n int,v int,rev int) returns jsonb language sql security invoker set search_path='' as $$ select jxj_christmas_private.decorate(a,n,v,rev) $$;
revoke all on function public.jj_decorate(text,int,int,int) from public,anon;
grant execute on function public.jj_decorate(text,int,int,int) to authenticated;