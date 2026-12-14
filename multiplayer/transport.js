// Generic MP3K RPC transport. Only a public project key belongs here.
export function roomTransport({url,key,rpc}){
 if(!/^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/.test(url)||!key.startsWith('sb_publishable_'))throw Error('Online server is not configured. Ask your teacher.');
 const endpoint=url.replace(/\/$/,'')+'/rest/v1/rpc/'+rpc;
 return async(action,code,token,extra={})=>{
  const response=await fetch(endpoint,{method:'POST',headers:{apikey:key,'Content-Type':'application/json'},body:JSON.stringify({p_action:action,p_code:code||'',p_token:token,...extra}),signal:AbortSignal.timeout(12000),cache:'no-store'});
  const value=await response.json();
  if(!response.ok)throw Error(value.message||'Server error '+response.status);
  return value;
 };
}
