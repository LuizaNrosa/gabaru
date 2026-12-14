import {cookies} from 'next/headers';
import {notFound} from 'next/navigation';
import {getAdminApp,verifySessionCookie} from '@/lib/firebase/admin';
import {getServerEnv} from '../../../env.mjs';
import {products,stages,summarize,type Stage} from '@/lib/funil';
export const dynamic='force-dynamic';
export const metadata={title:'Funil de vendas',robots:{index:false,follow:false}};

const labels:Record<Stage,string>={
 visita:'Página do produto',treino:'Primeira resposta',resultado:'Gabarito conferido',interesse:'Do resultado ao caderno',
 login:'Clique em entrar ou cadastrar',autenticado:'Produto com sessão autenticada',checkout:'Clique para gerar Pix',
 exibido:'Pix exibido',copiado:'Pix copiado pelo botão',erro:'Erro ao solicitar Pix'
};
type Fields=Record<string,{integerValue?:string;stringValue?:string;booleanValue?:boolean}>;
async function read(token:string,collection:string,fields:string[],field:string,start:number){
 const project=getServerEnv().FIREBASE_ADMIN_PROJECT_ID;
 const response=await fetch('https://firestore.googleapis.com/v1/projects/'+project+'/databases/(default)/documents:runQuery',{
  method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},cache:'no-store',
  body:JSON.stringify({structuredQuery:{from:[{collectionId:collection}],select:{fields:fields.map(fieldPath=>({fieldPath}))},
   where:{fieldFilter:{field:{fieldPath:field},op:'GREATER_THAN_OR_EQUAL',value:{integerValue:String(start)}}},limit:5001}}),
  signal:AbortSignal.timeout(12000)
 });
 if(!response.ok)throw Error('report-unavailable');
 const data=await response.json() as {document?:{fields:Fields};error?:unknown}[];
 if(data.length>5000||data.some(x=>x.error))throw Error('report-incomplete');
 return data.flatMap(({document})=>document?[Object.fromEntries(Object.entries(document.fields).map(([k,v])=>
  [k,v.stringValue??v.booleanValue??Number(v.integerValue)]))]:[]);
}
export default async function Page({searchParams}:{searchParams:Promise<{dias?:string}>}){
 const cookie=(await cookies()).get('__session')?.value;
 const user=cookie?await verifySessionCookie(cookie):null;
 if(!user?.email_verified||user.email?.toLowerCase()!=='meugabaru@gmail.com')notFound();
 const days=({1:1,7:7,30:30} as Record<number,number>)[Number((await searchParams).dias)]??7;
 const result=await loadReport(days).catch(()=>null);
 if(!result){
   console.error('funnel_report_unavailable');
   return <main id="conteudo-principal">Não foi possível carregar o relatório completo. Tente novamente ou escolha <a href="?dias=1">somente hoje</a>.</main>;
 }
 const {day,events,orders}=result;
  const money=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'});
  return <main id="conteudo-principal" className="gb-container py-10">
    <h1 className="gb-page-title">Do treino ao Pix</h1>
    <nav aria-label="Período" className="my-5 flex gap-5">{[1,7,30].map(n=><a key={n} className="underline" aria-current={days===n?'page':undefined} href={'?dias='+n}>{n===1?'Hoje':n+' dias'}</a>)}</nav>
    <p>Desde {new Date(day*86400000).toLocaleDateString('pt-BR',{timeZone:'UTC'})}, à meia-noite UTC. Pedidos criados no período, pelo estado atual. Valor bruto aprovado, sem descontar tarifas.</p>
    <p className="my-4">A navegação conta abas com consentimento, uma vez por etapa e produto. As etapas podem ser puladas. Os pedidos incluem também compras sem medição. A conversão do treino considera pagamentos vinculados à mesma aba e ao mesmo produto.</p>
    <div className="grid gap-6 md:grid-cols-2">{products.map(product=>{
      const x=summarize(events,orders,product);
      return <section key={product} className="rounded-xl border p-5">
        <h2 className="text-xl font-bold">{product.toUpperCase()}</h2>
        <p className="my-3 font-bold">{x.paid} aprovados · {money.format(x.cents/100)}</p>
        <p>{x.started} pedidos · {x.issued} Pix gerados · {x.pending} pendentes · {x.failed} recusados ou cancelados · {x.reversed} estornos ou contestações</p>
        <dl className="my-4">{x.totals.map(([key,n])=><div key={key} className="flex justify-between gap-2 border-b py-2"><dt>{Reflect.get(labels,key)}</dt><dd>{n}</dd></div>)}</dl>
        {product==='etec939'&&<p>Treino com compra vinculada · {x.trained?x.converted+' de '+x.trained+' ('+(100*x.converted/x.trained).toFixed(1)+'%)':'sem amostra'}</p>}
      </section>;
    })}</div>
  </main>;
}
async function loadReport(days:number){
 const day=Math.floor(Date.now()/86400000)-days+1;

  const token=(await getAdminApp().options.credential?.getAccessToken())?.access_token;
  if(!token)throw Error();
  const [events,orders]=await Promise.all([
   read(token,'funnel_sessions',['session','product',...stages],'day',day),
   read(token,'billing_orders',['createdAt','method','colecao','produto','status','amountCents','resourceId','funnelId'],'createdAt',day*86400000)
  ]);
 return {day,events,orders};
}
