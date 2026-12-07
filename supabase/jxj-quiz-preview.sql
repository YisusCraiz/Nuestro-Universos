begin;
create schema jxj_quiz_private;
revoke all on schema jxj_quiz_private from public, anon, authenticated;
create table jxj_quiz_private.editions (
  owner_id uuid primary key references auth.users(id),
  questions jsonb not null check (jsonb_array_length(questions) = 50),
  extras jsonb not null
);
create table jxj_quiz_private.progress (
  owner_id uuid primary key references jxj_quiz_private.editions,
  answers jsonb not null default '[]',
  shown integer not null default 0, furthest integer not null default 0
);
revoke all on all tables in schema jxj_quiz_private from public, anon, authenticated;

create table jxj_quiz_private.settings (
  owner_id uuid primary key references jxj_quiz_private.editions,
  revealed boolean not null default false, draft jsonb not null default '[]', revision int not null default 0
);
create table jxj_quiz_private.art (name text primary key, image text not null);
create table jxj_quiz_private.claims (player uuid primary key, amount int not null);
create table jxj_quiz_private.blitz (player uuid primary key, questions jsonb not null, answers jsonb not null default '[]');
create table jxj_quiz_private.reverse (id integer generated always as identity primary key, prompt jsonb not null, answer text not null, guess text);
create table jxj_quiz_private.duo (player uuid not null, ordinal int not null, answer text not null, primary key(player,ordinal));
revoke all on all tables in schema jxj_quiz_private from public, anon, authenticated;

create function public.jxj_quiz_preview(action text default 'open', p_position integer default null, choice text default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  edition jxj_quiz_private.editions;
  run jxj_quiz_private.progress;
  q jsonb;
  total integer;
  memory jsonb;
  settings jxj_quiz_private.settings;
  host boolean;
  peer uuid;
  tally int;
  previous int;
  target int;
  doc jsonb;
  blitz jxj_quiz_private.blitz;
  items jsonb;
  x jsonb;
begin
  select * into settings from jxj_quiz_private.settings limit 1;
  host := uid=settings.owner_id;
  if uid is null or settings.owner_id is null then raise exception 'Preview unavailable'; end if;
  if action='reward_art' and (host or exists(select 1 from jxj_quiz_private.claims where player=uid)) then
    return (select jsonb_object_agg(name,image) from jxj_quiz_private.art);
  end if;
  if action='available' then return to_jsonb(host or (settings.revealed and exists(select 1 from public.profiles where id=uid and handle='julisa'))); end if;
  if not host and (not settings.revealed or not exists(select 1 from public.profiles where id=uid and handle='julisa')) then raise exception 'Preview unavailable' using errcode='42501'; end if;
  if action in ('reveal','hide') then
    if not host then raise exception 'Owner only'; end if;
    select id into strict peer from public.profiles where handle='julisa';
    insert into jxj_quiz_private.editions select peer,questions,extras from jxj_quiz_private.editions where owner_id=uid on conflict do nothing;
    update jxj_quiz_private.settings set revealed=action='reveal' where owner_id=uid;
    return jsonb_build_object('revealed',action='reveal');
  end if;
  select * into edition from jxj_quiz_private.editions where owner_id=uid;
  if not found then raise exception 'Preview unavailable' using errcode='42501'; end if;
  insert into jxj_quiz_private.progress(owner_id) values(uid) on conflict do nothing;
  select * into strict run from jxj_quiz_private.progress where owner_id=uid for update;
  total := jsonb_array_length(edition.questions);
  q := edition.questions->run.shown;
  if action='menu' then
    return jsonb_build_object('host',host,'revealed',settings.revealed,'position',run.shown,'total',total);
  elsif action='art' then
    return (select jsonb_object_agg(name,image) from jxj_quiz_private.art);
  elsif action='memories' then
    return coalesce((select jsonb_agg(m order by idx) from jsonb_array_elements(edition.extras->'memories') with ordinality as mm(m,idx)
      where exists(select 1 from jsonb_array_elements(edition.questions) with ordinality as qq(val,n)
      where n<=greatest(run.furthest,jsonb_array_length(run.answers)) and val->'id'=m->'after_question')),'[]');
  elsif action='hint' then
    if run.shown is distinct from p_position or q is null then raise exception 'Refresh progress'; end if;
    return (select jsonb_agg(id) from (select o->>'id' as id from jsonb_array_elements(q->'options') o where o->>'id'<>q->>'correct_option_id' order by md5(o->>'id'||uid::text) limit 2) omitted);
  elsif action in ('studio','save','apply') then
    if not host then raise exception 'Owner only'; end if;
    if action='save' then
      doc:=choice::jsonb;
      if jsonb_typeof(doc) is distinct from 'array' or jsonb_array_length(doc)<>50 then raise exception 'Expected 50 questions';end if;
      if (select count(distinct val->>'id') from jsonb_array_elements(doc) val)<>50 then raise exception 'Duplicate ID';end if;
      for x in select value from jsonb_array_elements(doc) loop
        if not exists(select 1 from jsonb_array_elements(edition.questions) a where a->>'id'=x->>'id') or
          coalesce(length(trim(x->'prompt'->>'es')),0)=0 or coalesce(length(trim(x->'prompt'->>'en')),0)=0 or
          jsonb_typeof(x->'options') is distinct from 'array' or jsonb_array_length(x->'options')<>4 or
          (select count(distinct o->>'id')=4 and count(distinct lower(trim(o->>'en')))=4 and count(distinct lower(trim(o->>'es')))=4 and bool_and(coalesce(trim(o->>'es'),'')<>'' and coalesce(trim(o->>'en'),'')<>'') and count(*) filter(where o->>'id'=x->>'correct_option_id')=1 from jsonb_array_elements(x->'options') o) is not true then raise exception 'Incomplete translation or answer';end if;
      end loop;
      update jxj_quiz_private.settings set draft=doc,revision=revision+1 where owner_id=uid and revision=p_position returning * into settings;
      if not found then raise exception 'Draft changed';end if;
    elsif action='apply' then
      if settings.revealed or settings.revision is distinct from p_position or jsonb_array_length(settings.draft)<>50 then raise exception 'Draft unavailable';end if;
      if exists(select 1 from jxj_quiz_private.progress where jsonb_array_length(answers)>0 and owner_id<>uid) then raise exception 'Player has started';end if;
      update jxj_quiz_private.editions set questions=settings.draft;
      update jxj_quiz_private.progress set shown=0,answers='[]' where owner_id=uid;
    end if;
    return jsonb_build_object('questions',case when jsonb_array_length(settings.draft)>0 then settings.draft else edition.questions end,'revision',settings.revision);
  elsif action like 'blitz_%' then
    if action='blitz_start' then
      insert into jxj_quiz_private.blitz(player,questions) select uid,jsonb_agg(v) from (select v from jsonb_array_elements(edition.questions) v order by random() limit 10) sample
        on conflict(player) do update set questions=excluded.questions,answers='[]' where jsonb_array_length(jxj_quiz_private.blitz.answers)=10;
    end if;
    select * into strict blitz from jxj_quiz_private.blitz where player=uid for update;
    tally:=jsonb_array_length(blitz.answers); q:=blitz.questions->tally;
    if action='blitz_answer' and p_position=tally and q is not null then
      if not exists(select 1 from jsonb_array_elements(q->'options') o where o->>'id'=choice) then raise exception 'Invalid choice'; end if;
      update jxj_quiz_private.blitz set answers=answers||jsonb_build_array(choice) where player=uid returning * into blitz;
      tally:=tally+1;q:=blitz.questions->tally;
    end if;
    if tally=10 then return jsonb_build_object('score',(select count(*) from jsonb_array_elements(blitz.questions) with ordinality qa(v,i) where v->>'correct_option_id'=blitz.answers->>(i::int-1)));end if;
    return jsonb_build_object('position',tally,'prompt',q->'prompt','options',q->'options');
  elsif action in ('duo','duo_answer') then
    if action='duo_answer' then
      if p_position not between 0 and 4 or choice not in ('jesus','julisa','both') or choice is null then raise exception 'Invalid response';end if;
      insert into jxj_quiz_private.duo values(uid,p_position,choice) on conflict do nothing;
    end if;
    return (select jsonb_agg(jsonb_build_object('mine',mine.answer,'other',case when mine.answer is not null then other.answer end) order by i)
      from generate_series(0,4) i left join jxj_quiz_private.duo mine on mine.player=uid and mine.ordinal=i
      left join jxj_quiz_private.duo other on other.player<>uid and other.ordinal=i);
  elsif action in ('reverse','reverse_add','reverse_guess') then
    if action='reverse_add' then
      if host then raise exception 'Julie only';end if;
      doc:=choice::jsonb;
      if coalesce(length(trim(doc->>'es')),0) not between 1 and 500 or coalesce(length(trim(doc->>'en')),0) not between 1 and 500 or coalesce(length(trim(doc->>'answer')),0) not between 1 and 500 then raise exception 'Incomplete';end if;
      insert into jxj_quiz_private.reverse(prompt,answer) values(doc-'answer',doc->>'answer');
    elsif action='reverse_guess' then
      if not host or coalesce(length(trim(choice)),0) not between 1 and 500 then raise exception 'Unavailable';end if;
      update jxj_quiz_private.reverse set guess=choice where id=p_position and guess is null;
    end if;
    return coalesce((select jsonb_agg(jsonb_build_object('id',id,'prompt',prompt,'guess',guess,'revealed',not host or guess is not null,'answer',case when not host or guess is not null then answer end) order by id) from jxj_quiz_private.reverse),'[]');
  elsif action='restart' then
    if run.shown<>total then raise exception 'Finish first';end if;
    update jxj_quiz_private.progress set shown=0,answers='[]',furthest=total where owner_id=uid;
    return jsonb_build_object('ok',true);
  elsif action='claim' then
    if host or run.shown<>total then raise exception 'Rewards unavailable';end if;
    select count(*) into tally from jsonb_array_elements(edition.questions) with ordinality as a(v,i) where v->>'correct_option_id'=run.answers->>(i::int-1);
    target:=case when tally=50 then 1000 when tally>=40 then 500 else 300 end;
    select amount into previous from jxj_quiz_private.claims where player=uid;
    previous:=coalesce(previous,0);
    if target>previous then
      perform pg_advisory_xact_lock(hashtextextended(uid::text,25));
      perform jj_collect.credit(uid,target-previous,'jxj_quiz',jsonb_build_object('score',tally));
      insert into jxj_quiz_private.claims values(uid,target) on conflict(player) do update set amount=excluded.amount;
      if previous=0 then
        insert into jj_collect.catalog(id,data) values('jxj-quiz-keeper','{"id":"jxj-quiz-keeper","number":11011,"name_es":"Guardián de mi corazón","name_en":"The Keeper of My Heart","rarity":4,"character":"duo","theme":"recuerdos","collection":"jxj-quiz","art":0,"sell":0,"scrap":0,"craft":999999,"dedication_es":"Gracias por seguir descubriendo mi historia, Julie.","dedication_en":"Thank you for discovering my story, Julie."}') on conflict do nothing;
        insert into jj_collect.inventory(owner,card,origin) values(uid,'jxj-quiz-keeper','jxj_quiz');
        insert into jj_collect.discoveries values(uid,'jxj-quiz-keeper') on conflict do nothing;
        insert into public.bb_skins values('jxj-two-hearts',999999) on conflict do nothing;
        insert into public.bb_inventory(user_id,skin,paid) values(uid,'jxj-two-hearts',0) on conflict do nothing;
      end if;
    end if;
    return jsonb_build_object('credited',greatest(0,target-previous),'best',greatest(target,previous));
  end if;
  if action in ('answer','next') then
    if p_position is distinct from run.shown then raise exception 'Refresh progress'; end if;
    if q is null then raise exception 'Finished'; end if;
    if action='answer' then
      if not exists(select 1 from jsonb_array_elements(q->'options') o where o->>'id'=choice) then raise exception 'Invalid choice'; end if;
      if jsonb_array_length(run.answers)=run.shown then
        update jxj_quiz_private.progress set answers=answers||jsonb_build_array(choice) where owner_id=uid returning * into run;
      elsif run.answers->>run.shown is distinct from choice then raise exception 'Already answered'; end if;
    else
      if jsonb_array_length(run.answers)<=run.shown then raise exception 'Answer first'; end if;
      update jxj_quiz_private.progress set shown=shown+1 where owner_id=uid returning * into run;
      q := edition.questions->run.shown;
    end if;
  elsif action is distinct from 'open' then raise exception 'Unknown action'; end if;
  if run.shown=total then
    return jsonb_build_object('total',total,'letter',edition.extras->'final_letter','score',
      (select count(*) from jsonb_array_elements(edition.questions) with ordinality as item(val,n)
       where val->>'correct_option_id'=run.answers->>(n::int-1)));
  end if;
  if jsonb_array_length(run.answers)>run.shown then
    select m into memory from jsonb_array_elements(edition.extras->'memories') m where m->'after_question'=q->'id';
    return jsonb_build_object('position',run.shown,'total',total,'correct',run.answers->>run.shown=q->>'correct_option_id',
      'explanation',q->'explanation','memory',memory);
  end if;
  return jsonb_build_object('position',run.shown,'total',total,'round',q->'round','prompt',q->'prompt','options',(select jsonb_agg(o order by md5(uid::text||(q->>'id')||(o->>'id'))) from jsonb_array_elements(q->'options') o));
end $$;
revoke all on function public.jxj_quiz_preview(text,integer,text) from public, anon;
grant execute on function public.jxj_quiz_preview(text,integer,text) to authenticated;
commit;
