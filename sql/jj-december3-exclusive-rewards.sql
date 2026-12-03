
-- Exclusive cosmetic rewards, separate from the coin economy.
insert into public.bb_skins(id,price) values('december3-warmth',0) on conflict do nothing;
insert into jj_collect.catalog(id,data) values('december3-eternal-warmth',
jsonb_build_object('id','december3-eternal-warmth','number',1301,'rarity',4,'art',0,'collection','december3-jj','theme','invierno','character','duo','name_es','EXE — Calidez eterna','name_en','EXE — Eternal Warmth','dedication_es','Incluso en los días más fríos, tú eres mi lugar favorito.','dedication_en','Even on the coldest days, you are my favorite place to be.','sell',0,'scrap',0,'craft',0,'exclusive',true))
on conflict do nothing;
create table if not exists jj_collect.december3_claims(user_id uuid primary key references public.profiles(id) on delete cascade,claimed_at timestamptz not null default now());
alter table jj_collect.december3_claims enable row level security;
revoke all on jj_collect.december3_claims from public,anon,authenticated;
create unique index if not exists december3_single_card on jj_collect.inventory(owner) where card='december3-eternal-warmth';
-- Exclude the exclusive card from random acquisition and currency milestones.
do $patch$
declare d text; old text;
begin
 d:=pg_get_functiondef('jj_collect.api(text,uuid,jsonb)'::regprocedure);
 old:=d;
 d:=replace(d,'and ((data->>''season'') is distinct from ''christmas'' or jj_collect.christmas_active())','and id <> ''december3-eternal-warmth'' and ((data->>''season'') is distinct from ''christmas'' or jj_collect.christmas_active())');
 if d=old then raise exception 'pack patch missing';end if;old:=d;
 d:=replace(d,'if item.reserved is not null then raise exception ''CARD_RESERVED'';end if;','if item.card=''december3-eternal-warmth'' then raise exception ''CARD_EVENT_EXCLUSIVE'';end if; if item.reserved is not null then raise exception ''CARD_RESERVED'';end if;');
 if d=old then raise exception 'inventory patch missing';end if;old:=d;
 d:=replace(d,'cid:=p_data->>''card'';select data into obj from jj_collect.catalog where id=cid;','cid:=p_data->>''card'';if cid=''december3-eternal-warmth'' then raise exception ''CARD_EVENT_EXCLUSIVE'';end if;select data into obj from jj_collect.catalog where id=cid;');
 if d=old then raise exception 'craft patch missing';end if;old:=d;
 d:=replace(d,'or total > (select count(*) from jj_collect.catalog)','or total > (select count(*) from jj_collect.catalog where id<>''december3-eternal-warmth'')');
 d:=replace(d,'(select count(*) from jj_collect.discoveries where user_id=me)<total','(select count(*) from jj_collect.discoveries where user_id=me and card<>''december3-eternal-warmth'')<total');
 if d=old then raise exception 'milestone patch missing';end if;old:=d;
 d:=replace(d,'from jj_collect.catalog),''inventory''','from jj_collect.catalog where id<>''december3-eternal-warmth'' or exists(select 1 from jj_collect.december3_claims dc where dc.user_id in (me,peer))),''inventory''');
 if d=old then raise exception 'catalog visibility patch missing';end if;
 execute d;
 d:=pg_get_functiondef('public.bb_shop(text,text)'::regprocedure);old:=d;
 d:=replace(d,'if p_action=''equip'' then raise exception ''NOT_OWNED'';end if;','if p_skin=''december3-warmth'' then raise exception ''EVENT_EXCLUSIVE'';end if; if p_action=''equip'' then raise exception ''NOT_OWNED'';end if;');
 if d=old then raise exception 'skin patch missing';end if;execute d;
end $patch$;
-- Permanent favorite / non-transferable protection at the data layer.
create or replace function jj_collect.protect_december3_card() returns trigger language plpgsql set search_path='' as $$
begin
 if old.card='december3-eternal-warmth' and (new.owner is distinct from old.owner or new.card is distinct from old.card or new.state is distinct from 'owned' or new.reserved is not null or not new.favorite) then raise exception 'CARD_EVENT_EXCLUSIVE';end if;
 return new;
end $$;
create trigger protect_december3_card before update on jj_collect.inventory for each row execute function jj_collect.protect_december3_card();
create or replace function jj_collect.claim_december3() returns jsonb language plpgsql security definer set search_path='' as $$
declare me uuid:=auth.uid(); p public.jj_december3_progress%rowtype; opened boolean;
begin
 if me is null or not exists(select 1 from public.profiles where id=me and handle in ('jesus','julisa')) then raise exception 'NOT_MEMBER';end if;
 perform pg_advisory_xact_lock(hashtextextended(me::text,25));
 if exists(select 1 from jj_collect.december3_claims where user_id=me) then return jsonb_build_object('claimed',true,'already',true);end if;
 select early_open into opened from public.jj_december3_settings where id=1;
 if now()>='2026-12-04 06:00:00+00'::timestamptz or (now()<'2026-12-03 06:00:00+00'::timestamptz and not coalesce(opened,false)) then raise exception 'EVENT_CLOSED';end if;
 select * into p from public.jj_december3_progress where user_id=me for update;
 if not found or p.thread<>6 or p.stage<4 then raise exception 'NOT_COMPLETE';end if;
 insert into jj_collect.december3_claims(user_id) values(me);
 insert into public.bb_inventory(user_id,skin,paid) values(me,'december3-warmth',0) on conflict do nothing;
 insert into jj_collect.inventory(owner,card,origin,favorite) values(me,'december3-eternal-warmth','december3-event',true) on conflict do nothing;
 insert into jj_collect.discoveries values(me,'december3-eternal-warmth') on conflict do nothing;
 insert into public.jj_profile_style(user_id,medals) values(me,array['Yuki’s Nemesis']) on conflict(user_id) do update set medals=case when 'Yuki’s Nemesis'=any(public.jj_profile_style.medals) then public.jj_profile_style.medals else array_append(public.jj_profile_style.medals,'Yuki’s Nemesis') end;
 update public.jj_december3_progress set stage=5,thread=6,claimed=true where user_id=me;
 return jsonb_build_object('claimed',true,'already',false);
end $$;
revoke all on function jj_collect.claim_december3() from public,anon,authenticated;
grant execute on function jj_collect.claim_december3() to authenticated;
create or replace function public.jj_december3_claim() returns jsonb language sql security invoker set search_path='' as $$ select jj_collect.claim_december3(); $$;
revoke all on function public.jj_december3_claim() from public,anon,authenticated;
grant execute on function public.jj_december3_claim() to authenticated;
