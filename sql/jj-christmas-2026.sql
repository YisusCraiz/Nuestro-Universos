-- Phase 1/2: private campaign and timed gift factory. No changes to existing events.
create schema if not exists jxj_christmas_private;
revoke all on schema jxj_christmas_private from public, anon, authenticated;
grant usage on schema jxj_christmas_private to authenticated;
create table if not exists jxj_christmas_private.campaign (
 id integer primary key check (id=1),
 round integer not null default 0 check(round between 0 and 3),
 ready text[] not null default '{}',
 start_at timestamptz,
 end_at timestamptz,
 players jsonb not null default '{}',
 revision bigint not null default 0
);
alter table jxj_christmas_private.campaign enable row level security;
revoke all on table jxj_christmas_private.campaign from public, anon, authenticated;
insert into jxj_christmas_private.campaign(id) values(1) on conflict do nothing;

create or replace function jxj_christmas_private.campaign_action(p_action text, p_round integer, p_choice integer, p_order integer, p_step integer)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
 me text; visible boolean; e jxj_christmas_private.campaign%rowtype;
 ts timestamptz; player jsonb; key text; n integer; step integer; score integer; streak integer;
 expected integer; duration integer; players jsonb; v_ready text[];
begin
 if auth.uid() is null then raise exception 'NOT_MEMBER'; end if;
 select handle into me from public.profiles where id=auth.uid();
 if me is null or me not in ('jesus','julisa') then raise exception 'NOT_MEMBER'; end if;
 select coalesce((select s.visible from public.section_visibility s where s.section='christmas_jxj_2026'),false) into visible;
 if not visible and me<>'jesus' then return jsonb_build_object('visible',false); end if;
 select * into e from jxj_christmas_private.campaign where id=1 for update;
 ts:=clock_timestamp();
 if not visible and p_action<>'read' then raise exception 'EVENT_HIDDEN';end if;
 if p_action='read' then null;
 elsif p_action='ready' then
   if p_round is distinct from e.round then raise exception 'ROUND_CHANGED'; end if;
   if e.round=3 or (e.end_at is not null and e.end_at>ts) then raise exception 'ROUND_ACTIVE'; end if;
   v_ready:=e.ready;
   if not (me=any(v_ready)) then v_ready:=array_append(v_ready,me); end if;
   if cardinality(v_ready)=2 then
     duration:=(array[45,55,65])[e.round+1];
     update jxj_christmas_private.campaign set round=e.round+1,ready='{}',start_at=ts+interval '5 seconds',end_at=ts+interval '5 seconds'+duration*interval '1 second',revision=revision+1 where id=1;
   else
     update jxj_christmas_private.campaign set ready=v_ready,revision=revision+1 where id=1;
   end if;
 elsif p_action='choice' then
   if e.round=0 or p_round is distinct from e.round or ts<e.start_at or ts>=e.end_at then raise exception 'ROUND_CHANGED'; end if;
   if p_choice is null or p_choice not between 0 and 3 then raise exception 'BAD_CHOICE';end if;
   key:=e.round::text||':'||me;
   player:=coalesce(e.players->key,'{"score":0,"order":0,"step":0,"streak":0}'::jsonb);
   n:=(player->>'order')::int; step:=(player->>'step')::int; score:=(player->>'score')::int; streak:=(player->>'streak')::int;
   if p_order is distinct from n or p_step is distinct from step then raise exception 'STALE_ACTION'; end if;
   if player ? 'last' and ts < (player->>'last')::timestamptz + interval '180 milliseconds' then raise exception 'WAIT';end if;
   -- Three or four choices per category by round; identical requests for both players.
   if p_choice >= (case when e.round=1 then 3 else 4 end) then raise exception 'BAD_CHOICE'; end if;
   expected:=mod(n*(case step when 0 then 3 when 1 then 5 else 7 end)+e.round*11+step*2+mod(n/3,4),case when e.round=1 then 3 else 4 end);
   if p_choice=expected then
     if step=2 then
       streak:=streak+1; score:=score+100+least(streak-1,5)*20; n:=n+1; step:=0;
     else step:=step+1; end if;
   else
     score:=greatest(0,score-10);streak:=0;
   end if;
   player:=jsonb_build_object('score',score,'order',n,'step',step,'streak',streak,'last',ts);
   update jxj_christmas_private.campaign set players=jsonb_set(e.players,array[key],player,true),revision=revision+1 where id=1;
 else raise exception 'BAD_ACTION';end if;
 select * into e from jxj_christmas_private.campaign where id=1;
 return jsonb_build_object('visible',visible,'round',e.round,'ready',e.ready,'start_at',e.start_at,'end_at',e.end_at,'players',e.players,'revision',e.revision,'server_time',extract(epoch from clock_timestamp())*1000);
end;
$$;
revoke all on function jxj_christmas_private.campaign_action(text,integer,integer,integer,integer) from public, anon, authenticated;
grant execute on function jxj_christmas_private.campaign_action(text,integer,integer,integer,integer) to authenticated;
create or replace function public.jj_christmas_campaign(p_action text default 'read',p_round integer default null,p_choice integer default null,p_order integer default null,p_step integer default null)
returns jsonb language sql security invoker set search_path = '' as $$
 select jxj_christmas_private.campaign_action(p_action,p_round,p_choice,p_order,p_step);
$$;
revoke all on function public.jj_christmas_campaign(text,integer,integer,integer,integer) from public, anon, authenticated;
grant execute on function public.jj_christmas_campaign(text,integer,integer,integer,integer) to authenticated;
-- Explicitly hidden by default, without overwriting an existing preference.
insert into public.section_visibility(section,visible) values('christmas_jxj_2026',false) on conflict(section) do nothing;

