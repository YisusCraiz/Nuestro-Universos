insert into public.section_visibility(section,visible) values ('kingdom',false)
on conflict (section) do nothing;

create policy kingdom_visibility on public.jj_royal_palace_style
as restrictive for all to authenticated
using ((select public.is_jesus()) or coalesce(((select public.jj_sections())->>'kingdom')::boolean,false))
with check ((select public.is_jesus()) or coalesce(((select public.jj_sections())->>'kingdom')::boolean,false));
