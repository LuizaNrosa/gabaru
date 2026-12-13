import {NextResponse} from 'next/server';
import {ZodError} from 'zod';
import {billingDb} from '@/lib/firebase/billing-db';
import {getBillingProvider} from '@/lib/billing/provider';
import {readJsonBody} from '@/lib/security/input';
import {applyBillingEvent} from '@/server/billing/events';
export const runtime='nodejs';
const rejectionReasons=new Set(['invalid-signature','expired-signature','resource-mismatch']);
export async function POST(req:Request){
 let provider;try{provider=getBillingProvider();}catch{console.error('billing_webhook_unavailable');return NextResponse.json({error:'Cobrança indisponível.'},{status:503});}
 let event;
 try{event=provider.verifyNotification(req,await readJsonBody(req));}
 catch(error){const reason=error instanceof ZodError?'invalid-format':error instanceof Error&&rejectionReasons.has(error.message)?error.message:'invalid-request';console.warn('billing_webhook_rejected',{reason});return NextResponse.json({error:'Notificação não autenticada.'},{status:401});}
 try{const db=await billingDb();if((await db.collection('billing_events').doc(event.eventId).get()).exists)return NextResponse.json({received:true,replayed:true});const snapshot=await provider.getSnapshot(event);const result=await applyBillingEvent(db,event,snapshot,provider.accountId,Date.now(),provider.name);return NextResponse.json({received:true,...result});}
 catch{console.error('billing_webhook_processing_failed');return NextResponse.json({error:'Evento não processado; reenvio necessário.'},{status:503});}
}
