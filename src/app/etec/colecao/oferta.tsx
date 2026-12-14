'use client';
import {useState,useEffect,useCallback} from 'react';
import {record,funnelHeaders} from '@/lib/funil-cliente';
import {trackAnalytics} from '@/lib/analytics';
import Link from 'next/link';
import {useAuth} from '@/context/auth-context';
import type {CheckoutResult} from '@/lib/billing/types';
export function Oferta({ifsp=false,ifsc=false,embraer=false,coluni=false}:{embraer?:boolean;coluni?:boolean;ifsp?:boolean;ifsc?:boolean}){const {user}=useAuth();return <Pedido embraer={embraer} coluni={coluni} ifsc={ifsc} ifsp={ifsp} key={user?.uid??"visitante"}/>;}
function Pedido({ifsp,ifsc,embraer,coluni}:{embraer:boolean;coluni:boolean;ifsp:boolean;ifsc:boolean}){
 const product=embraer?'embraer580':coluni?'coluni582':ifsc?'ifsc436':ifsp?'ifsp300':'etec939';
 const api=embraer?'/api/embraer/caderno':coluni?'/api/coluni/caderno':ifsc?'/api/ifsc/caderno':ifsp?'/api/ifsp/caderno':'/api/etec/caderno';
 const path=embraer?'/embraer/colecao':coluni?'/coluni/colecao':ifsc?'/ifsc/colecao':ifsp?'/ifsp/colecao':'/etec/colecao';
 const {user,loading}=useAuth();
 const [data,set]=useState<{until?:number;bonus?:boolean;pix?:CheckoutResult}>({});
 const [busy,wait]=useState(true),[msg,say]=useState('');
 useEffect(()=>{
  const visit=()=>{record(product,'visita');if(user)record(product,'autenticado');};
  visit();window.addEventListener('gabaru:analytics-choice',visit);
  return()=>window.removeEventListener('gabaru:analytics-choice',visit);
 },[product,user]);
 const check=useCallback(async(buy=false)=>{
  if(!user)return;
  if(buy)record(product,'checkout');
  if(buy)trackAnalytics('begin_checkout',{plano:embraer?'embraer580':coluni?'coluni582':ifsc?'ifsc436':ifsp?'ifsp300':'etec939',value:10,currency:'BRL'});
  wait(true);say('');
  try{
   const r=await fetch(api+(buy?'?acao=comprar':''),{method:'POST',headers:{...(buy?funnelHeaders():{}),Authorization:'Bearer '+await user.getIdToken()}});
   if(!r.ok)throw Error();
   const status=await r.json();if(status.pix)record(product,'exibido');set(status.until && status.until<=Date.now()?{}:status);
  }catch{if(buy)record(product,'erro');say('Não conseguimos consultar o pedido. Se já pagou, não pague de novo. Tente conferir em instantes.');}
  finally{wait(false);}
 },[user,api,product,ifsp,ifsc,embraer,coluni]);
 useEffect(()=>{const timer=setTimeout(()=>void check(),0);return()=>clearTimeout(timer);},[check]);
 useEffect(()=>{if(!data.pix||busy)return;const t=setTimeout(()=>void check(),20000);return()=>clearTimeout(t);},[data,busy,msg,check]);
 if(loading)return <p>Conferindo seu acesso…</p>;
 if(embraer&&!user)return <Link className="colecao-botao" onClick={()=>record(product,'login')} href={'/login?next='+path}>Entrar para baixar</Link>;
 if(!user)return <><Link className="colecao-botao" onClick={()=>record(product,'login')} href={'/login?next='+path}>Entrar para comprar ou baixar</Link><Link className="nova-conta" onClick={()=>record(product,'login')} href={'/cadastro?next='+path}>Criar minha conta</Link></>;
 if(data.until)return <div><a className="colecao-botao" download href={api}>Baixar meu caderno · PDF de {embraer?'62':coluni?'26':ifsc?'111':ifsp?'63':'153'} MB</a><p>Acesso até {new Date(data.until).toLocaleDateString('pt-BR')}.</p>{data.bonus&&<p>Você está entre os 100 primeiros! O curso em vídeo está reservado para 2027.</p>}</div>;
 if(embraer)return <div><button className="colecao-botao" disabled={busy} onClick={()=>void check(false)}>{busy?'Consultando…':'Conferir compra anterior'}</button><p role="status">{msg}</p></div>;
 return <div>{data.pix&&<>
 {/* eslint-disable-next-line @next/next/no-img-element */}
 <img width="220" height="220" alt="QR Code Pix" src={'data:image/png;base64,'+data.pix.qrCodeBase64}/>
 <label>Pix Copia e Cola<textarea style={{width:'100%'}} readOnly onFocus={e=>e.target.select()} value={data.pix.qrCode}/></label>
 <button onClick={()=>navigator.clipboard.writeText(data.pix?.qrCode??'').then(()=>{record(product,'copiado');say('Código copiado.');}).catch(()=>say('Selecione e copie o código acima.'))}>Copiar Pix</button>
 <p>Depois de pagar, confira a liberação aqui. Não repita o pagamento.</p></>}
 <button className="colecao-botao" disabled={busy} onClick={()=>void check(!data.pix&&!msg)}>{busy?'Consultando…':data.pix||msg?'Conferir pagamento':'Gerar Pix de R$ 10'}</button><p role="status">{msg}</p>{(msg||data.pix)&&<aside className="ajuda939">Problema com o Pix? Se já pagou, não faça outro pagamento. <a href="https://wa.me/5511981803906?text=Oi%2C%20Luiza%21%20Preciso%20de%20ajuda%20com%20o%20Pix%20do%20caderno." target="_blank" rel="noopener noreferrer">Pedir ajuda à Luiza pelo WhatsApp</a></aside>}</div>
}



