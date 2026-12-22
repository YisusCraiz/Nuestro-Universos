alter table public.jxj_evening add column seen text[] not null default '{}', add column counts jsonb not null default '{}';
create or replace function public.jxj_evening_play(a text,c text default '',n int default 0,f boolean default false)
returns jsonb language plpgsql security definer set search_path='' as $$
declare r public.jxj_evening; u uuid:=auth.uid(); t uuid; d jsonb; shown text;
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
  ('¿Qué cumplido mío te da más pena admitir que te encanta?','Which compliment from me are you shy about admitting you love?',true),
('¿Qué parte de nuestro primer encuentro le contarías a alguien con lujo de detalles?','Which part of our first meeting would you describe in every little detail?',false),
('Si nuestro chat fuera un museo, ¿qué sticker estaría en la entrada?','If our chat were a museum, which sticker would greet visitors?',false),
('¿Qué palabra aprendiste en mi idioma solo por mí?','Which word did you learn in my language just for me?',false),
('¿Qué momento de una llamada merecía un botón de repetición?','Which moment on a call deserved a replay button?',false),
('Si intercambiáramos trabajos por un día, ¿en qué metería la pata yo?','If we swapped jobs for a day, what would I mess up?',false),
('¿Qué travesura de tu infancia me habría metido en problemas contigo?','Which childhood prank of yours would have gotten us both in trouble?',false),
('¿Qué cosa de tu cuarto delata cómo eras a los quince?','What in your room gives away what you were like at fifteen?',false),
('¿Qué letra de canción entendiste mal durante años?','Which song lyric did you mishear for years?',false),
('¿Qué premio me darías por algo que nadie más ha notado?','What would you give me an award for that nobody else has noticed?',false),
('¿Qué haríamos si se fuera la luz justo al empezar nuestra película de terror?','What would we do if the power went out right as our horror movie started?',false),
('¿Quién se perdería primero en Japón y dónde lo encontrarían?','Who would get lost first in Japan and where would they turn up?',false),
('¿Qué escena de nuestra vida convertirías en una página de cómic sin diálogo?','Which moment of ours would you turn into a silent comic page?',false),
('¿Qué nombre absurdo le pondrías a un husky para que me dé pena llamarlo en público?','What silly name would you give a husky to embarrass me at the park?',false),
('Si abriéramos una pastelería, ¿qué galleta sería un desastre vender?','If we opened a bakery, which cookie would be a disaster to sell?',false),
('¿Qué parte de tu rutina te gustaría que hiciéramos juntos en silencio?','Which part of your routine would you like us to share in silence?',false),
('¿Qué favor te cuesta pedir incluso cuando lo necesitas?','What favor is hard to ask for even when you need it?',false),
('¿Qué te gustaría que entendiera cuando tardas en contestar?','What do you wish I understood when you take a while to reply?',false),
('¿Qué consejo le darías a tu yo de antes de conocerme?','What advice would you give yourself just before meeting me?',false),
('¿Qué promesa pequeñita podríamos cumplir antes del domingo?','What tiny promise could we keep by Sunday?',false),
('¿En qué juego sospechas que te he dejado ganar?','Which game do you suspect I let you win?',false),
('¿Qué rumor inventaría nuestra mascota si pudiera hablar con Sani?','What rumor would our pet start if it could talk to Sani?',false),
('Si llenaras una caja con tres olores de tu infancia, ¿cuáles serían?','Which three scents from your childhood would you put in a box?',false),
('¿Qué detalle de nuestras diferencias terminó gustándote?','Which difference between us grew on you?',false),
('¿Qué excusa inventaste alguna vez para volver a verme ese mismo día?','What excuse did you once make to see me again that same day?',true),
('¿En qué momento pensaste «ya valí, me estoy enamorando»?','When did you think “oh no, I’m falling in love”?',true),
('¿Qué foto mía te costaría enseñarme en tu lista de favoritas?','Which photo of me would make you blush if I saw it in your favorites?',true),
('¿Alguna vez ensayaste cómo saludarme y luego improvisaste todo?','Did you ever rehearse greeting me and then improvise the whole thing?',true),
('¿Qué coqueteo mío entendiste mucho después?','Which hint of mine did you catch much later?',true),
('¿Qué color me pondrías para una cita en la que quieres presumirme?','What color would you dress me in for a date where you want to show me off?',true),
('¿Qué te delata cuando intentas no sonrojarte frente a mí?','What gives you away when you try not to blush around me?',true),
('¿Qué haces con las manos cuando te pongo nervioso o nerviosa?','What do you do with your hands when I give you butterflies?',true),
('¿Qué escena romántica de anime nos saldría terriblemente mal?','Which romantic anime scene would we hilariously mess up?',true),
('Si alguien nos tomara una foto justo antes de besarnos, ¿qué título le pondrías?','What caption would you give a photo of us just before a kiss?',true),
('¿En qué momento te gustaría que apagara el celular y te dedicara toda mi atención?','When would you love me to put my phone away and focus entirely on you?',true),
('¿Qué frase en inglés o español suena más coqueta cuando la digo yo?','Which phrase in English or Spanish sounds flirtier when I say it?',true),
('¿Qué detalle de un beso te gustaría poder guardar para siempre?','What detail of a kiss would you love to keep forever?',true),
('¿Qué te gustaría preguntarme cuando estamos abrazados y nunca te animas?','What do you wish you could ask while we cuddle but never quite dare to?',true),
('¿Qué plan secreto de conquista tuyo todavía no me has confesado?','Which secret plan to win me over have you never confessed?',true),
('¿Qué nota atrevida esconderías en mi bolsillo antes de una salida?','What cheeky note would you slip into my pocket before we go out?',true),
('Si pudiéramos congelar diez segundos de una cita, ¿cuáles elegirías?','Which ten seconds of a date would you freeze?',true),
('¿Qué canción te daría pena dedicarme si tuviera que escucharla mirándote?','Which song would you be shy to dedicate to me if I listened while looking at you?',true),
('¿Cuál sería nuestra señal secreta para decir «quiero un ratito a solas contigo»?','What would be our secret signal for “I want a little time alone with you”?',true),
('¿Qué te gustaría que hiciera al notar que tienes pena frente a mí?','What would you like me to do when I notice you feeling shy around me?',true),
('¿Qué cosa cotidiana te parece inesperadamente romántica cuando la hacemos juntos?','What everyday thing feels surprisingly romantic when we do it together?',true),
('¿Quién de los dos perdería primero un duelo de miradas y qué lo haría perder?','Who would lose a staring contest first and what would break them?',true),
('¿Qué pensaste la primera vez que me escuchaste decir «te amo»?','What did you think the first time you heard me say “I love you”?',true),
('¿Qué te gustaría que dijera la última línea de una carta que solo tú puedes leer?','What would you like the last line of a letter meant just for you to say?',true)),
  pool as (select es,en,hot,true as special from custom union all select es,en,tier='flirty',false from public.truth_cards where kind='truth' and tier in ('gentle','flirty')),
  unique_cards as (select distinct on (es) es,en,hot from pool order by es,hot desc),
  ranked as (select *,row_number() over(partition by hot order by
    coalesce((r.counts->>es)::int,0), es=any(r.seen), random()) k from unique_cards)
  select jsonb_agg(jsonb_build_object('es',es,'en',en,'hot',hot) order by hot,k) into d from ranked
  where k<=case when hot and not r.flirt then 0 when r.flirt then 5 else 10 end;
  if jsonb_array_length(d) is distinct from 10 then raise exception 'deck';end if;
  update public.jxj_evening set guest=u,flirt=r.flirt,deck=d,expires=now()+interval '4 hours' returning * into r;
 elsif u<>r.host and u is distinct from r.guest then raise exception 'code';
 elsif a='leave' then update public.jxj_evening set code=null,deck=null,host=null,guest=null;return null;
 elsif a in ('done','skip') and r.guest is not null and r.pos=n and n<10 then
  t:=case when n%2=0 then r.host else r.guest end;
  if a='done' and t<>u then raise exception 'turn';end if;
  update public.jxj_evening set pos=pos+1,passed=passed+(a='skip')::int returning * into r;
 end if;
 if a in ('join','done','skip') and r.pos<10 then
  shown:=r.deck->r.pos->>'es';
  if shown is not null and not(shown=any(r.seen)) then
   update public.jxj_evening set seen=(array_prepend(shown,seen))[1:10],
     counts=counts||jsonb_build_object(shown,coalesce((counts->>shown)::int,0)+1);
  end if;
 end if;
 return jsonb_build_object('code',r.code,'host',r.host=u,'ready',r.guest is not null,'flirt',r.flirt,'pos',r.pos,'passed',r.passed,'card',r.deck->r.pos);
end;$$;
revoke all on function public.jxj_evening_play(text,text,int,boolean) from public,anon;
grant execute on function public.jxj_evening_play(text,text,int,boolean) to authenticated;