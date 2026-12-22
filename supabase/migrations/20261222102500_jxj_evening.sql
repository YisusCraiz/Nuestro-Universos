create table public.jxj_evening(
 singleton boolean primary key default true check(singleton), code text, host uuid, guest uuid,
 flirt boolean, deck jsonb, pos int default 0, passed int default 0, expires timestamptz);
alter table public.jxj_evening enable row level security;
revoke all on public.jxj_evening from anon,authenticated;
insert into public.jxj_evening(singleton) values(true);
create function public.jxj_evening_play(a text,c text default '',n int default 0,f boolean default false)
returns jsonb language plpgsql security definer set search_path='' as $$
declare r public.jxj_evening; u uuid:=auth.uid(); t uuid; d jsonb;
begin
 if u is null or public.is_member() is not true then raise exception 'member';end if;
 select * into r from public.jxj_evening where singleton for update;
 if r.expires is null or r.expires<=now() then r.code:=null;end if;
 if a='create' then
  if r.code is not null and r.pos<10 then raise exception 'occupied';end if;
  update public.jxj_evening set code=upper(left(replace(gen_random_uuid()::text,'-',''),6)),host=u,guest=null,flirt=coalesce(f,false),deck=null,pos=0,passed=0,expires=now()+interval '30 minutes' returning * into r;
 elsif r.code is null then return null;
 elsif a='resume' then
  if u<>r.host and u is distinct from r.guest then return jsonb_build_object('waiting',true);end if;
 elsif c is distinct from r.code then
  if a='join' then raise exception 'code';end if;return null;
 elsif a='join' and r.guest is null and u<>r.host then
  r.flirt:=r.flirt and coalesce(f,false);
  with custom(es,en,hot) as (values
  ('¿En qué momento de nuestra cita en el cine quisiste acercarte más?','When during our movie date did you want to scoot closer?',false),
  ('Si Sani narrara nuestra primera salida, ¿qué detalle exageraría?','If Sani narrated our first outing, what would she exaggerate?',false),
  ('¿Qué mensaje mío releíste más veces de las que admitirías?','Which text of mine did you reread more times than you would admit?',false),
  ('¿Qué mentira piadosa usarías para quedarte cinco minutos más conmigo?','What little white lie would you tell to stay five more minutes with me?',false),
  ('¿Qué cosa hago sin darme cuenta que te parece adorable?','What do I do without realizing it that you find adorable?',false),
  ('¿Qué apodo cursi me pondrías si nadie pudiera escucharte?','What cheesy nickname would you give me if nobody could hear you?',false),
  ('Si nuestra primera pizza fuera una comedia romántica, ¿cómo se llamaría?','If our first pizza were a rom-com, what would you call it?',false),
  ('¿Qué pensaste justo después de nuestro primer beso de Halloween?','What went through your mind right after our first Halloween kiss?',true),
  ('¿Cómo se me nota que quiero besarte aunque intente disimularlo?','What gives me away when I try to hide that I want to kiss you?',true),
  ('¿Qué te gustaría que te susurrara mientras bailamos?','What would you like me to whisper while we dance?',true),
  ('¿Qué intento mío de coquetear te dio risa y sí funcionó?','Which of my flirting attempts made you laugh and actually worked?',true),
  ('¿Qué parte de una despedida alargarías a propósito?','Which part of saying goodbye would you drag out on purpose?',true),
  ('¿Qué cumplido mío te da más pena admitir que te encanta?','Which compliment from me are you shy about admitting you love?',true)),
  pool as (select es,en,hot,true as special from custom union all select es,en,tier='flirty',false from public.truth_cards where kind='truth' and tier in ('gentle','flirty')),
  ranked as (select *,row_number() over(partition by hot,special order by random()) k from pool)
  select jsonb_agg(jsonb_build_object('es',es,'en',en,'hot',hot) order by hot,random()) into d from ranked
  where k<=case when hot and not r.flirt then 0 when r.flirt then (case when special then 3 else 2 end) else 5 end;
  update public.jxj_evening set guest=u,flirt=r.flirt,deck=d,expires=now()+interval '4 hours' returning * into r;
 elsif u<>r.host and u is distinct from r.guest then raise exception 'code';
 elsif a='leave' then update public.jxj_evening set code=null,deck=null,host=null,guest=null;return null;
 elsif a in ('done','skip') and r.guest is not null and r.pos=n and n<10 then
  t:=case when n%2=0 then r.host else r.guest end;
  if a='done' and t<>u then raise exception 'turn';end if;
  update public.jxj_evening set pos=pos+1,passed=passed+(a='skip')::int returning * into r;
 end if;
 return jsonb_build_object('code',r.code,'host',r.host=u,'ready',r.guest is not null,'flirt',r.flirt,'pos',r.pos,'passed',r.passed,'card',r.deck->r.pos);
end;$$;
revoke all on function public.jxj_evening_play(text,text,int,boolean) from public,anon;
grant execute on function public.jxj_evening_play(text,text,int,boolean) to authenticated;