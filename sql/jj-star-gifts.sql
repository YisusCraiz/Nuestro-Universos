create function jxj_christmas_private.star_gifts() returns trigger language plpgsql security definer set search_path='' as $$
declare p record;
begin
if new.holiday->>'lit'='true' and old.holiday->>'lit'='false' then
 for p in select id,handle from public.profiles where handle in ('jesus','julisa') order by handle loop
 insert into public.bb_inventory(user_id,skin,paid) values(p.id,case when p.handle='jesus' then 'christmas-reindeer' else 'christmas-santa' end,0) on conflict do nothing;
 insert into public.jj_profile_style(user_id,medals) values(p.id,array['★ JxJ Christmas 2026']) on conflict(user_id) do update set medals=array_append(coalesce(public.jj_profile_style.medals,'{}'), '★ JxJ Christmas 2026') where not ('★ JxJ Christmas 2026'=any(coalesce(public.jj_profile_style.medals,'{}')));
 end loop;
 new.holiday:=new.holiday||jsonb_build_object('awarded',true);
end if;
return new;end $$;
revoke all on function jxj_christmas_private.star_gifts() from public,anon,authenticated;
create trigger star_gifts before update of holiday on jxj_christmas_private.campaign for each row execute function jxj_christmas_private.star_gifts();