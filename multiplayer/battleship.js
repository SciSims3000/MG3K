import {LENGTHS,NAMES,placement,validFleet,randomFleet,shotResults,sunk,coordinate} from './rules.js';
import {roomTransport} from './transport.js';
import {backend} from './config.js';
const $=id=>document.getElementById(id), storageKey='mp3k-battleship-room-v1';
let online=null,session=null,state=null,draft=[],vertical=false,busy=false,epoch=0,poll=null,ai=null,practice=false;
try{online=roomTransport(backend);}catch(e){$('availability').textContent=e.message+' Computer practice is available.';}
$('create').disabled=$('join').disabled=!online;
let saved=null;try{saved=JSON.parse(sessionStorage.getItem(storageKey));}catch{}
$('resume').hidden=!(online&&saved?.code&&saved?.token);
function remember(){try{sessionStorage.setItem(storageKey,JSON.stringify(session));}catch{}}
function forget(){try{sessionStorage.removeItem(storageKey);}catch{}}
function error(message=''){$('error').textContent=message;}
function stop(){epoch++;clearTimeout(poll);clearTimeout(ai);busy=false;}
function begin(isPractice){
 stop();practice=isPractice;state=null;draft=[];vertical=false;session=null;
 $('lobby').hidden=true;$('play').hidden=false;error();
}
function freshPractice(){return {code:'PRACTICE',player:1,joined:true,fleet:null,opponentReady:true,turn:1,winner:null,round:1,outgoing:[],incoming:[],ownSunk:0,enemySunk:0,rematchRequested:false};}
let enemy=[];
function startPractice(){begin(true);enemy=randomFleet();state=freshPractice();render();}
function accept(next){
 if(state?.round!==next.round&&state){draft=[];vertical=false;}
 const changed=JSON.stringify(state)!==JSON.stringify(next);state=next;if(changed){const wasBusy=busy;busy=false;render();busy=wasBusy;}
}
function schedule(){
 clearTimeout(poll);
 if(!session||practice||!state)return;
 poll=setTimeout(()=>request('state',{},true),document.hidden?6000:2000);
}
async function request(action,extra={},quiet=false){
 if(busy||!session)return;
 const current=epoch;busy=true;clearTimeout(poll);if(state&&!quiet)render();
 try{
  const next=await online(action,session.code,session.token,extra);
  if(current!==epoch)return;
  session.code=next.code;remember();accept(next);error();
 }catch(e){
  if(current!==epoch)return;
  error(e.message+(state?' — retrying connection.':''));
  if(!state){leave(false);error(e.message);return;}
 }finally{
  if(current===epoch){busy=false;if(state&&!quiet)render();schedule();}
 }
}
async function connect(action){
 if(!online||busy)return;
 const code=$('code').value.trim().toUpperCase();
 if(action==='join'&&!/^[0-9A-F]{6}$/.test(code)){error('Enter the six-character room code.');return;}
 if(action==='state'&&!saved)return;
 begin(false);
 session=action==='state'?saved:{code:action==='create'?'':code,token:crypto.randomUUID()};
 $('status').textContent='Connecting…';await request(action);
}
function leave(clear=true){
 stop();session=null;state=null;draft=[];practice=false;
 if(clear)forget();
 try{saved=JSON.parse(sessionStorage.getItem(storageKey));}catch{saved=null;}
 $('resume').hidden=!(online&&saved?.code&&saved?.token);$('play').hidden=true;$('lobby').hidden=false;
 if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
 document.body.classList.remove('focus-battle');error();
}
function grid(el,fleet,results,enabled,click){
 const shipCells=fleet.flat(), seen=new Map(results.map(r=>[r.cell,r.hit]));
 const fragment=document.createDocumentFragment();
 for(let row=-1;row<10;row++)for(let col=-1;col<10;col++){
  if(row===-1||col===-1){const axis=document.createElement('span');axis.className='axis';axis.textContent=row===-1?(col===-1?'':String.fromCharCode(65+col)):row+1;fragment.append(axis);continue;}
  const cell=row*10+col,b=document.createElement('button'),shot=seen.has(cell),hit=seen.get(cell),ship=shipCells.includes(cell);
  b.type='button';b.className=shot?(hit?'hit':'miss'):ship?'ship':'';
  b.textContent=shot?(hit?'×':'•'):ship?'▰':'';
  b.setAttribute('aria-label',coordinate(cell)+(shot?(hit?' hit':' miss'):ship?' ship':''));
  b.disabled=!enabled||shot;b.onclick=()=>click(cell);fragment.append(b);
 }
 el.replaceChildren(fragment);
}
function render(){
 if(!state)return;
 const s=state,placing=!s.fleet&&!s.winner,active=!!s.fleet&&s.opponentReady&&s.joined&&!s.winner;
 $('room').textContent=practice?'Computer practice':'Room '+s.code+' · Player '+s.player+' · Round '+s.round;
 $('copy').hidden=practice;$('setup').hidden=!placing;$('rematch').hidden=!s.winner;
 $('rematch').disabled=busy||s.rematchRequested;$('rematch').textContent=practice?'Play again':s.rematchRequested?'Waiting for rematch…':'Request rematch';
 $('status').textContent=s.winner?(s.winner===s.player?'Victory! All opposing ships sunk.':'Your fleet has been sunk.'):placing?'Place your five ships and lock your fleet.':!s.joined?'Waiting for another player to join.':!s.opponentReady?'Waiting for the other fleet.':s.turn===s.player?'Your turn — select a target.':practice?'Computer is thinking…':'Opponent’s turn — stand by.';
 $('placing').textContent=draft.length===5?'All ships placed':NAMES[draft.length]+' · '+LENGTHS[draft.length]+' squares';
 $('rotate').textContent='Direction: '+(vertical?'vertical':'horizontal');
 $('ready').disabled=busy||!validFleet(draft);$('undoShip').disabled=busy||!draft.length;$('random').disabled=$('clearFleet').disabled=$('rotate').disabled=busy;
 $('ownCount').textContent=s.ownSunk+' / 5 sunk';$('enemyCount').textContent=s.enemySunk+' / 5 sunk';
 grid($('own'),s.fleet||draft,s.incoming,placing&&!busy&&draft.length<5,cell=>{
  const p=placement(cell,LENGTHS[draft.length],vertical,draft.flat());
  if(!p){error('That ship overlaps or extends beyond the board.');return;}
  error();draft.push(p);render();
 });
 grid($('target'),[],s.outgoing,active&&s.turn===s.player&&!busy,fire);
}
function fire(cell){
 if(!practice){request('fire',{p_cell:cell});return;}
 if(state.turn!==1||state.winner||state.outgoing.some(r=>r.cell===cell))return;
 state.outgoing=shotResults(enemy,[...state.outgoing.map(r=>r.cell),cell]);
 state.enemySunk=sunk(enemy,state.outgoing.map(r=>r.cell));
 if(state.enemySunk===5){state.winner=1;render();return;}
 state.turn=2;render();
 const current=epoch;
 ai=setTimeout(()=>{
  if(current!==epoch||!practice)return;
  const fired=new Set(state.incoming.map(r=>r.cell)),choices=Array.from({length:100},(_,i)=>i).filter(c=>!fired.has(c));
  // Computer uses only prior hit/miss information to choose targets.
  // Do not use the hidden player fleet to decide whether to keep pursuing a hit.
  const candidates=new Set();
  for(const hit of state.incoming.filter(r=>r.hit)){
   const c=hit.cell;for(const n of [c-10,c+10,c%10?c-1:-1,c%10<9?c+1:-1])if(n>=0&&n<100&&!fired.has(n))candidates.add(n);
  }
  const pool=candidates.size?[...candidates]:choices;
  const next=pool[Math.floor(Math.random()*pool.length)];
  state.incoming=shotResults(state.fleet,[...fired,next]);
  state.ownSunk=sunk(state.fleet,state.incoming.map(r=>r.cell));
  state.winner=state.ownSunk===5?2:null;state.turn=1;render();
 },650);
}
$('create').onclick=()=>connect('create');$('join').onclick=()=>connect('join');$('resume').onclick=()=>connect('state');$('practice').onclick=startPractice;
$('leave').onclick=()=>{if(confirm('Leave this match? You will lose access to this room on this tab.'))leave();};
$('random').onclick=()=>{draft=randomFleet();error();render();};$('clearFleet').onclick=()=>{draft=[];error();render();};
$('undoShip').onclick=()=>{draft.pop();error();render();};$('rotate').onclick=()=>{vertical=!vertical;render();};
$('ready').onclick=()=>{if(!validFleet(draft))return;if(practice){state.fleet=draft.map(s=>[...s]);render();}else request('ready',{p_fleet:draft});};
$('rematch').onclick=()=>{if(practice)startPractice();else request('rematch');};
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText(state.code);$('copy').textContent='Copied';}catch{error('Copy the room code displayed above.');}};
$('full').onclick=async()=>{if(document.fullscreenElement){await document.exitFullscreen();return;}if(document.body.classList.contains('focus-battle')){document.body.classList.remove('focus-battle');return;}try{await ($('play').hidden?$('battle'):$('play')).requestFullscreen();}catch{document.body.classList.add('focus-battle');}};
document.addEventListener('keydown',e=>{if(e.key==='Escape')document.body.classList.remove('focus-battle');});
const exit=document.createElement('button');exit.textContent='Exit fullscreen';exit.onclick=()=>{if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});document.body.classList.remove('focus-battle');};
$('play').querySelector('.controls').append(exit);exit.hidden=true;
function fullscreenChanged(){exit.hidden=!(document.fullscreenElement||document.body.classList.contains('focus-battle'));}
document.addEventListener('fullscreenchange',fullscreenChanged);
new MutationObserver(fullscreenChanged).observe(document.body,{attributes:true,attributeFilter:['class']});
