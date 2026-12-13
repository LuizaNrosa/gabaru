import {cookies} from 'next/headers';
import {getCloudflareContext} from '@opennextjs/cloudflare';
import {verifySessionCookie} from '@/lib/firebase/admin';
import {temProduto} from '@/server/produtos';

export const dynamic='force-dynamic';
export async function GET(request:Request){
 const cookie=(await cookies()).get('__session')?.value;
 const user=cookie?await verifySessionCookie(cookie):null;
 if(!user)return new Response('Entre na sua conta para acessar a apostila.',{status:401,headers:{'Cache-Control':'private, no-store'}});
 if(!await temProduto(user.uid,'apostila-matematica-etec'))return new Response('A apostila ainda não está liberada para esta conta.',{status:403,headers:{'Cache-Control':'private, no-store'}});
 if(request.headers.get('x-gabaru-verificar-acesso')==='1')return new Response(null,{status:204,headers:{'Cache-Control':'private, no-store'}});
 try{
  const {env}=await getCloudflareContext({async:true});
  const bucket=(env as typeof env & {GABARU_PRIVATE?:{get(key:string):Promise<{body:ReadableStream;size:number}|null>}}).GABARU_PRIVATE;
  if(!bucket)throw Error('private-bucket-unavailable');
  const object=await bucket.get('apostilas/matematica-etec/Gabaru-Matematica-Completa.pdf');
  if(!object)return new Response('A apostila está temporariamente indisponível.',{status:404,headers:{'Cache-Control':'private, no-store'}});
  return new Response(object.body,{headers:{'Content-Type':'application/pdf','Content-Disposition':'attachment; filename="Gabaru-Matematica-ETEC.pdf"','Content-Length':String(object.size),'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
 }catch{return new Response('Não foi possível abrir a apostila agora. Tente novamente.',{status:503,headers:{'Cache-Control':'private, no-store'}});}
}
