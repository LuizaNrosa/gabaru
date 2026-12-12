'use client';
import {useState,useEffect,useCallback} from 'react';
import {trackAnalytics} from '@/lib/analytics';
import Link from 'next/link';
import {useAuth} from '@/context/auth-context';
import type {CheckoutResult} from '@/lib/billing/types';
export function Oferta(){const {user}=useAuth();return <Pedido key={user?.uid??"visitante"}/>;}
function Pedido(){
 const {user,loading}=useAuth();
 const [data,set]=useState<{until?:number;bonus?:boolean;pix?:CheckoutResult}>({});
 const [busy,wait]=useState(true),[msg,say]=useState('');
 const check=useCallback(async(buy=false)=>{
  if(!user)return;
  if(buy)trackAnalytics('begin_checkout',{plano:'etec939',value:25,currency:'BRL'});
  wait(true);say('');
  try{
   const r=await fetch('/api/etec/caderno'+(buy?'?acao=comprar':''),{method:'POST',headers:{Authorization:'Bearer '+await user.getIdToken()}});
   if(!r.ok)throw Error();
   const status=await r.json();set(status.until && status.until<=Date.now()?{}:status);
  }catch{say('Não conseguimos consultar o pedido. Se já pagou, não pague de novo. Tente conferir em instantes.');}
  finally{wait(false);}
 },[user]);
 useEffect(()=>{const timer=setTimeout(()=>void check(),0);return()=>clearTimeout(timer);},[check]);
 useEffect(()=>{if(!data.pix||busy)return;const t=setTimeout(()=>void check(),20000);return()=>clearTimeout(t);},[data,busy,msg,check]);
 if(loading)return <p>Conferindo seu acesso…</p>;
 if(!user)return <><Link className="colecao-botao" href="/login?next=/etec/colecao">Entrar para comprar ou baixar</Link><Link className="nova-conta" href="/cadastro?next=/etec/colecao">Criar minha conta</Link></>;
 if(data.until)return <div><a className="colecao-botao" download href="/api/etec/caderno">Baixar meu caderno · PDF de 153 MB</a><p>Acesso até {new Date(data.until).toLocaleDateString('pt-BR')}.</p>{data.bonus&&<p>Você está entre os 100 primeiros! O curso em vídeo está reservado para 2027.</p>}</div>;
 return <div>{data.pix&&<>
 {/* eslint-disable-next-line @next/next/no-img-element */}
 <img width="220" height="220" alt="QR Code Pix" src={'data:image/png;base64,'+data.pix.qrCodeBase64}/>
 <label>Pix Copia e Cola<textarea style={{width:'100%'}} readOnly onFocus={e=>e.target.select()} value={data.pix.qrCode}/></label>
 <button onClick={()=>navigator.clipboard.writeText(data.pix?.qrCode??'').then(()=>say('Código copiado.')).catch(()=>say('Selecione e copie o código acima.'))}>Copiar Pix</button>
 <p>Depois de pagar, confira a liberação aqui. Não repita o pagamento.</p></>}
 <button className="colecao-botao" disabled={busy} onClick={()=>void check(!data.pix&&!msg)}>{busy?'Consultando…':data.pix||msg?'Conferir pagamento':'Gerar Pix de R$ 25'}</button><p role="status">{msg}</p>{(msg||data.pix)&&<aside className="ajuda939">Problema com o Pix? Se já pagou, não faça outro pagamento. <a href="https://wa.me/5511981803906?text=Oi%2C%20Luiza%21%20Preciso%20de%20ajuda%20com%20o%20Pix%20do%20caderno%20ETEC." target="_blank" rel="noopener noreferrer">Pedir ajuda à Luiza pelo WhatsApp</a></aside>}</div>
}



