create table jj_collect.table27(id int primary key, rev int not null default 0, room jsonb not null default '{"phase":"idle"}', deck jsonb not null default '[]');
insert into jj_collect.table27(id) values(1);
alter table jj_collect.table27 enable row level security;
revoke all on jj_collect.table27 from public,anon,authenticated;
create function jj_collect.points27(hand jsonb) returns int language plpgsql immutable set search_path='' as $$
declare n int:=0;aces int:=0;r int;
begin
 for r in select (value::int%13)+1 from jsonb_array_elements_text(hand) loop
 n:=n+least(r,10);if r=1 then aces:=aces+1;end if;
 end loop;return n+case when aces>0 and n<=11 then 10 else 0 end;
end $$;
create function public.jxj_table27(act text default 'read',expected int default -1,bet int default 0)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 u uuid:=auth.uid();h text;k text;whoid uuid;v int;s jsonb;d jsonb;ph text;t bigint:=floor(extract(epoch from now()));seat jsonb;cards jsonb;house jsonb;cost int;pay int;score int;bank int;playing boolean:=false;expired boolean;delta int;history jsonb;
begin
 select who into h from public.jxj_midnight27 where uid=u;
 if h is null or (select count(*) from public.jxj_midnight27 where finished is not null)<>2 then raise exception 'LOCKED';end if;
 select rev,room,deck into v,s,d from jj_collect.table27 where id=1 for update;
 ph:=s->>'phase';
 expired:=coalesce((s->>'until')::bigint<=t,false) and ph in ('wait','play');
 if act is null or (act<>'read' and v is distinct from expected) then raise exception 'STALE';end if;
 if expired then act:='expire';end if;
 if act<>'read' then
 for whoid in select uid from public.jxj_midnight27 order by uid loop
 perform pg_advisory_xact_lock(hashtextextended(whoid::text,25));end loop;
 if act in ('solo','invite','high','low') then
 if ph not in ('idle','done') or bet is null or bet not between 0 and 100 then raise exception 'BAD_MOVE';end if;
 if coalesce((select sum(jxj) from public.jj_money_log where user_id=u),0)<bet then raise exception 'INSUFFICIENT_JXJ';end if;
 s:=jsonb_build_object('phase','wait','host',h,'stake',bet,'until',t+120,'mode',act);
 if act in ('high','low') then
 cards:=jsonb_build_array(public.jj_deck52()->0);score:=(cards->>0)::int%13+1;
 delta:=case when score=7 then 0 when (act='high')=(score>7) then bet else -bet end;
 s:=s||jsonb_build_object('phase','done','dealer',cards,'net',delta);
 insert into public.jj_money_log values(u,gen_random_uuid(),'highlow27',jsonb_build_object('stake',bet),0,delta,jsonb_build_object('net',delta,'payout',bet+delta),now());
 elsif act='solo' then playing:=true;end if;
 elsif act='join' then
 if ph<>'wait' or s->>'host'=h then raise exception 'BAD_MOVE';end if;
 playing:=true;
 elsif (act='cancel' or act='expire') and ph='wait' then
 if act='cancel' and h<>s->>'host' then raise exception 'BAD_MOVE';end if;
 s:='{"phase":"idle"}';
 elsif act in ('hit','stand','expire') and ph='play' then
 seat:=s->'hands'->h;
 if act<>'expire' then
 if seat is null or (seat->>'stop')::boolean then raise exception 'BAD_MOVE';end if;
 cards:=seat->'cards';
 if act='hit' then cards:=cards||jsonb_build_array(d->0);d:=d-0;end if;
 score:=jj_collect.points27(cards);
 s:=jsonb_set(s,array['hands',h],jsonb_build_object('cards',cards,'points',score,'stop',act='stand' or score>=21));
 end if;
 else raise exception 'BAD_MOVE';end if;
 if playing then
 cost:=(s->>'stake')::int;d:=public.jj_deck52();
 s:=s||jsonb_build_object('phase','play','until',t+180,'dealer',jsonb_build_array(d->0),'hands','{}'::jsonb);d:=d-0;
 for k,whoid in select who,uid from public.jxj_midnight27 where act='join' or uid=u loop
 if coalesce((select sum(jxj) from public.jj_money_log where user_id=whoid),0)<cost then raise exception 'INSUFFICIENT_JXJ';end if;
 insert into public.jj_money_log values(whoid,gen_random_uuid(),'deal27',jsonb_build_object('stake',cost),0,-cost,'{}',now());
 cards:=jsonb_build_array(d->0,d->1);d:=(d-0)-0;score:=jj_collect.points27(cards);
 s:=jsonb_set(s,array['hands',k],jsonb_build_object('cards',cards,'points',score,'stop',score=21));
 end loop;
 end if;
 if s->>'phase'='play' and (expired or not exists(select from jsonb_each(s->'hands') where not (value->>'stop')::boolean)) then
 house:=s->'dealer';cost:=(s->>'stake')::int;
 while jj_collect.points27(house)<17 loop house:=house||jsonb_build_array(d->0);d:=d-0;end loop;
 bank:=jj_collect.points27(house);
 for k,seat in select key,value from jsonb_each(s->'hands') loop
 score:=(seat->>'points')::int;
 pay:=case when score>21 then 0 when bank>21 or score>bank then cost*2 when score=bank then cost else 0 end;
 select uid into whoid from public.jxj_midnight27 where who=k;
 insert into public.jj_money_log values(whoid,gen_random_uuid(),'blackjack27',jsonb_build_object('stake',cost),0,pay,jsonb_build_object('net',pay-cost,'payout',pay),now());
 s:=jsonb_set(s,array['hands',k,'net'],to_jsonb(pay-cost));
 end loop;
 s:=s||jsonb_build_object('phase','done','dealer',house,'points',bank);d:='[]';
 end if;
 v:=v+1;update jj_collect.table27 set rev=v,room=s,deck=d where id=1;
 end if;
 select coalesce(jsonb_agg(to_jsonb(r) order by r.created_at desc),'[]') into history from
 (select kind,created_at,data->'stake' stake,result->'net' net,result->'payout' payout from public.jj_money_log where user_id=u and kind in ('slots','poker_draw','horse','roulette','blackjack27','highlow27') order by created_at desc limit 30) r;
 return jsonb_build_object('rev',v,'room',s,'now',t,'history',history,'jxj',(select coalesce(sum(jxj),0) from public.jj_money_log where user_id=u));
end $$;
revoke all on function public.jxj_table27(text,int,int) from public,anon;
grant execute on function public.jxj_table27(text,int,int) to authenticated;
CREATE OR REPLACE FUNCTION public.jj_casino(p_action text DEFAULT 'read'::text, p_request uuid DEFAULT NULL::uuid, p_data jsonb DEFAULT '{}'::jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare premiered boolean:=(select count(*)=2 from public.jxj_midnight27 where finished is not null);previous public.jj_money_log;balance bigint;available bigint;n int;stake int;gain int:=0;dj int:=0;dx int:=0;bonus int:=0;win_bonus int:=0;roll int;chosen int;cards jsonb;held jsonb;deck jsonb;counts int[];ranks int[];suits int[];c int;i int;j int;flush boolean;straight boolean;category text;mult int;result jsonb:='{}';
begin
 if not public.is_member() then raise exception 'NOT_MEMBER';end if;
 if not public.is_jesus() and not coalesce((select visible from public.section_visibility where section='casino'),false) then raise exception 'SECTION_HIDDEN';end if;
 perform pg_advisory_xact_lock(hashtextextended(auth.uid()::text,25));
 if p_action<>'read' then
  if p_request is null then raise exception 'REQUEST_REQUIRED';end if;
  select * into previous from public.jj_money_log where user_id=auth.uid() and request=p_request;
  if found then
   if previous.kind<>p_action or previous.data<>p_data then raise exception 'REQUEST_MISMATCH';end if;
   return previous.result||jsonb_build_object('replayed',true,'jj',(public.bb_shop()->>'coins')::bigint,'jxj',(select coalesce(sum(jxj),0) from public.jj_money_log where user_id=auth.uid()),'pending',(select jsonb_build_object('deal',d.request,'cards',d.result->'cards','stake',d.data->'stake') from public.jj_money_log d where d.user_id=auth.uid() and d.kind='poker_deal' and not exists(select 1 from public.jj_money_log f where f.user_id=d.user_id and f.kind='poker_draw' and f.data->>'deal'=d.request::text) limit 1));
  end if;
 end if;
 select coalesce(sum(jxj),0) into balance from public.jj_money_log where user_id=auth.uid();available:=(public.bb_shop()->>'coins')::bigint;
 if p_action in('buy','sell') then
  n:=(p_data->>'amount')::int;if n is null or n not between 1 and 10000 then raise exception 'BAD_AMOUNT';end if;
  if p_action='buy' then dj:=-2*n;dx:=n;if available<2*n then raise exception 'INSUFFICIENT_COINS';end if;
  else
   if balance<n then raise exception 'INSUFFICIENT_JXJ';end if;
   -- One daily exchange bonus prevents repeated tiny conversions from farming coins.
   if not exists(select 1 from public.jj_money_log l where l.user_id=auth.uid() and l.kind='sell' and l.created_at>date_trunc('day',now() at time zone 'America/Matamoros') at time zone 'America/Matamoros' and (l.result->>'bonus')::int>0) and random()<0.05 then bonus:=1;end if;
   dj:=2*n+bonus;dx:=-n;
  end if;result:=jsonb_build_object('bonus',bonus,'deltaJJ',dj,'deltaJXJ',dx);
 elsif p_action in('slots','roulette','horse','poker_deal','poker_draw') then
  if p_action='poker_draw' then
   select * into previous from public.jj_money_log where user_id=auth.uid() and request=(p_data->>'deal')::uuid and kind='poker_deal' for update;
   if previous.request is null then raise exception 'DEAL_NOT_FOUND';end if;
   if exists(select 1 from public.jj_money_log where user_id=auth.uid() and kind='poker_draw' and data->>'deal'=p_data->>'deal') then raise exception 'DEAL_FINISHED';end if;
   cards:=previous.result->'cards';stake:=(previous.data->>'stake')::int;held:=p_data->'hold';
   if jsonb_typeof(held) is distinct from 'array' or jsonb_array_length(held)>5 or exists(select 1 from jsonb_array_elements_text(held) h where h not in('0','1','2','3','4')) then raise exception 'BAD_HOLD';end if;
   deck:=public.jj_deck52();for i in 0..4 loop
    if not held @> to_jsonb(array[i]) then
     j:=0;while (previous.result->'cards') @> jsonb_build_array((deck->>j)::int) or cards @> jsonb_build_array((deck->>j)::int) loop j:=j+1;end loop;
     cards:=jsonb_set(cards,array[i::text],deck->j);deck:=deck-j;
    end if;
   end loop;
   counts:=array_fill(0,array[15]);ranks:='{}';suits:='{}';
   for c in select value::int from jsonb_array_elements_text(cards) loop i:=c%13+1;if i=1 then i:=14;end if;counts[i]:=counts[i]+1;ranks:=array_append(ranks,i);suits:=array_append(suits,c/13);end loop;
   select array_agg(x order by x) into ranks from unnest(ranks) x;flush:=suits[1]=all(suits);straight:=(ranks[5]-ranks[1]=4 and (select count(distinct x) from unnest(ranks) x)=5) or ranks=array[2,3,4,5,14];
   if flush and straight then category:='straight_flush';mult:=50;
   elsif 4=any(counts) then category:='four';mult:=25;
   elsif 3=any(counts) and 2=any(counts) then category:='full_house';mult:=9;
   elsif flush then category:='flush';mult:=6;
   elsif straight then category:='straight';mult:=4;
   elsif 3=any(counts) then category:='three';mult:=3;
   elsif (select count(*) from unnest(counts) x where x=2)=2 then category:='two_pairs';mult:=2;
   elsif counts[11]=2 or counts[12]=2 or counts[13]=2 or counts[14]=2 then category:='jacks';mult:=1;
   else category:='none';mult:=0;end if;
   gain:=(case when premiered and mult<=1 then stake*mult else ceil(stake*mult*1.25)::int end);dx:=gain;result:=jsonb_build_object('cards',cards,'category',category,'multiplier',mult,'payout',gain,'net',gain-stake);
  else
   stake:=(p_data->>'stake')::int;if stake is null or stake not between 1 and 100 then raise exception 'BAD_STAKE';end if;
   if balance<stake then raise exception 'INSUFFICIENT_JXJ';end if;
   if p_action='slots' then
    cards:=jsonb_build_array(floor(random()*6)::int,floor(random()*6)::int,floor(random()*6)::int);
    mult:=case when cards->0=cards->1 and cards->1=cards->2 then 20 when cards->0=cards->1 or cards->1=cards->2 or cards->0=cards->2 then 1 else 0 end;gain:=(case when premiered and mult<=1 then stake*mult else ceil(stake*mult*1.25)::int end);result:=jsonb_build_object('reels',cards,'multiplier',mult);
   elsif p_action='roulette' then
    roll:=floor(random()*37)::int;category:=case when roll=0 then 'green' when roll=any(array[1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36]) then 'red' else 'black' end;
    if p_data->>'bet' in('red','black','even','odd') then mult:=case when (p_data->>'bet'=category or roll>0 and p_data->>'bet'=case when roll%2=0 then 'even' else 'odd' end) then 2 else 0 end;
    elsif p_data->>'bet'='number' and coalesce((p_data->>'number')::int,-1) between 0 and 36 then mult:=case when (p_data->>'number')::int=roll then 36 else 0 end;
    else raise exception 'BAD_BET';end if;gain:=(case when premiered and mult<=1 then stake*mult else ceil(stake*mult*1.25)::int end);result:=jsonb_build_object('number',roll,'color',category,'multiplier',mult);
   elsif p_action='horse' then
    chosen:=(p_data->>'horse')::int;if chosen is null or chosen not between 0 and 3 then raise exception 'BAD_HORSE';end if;
    roll:=floor(random()*10)::int;i:=case when roll<4 then 0 when roll<7 then 1 when roll<9 then 2 else 3 end;mult:=(array[2,3,4,8])[chosen+1];gain:=case when i=chosen then (case when premiered and mult<=1 then stake*mult else ceil(stake*mult*1.25)::int end) else 0 end;result:=jsonb_build_object('winner',i,'multiplier',case when i=chosen then mult else 0 end);
   else
    -- A single unfinished hand can be resumed after reload; cards are never chosen by the browser.
    if exists(select 1 from public.jj_money_log d where d.user_id=auth.uid() and d.kind='poker_deal' and not exists(select 1 from public.jj_money_log f where f.user_id=d.user_id and f.kind='poker_draw' and f.data->>'deal'=d.request::text)) then raise exception 'FINISH_POKER';end if;
    deck:=public.jj_deck52();cards:='[]';for i in 0..4 loop cards:=cards||jsonb_build_array(deck->i);end loop;result:=jsonb_build_object('cards',cards,'deal',p_request);
   end if;
   dx:=gain-stake;result:=result||jsonb_build_object('payout',gain,'net',dx);
  end if;
 elsif p_action<>'read' then raise exception 'BAD_ACTION';end if;
 -- Small daily bonus only on resolved bets with a positive base net result.
 if p_action in('slots','roulette','horse','poker_draw') and (result->>'net')::int>0 and
 (select count(*) from public.jj_money_log l where l.user_id=auth.uid() and coalesce((l.result->>'casino_bonus')::int,0)>0 and created_at>=((now() at time zone 'America/Matamoros')::date::timestamp at time zone 'America/Matamoros'))<3 then
  win_bonus:=1;dx:=dx+1;
  result:=result||jsonb_build_object('casino_bonus',1,'payout',(result->>'payout')::int+1,'net',(result->>'net')::int+1);
 end if;
 if p_action<>'read' then insert into public.jj_money_log values(auth.uid(),p_request,p_action,p_data,dj,dx,result,now());end if;
 return result||jsonb_build_object('jj',available+dj,'jxj',balance+dx,'pending',(select jsonb_build_object('deal',d.request,'cards',d.result->'cards','stake',d.data->'stake') from public.jj_money_log d where d.user_id=auth.uid() and d.kind='poker_deal' and not exists(select 1 from public.jj_money_log f where f.user_id=d.user_id and f.kind='poker_draw' and f.data->>'deal'=d.request::text) limit 1));
end $function$
;
alter table public.posts add column paper27 text check(paper27 is null or (kind='messages' and paper27 ~ '^[012]{3}$'));
CREATE OR REPLACE FUNCTION public.jxj_edit_letter27(p_id uuid, p_revision integer, p_title text, p_body text, p_image text, p_audio text, p_lang text, p_song uuid DEFAULT NULL::uuid, p_spotify text DEFAULT NULL::text,p_style text DEFAULT '000')
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare p public.posts;begin
 if not public.is_member() then raise exception 'No autorizado';end if;
 select * into p from public.posts where id=p_id for update;
 if p.id is null or p.author_id<>auth.uid() or p.revision is distinct from p_revision then raise exception 'Actualiza la publicación antes de editar';end if;
 if p_lang is null or p_lang not in ('es','en') or p_title is null or p_body is null then raise exception 'Contenido inválido';end if;
 if (p_image is not null and split_part(p_image,'/',1)<>auth.uid()::text) or (p_audio is not null and split_part(p_audio,'/',1)<>auth.uid()::text) then raise exception 'Archivo ajeno';end if;
 if p.kind<>'messages' or (select count(*) from public.jxj_midnight27 where finished is not null)<>2 then raise exception 'LOCKED';end if;
 update public.posts set paper27=p_style,title=trim(p_title),body=p_body,image_path=p_image,audio_path=p_audio,source_lang=p_lang,memory_song_id=p_song,spotify_track=p_spotify where id=p_id;
end;$function$
;
revoke all on function public.jxj_edit_letter27(uuid,integer,text,text,text,text,text,uuid,text,text) from public,anon;
grant execute on function public.jxj_edit_letter27(uuid,integer,text,text,text,text,text,uuid,text,text) to authenticated;