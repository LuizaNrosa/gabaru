import {z} from 'zod';
import {products,stages,validSession} from '@/lib/funil';
import {origemPermitida} from '@/lib/seguranca';
import {readLimitedText} from '@/lib/security/input';
import {billingDb} from '@/lib/firebase/billing-db';

const schema=z.object({product:z.enum(products),stage:z.enum(stages),session:z.string().refine(validSession)}).strict();

export async function POST(req:Request){
  if(!origemPermitida(req)||req.headers.get('content-type')?.split(';')[0]!=='application/json')return new Response(null,{status:403});
  const input=await readLimitedText(req,256).then(text=>schema.parse(JSON.parse(text))).catch(()=>null);
  if(!input)return new Response(null,{status:400});
  const {session,product,stage}=input;
  try {
    const db=await billingDb();
    const now=Date.now();
    const day=Math.floor(now/86400000);
    const ref=db.collection('funnel_sessions').doc(day+'_'+product+'_'+session);
    await db.runTransaction(async tx=>{
      if(!Object.hasOwn((await tx.get(ref)).data()??{},stage))tx.set(ref,{session,product,day,[stage]:now},{merge:true});
    });
    return new Response(null,{status:204});
  }catch{
    console.error('funnel_write_unavailable');
    return new Response(null,{status:503});
  }
}
