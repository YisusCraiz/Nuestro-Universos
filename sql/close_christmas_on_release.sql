CREATE OR REPLACE FUNCTION jj_collect.christmas_active(at_time timestamp with time zone DEFAULT now())
 RETURNS boolean
 LANGUAGE sql
 STABLE
 SET search_path TO ''
AS $function$
  select not (select count(*)=2 from public.jxj_midnight27 where finished is not null) and extract(month from at_time at time zone 'America/Matamoros') in (11, 12)
    and exists (select 1 from public.app_settings where id=1 and season='christmas')
$function$;
CREATE OR REPLACE FUNCTION public.jj_check_seasonal_purchase()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare
  item text := to_jsonb(new)->>tg_argv[0];
  stamp text := to_char(now() at time zone 'America/Matamoros','MMDD');
begin
  if item like 'christmas-%' and not jj_collect.christmas_active() then
    raise exception 'OUT_OF_SEASON';
  end if;
  if (item like 'halloween-%' or (tg_argv[0]='skin' and item in ('ghost','pumpkin','vampire','skeleton','frankenstein','kitsune','witch','devil','zombie'))) and not exists(select 1 from public.app_settings where id=1 and (season='halloween' or (season='auto' and stamp between '0926' and '1031'))) then
    raise exception 'OUT_OF_SEASON';
  end if;
  return new;
end $function$;
CREATE OR REPLACE FUNCTION public.jj_xmas_pass(pass_game text DEFAULT NULL::text, pass_card text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare e jxj_christmas_private.campaign%rowtype; uid uuid:=auth.uid();g text;w text;obj jsonb; a int;b int;ta bigint;tb bigint; 
begin
if not exists(select from public.profiles where id=uid and handle in ('jesus','julisa')) then raise exception 'MEMBER'; end if;
select * into e from jxj_christmas_private.campaign where id=1 for update;
if e.round=3 and e.end_at<=now() then
foreach g in array array['factory','snow','forest','memory','tree','stars'] loop
w:=null;
if g in ('factory','snow') then
obj:=case when g='factory' then e.players else e.trail->'scores' end;
if g='snow' and not (e.trail->>'r'='3' and extract(epoch from now())*1000-(e.trail->>'start')::bigint >= 1500+1200*(3+greatest(coalesce((obj#>>'{3:jesus,score}')::int,0),coalesce((obj#>>'{3:julisa,score}')::int,0))/100)) then continue;end if;
select sum(coalesce((obj->(i||':jesus')->>'score')::int,0)),sum(coalesce((obj->(i||':julisa')->>'score')::int,0)),sum(coalesce((obj->(i||':jesus')->>'ms')::bigint,0)),sum(coalesce((obj->(i||':julisa')->>'ms')::bigint,0)) into a,b,ta,tb from generate_series(1,3) i;
if greatest(a,b)=0 then continue;end if;
w:=case when a>b or a=b and ta<tb then 'jesus' when b>a or a=b and tb<ta then 'julisa' else 'both' end;
elsif (g='forest' and e.trail->>'gate'='3') or (g='memory' and e.holiday->>'i'='6') or (g='tree' and e.holiday->>'lit'='true') or (g='stars' and e.holiday->>'caught'='5') then w:='both';end if;
if w is not null then insert into jxj_christmas_private.vouchers(owner,game) select id,g from public.profiles where handle in ('jesus','julisa') and (handle=w or w='both') on conflict do nothing;end if;
end loop;
end if;
if pass_game is not null then
if not exists(select from jj_collect.catalog where id=pass_card) then raise exception 'BAD_CARD';end if;
if exists(select from jj_collect.catalog where id=pass_card and (data->>'season'='christmas' or data->>'collection'='navidad-jj')) and not jj_collect.christmas_active() then raise exception 'OUT_OF_SEASON';end if;
update jxj_christmas_private.vouchers set redeemed=pass_card where owner=uid and game=pass_game and redeemed is null;
if not found then raise exception 'NO_PASS';end if;
insert into jj_collect.inventory(owner,card,origin) values(uid,pass_card,'xmas26');
insert into jj_collect.discoveries values(uid,pass_card) on conflict do nothing;
end if;
return (select coalesce(jsonb_agg(game order by game),'[]') from jxj_christmas_private.vouchers where owner=uid and redeemed is null);
end $function$;
CREATE OR REPLACE FUNCTION public.bb_shop(p_action text DEFAULT 'read'::text, p_skin text DEFAULT 'casual'::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare gross bigint; spent bigint; reserved bigint; price integer;
begin
 if not public.is_member() then raise exception 'NOT_MEMBER';end if;
 perform pg_advisory_xact_lock(hashtextextended(auth.uid()::text,25));
 gross:=coalesce((public.jj_dashboard()->>'coins')::bigint,0)+(select coalesce(sum(delta),0) from public.bb_coin_transfers where user_id=auth.uid());
 select coalesce(sum(paid),0) into spent from public.bb_inventory where user_id=auth.uid();
 spent:=spent+(select coalesce(sum(paid),0) from public.universe_title_inventory where user_id=auth.uid());
 spent:=spent+(select coalesce(sum(paid),0) from public.yuki_inventory where user_id=auth.uid());
 select coalesce(sum(amount),0) into reserved from public.bb_wagers where state in ('offered','running') and expires>now() and ((host=auth.uid() and host_ok) or (guest=auth.uid() and guest_ok));
 if p_action in ('buy','equip') then
  select s.price into price from public.bb_skins s where id=p_skin;
  if price is null then raise exception 'BAD_SKIN';end if;
  if p_skin<>'casual' and not exists(select 1 from public.bb_inventory where user_id=auth.uid() and skin=p_skin) then
   if p_skin='december3-warmth' then raise exception 'EVENT_EXCLUSIVE';end if; if p_action='equip' then raise exception 'NOT_OWNED';end if;
   if gross-spent-reserved<price then raise exception 'INSUFFICIENT_COINS';end if;
   insert into public.bb_inventory(user_id,skin,paid) values(auth.uid(),p_skin,price);spent:=spent+price;
  end if;
  insert into public.bb_equipped values(auth.uid(),p_skin) on conflict(user_id) do update set skin=excluded.skin;
 elsif p_action<>'read' then raise exception 'BAD_ACTION';end if;
 return jsonb_build_object('coins',greatest(0,gross-spent-reserved),'reserved',reserved,'spent',spent,
 'equipped',coalesce((select skin from public.bb_equipped where user_id=auth.uid()),'casual'),
 'owned',coalesce((select jsonb_agg(skin) from public.bb_inventory where user_id=auth.uid()),'[]'::jsonb)||'["casual"]'::jsonb,
 'christmas_active',jj_collect.christmas_active(),'catalog',(select jsonb_object_agg(id,s.price) from public.bb_skins s));
end $function$;
CREATE OR REPLACE FUNCTION public.jj_pets_legacy59(p_action text DEFAULT 'read'::text, p_pet text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$declare cost int;begin
 if not public.is_member() then raise exception 'NOT_MEMBER';end if;
 perform pg_advisory_xact_lock(hashtextextended(auth.uid()::text,25));
 if p_action in('buy','equip') then
  if p_pet is not null then
   select price into cost from public.jj_pet_catalog where id=p_pet;if cost is null then raise exception 'BAD_PET';end if;
   if not exists(select 1 from public.jj_pet_inventory where user_id=auth.uid() and pet=p_pet) then
    if p_action<>'buy' then raise exception 'NOT_OWNED';end if;
    if (public.bb_shop()->>'coins')::bigint<cost then raise exception 'INSUFFICIENT_COINS';end if;
    insert into public.jj_pet_inventory values(auth.uid(),p_pet,cost);
   end if;
  elsif p_action='buy' then raise exception 'BAD_PET';end if;
  insert into public.jj_pet_equipped values(auth.uid(),p_pet) on conflict(user_id) do update set pet=excluded.pet;
 elsif p_action<>'read' then raise exception 'BAD_ACTION';end if;
 return jsonb_build_object('coins',(public.bb_shop()->>'coins')::bigint,'equipped',(select pet from public.jj_pet_equipped where user_id=auth.uid()),'owned',coalesce((select jsonb_agg(pet) from public.jj_pet_inventory where user_id=auth.uid()),'[]'::jsonb),'christmas_active',jj_collect.christmas_active(),'catalog',(select jsonb_object_agg(id,jsonb_build_object('price',price,'skin',skin)) from public.jj_pet_catalog));end $function$;
CREATE OR REPLACE FUNCTION public.jj_ticket_shop_jxj(p_buy uuid DEFAULT NULL::uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare u uuid:=auth.uid(); bal bigint; cost int:=2500; opened boolean;tag text:='shop-'||p_buy;begin
if not exists(select from public.profiles where id=u and handle in ('jesus','julisa')) then raise exception 'MEMBER';end if;
perform pg_advisory_xact_lock(hashtextextended(u::text,25));
opened:=not (select count(*)=2 from public.jxj_midnight27 where finished is not null) and exists(select from public.section_visibility where section='xc_archive' and visible);
if p_buy is not null and not opened then raise exception 'SHOP_CLOSED';end if;
bal:=(select coalesce(sum(jxj),0) from public.jj_money_log where user_id=u);
if p_buy is not null and not exists(select from jxj_christmas_private.vouchers where owner=u and game=tag) then
if bal is null or bal<cost then raise exception 'LOW_BALANCE';end if;
insert into public.jj_money_log(user_id,request,kind,data,jj,jxj,result) values(u,p_buy,'collect_ticket','{}',0,-cost,jsonb_build_object('ticket',tag));
insert into jxj_christmas_private.vouchers(owner,game) values(u,tag);
if (select coalesce(sum(jxj),0) from public.jj_money_log where user_id=u) is distinct from bal-cost then raise exception 'BALANCE';end if;
bal:=bal-cost;
end if;
return jsonb_build_object('opened',opened,'currency','JXJ','balance',bal,'price',cost,'tickets',(select coalesce(jsonb_agg(jsonb_build_object('id',left(v.serial_id::text,8),'game',v.game,'used',v.redeemed is not null,'number',c.data->>'number') order by (v.redeemed is null) desc,v.issued desc),'[]') from jxj_christmas_private.vouchers v left join jj_collect.catalog c on c.id=v.redeemed where v.owner=u));
end $function$;
CREATE OR REPLACE FUNCTION public.jj_ticket_shop(p_buy uuid DEFAULT NULL::uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare u uuid:=auth.uid(); bal bigint; cost int:=1500; tag text:='shop-'||p_buy;begin
if not exists(select from public.profiles where id=u and handle in ('jesus','julisa')) then raise exception 'MEMBER';end if;
perform pg_advisory_xact_lock(hashtextextended(u::text,25));
if p_buy is not null and (select count(*)=2 from public.jxj_midnight27 where finished is not null) then raise exception 'SHOP_CLOSED';end if;
bal:=(public.bb_shop()->>'coins')::bigint;
if p_buy is not null and not exists(select from jxj_christmas_private.vouchers where owner=u and game=tag) then
if bal is null or bal<cost then raise exception 'LOW_BALANCE';end if;
insert into public.jj_money_log(user_id,request,kind,data,jj,jxj,result) values(u,p_buy,'collect_ticket','{}',-cost,0,jsonb_build_object('ticket',tag));
insert into jxj_christmas_private.vouchers(owner,game) values(u,tag);
if (public.bb_shop()->>'coins')::bigint is distinct from bal-cost then raise exception 'BALANCE';end if;
bal:=bal-cost;
end if;
return jsonb_build_object('balance',bal,'price',cost,'tickets',(select coalesce(jsonb_agg(jsonb_build_object('id',left(v.serial_id::text,8),'game',v.game,'used',v.redeemed is not null,'number',c.data->>'number') order by (v.redeemed is null) desc,v.issued desc),'[]') from jxj_christmas_private.vouchers v left join jj_collect.catalog c on c.id=v.redeemed where v.owner=u));
end $function$;