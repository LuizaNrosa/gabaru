import {NextRequest,NextResponse} from 'next/server';
import {createHash} from 'node:crypto';
import {RateBucket} from '@/lib/security/bucket';
import {readLimitedText} from '@/lib/security/input';

// O proxy corre como Edge Function (Netlify) e não pode importar
// firebase-admin, env.mjs (getServerEnv referencia segredos do servidor
// como FIREBASE_ADMIN_PRIVATE_KEY e falha no Secrets Scanner da Netlify)
// nem qualquer módulo só de Node (como @/lib/seguranca, que importa env.mjs):
// o empacotador de Edge Functions arrastaria esses imports e o deploy falharia.
// O rate limit aqui é em memória, por instância. Limites globais
// persistentes pertencem às rotas de API, que correm em Node.
const buckets=new RateBucket();
function limitar(chave:string,max:number,janelaMs:number,cost=1){return buckets.consume(chave,max,janelaMs,cost);}
function clientIp(req:NextRequest){
 if(process.env.VERCEL==='1')return req.headers.get('x-vercel-forwarded-for')??'unknown';
 return req.headers.get('x-nf-client-connection-ip')??req.headers.get('x-forwarded-for')??'shared';
}
export async function proxy(req:NextRequest){
 const path=req.nextUrl.pathname;if(!path.startsWith('/api/'))return NextResponse.next();
 if(path==='/api/stripe/webhook'&&!req.headers.get('stripe-signature'))return NextResponse.json({error:'Assinatura exigida.'},{status:400});
 const raw=clientIp(req);
 const ip=createHash('sha256').update(raw.split(',')[0].trim()).digest('hex').slice(0,32),key=ip+':'+path,max=path==='/api/stripe/webhook'?600:120;
 const requested=Number(req.nextUrl.searchParams.get('limit')??30),cost=path==='/api/v1/questions'?(Number.isInteger(requested)&&requested>=1&&requested<=90?requested:1):0;
 if(!limitar(key,max,60000))return NextResponse.json({error:'Limite atingido. Tente novamente em um minuto.'},{status:429,headers:{'Retry-After':'60'}});
 if(cost&&!limitar('download:'+ip,1000,86400000,cost))return NextResponse.json({error:'Cota diária de questões atingida. Retome amanhã.'},{status:429,headers:{'Retry-After':'86400'}});
 if(!['GET','HEAD','OPTIONS'].includes(req.method))try{await readLimitedText(req.clone(),path==='/api/stripe/webhook'?1048576:32768);}catch{return NextResponse.json({error:'Corpo excede o limite.'},{status:413});}
 return NextResponse.next();
}
export const config={matcher:'/api/:path*'};
