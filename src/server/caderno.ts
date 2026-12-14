import {cookies} from 'next/headers';
import {createHash,randomUUID} from 'node:crypto';
import {verifySessionCookie,verifyRequestUser} from '@/lib/firebase/admin';
import {billingDb} from '@/lib/firebase/billing-db';
import {origemPermitida} from '@/lib/seguranca';
import {getBillingProvider} from '@/lib/billing/provider';
import {applyBillingEvent} from '@/server/billing/events';
import {attribution} from '@/lib/funil';
import type {BillingOrder} from '@/lib/billing/types';
import {getServerEnv} from '../env.mjs';

const headers={'Cache-Control':'private, no-store'};
type Colecao='etec939'|'ifsp300'|'ifsc436'|'coluni582'|'embraer580';
export async function acesso(colecao:Colecao){
 const token=(await cookies()).get('__session')?.value;
 const user=token?await verifySessionCookie(token):null;
 if(!user)return new Response('Entre no Gabaru.',{status:401,headers});
 const record=(await (await billingDb()).collection(colecao).doc(user.uid).get()).data();
 return new Response(null,{status:Number(record?.until)>Date.now()?204:403,headers});
}
export async function pedido(req:Request,colecao:Colecao){
 const reply=(data:object,status=200)=>Response.json(data,{status,headers});
 if(!origemPermitida(req))return reply({},403);
 const user=await verifyRequestUser(req);
 if(!user?.email)return reply({},401);
 try{
 const db=await billingDb(),ref=db.collection(colecao).doc(user.uid);
 const action=new URL(req.url).searchParams.get('acao');
 if(colecao==='embraer580'&&action==='comprar')return reply({indisponivel:true},409);
 const current=(await ref.get()).data();
 if(Number(current?.until)>Date.now())return reply({until:current?.until,bonus:colecao==='etec939'&&current?.position<=100});
 if(action!=='comprar'&&!current?.order)return reply({});
 const provider=getBillingProvider();
 const order=await db.runTransaction(async tx=>{
  const state=(await tx.get(ref)).data();
  if(Number(state?.until)>Date.now())return null;
  if(state?.order){
   const old=(await tx.get(db.collection('billing_orders').doc(state.order))).data() as BillingOrder;
   if(old.uid!==user.uid||old.colecao!==colecao||![1000,2500].includes(old.amountCents))throw Error();
   if(['creating','pending','in_process'].includes(old.status)&&(old.amountCents===1000||action!=='comprar'))return old;
  }
  if(action!=='comprar'||getServerEnv().LOJA_ENABLED!=='1')return null;
  const id=createHash('sha256').update(randomUUID()).digest('hex');
  const value:BillingOrder={...attribution(req),id,uid:user.uid,colecao,plan:'pix-30',method:'pix',amountCents:1000,descricao:colecao==='embraer580'?'Caderno Embraer 580 | 30 dias':colecao==='coluni582'?'Caderno COLUNI 582 | 30 dias':colecao==='ifsc436'?'Caderno IFSC 436 | 30 dias':colecao==='ifsp300'?'Caderno IFSP 300 | 30 dias':'Caderno ETEC 939 | 30 dias',days:30,email:user.email!,provider:provider.name,status:'creating',createdAt:Date.now()};
  tx.create(db.collection('billing_orders').doc(id),value);
  tx.set(ref,{order:id},{merge:true});return value;
 });
 if(!order)return reply({});
 const doc=db.collection('billing_orders').doc(order.id);
 if(!order.checkout){
  if(action!=='comprar')return reply({});
  const checkout=await provider.createCheckout(order);
  await db.runTransaction(async tx=>{if(!(await tx.get(doc)).data()?.resourceId)tx.update(doc,{checkout,resourceId:checkout.resourceId,status:'pending'});});
  return reply({pix:checkout});
 }
 const resourceId=order.checkout.resourceId;
 const event={resourceId,type:'payment' as const,eventId:colecao+'_'+resourceId+'_approved'};
 const snapshot=await provider.getSnapshot(event);
 if(snapshot.orderId!==order.id)throw Error();
 if(['approved','cancelled','rejected','refunded','charged_back'].includes(snapshot.status)){
  event.eventId=colecao+'_'+resourceId+'_'+snapshot.status;
  await applyBillingEvent(db,event,snapshot,provider.accountId,Date.now(),provider.name);
  const data=(await ref.get()).data();
  return reply({until:data?.until,bonus:colecao==='etec939'&&data?.position<=100});
 }
 return reply(colecao!=='embraer580'&&order.amountCents===1000?{pix:order.checkout}:{});
 }catch{console.error('etec939_checkout_unavailable');return reply({},503);}
}
