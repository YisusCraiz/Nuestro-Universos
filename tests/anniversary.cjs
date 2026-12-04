'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {PGlite} = require('@electric-sql/pglite');

async function run() {
  const db = new PGlite();
  try {
    const migration = fs.readFileSync(path.join(__dirname,'../supabase/migrations/20261127002000_jj_anniversary.sql'),'utf8');
    await db.exec(`
      create role anon;
      create role authenticated;
      create schema auth;
      create function auth.uid() returns uuid language sql stable as
        $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
      create table public.profiles(id uuid primary key, handle text not null);
      create table public.section_visibility(section text primary key,visible boolean not null);
      insert into public.section_visibility values('flowers',false);
      create function public.is_member() returns boolean language sql stable as
        $$select exists(select 1 from public.profiles where id=auth.uid())$$;
      insert into public.profiles values
        ('00000000-0000-0000-0000-000000000001','jesus'),
        ('00000000-0000-0000-0000-000000000002','julisa'),
        ('00000000-0000-0000-0000-000000000003','guest');
    `);
    await db.exec(migration);
    async function actor(n) {
      await db.exec(`reset role; select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-00000000000${n}',false); set role authenticated;`);
    }
    async function play(action='read',value=null,round=null) {
      const {rows} = await db.query('select public.jj_anniversary($1,$2,$3) as state',[action,value,round]);
      return rows[0].state;
    }
    await actor(2);
    const {rows:[clock]} = await db.query("select now() >= '2026-12-11 00:00:00 America/Matamoros'::timestamptz as open");
    assert.equal((await play()).available,clock.open);
    if (!clock.open) await assert.rejects(play('join'),/ANNIVERSARY_CLOSED/);
    await assert.rejects(db.exec('select * from jj_anniversary_private.progress'),/permission denied/);
    await db.exec('reset role; set role anon');
    await assert.rejects(play(),/permission denied/);

    const launch = fs.readFileSync(path.join(__dirname,'../supabase/migrations/20261127013000_open_jj_anniversary.sql'),'utf8');
    await db.exec('reset role');
    await db.exec(launch);
    await db.exec(launch);
    const visibility=fs.readFileSync(path.join(__dirname,'../supabase/migrations/20261127054000_anniversary_visibility.sql'),'utf8');
    await db.exec(visibility);
    await actor(2);
    await assert.rejects(play(),/SECTION_HIDDEN/);
    await actor(1);
    assert.equal((await play()).available,true);
    await db.exec("reset role; update public.section_visibility set visible=true where section='flowers'");
    const extended = fs.readFileSync(path.join(__dirname,'../supabase/migrations/20261204034001_jj_anniversary_extended_coop.sql'),'utf8');
    await db.exec('begin;'+extended+'commit;');
    await actor(2);
    assert.equal((await play()).available,true);
    assert.equal((await play()).tiles.length,12);
    await actor(3);
    await assert.rejects(play(),/NOT_MEMBER/);
    await actor(1);
    await play('join');
    assert.equal((await play('join')).joined.length,1);
    await assert.rejects(play('route','both'),/WAIT_PARTNER/);
    await actor(2);
    await play('join');
    let result = await play('route','both');
    assert.equal(result.stage,1);
    assert.equal(result.route,'both');
    for(let round=0;round<4;round++){
      await actor(round%2===0?2:1);
      const clue=(await play()).clue;
      assert.match(clue,new RegExp('^[0-3]{'+(6+round)+'}$'));
      await assert.rejects(play('sequence',clue,round),/PARTNER_TURN/);
      await actor(round%2===0?1:2);
      assert.equal((await play()).clue,null);
      await assert.rejects(play('sequence','9999',round),/TRY_SEQUENCE/);
      result=await play('sequence',clue,round);
      assert.equal(result.sequence_round,round+1);
      assert.equal(result.stage,round===3?2:1);
    }
    async function dance(left,right) {
      await actor(1);
      await play('dance_ready');
      await actor(2);
      const start = await play('dance_ready');
      assert.ok(start.dance_start > start.server_time);
      await assert.rejects(play('dance_score',right,start.dance_round),/EVENT_CHANGED/);
      await db.exec("reset role; update jj_anniversary_private.progress set dance_start=clock_timestamp()-interval '15 seconds'");
      await actor(2);
      assert.equal((await play('dance_score',right,start.dance_round)).stage,2);
      await actor(1);
      return play('dance_score',left,start.dance_round);
    }
    result=await dance('1111111100000000','1111111111111111');
    assert.equal(result.stage,2);
    assert.equal(result.dance_wins,0);
    assert.equal(result.dance_start,null);
    for(let level=1;level<=3;level++){
      result=await dance('1111111111110000','1111111111111111');
      assert.equal(result.dance_wins,level);
      assert.equal(result.stage,level===3?3:2);
    }
    assert.equal((await play('comic')).stage,3);
    await actor(2);
    assert.equal((await play('comic')).stage,4);
    await assert.rejects(play('confirm'),/TRY_PUZZLE/);
    await assert.rejects(play('place','1:1'),/PARTNER_TURN/);
    await play('place','7:2');
    await play('place','7:1');
    await actor(1);
    await assert.rejects(play('place','1:1'),/OCCUPIED/);
    const solution=[7,1,10,4,2,9,5,12,11,6,8,3];
    for(let i=0;i<solution.length;i++){
      await actor(solution[i]<=6?1:2);
      await play('place',solution[i]+':'+(i+1));
    }
    await actor(1);
    assert.equal((await play('confirm')).unlocked_at,null);
    await play('remove','1');
    await play('place','1:2');
    await actor(2);
    assert.equal((await play('confirm')).unlocked_at,null);
    await actor(1);
    result = await play('confirm');
    assert.equal(result.stage,5);
    assert.ok(result.unlocked_at);
    await actor(1);
    assert.equal((await play()).unlocked_at,result.unlocked_at);
    console.log('Anniversary: date gate, authenticated roles, two-player turns, rhythm retry, shared puzzle and unlock passed.');
  } finally { await db.close(); }
}
run().catch(error => {console.error(error);process.exitCode=1;});
