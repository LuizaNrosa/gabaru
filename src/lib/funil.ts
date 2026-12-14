export const products = ['etec939','ifsp300','ifsc436','coluni582','embraer580','apostila-matematica-etec'] as const;
export type Product = typeof products[number];
export const stages = ['visita','treino','resultado','interesse','login','autenticado','checkout','exibido','copiado','erro'] as const;
export type Stage = typeof stages[number];
export function validSession(value:unknown): value is string {
  return typeof value==='string' && /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(value);
}
export function attribution(req:Request){
  const funnelId=req.headers.get('x-gabaru-funil');
  return validSession(funnelId)?{funnelId}:{};
}
type Row=Record<string,unknown>;
export function summarize(events:Row[], orders:Row[], product:Product){
  const firstTraining=new Map<string,number>();
  const sessions=new Map<string,Set<string>>();
  for(const event of events){
    if(event.product!==product || !validSession(event.session))continue;
    if(typeof event.treino==='number')firstTraining.set(event.session,Math.min(event.treino,firstTraining.get(event.session)??Infinity));
    const set=sessions.get(event.session)??new Set<string>();
    for(const stage of stages)if(Object.hasOwn(event,stage))set.add(stage);
    sessions.set(event.session,set);
  }
  const totals=stages.map(stage=>[stage,[...sessions.values()].filter(s=>s.has(stage)).length] as const);
  const buyers=new Set<string>();
  let issued=0, paid=0, reversed=0, cents=0, pending=0, started=0, failed=0;
  for(const order of orders){
    if(order.method!=='pix'||(order.colecao??order.produto)!==product)continue;
    started++;
    if(order.resourceId)issued++;
    if(['pending','in_process'].includes(String(order.status)))pending++;
    if(['rejected','cancelled'].includes(String(order.status)))failed++;
    if(order.status==='refunded'||order.status==='charged_back'){reversed++;continue;}
    if(order.status!=='approved'||!order.resourceId||!Number.isSafeInteger(order.amountCents)||Number(order.amountCents)<=0)continue;
    paid++;
    cents+=Number(order.amountCents);
    if(validSession(order.funnelId)&&Number(order.createdAt)>=(firstTraining.get(order.funnelId)??Infinity)) buyers.add(order.funnelId);
  }
  const trained=[...sessions].filter(([,s])=>s.has('treino'));
  const converted=trained.filter(([id])=>buyers.has(id)).length;
  return {totals,started,issued,pending,failed,paid,reversed,cents,converted,trained:trained.length};
}
