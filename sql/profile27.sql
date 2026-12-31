create table jj_collect.profile27(
 uid uuid primary key references public.profiles(id) on delete cascade,
 cover text not null check(cover in ('night','cafe','duo','wine')),
 motto text not null check(char_length(motto)<=90),
 badge text not null check(badge in ('sky','letter','memory','dream','none'))
);
alter table jj_collect.profile27 enable row level security;
revoke all on jj_collect.profile27 from public,anon,authenticated;
create function public.jxj_profiles27(p_cover text default null,p_motto text default '',p_badge text default 'sky')
returns jsonb language plpgsql security definer set search_path='' as $$
declare me uuid:=auth.uid();
begin
 if not exists(select from public.jxj_midnight27 where uid=me) or (select count(*) from public.jxj_midnight27 where finished is not null)<>2 then raise exception 'LOCKED';end if;
 if p_cover is not null then
 if (p_badge='letter' and not exists(select from public.posts where author_id=me and kind='messages'))
 or (p_badge='memory' and not exists(select from public.posts where author_id=me and kind='memories'))
 or (p_badge='dream' and not exists(select from public.shared_goals where completed))
 then raise exception 'MEDAL_LOCKED';end if;
 insert into jj_collect.profile27 values(me,p_cover,btrim(p_motto),p_badge)
 on conflict(uid) do update set cover=excluded.cover,motto=excluded.motto,badge=excluded.badge;
 end if;
 return (select jsonb_agg(jsonb_build_object(
 'handle',m.who,'mine',m.uid=me,'cover',coalesce(a.cover,case when m.who='julisa' then 'night' else 'wine' end),
 'motto',coalesce(a.motto,''),'badge',coalesce(a.badge,'sky'),
 'skin',coalesce(s.skin,'casual'),'pet',p.pet,
 'letters',(select count(*) from public.posts where author_id=m.uid and kind='messages'),
 'memories',(select count(*) from public.posts where author_id=m.uid and kind='memories'),
 'goals',(select count(*) from public.shared_goals where completed),
 'days',greatest(0,(now() at time zone 'America/Matamoros')::date-date '2026-10-11')
 )) from public.jxj_midnight27 m left join jj_collect.profile27 a on a.uid=m.uid
 left join public.bb_equipped s on s.user_id=m.uid left join public.jj_pet_equipped p on p.user_id=m.uid);
end $$;
revoke all on function public.jxj_profiles27(text,text,text) from public,anon;
grant execute on function public.jxj_profiles27(text,text,text) to authenticated;