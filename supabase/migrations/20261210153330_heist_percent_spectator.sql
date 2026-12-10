begin;

alter table jj_heist.runs add column percent integer check (percent in (10,20,30,40,50,60)),
 add column prize integer check (prize>0);

create function jj_heist.rules(p_percent integer)
returns table(n_symbols integer, memory_ms integer, flash_ms integer, laser_open integer,
 closed_rows integer[], dial_periods integer[], dial_windows integer[])
language sql immutable set search_path='' as $$
 select symbols, case when tier=0 then 5100 else 710+symbols*flash end, flash, open_ms, closed, periods, windows
 from (values
  (0,6,715,1050,array[]::integer[],array[2300,1950,1650],array[600,510,420]),
  (10,4,840,1500,array[]::integer[],array[2700,2300],array[840,760]),
  (20,5,790,1300,array[]::integer[],array[2500,2150],array[780,690]),
  (30,6,740,1125,array[]::integer[],array[2400,2100,1800],array[710,600,510]),
  (40,7,690,950,array[2],array[2230,1920,1670],array[640,530,450]),
  (50,8,640,800,array[1,3],array[2100,1850,1650,1480],array[560,470,400,330]),
  (60,9,590,650,array[1,2,3,4],array[1950,1700,1500,1300],array[480,400,320,265])
 ) difficulty(tier,symbols,flash,open_ms,closed,periods,windows)
 where tier=coalesce(p_percent,0);
$$;

create function jj_heist.keeper_balance() returns bigint
language sql volatile set search_path='' as $$
 select coalesce((select (p->>'jj')::bigint from jsonb_array_elements(jj_rank.read()->'players') p
   where p->>'handle'='jesus'),0);
$$;

create function jj_heist.snapshot(p_run jj_heist.runs,p_now bigint,p_watch boolean) returns jsonb
language plpgsql stable set search_path='' as $$
declare
 rules record;
 result jsonb;
 flash_index integer;
begin
 select * into strict rules from jj_heist.rules(p_run.percent);
 result := jsonb_build_object('id',p_run.id,'revision',p_run.revision,'stage',p_run.stage,
  'stage_ms',p_run.stage_ms,'deadline',p_run.started_ms+60000,'step',p_run.step,
  'percent',p_run.percent,'prize',coalesce(p_run.prize,jj_heist.prize_amount()),
  'result',coalesce(p_run.result,case when p_now>=p_run.started_ms+60000 then 'timeout' end));
 if result->>'result'='won' then
  return result||jsonb_build_object('paid',(
   select jj from public.jj_money_log where user_id=p_run.player and request=p_run.id and kind='heist_prize'
  ));
 end if;
 if result->>'result' is not null then return result; end if;
 case p_run.stage
  when 'memory' then
   result := result||jsonb_build_object('target',rules.n_symbols,'memory_ms',rules.memory_ms,'flash_ms',rules.flash_ms);
   if p_now<p_run.stage_ms+rules.memory_ms then
    if p_watch then
     if p_now>=p_run.stage_ms+710 then
      flash_index := ((p_now-p_run.stage_ms-710)/rules.flash_ms)::int+1;
      result := result||jsonb_build_object('flash',p_run.symbols[flash_index],'flash_index',flash_index);
     end if;
    else
     result := result||jsonb_build_object('symbols',p_run.symbols);
    end if;
   elsif p_watch and p_run.step>0 then
    result := result||jsonb_build_object('last_symbol',p_run.symbols[p_run.step],'last_input_ms',p_run.last_input_ms);
   end if;
  when 'lasers' then
   result := result||jsonb_build_object('pos',p_run.position,'gaps',p_run.gaps,
    'shifts',p_run.shifts,'laser_open',rules.laser_open);
  when 'dial' then
   result := result||jsonb_build_object('offset',p_run.phase_offset,
    'period',rules.dial_periods[p_run.step+1],'window',rules.dial_windows[p_run.step+1],
    'target',cardinality(rules.dial_periods));
  else null;
 end case;
 return result;
end;
$$;
revoke all on function jj_heist.rules(integer), jj_heist.keeper_balance(),
 jj_heist.snapshot(jj_heist.runs,bigint,boolean) from public, anon, authenticated;

create or replace function jj_heist.play(p_action text, p_run uuid, p_revision integer, p_input integer, p_at bigint)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
 me uuid := auth.uid();
 keeper uuid;
 prize bigint;
 balance bigint;
 rules record;
 now_ms bigint;
 wall_time timestamptz;
 today date;
 next_day timestamptz;
 last_run jj_heist.runs;
 used integer;
 winner boolean;
 available boolean;
 issue text;
 failure text;
 hit_time bigint;
 x integer;
 y integer;
 nx integer;
 ny integer;
 beam integer;
 elapsed bigint;
 dial_period integer;
 dial_window integer;
 room_details jsonb;
begin
 if me is null or public.is_member() is distinct from true or not exists (
  select 1 from public.profiles where id=me and handle='julisa'
 ) then raise exception 'HEIST_NOT_ALLOWED'; end if;
 if p_action is null or p_action not in ('status','start','tap','move','pulse','leave') then
  raise exception 'HEIST_BAD_ACTION';
 end if;
 select id into strict keeper from public.profiles where handle='jesus';

 perform pg_advisory_xact_lock(hashtextextended(me::text,519));
 wall_time := clock_timestamp();
 now_ms := floor(extract(epoch from wall_time)*1000);
 today := (wall_time at time zone 'America/Matamoros')::date;
 next_day := (today+1)::timestamp at time zone 'America/Matamoros';

 update jj_heist.runs set result='timeout',revision=revision+1
  where player=me and result is null and (game_day<>today or started_ms+60000<=now_ms);
 select * into last_run from jj_heist.runs where player=me and game_day=today order by attempt_no desc limit 1;
 select count(*) filter (where result is distinct from 'funds'), coalesce(bool_or(result='won'),false)
  into used,winner from jj_heist.runs where player=me and game_day=today;

 if p_action='start' and (last_run.id is null or last_run.result is not null) and not winner and used<3 then
  if wall_time+interval '60 seconds'>next_day then
   issue := 'reset';
  else
   perform pg_advisory_xact_lock(hashtextextended(keeper::text,25));
   balance := jj_heist.keeper_balance();
   select * into rules from jj_heist.rules(p_input);
   if p_input is null or p_input not in (10,20,30,40,50,60) then
    return jsonb_build_object('server_ms',now_ms,'remaining',3-used,'won',winner,
     'funded',balance>=2,'balance',balance,'issue','percent','reset',next_day);
   end if;
   prize := floor(balance::numeric*p_input/100);
   available := prize>0;
   if available then
    now_ms := floor(extract(epoch from clock_timestamp())*1000);
    if to_timestamp((now_ms+60000)/1000.0)>next_day then
     issue := 'reset';
    else
     insert into jj_heist.runs(player,game_day,started_ms,stage_ms,percent,prize,symbols,gaps,shifts)
     values (me,today,now_ms,now_ms,p_input,prize,
      array(select i from generate_series(0,8) i order by random() limit rules.n_symbols),
      array(select case when row=any(rules.closed_rows) then -1 else floor(random()*5)::integer end
            from generate_series(1,4) row order by row),
      array(select floor(random()*2400)::integer from generate_series(1,4)))
     returning * into last_run;
     used := used+1;
    end if;
   else
    issue := 'quote';
   end if;
  end if;
 end if;

 if last_run.id is not null then
  select * into strict rules from jj_heist.rules(last_run.percent);
  prize := coalesce(last_run.prize,jj_heist.prize_amount());
 end if;

 if p_action in ('tap','move','pulse','leave') and last_run.id is not null and last_run.result is null then
  if p_run is distinct from last_run.id or p_revision is distinct from last_run.revision then
   issue := 'sync';
  elsif p_action='leave' then
   failure := 'abandoned';
  elsif p_at is null or p_at<now_ms-850 or p_at>now_ms+250 then
   issue := 'connection';
  else
   hit_time := least(p_at,now_ms);
   if p_action='tap' and last_run.stage='memory' and hit_time>=last_run.stage_ms+rules.memory_ms then
    if p_input is distinct from last_run.symbols[last_run.step+1] then
     failure := 'memory';
    else
     last_run.step := last_run.step+1;
     if last_run.step=rules.n_symbols then
      last_run.stage := 'lasers';
      last_run.stage_ms := now_ms;
      last_run.step := 0;
     end if;
    end if;
   elsif p_action='move' and last_run.stage='lasers' and p_input between 0 and 3 then
    x := last_run.position%5;
    y := last_run.position/5;
    nx := x + case p_input when 1 then 1 when 3 then -1 else 0 end;
    ny := y + case p_input when 0 then -1 when 2 then 1 else 0 end;
    if nx not between 0 and 4 or ny not between 0 and 4 or hit_time<last_run.stage_ms
      or hit_time<coalesce(last_run.last_input_ms+110,0) then
     issue := 'sync';
    else
     beam := greatest(y,ny);
     if y<>ny and x<>last_run.gaps[beam] and (hit_time-last_run.stage_ms+last_run.shifts[beam])%2400>=rules.laser_open then
      failure := 'lasers';
     else
      last_run.position := ny*5+nx;
      if last_run.position=2 then
       last_run.stage := 'dial';
       last_run.stage_ms := now_ms+750;
       last_run.phase_offset := floor(random()*1100);
      end if;
     end if;
    end if;
   elsif p_action='pulse' and last_run.stage='dial' and hit_time>=last_run.stage_ms then
    dial_period := rules.dial_periods[last_run.step+1];
    dial_window := rules.dial_windows[last_run.step+1];
    elapsed := (hit_time-last_run.stage_ms+last_run.phase_offset)%dial_period;
    if elapsed<floor(dial_period*0.64) or elapsed>=floor(dial_period*0.64)+dial_window then
     failure := 'dial';
    else
     last_run.step := last_run.step+1;
     if last_run.step<cardinality(rules.dial_periods) then
      last_run.stage_ms := now_ms+650;
      last_run.phase_offset := floor(random()*1000);
     else
      perform pg_advisory_xact_lock(hashtextextended(keeper::text,25));
      available := jj_heist.keeper_balance() >= prize;
      if available then
       insert into public.jj_money_log(user_id,request,kind,data,jj,result) values
        (keeper,last_run.id,'heist_debit',jsonb_build_object('day',today),-prize,'{}'),
        (me,last_run.id,'heist_prize',jsonb_build_object('day',today),prize,'{}');
       insert into public.jj_inbox(recipient,subject,kind,reference)
        values (keeper,me,'heist',last_run.id::text||':'||prize::text);
       failure := 'won';
       winner := true;
      else
       failure := 'funds';
       used := used-1;
      end if;
     end if;
    end if;
   else
    issue := 'sync';
   end if;
  end if;
  if issue is null then
   update jj_heist.runs set stage=last_run.stage, stage_ms=last_run.stage_ms, step=last_run.step,
    position=last_run.position, phase_offset=last_run.phase_offset, last_input_ms=hit_time,
    result=failure, revision=revision+1 where id=last_run.id returning * into last_run;
  end if;
 end if;

 if (last_run.id is null or last_run.result is not null) and not winner and used<3 then
  balance := coalesce(balance,jj_heist.keeper_balance());
  available := balance>=2;
 end if;
 now_ms := floor(extract(epoch from clock_timestamp())*1000);
 if last_run.id is not null then
  room_details := jj_heist.snapshot(last_run,now_ms,false);
 end if;
 return jsonb_build_object('server_ms',now_ms,'remaining',3-used,'won',winner,'funded',available,
  'reset',next_day,'issue',issue,'prize',prize,'balance',balance,'run',room_details);
end;
$$;

create function jj_heist.watch() returns jsonb
language plpgsql security definer set search_path='' as $$
declare
 now_ms bigint := floor(extract(epoch from clock_timestamp())*1000);
 today date := (to_timestamp(now_ms/1000.0) at time zone 'America/Matamoros')::date;
 player_id uuid;
 last_run jj_heist.runs;
begin
 if auth.uid() is null or public.is_member() is distinct from true or not exists (
  select 1 from public.profiles where id=auth.uid() and handle='jesus'
 ) then raise exception 'HEIST_NOT_ALLOWED'; end if;
 select id into strict player_id from public.profiles where handle='julisa';
 select * into last_run from jj_heist.runs where player=player_id and game_day=today order by attempt_no desc limit 1;
 return jsonb_build_object('server_ms',now_ms,'run',
  case when last_run.id is not null then jj_heist.snapshot(last_run,now_ms,true) end);
end;
$$;
revoke all on function jj_heist.watch() from public, anon;
grant execute on function jj_heist.watch() to authenticated;
create function public.jj_heist_watch() returns jsonb
language sql security invoker set search_path='' as $$ select jj_heist.watch() $$;
revoke all on function public.jj_heist_watch() from public, anon;
grant execute on function public.jj_heist_watch() to authenticated;

commit;
