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
('¿Qué te gustaría que dijera la última línea de una carta que solo tú puedes leer?','What would you like the last line of a letter meant just for you to say?',true),
('Si abrieras mi mochila por error, ¿qué objeto te confirmaría que es mía?','If you opened my backpack by mistake, what item would tell you it was mine?',false),
('¿Qué tarea de la casa cambiarías por lavar todos los platos durante una semana?','Which chore would you trade for a whole week of doing the dishes?',false),
('¿Qué invento te habría salvado de una vergüenza en la escuela?','What invention would have saved you from an embarrassing moment at school?',false),
('¿Qué regla de tu familia creías que seguía todo el mundo?','What family rule did you think everyone followed?',false),
('Si te diera un micrófono en una boda, ¿qué anécdota tendrías prohibido contar?','If I handed you a mic at a wedding, what story would you be banned from telling?',false),
('¿Qué cosa aprendiste a hacer mucho después de lo que te gusta admitir?','What did you learn to do much later than you like to admit?',false),
('¿Qué personaje secundario de tu vida merece un capítulo entero?','Which supporting character in your life deserves a whole chapter?',false),
('¿En qué se parecería nuestro hogar a la casa donde creciste?','How would our home resemble the house you grew up in?',false),
('¿Qué sonido reconocerías aunque llevaras años sin escucharlo?','What sound would you recognize even after years without hearing it?',false),
('¿Qué te daba miedo en la infancia y ahora te da risa?','What childhood fear makes you laugh now?',false),
('¿Qué mentira te contaron en la infancia que tardaste años en descubrir?','What childhood fib took you years to see through?',false),
('¿Cuál fue la primera vez que sentiste que ya eras independiente?','When did you first feel independent?',false),
('¿Qué prenda de tu pasado debería quedarse para siempre fuera de las fotos?','Which outfit from your past should stay out of photos forever?',false),
('¿Qué cosa rompiste y cuál fue tu plan para arreglarla antes de que alguien lo notara?','What did you break and how did you try to fix it before anyone noticed?',false),
('¿En qué situación fingiste entender las instrucciones y terminaste improvisando?','When did you pretend to understand the instructions and end up winging it?',false),
('Si participáramos en una carrera de obstáculos unidos por los tobillos, ¿en qué parte nos caeríamos?','If we ran a three-legged obstacle course, where would we fall?',false),
('¿Qué mascota virtual de Nuestro Universo sería la peor compañera de viaje y por qué?','Which virtual pet from Our Universe would make the worst travel buddy and why?',false),
('¿Qué poder de videojuego usarías exclusivamente para evitar hacer fila?','Which video game power would you use just to skip lines?',false),
('Si te cobrara renta en monedas JJ, ¿qué incluirías en el contrato?','If I charged rent in JJ coins, what would you put in the lease?',false),
('¿Qué prueba pondrías en un escape room para que solo yo pudiera resolverla?','What puzzle would you put in an escape room that only I could solve?',false),
('Si Julie y Yisus fueran detectives, ¿qué pista pasaríamos por alto discutiendo una teoría absurda?','If Julie and Yisus were detectives, what clue would we miss while debating a wild theory?',false),
('¿Cuál de los dos sobreviviría más tiempo sin GPS y cómo regresaría a casa?','Which of us would last longer without GPS and how would they get home?',false),
('¿Qué harías si un loro repitiera en público lo último que dijiste a solas?','What would you do if a parrot repeated the last thing you said in private out loud?',false),
('¿Qué ingrediente te haría arrepentirte de dejarme preparar tu mitad de la pizza?','Which topping would make you regret letting me prepare your half of the pizza?',false),
('Si intercambiáramos gustos musicales por un día, ¿qué canción te sorprendería disfrutar?','If we swapped music tastes for a day, which song would you be surprised to enjoy?',false),
('¿Qué día festivo inventarías para tener libre un lunes cualquiera?','What holiday would you invent to get a random Monday off?',false),
('¿Qué tres cosas comprarías con cien pesos para entretenernos una tarde?','What three things would you buy with a hundred pesos to keep us busy for an afternoon?',false),
('¿Qué le enseñarías primero a un extraterrestre para explicarle por qué nos reímos tanto?','What would you show an alien first to explain why we laugh so much?',false),
('¿Qué harías si tuvieras que convencer a Sani de que soy un clon tuyo del futuro?','How would you convince Sani that I was your clone from the future?',false),
('Si pudiéramos cambiar el final de una serie juntos, ¿qué personaje rescatarías?','If we could rewrite a series finale together, which character would you save?',false),
('¿Qué error del traductor entre nosotros sería digno de enmarcar?','Which translation mix-up between us deserves to be framed?',false),
('¿Qué consejo de alguien mayor entendiste por fin hace poco?','What advice from someone older finally made sense to you recently?',false),
('¿Qué decisión tuya defenderías aunque tu yo de hace cinco años no la entendiera?','Which decision would you defend even if your past self from five years ago disagreed?',false),
('¿Qué te gustaría aprender de mí aunque al principio te saliera fatal?','What would you like me to teach you even if you were terrible at it at first?',false),
('¿En qué momento te sirve más que te escuche que escuchar mi opinión?','When is it more helpful for me to listen than to offer my opinion?',false),
('¿Qué diferencia hay para ti entre una disculpa sincera y una que solo busca acabar la discusión?','How can you tell a sincere apology from one meant to end an argument?',false),
('¿Qué te ayuda a reconocer que necesitas tiempo para ti?','How do you know when you need time to yourself?',false),
('¿Qué te gustaría que nunca diéramos por hecho al hacer planes juntos?','What should we never take for granted when making plans together?',false),
('¿De qué logro personal te gustaría tener una foto del antes y el después?','Which personal achievement do you wish you had before-and-after photos of?',false),
('¿Qué habilidad de alguien de tu familia te encantaría heredar?','Which skill would you love to inherit from someone in your family?',false),
('¿Qué cosa de nuestra relación te ha hecho cambiar de opinión sobre el amor?','What about our relationship has changed your mind about love?',false),
('¿Qué causa apoyarías si organizáramos juntos una colecta?','Which cause would you choose if we held a fundraiser together?',false),
('¿Qué te gustaría que un amigo dijera de nosotros después de visitarnos?','What would you like a friend to say about us after visiting?',false),
('Si nos mudáramos mañana, ¿qué desempacarías primero para sentirte en casa?','If we moved tomorrow, what would you unpack first to feel at home?',false),
('¿Qué rincón de una casa diseñarías pensando en mis pasatiempos?','Which corner of a house would you design around my hobbies?',false),
('¿Qué plantarías conmigo aunque ninguno supiera cuidar plantas?','What would you grow with me even if neither of us knew how to garden?',false),
('¿Qué guardarías de nuestros viajes para armar un mapa de recuerdos?','What would you collect on our trips to make a memory map?',false),
('Si pasáramos un verano sin internet, ¿qué proyecto empezaríamos en el patio?','If we spent a summer offline, what backyard project would we start?',false),
('¿Qué te gustaría que todavía nos causara risa a los ochenta años?','What do you hope still makes us laugh at eighty?',false),
('¿Qué pregunta te gustaría que te hiciera cada cumpleaños para ver cómo cambias?','What question should I ask on every birthday to see how you change?',false),
('¿Qué fue lo primero que le contaste a alguien cuando empezaste a sentir algo por mí?','What was the first thing you told someone when you started falling for me?',true),
('¿Qué detalle de mi apariencia imaginabas distinto antes de verme en persona?','What did you picture differently about my appearance before seeing me in person?',true),
('¿En qué momento sospechaste que también me gustabas?','When did you first suspect I liked you back?',true),
('¿Qué hiciste antes de nuestra primera cita que me habría dado ternura ver?','What did you do before our first date that I would have found sweet to watch?',true),
('¿Qué pregunta sobre mí te daba pena hacerle a Sani al principio?','What were you too shy to ask Sani about me at first?',true),
('¿Qué habrías escrito en un diario la noche en que nos hicimos novios?','What would your diary entry have said the night we became a couple?',true),
('¿Con qué pretexto le habrías pedido mi número si nadie nos hubiera presentado?','How would you have asked for my number if nobody had introduced us?',true),
('¿Qué momento te hizo dejar de preocuparte por impresionarme?','What moment made you stop worrying about impressing me?',true),
('¿Qué habrías hecho si en nuestra primera salida nos hubieran confundido con recién casados?','What would you have done if someone had mistaken us for newlyweds on our first outing?',true),
('¿Qué te dio más nervios la primera vez que conocí a alguien importante para ti?','What made you most nervous the first time I met someone important to you?',true),
('¿Qué emoji borraste alguna vez porque sentías que revelaba demasiado?','Which emoji did you once delete because it gave too much away?',true),
('¿Cuántas tomas necesitarías para grabarme un audio coqueto sin reírte y qué te haría fallar?','How many tries would it take to record a flirty voice note without laughing and what would trip you up?',true),
('Si pudiera ver el nombre con el que me habrías guardado en secreto al principio, ¿qué leería?','What secret contact name would you have given me when we first met?',true),
('¿Qué te gustaría encontrar al abrir una videollamada sorpresa en nuestro aniversario?','What would you love to see on a surprise anniversary video call?',true),
('¿Qué harías si escuchara por accidente cómo hablas de mí cuando me extrañas?','What would you do if I overheard how you talk about me when you miss me?',true),
('¿Qué parte de tu cara intentarías esconder si te leyera tus primeros mensajes coquetos en voz alta?','What part of your face would you try to hide if I read your first flirty texts aloud?',true),
('¿Qué te da más pena que vea al despertar, tu peinado o tu cara de sueño, y por qué?','What makes you shyer in the morning, letting me see your bedhead or your sleepy face, and why?',true),
('Si me quedara dormido o dormida durante una llamada, ¿qué confesión te sería más fácil decir?','If I fell asleep on a call, what confession would be easier to make?',true),
('¿Qué le dibujarías en el vapor de una ventana a tu pareja si estuviera del otro lado?','What would you draw on a fogged window if I were on the other side?',true),
('¿Qué sería lo más difícil de disimular si tuviéramos que fingir que somos desconocidos toda una cena?','What would be hardest to hide if we had to pretend to be strangers through dinner?',true),
('¿Qué prenda mía te llevarías prestada solo para sentirme cerca?','Which piece of my clothing would you borrow just to feel close to me?',true),
('¿Qué perfume o aroma elegirías para que me acordara de ti al cerrar los ojos?','Which scent would you choose to remind me of you when I close my eyes?',true),
('¿En qué lugar te gustaría que descansara mi cabeza cuando vemos una película juntos?','Where would you like me to rest my head when we watch a movie together?',true),
('¿Qué gesto mío te hace sentir que te estoy eligiendo incluso en un lugar lleno de gente?','What do I do that makes you feel chosen even in a crowded room?',true),
('¿Cómo te gustaría que te pidiera un beso sin usar palabras?','How would you like me to ask for a kiss without words?',true),
('¿Qué harías si nuestras narices chocaran justo en el momento más romántico?','What would you do if our noses bumped at the most romantic moment?',true),
('¿Qué te gusta más de esos segundos de silencio que vienen después de un beso?','What do you love about those quiet seconds after a kiss?',true),
('Si te acomodara el cabello con cuidado, ¿qué crees que se te pasaría por la mente?','What do you think would cross your mind if I gently fixed your hair?',true),
('¿Qué te gustaría que hiciera con tu mano mientras esperamos en una fila larga?','What would you like me to do with your hand while we wait in a long line?',true),
('¿Qué muestra de cariño prefieres reservar solo para cuando estamos a solas?','Which kind of affection would you rather save for when we are alone?',true),
('¿Cómo sabría que quieres que vayamos más despacio en un momento romántico?','How could I tell you wanted us to slow down during a romantic moment?',true),
('¿Qué te hace sentir en confianza para tomar la iniciativa conmigo?','What makes you feel comfortable making the first move with me?',true),
('Si yo fuera tu amor secreto en la universidad, ¿en qué clase intentarías sentarte conmigo?','If I were your college crush, which class would you try to sit next to me in?',true),
('Si me enseñaras a bailar con los ojos cerrados, ¿cómo me guiarías?','If you taught me to dance with my eyes closed, how would you guide me?',true),
('Si me encontraras practicando cómo pedirte una cita frente al espejo, ¿cómo entrarías en escena?','If you caught me practicing how to ask you out in the mirror, how would you make your entrance?',true),
('¿Cuál sería la forma más cursi de repartirnos la última fresa cubierta de chocolate?','What would be the cheesiest way to share the last chocolate-covered strawberry?',true),
('¿Qué harías para distraerme de la película si el protagonista me pareciera demasiado guapo?','How would you distract me from a movie if I thought the lead was a little too handsome?',true),
('¿Qué beso de película perdería todo el glamour si lo intentáramos con nuestros lentes puestos?','Which movie kiss would lose all its glamour if we tried it with our glasses on?',true),
('Si una cámara nos enfocara en un estadio, ¿cómo aprovecharías esos cinco segundos?','If a stadium camera found us, how would you use those five seconds?',true),
('¿Qué pose de pareja te daría pena pedir en una cabina de fotos pero te encantaría guardar?','What photo booth pose would you be shy to suggest but love to keep?',true),
('Si diseñaras una carta coleccionable de mi versión más irresistible, ¿qué habilidad tendría?','If you made a collectible card of me at my most irresistible, what ability would it have?',true),
('¿Qué misión secreta le encargarías a mi personaje chibi para conquistar al tuyo?','What secret mission would you give my chibi character to win yours over?',true),
('Si cambiaras una escena de nuestro primer cómic para hacerla más coqueta, ¿qué dibujarías?','If you made one scene from our first comic flirtier, what would you draw?',true),
('¿Qué frase de ligue tan mala te funcionaría conmigo solo por la confianza con que la dirías?','What terrible pickup line could you pull off with me through sheer confidence?',true),
('¿Qué harías si te regalara flores delante de todos y una se me quedara atorada en el pelo?','What would you do if I gave you flowers in public and one got stuck in my hair?',true),
('¿Qué tradición romántica de una pareja de ficción te daría curiosidad probar conmigo?','Which fictional couple’s romantic tradition would you be curious to try with me?',true),
('¿Qué te daría más ilusión descubrir grabado dentro de un anillo que combine con el mío?','What engraving would you be most excited to find inside a ring that matches mine?',true),
('Si recreáramos nuestra primera cita dentro de diez años, ¿qué detalle romántico dejarías idéntico?','If we recreated our first date ten years from now, which romantic detail would you keep exactly the same?',true),
('¿Qué promesa romántica te costaría pronunciar frente a mí sin que te temblara la voz?','What romantic promise would be hard to say to me without your voice shaking?',true),
('¿Qué te gustaría que siguiera haciendo para conquistarte cuando ya tengamos el pelo blanco?','How would you like me to keep winning you over when our hair turns white?',true)),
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