export const legalMoves=(limit,used=[],last=null)=>Array.from({length:limit},(_,i)=>i+1).filter(n=>!used.includes(n)&&(last===null?n%2===0:n%last===0||last%n===0));
export function bestMove(limit,used=[],last=null){
 const moves=legalMoves(limit,used,last); if(!moves.length)return {move:null,winning:false,exact:true};
 if(limit-used.length>18)return {move:[...moves].sort((a,b)=>legalMoves(limit,[...used,a],a).length-legalMoves(limit,[...used,b],b).length)[0],winning:null,exact:false};
 const memo=new Map(); function win(u,l){const key=[...u].sort((a,b)=>a-b).join(',')+':'+l;if(memo.has(key))return memo.get(key); const result=legalMoves(limit,u,l).some(n=>!win([...u,n],n));memo.set(key,result);return result;}
 const move=moves.find(n=>!win([...used,n],n));return {move:move??moves[0],winning:move!==undefined,exact:true};
}
export function combinations(size,sum,inventory,min=1){
 if(size===0)return sum===0?[[]]:[];const out=[];
 for(let n=min;n<=10;n++){if(inventory[n-1]>0&&n<=sum){const next=[...inventory];next[n-1]--;for(const tail of combinations(size-1,sum-n,next,n))out.push([n,...tail]);}}return out;
}
export function inventoryLeft(composition,pyramids){const left=[...composition];for(const p of pyramids)for(const row of p)for(const n of row)if(n)left[n-1]--;return left;}
export function validatePyramid(rows,target=10){return rows.every((row,i)=>row.length===i+1&&row.every(n=>Number.isInteger(n)&&n>=1&&n<=10)&&row.reduce((a,b)=>a+b,0)===target);}
// Exact memoised row packing: every pyramid has rows of sizes 1..height.
export function optimise(composition,height=4,target=10){
 const cards=composition.reduce((a,b)=>a+b,0),sum=composition.reduce((a,b,i)=>a+b*(i+1),0),per=height*(height+1)/2;
 const upper=Math.min(composition[target-1]??0,Math.floor(cards/per),Math.floor(sum/(height*target)));
 let nodes=0;const budget=250000;
 for(let count=upper;count>=0;count--){const sizes=Array.from({length:count},()=>Array.from({length:height},(_,i)=>i+1)).flat().sort((a,b)=>b-a),memo=new Set();
 function search(left,index){if(++nodes>budget)throw Error('budget');if(index===sizes.length)return [];const key=index+':'+left.join(',');if(memo.has(key))return null;
 for(const row of combinations(sizes[index],target,left)){const next=[...left];row.forEach(n=>next[n-1]--);const rest=search(next,index+1);if(rest)return [row,...rest];}memo.add(key);return null;}
 try{const rows=search(composition,0);if(rows){const pyramids=Array.from({length:count},()=>Array(height));const buckets={};rows.forEach(r=>(buckets[r.length]??=[]).push(r));for(const p of pyramids)for(let i=0;i<height;i++)p[i]=buckets[i+1].pop();return {pyramids,unused:inventoryLeft(composition,pyramids),optimal:true,nodes,upper};}}
 catch(e){if(e.message==='budget')return {pyramids:[],unused:[...composition],optimal:false,nodes,upper};throw e;}}
}
