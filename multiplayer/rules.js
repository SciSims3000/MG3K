export const LENGTHS=Object.freeze([5,4,3,3,2]);
export const NAMES=Object.freeze(['Carrier','Battleship','Cruiser','Submarine','Destroyer']);
export function placement(start,length,vertical,used=[]){
 if(!Number.isInteger(start)||start<0||start>=100||!Number.isInteger(length)||length<1||length>10)return null;
 const cells=Array.from({length},(_,i)=>start+i*(vertical?10:1));
 return cells.every(c=>c<100&&(vertical||Math.floor(c/10)===Math.floor(start/10))&&!used.includes(c))?cells:null;
}
export function validFleet(f){
 if(!Array.isArray(f)||f.length!==5)return false;
 const used=[];
 for(let i=0;i<5;i++){
  if(!Array.isArray(f[i])||f[i].length!==LENGTHS[i]||!f[i].every(Number.isInteger))return false;
  const s=[...f[i]].sort((a,b)=>a-b), v=s[1]-s[0]===10;
  const p=placement(s[0],LENGTHS[i],v,used);
  if(!p||p.some((c,j)=>c!==s[j]))return false;
  used.push(...s);
 }return true;
}
export function randomFleet(random=Math.random){
 for(let attempt=0;attempt<1000;attempt++){
  const fleet=[];
  for(const length of LENGTHS){
   const choices=[];for(let c=0;c<100;c++)for(const v of [false,true]){
    const p=placement(c,length,v,fleet.flat());if(p)choices.push(p);
   }
   if(!choices.length)break;
   fleet.push(choices[Math.floor(random()*choices.length)]);
  }
  if(validFleet(fleet))return fleet;
 }throw Error('Unable to place fleet');
}
export function shotResults(fleet,shots){return shots.map(cell=>({cell,hit:fleet.flat().includes(cell)}));}
export function sunk(fleet,shots){return fleet.filter(ship=>ship.every(c=>shots.includes(c))).length;}
export function coordinate(c){return String.fromCharCode(65+c%10)+(Math.floor(c/10)+1);}
