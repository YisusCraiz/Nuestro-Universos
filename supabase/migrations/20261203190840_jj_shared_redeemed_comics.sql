CREATE OR REPLACE FUNCTION public.jj_received_comics_api(p_gift uuid DEFAULT NULL::uuid, p_selection text DEFAULT NULL::text, p_language text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare me uuid:=auth.uid();
begin
 if me is null or public.is_member() is distinct from true then raise exception 'GIFT_UNAVAILABLE'; end if;
 if p_gift is not null then
   if p_language is null or p_language not in ('es','en') or not exists (
     select 1 from public.jj_secret_gifts g cross join lateral jsonb_array_elements(g.attachments) f
     where g.id=p_gift and g.recipient=me and g.redeemed_at is not null and (
       (p_selection='images' and (f->>'mime' like 'image/%' or f->>'name' ~* '[.](jpg|jpeg|png|webp)$'))
       or (p_selection=f->>'path' and (f->>'mime'='application/pdf' or f->>'name' ~* '[.]pdf$'))
     )
   ) then raise exception 'GIFT_UNAVAILABLE'; end if;
   insert into public.jj_received_comics(recipient,gift_id,selection,language) values(me,p_gift,p_selection,p_language)
   on conflict(recipient,gift_id,selection) do update set language=excluded.language;
   return jsonb_build_object('language',p_language);
 end if;
 return coalesce((
   select jsonb_agg(jsonb_build_object('id',g.id::text||':'||c.selection,'title',g.title,'language',c.language,'files',(
     select jsonb_agg(f order by ord) from jsonb_array_elements(g.attachments) with ordinality as entry(f,ord)
     where (c.selection='images' and (f->>'mime' like 'image/%' or f->>'name' ~* '[.](jpg|jpeg|png|webp)$')) or c.selection=f->>'path'
   )) order by g.redeemed_at desc,c.selection)
   from public.jj_received_comics c join public.jj_secret_gifts g on g.id=c.gift_id
   where c.recipient=g.recipient and (g.recipient=me or g.creator=me) and g.redeemed_at is not null
 ),'[]'::jsonb);
end;
$function$;
