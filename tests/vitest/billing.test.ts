import {test,expect,vi} from 'vitest';import {createHmac} from 'node:crypto';import {MercadoPagoProvider} from '@/lib/billing/mercado-pago';import {checkoutSchema,getPlan} from '@/lib/billing/config';import {applyBillingEvent,periodEnd} from '@/server/billing/events';import type {Firestore} from 'firebase-admin/firestore';import type {BillingSnapshot} from '@/lib/billing/types';
const now=Date.UTC(2026,10,17),orderId='a'.repeat(64);const config={token:'test',secret:'fixture-secret',collectorId:'7',origin:'https://gabaru.com.br'};
function notification(id='123',signed=id){const ts=String(now),requestId='request-1',signature=createHmac('sha256',config.secret).update(`id:${signed};request-id:${requestId};ts:${ts};`).digest('hex');return new Request(`http://localhost/api/billing/webhook?data.id=${id}`,{headers:{'x-request-id':requestId,'x-signature':`ts=${ts},v1=${signature}`}});}
test('HMAC exige assinatura, data.id coerente e timestamp recente',()=>{const p=new MercadoPagoProvider(config);const body={id:'e1',type:'payment',data:{id:'123'}};expect(p.verifyNotification(notification(),body,now).resourceId).toBe('123');expect(()=>p.verifyNotification(notification('123','999'),body,now)).toThrow();expect(()=>p.verifyNotification(notification(),{...body,data:{id:'999'}},now)).toThrow();expect(()=>p.verifyNotification(notification(),body,now+600000)).toThrow();});
test('checkout rejeita preço, UID e plano não cadastrado',()=>{const good={plan:'pix-30',requestId:'bfe63d80-7ba4-4b46-afc3-206a5ffce484'};expect(checkoutSchema.safeParse(good).success).toBe(true);for(const field of [{price:1},{uid:'victim'},{method:'arbitrary'},{plan:'admin'}])expect(checkoutSchema.safeParse({...good,...field}).success).toBe(false);});
function fixture(){const records=new Map<string,Record<string,unknown>>();records.set('billing_orders/'+orderId,{id:orderId,uid:'alice',provider:'mercadopago',resourceId:'123',method:'pix',days:30,amountCents:3000});const db={collection:(c:string)=>({doc:(id:string)=>({path:c+'/'+id})}),runTransaction:async(fn:(tx:unknown)=>unknown)=>{const pending:(()=>void)[]=[];const tx={get:async(r:{path:string})=>({exists:records.has(r.path),data:()=>records.get(r.path)}),set:(r:{path:string},data:Record<string,unknown>,options?:{merge?:boolean;mergeFields?:string[]})=>pending.push(()=>records.set(r.path,options?.merge||options?.mergeFields?{...records.get(r.path),...data}:data)),update:(r:{path:string},data:Record<string,unknown>)=>pending.push(()=>records.set(r.path,{...records.get(r.path),...data})),create:(r:{path:string},data:Record<string,unknown>)=>{if(records.has(r.path))throw Error('duplicate');pending.push(()=>records.set(r.path,data));}};const result=await fn(tx);pending.forEach(f=>f());return result;}};return {db:db as unknown as Firestore,records};}
const snapshot:BillingSnapshot={kind:'payment',resourceId:'123',orderId,status:'approved',amountCents:3000,currency:'BRL',collectorId:'7',paidAt:now};
test('Pix pendente não libera; aprovado libera uma vez, inclusive com outro eventId',async()=>{const {db,records}=fixture();const event={eventId:'e1',type:'payment' as const,resourceId:'123'};await applyBillingEvent(db,event,{...snapshot,status:'pending',paidAt:null},'7',now);expect(records.get('subscriptions/alice')?.plan).toBe('free');await applyBillingEvent(db,{...event,eventId:'e2'},snapshot,'7',now);const end=records.get('subscriptions/alice')?.planExpiresAt;expect(end).toBe(now+30*86400000);expect((await applyBillingEvent(db,{...event,eventId:'e2'},snapshot,'7',now)).replayed).toBe(true);await applyBillingEvent(db,{...event,eventId:'e3'},snapshot,'7',now+1000);expect(records.get('subscriptions/alice')?.planExpiresAt).toBe(end);await applyBillingEvent(db,{...event,eventId:'e4'},{...snapshot,status:'refunded'},'7',now+2000);expect(records.get('subscriptions/alice')?.plan).toBe('free');});
test('valor, moeda, conta e vínculo adulterados não geram ledger nem acesso',async()=>{for(const change of [{amountCents:1},{currency:'USD'},{collectorId:'999'},{resourceId:'victim'}]){const {db,records}=fixture();await expect(applyBillingEvent(db,{eventId:'bad',type:'payment',resourceId:'123'},{...snapshot,...change},'7',now)).rejects.toThrow();expect(records.has('billing_events/bad')).toBe(false);expect(records.has('subscriptions/alice')).toBe(false);}});
test('mera autorização da assinatura não libera acesso',async()=>{const {db,records}=fixture();records.get('billing_orders/'+orderId)!.method='card';await applyBillingEvent(db,{eventId:'sub',type:'subscription_preapproval',resourceId:'123'},{...snapshot,kind:'subscription',subscriptionId:'123',status:'authorized',amountCents:0,paidAt:null},'7',now);expect(records.has('subscriptions/alice')).toBe(false);});
test('mensalidade de 31 de janeiro termina no último dia de fevereiro',()=>{expect(new Date(periodEnd(Date.UTC(2026,0,31),30,1)).toISOString()).toBe('2026-02-28T00:00:00.000Z');});
test('id de evento deriva do envelope autenticado e não do id não assinado no corpo',()=>{const p=new MercadoPagoProvider(config);const body={id:'e1',type:'payment',data:{id:'123'}};expect(p.verifyNotification(notification(),body,now).eventId).toBe(p.verifyNotification(notification(),{...body,id:'untrusted-id'},now).eventId);});
test('Pix exige QR e confirmação de conta, moeda e valor na resposta do gateway',async()=>{const order={id:orderId,uid:'alice',email:'alice@example.invalid',plan:'pix-30' as const,method:'pix' as const,days:30,amountCents:3000,provider:'mercadopago' as const,status:'creating',createdAt:now};const response={id:123,collector_id:7,transaction_amount:30,currency_id:'BRL',point_of_interaction:{transaction_data:{qr_code:'pix-test',qr_code_base64:'YWJj'}}};const p=new MercadoPagoProvider(config,async()=>new Response(JSON.stringify(response)));expect((await p.createCheckout(order)).qrCode).toBe('pix-test');const wrong=new MercadoPagoProvider(config,async()=>new Response(JSON.stringify({...response,collector_id:8})));await expect(wrong.createCheckout(order)).rejects.toThrow('gateway-payment-mismatch');});
test('cobrança recorrente aceita external_reference nulo no pagamento e vincula pela assinatura confirmada',async()=>{const p=new MercadoPagoProvider(config,async url=>{const path=String(url);const value=path.includes('/authorized_payments/')?{preapproval_id:'sub1',payment:{id:'456'}}:path.includes('/preapproval/')?{id:'sub1',external_reference:orderId,status:'authorized',collector_id:7}:{id:'456',external_reference:null,status:'approved',transaction_amount:30,currency_id:'BRL',collector_id:7,date_approved:new Date(now).toISOString()};return new Response(JSON.stringify(value));});const result=await p.getSnapshot({eventId:'e',type:'subscription_authorized_payment',resourceId:'1'});expect(result.orderId).toBe(orderId);expect(result.subscriptionId).toBe('sub1');});

test.each([['pix-30','BILLING_PIX_30_CENTS',30,undefined],['pix-90','BILLING_PIX_90_CENTS',90,undefined],['pix-180','BILLING_PIX_180_CENTS',180,undefined],['pix-365','BILLING_PIX_365_CENTS',365,undefined],['cartao-mensal','BILLING_CARD_MONTHLY_CENTS',30,1],['cartao-semestral','BILLING_CARD_SEMIANNUAL_CENTS',180,6],['cartao-anual','BILLING_CARD_YEARLY_CENTS',365,12]] as const)('plano %s usa preço do servidor e período correto',(id,key,days,months)=>{vi.stubEnv(key,'12345');try{const plan=getPlan(id);expect(plan.amountCents).toBe(12345);expect(plan.days).toBe(days);expect(plan.months).toBe(months);expect(plan.method).toBe(id.startsWith('pix-')?'pix':'card');}finally{vi.unstubAllEnvs();}});
test('payload real do adapter Pix usa contrato v1, valor do servidor e idempotência',async()=>{let captured:RequestInit|undefined;const order={id:orderId,uid:'alice',email:'alice@example.invalid',plan:'pix-30' as const,method:'pix' as const,days:30,amountCents:3000,provider:'mercadopago' as const,status:'creating',createdAt:now};const p=new MercadoPagoProvider(config,async(url,init)=>{expect(String(url)).toBe('https://api.mercadopago.com/v1/payments');captured=init;return new Response(JSON.stringify({id:'123',collector_id:7,transaction_amount:30,currency_id:'BRL',point_of_interaction:{transaction_data:{qr_code:'pix-test',qr_code_base64:'YWJj'}}}));});await p.createCheckout(order);expect(JSON.parse(String(captured?.body))).toEqual({transaction_amount:30,description:'Gabaru: acesso 30 dias',payment_method_id:'pix',external_reference:orderId,payer:{email:order.email},notification_url:'https://gabaru.com.br/api/billing/webhook'});expect((captured?.headers as Record<string,string>)['X-Idempotency-Key']).toBe(orderId);});
test('payload real do adapter recorrente cria pré-aprovação semestral pendente sem receber dados de cartão',async()=>{const order={id:orderId,uid:'alice',email:'alice@example.invalid',plan:'cartao-semestral' as const,method:'card' as const,days:180,months:6,amountCents:22800,provider:'mercadopago' as const,status:'creating',createdAt:now};let body:unknown;const p=new MercadoPagoProvider(config,async(url,init)=>{expect(String(url)).toBe('https://api.mercadopago.com/preapproval');body=JSON.parse(String(init?.body));return new Response(JSON.stringify({id:'sub',external_reference:orderId,status:'pending',collector_id:7,init_point:'https://www.mercadopago.com.br/subscriptions/checkout?preapproval_id=sub'}));});expect((await p.createCheckout(order)).kind).toBe('card');expect(body).toEqual({reason:'Gabaru semestral',external_reference:orderId,payer_email:order.email,auto_recurring:{frequency:6,frequency_type:'months',transaction_amount:228,currency_id:'BRL'},back_url:'https://gabaru.com.br/painel',status:'pending'});});
test('payload real do adapter recorrente cria pré-aprovação anual pendente sem receber dados de cartão',async()=>{const order={id:orderId,uid:'alice',email:'alice@example.invalid',plan:'cartao-anual' as const,method:'card' as const,days:365,months:12,amountCents:30000,provider:'mercadopago' as const,status:'creating',createdAt:now};let body:unknown;const p=new MercadoPagoProvider(config,async(url,init)=>{expect(String(url)).toBe('https://api.mercadopago.com/preapproval');body=JSON.parse(String(init?.body));return new Response(JSON.stringify({id:'sub',external_reference:orderId,status:'pending',collector_id:7,init_point:'https://www.mercadopago.com.br/subscriptions/checkout?preapproval_id=sub'}));});expect((await p.createCheckout(order)).kind).toBe('card');expect(body).toEqual({reason:'Gabaru anual',external_reference:orderId,payer_email:order.email,auto_recurring:{frequency:12,frequency_type:'months',transaction_amount:300,currency_id:'BRL'},back_url:'https://gabaru.com.br/painel',status:'pending'});});

// Produto avulso: Apostila de Matemática ETEC (compra única por Pix).
function produtoFixture(){const f=fixture();f.records.set('billing_orders/'+orderId,{id:orderId,uid:'alice',provider:'mercadopago',resourceId:'123',method:'pix',plan:'produto',produto:'apostila-matematica-etec',days:0,amountCents:1500});return f;}
const pagoProduto:BillingSnapshot={...snapshot,amountCents:1500};
test('compra da apostila libera só o produto, sem virar premium, e só uma vez',async()=>{const {db,records}=produtoFixture();await applyBillingEvent(db,{eventId:'p0',type:'payment',resourceId:'123'},{...pagoProduto,status:'pending',paidAt:null},'7',now);expect((records.get('billing_entitlements/alice') as {produtos?:Record<string,unknown>})?.produtos?.['apostila-matematica-etec']).toBeUndefined();const r=await applyBillingEvent(db,{eventId:'p1',type:'payment',resourceId:'123'},pagoProduto,'7',now);expect(r.accessGranted).toBe(true);const ent=records.get('billing_entitlements/alice') as {produtos:Record<string,{grantedAt:number}>};expect(ent.produtos['apostila-matematica-etec'].grantedAt).toBe(now);expect(records.has('subscriptions/alice')).toBe(false);expect(records.has('users/alice')).toBe(false);await applyBillingEvent(db,{eventId:'p2',type:'payment',resourceId:'123'},pagoProduto,'7',now+5000);expect((records.get('billing_entitlements/alice') as {produtos:Record<string,{grantedAt:number}>}).produtos['apostila-matematica-etec'].grantedAt).toBe(now);});
test('reembolso da apostila retira o acesso ao produto',async()=>{const {db,records}=produtoFixture();await applyBillingEvent(db,{eventId:'p1',type:'payment',resourceId:'123'},pagoProduto,'7',now);await applyBillingEvent(db,{eventId:'p2',type:'payment',resourceId:'123'},{...pagoProduto,status:'refunded'},'7',now+1000);expect((records.get('billing_entitlements/alice') as {produtos:Record<string,unknown>}).produtos['apostila-matematica-etec']).toBeUndefined();});
test('valor adulterado na compra da apostila não libera nada',async()=>{const {db,records}=produtoFixture();await expect(applyBillingEvent(db,{eventId:'bad',type:'payment',resourceId:'123'},{...pagoProduto,amountCents:1},'7',now)).rejects.toThrow();expect(records.has('billing_entitlements/alice')).toBe(false);});
test('pagamento da assinatura preserva a apostila já comprada',async()=>{const {db,records}=fixture();records.set('billing_entitlements/alice',{produtos:{'apostila-matematica-etec':{grantedAt:now,orderId:'x',paymentId:'mercadopago_9'}}});await applyBillingEvent(db,{eventId:'s1',type:'payment',resourceId:'123'},snapshot,'7',now);const ent=records.get('billing_entitlements/alice') as {produtos:Record<string,unknown>;grants:Record<string,number>};expect(ent.produtos['apostila-matematica-etec']).toBeTruthy();expect(Object.keys(ent.grants)).toHaveLength(1);});
test('pedido de produto aceita só id do catálogo, nunca preço',async()=>{const {compraSchema,produtos}=await import('@/lib/loja/produtos');const good={produto:'apostila-matematica-etec',requestId:'bfe63d80-7ba4-4b46-afc3-206a5ffce484'};expect(compraSchema.safeParse(good).success).toBe(true);for(const field of [{preco:1},{precoCentavos:1},{uid:'victim'},{produto:'outro'}])expect(compraSchema.safeParse({...good,...field}).success).toBe(false);expect(produtos['apostila-matematica-etec'].precoCentavos).toBe(1500);});
test('Pix do produto usa a descrição do catálogo',async()=>{let body:Record<string,unknown>={};const order={id:orderId,uid:'alice',email:'alice@example.invalid',plan:'produto' as const,produto:'apostila-matematica-etec' as const,descricao:'Gabaru: Apostila de Matemática ETEC (acesso vitalício)',method:'pix' as const,days:0,amountCents:1500,provider:'mercadopago' as const,status:'creating',createdAt:now};const p=new MercadoPagoProvider(config,async(_u,init)=>{body=JSON.parse(String(init?.body));return new Response(JSON.stringify({id:'123',collector_id:7,transaction_amount:15,currency_id:'BRL',point_of_interaction:{transaction_data:{qr_code:'pix',qr_code_base64:'YWJj'}}}));});await p.createCheckout(order);expect(body.description).toBe(order.descricao);expect(body.transaction_amount).toBe(15);});
test.each([1000,2500])('coleção ETEC de %i centavos concede 30 dias uma vez, reserva a posição 100 e revoga no estorno',async(amountCents)=>{
 const {db,records}=fixture();
 records.set('billing_counters/etec939',{total:99});
 records.set('billing_orders/'+orderId,{...records.get('billing_orders/'+orderId),colecao:'etec939',amountCents});
 const run=(eventId:string,status:string)=>applyBillingEvent(db,{type:'payment',resourceId:'123',eventId},{...snapshot,status,amountCents},'7',now);
 await run('one','pending');
 expect(records.has('etec939/alice')).toBe(false);
 await run('two','approved');
 await run('three','approved');
 expect(records.get('etec939/alice')).toMatchObject({position:100,until:now+30*86400000});
 expect(records.get('billing_counters/etec939')?.total).toBe(100);
 await run('four','refunded');
 expect(records.get('etec939/alice')?.until).toBe(0);
});
test('o Pix IFSP libera só o IFSP e preserva o acesso ETEC',async()=>{
 const {db,records}=fixture();
 records.set('etec939/alice',{until:now+10000});
 records.set('billing_orders/'+orderId,{...records.get('billing_orders/'+orderId),colecao:'ifsp300',amountCents:1000});
 const run=(eventId:string,status:string)=>applyBillingEvent(db,{type:'payment',resourceId:'123',eventId},{...snapshot,status,amountCents:1000},'7',now);
 await run('ifsp1','pending');
 expect(records.has('ifsp300/alice')).toBe(false);
 await run('ifsp2','approved');
 await run('ifsp3','approved');
 expect(records.get('ifsp300/alice')?.until).toBe(now+30*86400000);
 expect(records.has('billing_counters/etec939')).toBe(false);
 await run('ifsp4','refunded');
 expect(records.get('ifsp300/alice')?.until).toBe(0);
 expect(records.get('etec939/alice')?.until).toBe(now+10000);
});

test('o Pix IFSC libera só o IFSC e preserva o acesso ETEC',async()=>{
 const {db,records}=fixture();
 records.set('etec939/alice',{until:now+10000});
 records.set('billing_orders/'+orderId,{...records.get('billing_orders/'+orderId),colecao:'ifsc436',amountCents:1000});
 const run=(eventId:string,status:string)=>applyBillingEvent(db,{type:'payment',resourceId:'123',eventId},{...snapshot,status,amountCents:1000},'7',now);
 await run('ifsp1','pending');
 expect(records.has('ifsc436/alice')).toBe(false);
 await run('ifsp2','approved');
 await run('ifsp3','approved');
 expect(records.get('ifsc436/alice')?.until).toBe(now+30*86400000);
 expect(records.has('billing_counters/etec939')).toBe(false);
 await run('ifsp4','refunded');
 expect(records.get('ifsc436/alice')?.until).toBe(0);
 expect(records.get('etec939/alice')?.until).toBe(now+10000);
});

test('o Pix COLUNI libera só o COLUNI e preserva o acesso ETEC',async()=>{
 const {db,records}=fixture();
 records.set('etec939/alice',{until:now+10000});
 records.set('billing_orders/'+orderId,{...records.get('billing_orders/'+orderId),colecao:'coluni582',amountCents:1000});
 const run=(eventId:string,status:string)=>applyBillingEvent(db,{type:'payment',resourceId:'123',eventId},{...snapshot,status,amountCents:1000},'7',now);
 await run('ifsp1','pending');
 expect(records.has('coluni582/alice')).toBe(false);
 await run('ifsp2','approved');
 await run('ifsp3','approved');
 expect(records.get('coluni582/alice')?.until).toBe(now+30*86400000);
 expect(records.has('billing_counters/etec939')).toBe(false);
 await run('ifsp4','refunded');
 expect(records.get('coluni582/alice')?.until).toBe(0);
 expect(records.get('etec939/alice')?.until).toBe(now+10000);
});

test('o Pix EMBRAER libera só o EMBRAER e preserva o acesso ETEC',async()=>{
 const {db,records}=fixture();
 records.set('etec939/alice',{until:now+10000});
 records.set('billing_orders/'+orderId,{...records.get('billing_orders/'+orderId),colecao:'embraer580',amountCents:1000});
 const run=(eventId:string,status:string)=>applyBillingEvent(db,{type:'payment',resourceId:'123',eventId},{...snapshot,status,amountCents:1000},'7',now);
 await run('ifsp1','pending');
 expect(records.has('embraer580/alice')).toBe(false);
 await run('ifsp2','approved');
 await run('ifsp3','approved');
 expect(records.get('embraer580/alice')?.until).toBe(now+30*86400000);
 expect(records.has('billing_counters/etec939')).toBe(false);
 await run('ifsp4','refunded');
 expect(records.get('embraer580/alice')?.until).toBe(0);
 expect(records.get('etec939/alice')?.until).toBe(now+10000);
});

import {summarize} from '@/lib/funil';
test('treino, pedido, webhook repetido, confirmação e estorno',async()=>{
 const {db,records}=fixture();
 const session=crypto.randomUUID();
 const key='billing_orders/'+orderId;
 records.set(key,{...records.get(key),createdAt:now-100,status:'pending',colecao:'etec939',amountCents:1000,funnelId:session});
 const report=()=>summarize([{product:'etec939',session,treino:now-200}],[records.get(key)!],'etec939');
 const event={eventId:'teste1',type:'payment' as const,resourceId:'123'};
 const pix={...snapshot,amountCents:1000};
 expect(report().paid).toBe(0);
 await applyBillingEvent(db,event,pix,'7',now);
 await applyBillingEvent(db,{...event,eventId:'teste2'},pix,'7',now);
 expect(report()).toMatchObject({paid:1,cents:1000,converted:1});
 await applyBillingEvent(db,{...event,eventId:'teste3'},{...pix,status:'refunded'},'7',now);
 expect(report()).toMatchObject({paid:0,cents:0,converted:0,reversed:1});
});
