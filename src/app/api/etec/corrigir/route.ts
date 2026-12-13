import {NextResponse} from 'next/server';
import {z} from 'zod';
import {ETEC_2026_2} from '@/data/etec-2026-2';

const schema=z.object({answers:z.array(z.enum(['A','B','C','D','E',''])).length(50).refine(items=>items.some(Boolean))}).strict();
export async function POST(request:Request){
 try{
  const text=await request.text();
  if(text.length>1024)return NextResponse.json({error:'Respostas inválidas.'},{status:400});
  const {answers}=schema.parse(JSON.parse(text));
  const correct=Array.from(ETEC_2026_2.answerKey);
  return NextResponse.json({correct,score:answers.reduce((sum,answer,i)=>sum+Number(Boolean(answer)&&answer===correct.at(i)),0)},{headers:{'Cache-Control':'no-store'}});
 }catch{return NextResponse.json({error:'Não foi possível conferir suas respostas.'},{status:400});}
}

