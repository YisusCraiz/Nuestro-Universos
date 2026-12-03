-- A claimed state must be backed by the real reward ledger.
create or replace function jj_collect.guard_december3_progress() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if exists(select 1 from jj_collect.december3_claims where user_id=new.user_id) then
  new.stage:=5;new.thread:=6;new.claimed:=true;
 elsif new.claimed then raise exception 'CLAIM_REQUIRED';
 end if;
 return new;
end $$;
revoke all on function jj_collect.guard_december3_progress() from public,anon,authenticated;
create trigger guard_december3_progress before insert or update on public.jj_december3_progress for each row execute function jj_collect.guard_december3_progress();