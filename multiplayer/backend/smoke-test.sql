-- Run only in the SQL editor of the dedicated test project after battleship.sql.
begin;
do $$
declare a uuid:=gen_random_uuid(); b uuid:=gen_random_uuid(); c text; v jsonb;
f jsonb:='[[0,1,2,3,4],[10,11,12,13],[20,21,22],[30,31,32],[40,41]]';
blocked boolean;
begin
 v:=public.mp3k_battleship('create','',a); c:=v->>'code';
 v:=public.mp3k_battleship('join',c,b);
 if (v->>'player')::int<>2 then raise exception 'Join failed'; end if;
 perform public.mp3k_battleship('ready',c,a,f);
 perform public.mp3k_battleship('ready',c,b,f);
 v:=public.mp3k_battleship('state',c,b);
 if not (v->>'opponentReady')::boolean or v ? 'enemyFleet' then raise exception 'Invalid projection'; end if;
 blocked:=false;
 begin perform public.mp3k_battleship('fire',c,b,null,0); exception when others then blocked:=true; end;
 if not blocked then raise exception 'Out of turn shot accepted'; end if;
 v:=public.mp3k_battleship('fire',c,a,null,0);
 if not (v->'outgoing'->0->>'hit')::boolean then raise exception 'Hit not recorded'; end if;
 v:=public.mp3k_battleship('fire',c,b,null,9);
 if (v->'outgoing'->0->>'hit')::boolean then raise exception 'Miss not recorded'; end if;
 blocked:=false;
 begin perform public.mp3k_battleship('fire',c,a,null,0); exception when others then blocked:=true; end;
 if not blocked then raise exception 'Duplicate shot accepted'; end if;
 blocked:=false;
 begin perform public.mp3k_battleship('state',c,gen_random_uuid()); exception when others then blocked:=true; end;
 if not blocked then raise exception 'Unauthorised state read'; end if;
end $$;
rollback;
