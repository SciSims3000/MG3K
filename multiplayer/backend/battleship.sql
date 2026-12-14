-- MP3K Battleship v0.1.0. Run in a dedicated Supabase project's SQL editor.
begin;
create schema if not exists mp3k_private;
revoke all on schema mp3k_private from public, anon, authenticated;
create table if not exists mp3k_private.rooms (
 code text primary key, token1 uuid not null, token2 uuid,
 fleet1 jsonb, fleet2 jsonb, shots1 integer[] not null default '{}',
 shots2 integer[] not null default '{}', turn integer not null default 1,
 winner integer, rematch1 boolean not null default false,
 rematch2 boolean not null default false, round integer not null default 1,
 created_at timestamptz not null default now(), expires_at timestamptz not null default now()+interval '4 hours'
);
alter table mp3k_private.rooms enable row level security;
revoke all on mp3k_private.rooms from public, anon, authenticated;
create or replace function mp3k_private.cells(f jsonb) returns integer[]
language sql immutable set search_path = '' as $$
 select coalesce(array_agg((c.value #>> '{}')::integer),'{}'::integer[])
 from jsonb_array_elements(coalesce(f,'[]'::jsonb)) s
 cross join lateral jsonb_array_elements(s.value) c
$$;
create or replace function mp3k_private.valid_fleet(f jsonb) returns boolean
language plpgsql immutable set search_path = '' as $$
declare lens integer[] := array[5,4,3,3,2]; i integer; j integer;
 ship jsonb; a integer[]; used integer[] := '{}'; v integer; step integer;
begin
 if f is null or jsonb_typeof(f) <> 'array' then return false; end if;
 if jsonb_array_length(f) <> 5 then return false; end if;
 for i in 1..5 loop
  ship := f -> (i-1);
  if jsonb_typeof(ship) <> 'array' then return false; end if;
  if jsonb_array_length(ship) <> lens[i] then return false; end if;
  a := '{}';
  for j in 0..lens[i]-1 loop
   if jsonb_typeof(ship->j) <> 'number' or (ship->>j) !~ '^[0-9]{1,2}$' then return false; end if;
   v := (ship->>j)::integer;
   if v < 0 or v > 99 or v=any(used) then return false; end if;
   used := array_append(used,v); a := array_append(a,v);
  end loop;
  select array_agg(x order by x) into a from unnest(a) x;
  step := a[2]-a[1];
  if step not in (1,10) then return false; end if;
  for j in 2..lens[i] loop
   if a[j]-a[j-1] <> step or (step=1 and a[j]/10 <> a[1]/10) then return false; end if;
  end loop;
 end loop;
 return true;
end $$;
create or replace function mp3k_private.results(f jsonb, shots integer[]) returns jsonb
language sql immutable set search_path = '' as $$
 select coalesce(jsonb_agg(jsonb_build_object('cell',v,'hit',v=any(mp3k_private.cells(f))) order by n),'[]'::jsonb)
 from unnest(shots) with ordinality as t(v,n)
$$;
create or replace function mp3k_private.sunk(f jsonb, shots integer[]) returns integer
language sql immutable set search_path = '' as $$
 select count(*)::integer from jsonb_array_elements(coalesce(f,'[]'::jsonb)) s
 where array(select (v #>> '{}')::integer from jsonb_array_elements(s.value) v) <@ shots
$$;
create or replace function public.mp3k_battleship(p_action text,p_code text,p_token uuid,p_fleet jsonb default null,p_cell integer default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare r mp3k_private.rooms%rowtype; code_in text := upper(trim(coalesce(p_code,'')));
 me integer; enemy_fleet jsonb; my_fleet jsonb; my_shots integer[]; enemy_shots integer[];
begin
 if p_token is null or p_action is null then raise exception 'Invalid request'; end if;
 if p_action='create' then
  -- Cap concurrent rooms and prune abandoned ones on creation. Deployment must add external abuse controls for broad public use.
  perform pg_advisory_xact_lock(306003);
  delete from mp3k_private.rooms where expires_at <= now();
  select * into r from mp3k_private.rooms where token1=p_token limit 1 for update;
  if not found then
   if (select count(*) from mp3k_private.rooms)>=300 then raise exception 'Room capacity reached'; end if;
   loop
    code_in := upper(substr(replace(gen_random_uuid()::text,'-',''),1,6));
    insert into mp3k_private.rooms(code,token1) values(code_in,p_token)
      on conflict do nothing returning * into r;
    exit when found;
   end loop;
  end if;
 else
  if code_in !~ '^[0-9A-F]{6}$' then raise exception 'Invalid room code'; end if;
  select * into r from mp3k_private.rooms where code=code_in and expires_at>now() for update;
  if not found then raise exception 'Room unavailable or expired'; end if;
 end if;
 if r.token1=p_token then me:=1;
 elsif r.token2=p_token then me:=2;
 elsif p_action='join' and r.token2 is null then
  me:=2; update mp3k_private.rooms set token2=p_token where code=r.code returning * into r;
 else raise exception 'Room unavailable or not your room';
 end if;
 if p_action='ready' then
  if r.winner is not null or (me=1 and r.fleet1 is not null) or (me=2 and r.fleet2 is not null) then raise exception 'Fleet already locked'; end if;
  if not mp3k_private.valid_fleet(p_fleet) then raise exception 'Invalid fleet'; end if;
  update mp3k_private.rooms set fleet1=case when me=1 then p_fleet else fleet1 end,
    fleet2=case when me=2 then p_fleet else fleet2 end where code=r.code returning * into r;
 elsif p_action='fire' then
  if r.token2 is null or r.fleet1 is null or r.fleet2 is null or r.winner is not null or r.turn<>me then raise exception 'Not your turn'; end if;
  my_shots:=case when me=1 then r.shots1 else r.shots2 end;
  enemy_fleet:=case when me=1 then r.fleet2 else r.fleet1 end;
  if p_cell is null or p_cell not between 0 and 99 or p_cell=any(my_shots) then raise exception 'Invalid target'; end if;
  my_shots:=array_append(my_shots,p_cell);
  update mp3k_private.rooms set shots1=case when me=1 then my_shots else shots1 end,
    shots2=case when me=2 then my_shots else shots2 end,
    turn=3-me, winner=case when mp3k_private.cells(enemy_fleet)<@my_shots then me else null end
    where code=r.code returning * into r;
 elsif p_action='rematch' then
  if r.winner is null then raise exception 'Match not finished'; end if;
  update mp3k_private.rooms set rematch1=rematch1 or me=1,rematch2=rematch2 or me=2
   where code=r.code returning * into r;
  if r.rematch1 and r.rematch2 then
   update mp3k_private.rooms set fleet1=null,fleet2=null,shots1='{}',shots2='{}',winner=null,
     rematch1=false,rematch2=false,round=round+1,turn=case when round%2=1 then 2 else 1 end
     where code=r.code returning * into r;
  end if;
 elsif p_action not in ('create','join','state') then raise exception 'Unknown action';
 end if;
 my_fleet:=case when me=1 then r.fleet1 else r.fleet2 end;
 enemy_fleet:=case when me=1 then r.fleet2 else r.fleet1 end;
 my_shots:=case when me=1 then r.shots1 else r.shots2 end;
 enemy_shots:=case when me=1 then r.shots2 else r.shots1 end;
 return jsonb_build_object('code',r.code,'player',me,'joined',r.token2 is not null,
  'fleet',my_fleet,'opponentReady',enemy_fleet is not null,'turn',r.turn,'winner',r.winner,
  'round',r.round,'outgoing',mp3k_private.results(enemy_fleet,my_shots),
  'incoming',mp3k_private.results(my_fleet,enemy_shots),
  'enemySunk',mp3k_private.sunk(enemy_fleet,my_shots),'ownSunk',mp3k_private.sunk(my_fleet,enemy_shots),
  'rematchRequested',case when me=1 then r.rematch1 else r.rematch2 end);
end $$;
revoke all on all functions in schema mp3k_private from public,anon,authenticated;
revoke all on function public.mp3k_battleship(text,text,uuid,jsonb,integer) from public,anon,authenticated;
grant execute on function public.mp3k_battleship(text,text,uuid,jsonb,integer) to anon,authenticated;
commit;
