alter table public.jj_rival_challenges
 add column reward_jj integer not null default 0 check (reward_jj >= 0),
 add column reward_settled_at timestamptz;

create function jj_arena_private.challenge_prize() returns trigger
language plpgsql security definer set search_path='' as $$
declare beneficiary uuid; amount integer; kind text;
begin
 if tg_op='INSERT' then
  amount:=nullif(current_setting('jxj.challenge_prize',true),'')::integer;
  if amount is null or amount<1 then raise exception 'REWARD_REQUIRED'; end if;
  if auth.uid() is distinct from new.sender then raise exception 'NOT_SENDER'; end if;
  perform pg_advisory_xact_lock(hashtextextended(new.sender::text,25));
  if coalesce((public.bb_shop()->>'coins')::bigint,0)<amount then raise exception 'INSUFFICIENT_COINS'; end if;
  new.reward_jj:=amount;
  beneficiary:=new.sender; kind:='challenge_reserve'; amount:=-amount;
 else
  if old.reward_jj=0 or old.reward_settled_at is not null then return new; end if;
  if new.status='completed' then beneficiary:=new.recipient; kind:='challenge_prize';
  elsif new.status in ('declined','cancelled') or new.expires_at<=clock_timestamp() then beneficiary:=new.sender; kind:='challenge_refund';
  else return new; end if;
  amount:=old.reward_jj; new.reward_settled_at:=clock_timestamp();
 end if;
 insert into public.jj_money_log(user_id,request,kind,data,jj,result)
 values(beneficiary,gen_random_uuid(),kind,jsonb_build_object('challenge',new.id),amount,'{}');
 return new;
end $$;
revoke all on function jj_arena_private.challenge_prize() from public,anon,authenticated;
create trigger challenge_prize before insert or update on public.jj_rival_challenges
 for each row execute function jj_arena_private.challenge_prize();

create function public.jj_create_reward_challenge(p_game text,p_target integer,p_hours integer,p_message text,p_reward integer)
returns jsonb language plpgsql set search_path='' as $$
begin
 if p_reward is null or p_reward<1 then raise exception 'REWARD_REQUIRED'; end if;
 perform set_config('jxj.challenge_prize',p_reward::text,true);
 return public.jj_challenge_action('create',null,p_game,p_target,p_hours,p_message);
end $$;
revoke all on function public.jj_create_reward_challenge(text,integer,integer,text,integer) from public,anon;
grant execute on function public.jj_create_reward_challenge(text,integer,integer,text,integer) to authenticated;

select cron.schedule('jj-refund-expired-challenges','* * * * *',
 $job$update public.jj_rival_challenges set reward_settled_at=clock_timestamp()
 where reward_jj>0 and reward_settled_at is null and status in ('pending','accepted') and expires_at<=clock_timestamp()$job$);
