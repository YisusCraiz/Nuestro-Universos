create table jj_collect.edition27 as with src as (
select id,data,row_number() over(partition by data->>'collection' order by (data->>'art')::int,id) pos
from jj_collect.catalog where data->>'collection' in (select data->>'collection' from jj_collect.catalog group by 1 having count(*) in (30,40))
), edition as (
select *,row_number() over(order by id) num, $lines$[["Café para dos","Coffee for two","Te guardé el asiento junto a la ventana.","I saved you the window seat."],["Octubre","October","Aún me pongo nervioso cuando pienso en aquel beso.","I still get butterflies thinking about that kiss."],["En cartelera","Now showing","De la película recuerdo mejor tu mano.","I remember your hand more than the movie."],["Masa y harina","Flour and dough","La próxima pizza lleva nuestras iniciales.","Our next pizza gets our initials."],["Otra vuelta","One more turn","Baila conmigo aunque se acabe la canción.","Dance with me even after the music stops."],["Azul profundo","Deep navy","Elegí tu azul para pintar nuestro cielo.","I chose your blue to paint our sky."],["Tinta de vino","Wine ink","En cada página roja te dejo un secreto.","I leave you a secret on every red page."],["Once","Eleven","Cada once te vuelvo a elegir.","Every eleventh I choose you again."],["Papel","Paper","Estas flores se niegan a marchitarse.","These flowers refuse to fade."],["Vainilla","Vanilla","Te dejé la última cucharada.","I saved you the last spoonful."],["Subtítulos","Subtitles","Tu risa nunca necesitó traducción.","Your laugh never needed subtitles."],["Amanecer","Daybreak","Me quedaría en llamada hasta que salga el sol.","I could stay on the call until sunrise."],["La cómplice","Our accomplice","Qué suerte que Sani nos presentó.","How lucky that Sani introduced us."],["Encore","Encore","Si dices que no tres veces, me haces reír tres veces.","Three little nos make me laugh three times."],["Ruta","Our route","Hasta el camino al súper es una cita contigo.","Even grocery shopping is a date with you."],["Invierno","Winter","Pide un deseo antes de que caiga la nieve.","Make a wish before the snow falls."],["Piezas","Pieces","Siempre encuentro contigo la pieza que faltaba.","With you I always find the missing piece."],["Acordes","Chords","Esta melodía empieza con dos notas iguales.","This tune starts with two matching notes."],["Luz","Light","Guarda una estrella para nuestra próxima noche.","Save a star for our next night."],["Salsa","Salsa","Si me equivoco de paso, inventamos otro.","If I miss a step we invent another."],["Hogar","Home","Hoy me toca cocinar para ti.","Tonight I cook for you."],["Reto","Challenge","Si ganas, eliges la película.","If you win you pick the movie."],["Fotograma","Still frame","Quise pausar el mundo en esa sonrisa.","I wanted to pause the world at that smile."],["Un capítulo","One episode","Prometo esperar para ver el siguiente contigo.","I promise to wait and watch the next one with you."],["Dos J","Two Js","Nuestras iniciales caben en un sello.","Our initials fit on a seal."],["Secreto","Secret","Te lo cuento al oído en la próxima cita.","I’ll whisper it on our next date."],["Equipaje","Luggage","Algún día nos perderemos juntos en Japón.","One day we’ll get lost together in Japan."],["Cinco minutos","Five minutes","Regálame cinco minutos más a tu lado.","Give me five more minutes by your side."],["Campanadas","Bells","De doce deseos, el primero eres tú.","Of twelve wishes, you’re the first."],["Después","Beyond","Mañana seguimos escribiendo nuestra historia.","Tomorrow we keep writing our story."]]$lines$::jsonb->(pos::int-1) msg from src where pos<=30
)
select 'j27-'||id as id,data||jsonb_build_object('id','j27-'||id,'number',27000+num,'edition','j27','name_es',(msg->>0)||' · '||(data->>'name_es'),'name_en',(msg->>1)||' · '||(data->>'name_en'),'dedication_es',msg->>2,'dedication_en',msg->>3) as data from edition;
revoke all on jj_collect.edition27 from public,anon,authenticated;
do $$begin
if (select count(distinct id) from jj_collect.edition27)<>1290 or exists(select from jj_collect.edition27 group by data->>'collection' having count(*)<>30) then raise exception 'edition mismatch';end if;end$$;
create function jj_collect.open27() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if (select count(*) from public.jxj_midnight27 where finished is not null)=2 then
 insert into jj_collect.catalog(id,data) select id,data from jj_collect.edition27 on conflict(id) do nothing;
 end if;
 return null;
end $$;
revoke all on function jj_collect.open27() from public,anon,authenticated;
create trigger release27 after update of finished on public.jxj_midnight27 for each statement execute function jj_collect.open27();
CREATE OR REPLACE FUNCTION public.jxj_clock27(action text DEFAULT 'read'::text, stage integer DEFAULT '-1'::integer, entries jsonb DEFAULT '[]'::jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
 u uuid:=auth.uid(); t timestamptz:=now(); midnight timestamptz:='2027-01-01 00:00 America/Matamoros';
 s int; mine int; both_here boolean; done boolean; result jsonb;
begin
 if not exists(select from public.jxj_midnight27 where uid=u) then raise exception 'pair only'; end if;
 if action in ('join','send','leave') then
 perform pg_advisory_xact_lock(20270101);
 update public.jxj_midnight27 set seen=case when action='leave' then null else t end where uid=u and finished is null and t>=midnight;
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
end $function$
