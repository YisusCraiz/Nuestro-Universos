-- Target only the constrained singleton preference row, preserving safeupdate protection.
-- Repair event archiving and per-game visibility without changing existing data or privileges.
CREATE OR REPLACE FUNCTION public.jxj_pair_center(op text, p jsonb DEFAULT '{}'::jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare me text; r jxj_quiz_private.rounds; cfg jxj_quiz_private.pair_preferences; k text:=p->>'key'; q jsonb; n int; a text; doc jsonb:=p->'questions'; dest text:=p->>'recipient'; title1 text:=trim(p->>'title');
begin
select handle into me from public.profiles where id=auth.uid();
if me is null or me not in ('jesus','julisa') then raise exception 'Denied'; end if;
if op in ('prefs','game','finish') then
 if op<>'prefs' and me<>'jesus' then raise exception 'Denied'; end if;
 if op='game' and k ~ '^[a-z0-9-]{1,40}$' then
 update jxj_quiz_private.pair_preferences set hidden=case when (p->>'hide')::boolean then array_append(array_remove(hidden,k),k) else array_remove(hidden,k) end where singleton is true;
 if not found then raise exception 'Missing';end if;
 elsif op='finish' and k in ('ann','dec') then
 update public.jj_december3_settings set anniversary_home=case when k='ann' then false else anniversary_home end,manual_mode=case when k='dec' then 'closed' else manual_mode end,early_open=case when k='dec' then false else early_open end where id=1;
 if not found then raise exception 'Missing';end if;
 update jxj_quiz_private.pair_preferences set memories= jsonb_build_object(k,now())||memories where singleton is true;
 if not found then raise exception 'Missing';end if;
 end if;
 select * into cfg from jxj_quiz_private.pair_preferences where singleton is true;
 if not found then raise exception 'Missing';end if;
 return to_jsonb(cfg);
end if;
if public.jxj_quiz_preview('available') is distinct from 'true'::jsonb then raise exception 'Hidden';end if;
if op='list' then
 return coalesce((select jsonb_agg((to_jsonb(s)-'questions'-'answers')||jsonb_build_object('total',jsonb_array_length(s.questions),'done',jsonb_array_length(s.answers)) order by created desc) from jxj_quiz_private.rounds s where me in (author,recipient)),'[]');
end if;
if op='original' and me='jesus' then
 return (select jsonb_build_object('questions',e.questions,'answers',coalesce((select g.answers from jxj_quiz_private.progress g join public.profiles u on g.owner_id=u.id where u.handle='julisa'),'[]')) from jxj_quiz_private.editions e limit 1);
end if;
if p->>'id' is not null then
 select * into r from jxj_quiz_private.rounds where id=(p->>'id')::uuid and me in(author,recipient) for update;
 if not found then raise exception 'Denied';end if;
end if;
if op='publish' then
 if dest is null or dest not in ('jesus','julisa') or coalesce(length(title1),0) not between 1 and 80 or jsonb_typeof(doc) is distinct from 'array' or jsonb_array_length(doc) not between 1 and 100 or length(doc::text)>300000 then raise exception 'Invalid';end if;
 for q in select value from jsonb_array_elements(doc) loop
 if jsonb_typeof(q->'options') is distinct from 'array' or jsonb_array_length(q->'options')<>4 then raise exception 'Options';end if;
 foreach a in array array['es','en'] loop
 if coalesce(length(trim(q->'prompt'->>a)),0)=0 or (select count(distinct lower(nullif(trim(o->>a),'')))=4 and count(distinct o->>'id')=4 and count(*) filter(where o->>'id'=q->>'correct_option_id')=1 from jsonb_array_elements(q->'options') o) is not true then raise exception 'Incomplete';end if;
 end loop;end loop;
 if r.id is null then
 insert into jxj_quiz_private.rounds(author,recipient,title,questions) values(me,dest,title1,doc) returning * into r;
 else
 update jxj_quiz_private.rounds set questions=doc,title=title1,recipient=dest,rev=rev+1 where id=r.id and author=me and answers='[]' and rev=(p->>'rev')::int returning * into r;
 if not found then raise exception 'Changed';end if;
 end if;return to_jsonb(r.id);
end if;
if r.id is null then raise exception 'Missing';end if;
n:=jsonb_array_length(r.answers);
if op='answer' then
 a:=p->>'choice';
 if me<>r.recipient or n is distinct from (p->>'position')::int or r.rev is distinct from (p->>'rev')::int or not exists(select from jsonb_array_elements(r.questions->n->'options') o where o->>'id'=a) then raise exception 'Changed';end if;
 update jxj_quiz_private.rounds set answers=answers||jsonb_build_array(a) where id=r.id returning * into r;
 n:=n+1;
end if;
if op='watch' and me=r.author or n=jsonb_array_length(r.questions) then return to_jsonb(r);end if;
if me<>r.recipient then raise exception 'Denied';end if;
q:=r.questions->n;
return jsonb_build_object('title',r.title,'rev',r.rev,'position',n,'total',jsonb_array_length(r.questions),'prompt',q->'prompt','options',q->'options','author',r.author);
end $function$
;
