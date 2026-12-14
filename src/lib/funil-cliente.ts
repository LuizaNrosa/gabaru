import type {Product,Stage} from './funil';
import {analyticsChoiceKey} from './analytics';

const key='gabaru:funil:v1';
function session(){
  try {
    if(localStorage.getItem(analyticsChoiceKey)!=='accepted'){
      sessionStorage.removeItem(key);
      return;
    }
    const id=sessionStorage.getItem(key) || crypto.randomUUID();
    sessionStorage.setItem(key,id);
    return id;
  } catch { return; }
}
export function funnelHeaders():Record<string,string>{
  const id=session();
  return id?{'x-gabaru-funil':id}:{};
}
const sent=new Set<string>();
export function record(product:Product,stage:Stage){
  const id=session();
  if(!id)return;
  const event=id+product+stage;
  if(sent.has(event))return;
  sent.add(event);
  void fetch('/api/funil',{method:'POST',credentials:'omit',keepalive:true,
    headers:{'Content-Type':'application/json'},body:JSON.stringify({session:id,product,stage})})
    .then(r=>{if(!r.ok)sent.delete(event);}).catch(()=>sent.delete(event));
}
export function resetFunnel(){
  sent.clear();
  try{sessionStorage.removeItem(key);}catch{}
}
