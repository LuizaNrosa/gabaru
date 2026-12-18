'use client';
import {record} from '@/lib/funil-cliente';
import {useState} from 'react';

export function Simulado({answerUrl}:{answerUrl:string}){
 const [answers,setAnswers]=useState<string[]>(Array(50).fill(''));
 const [result,setResult]=useState<{correct:string[];score:number}|null>(null);
 const [loading,setLoading]=useState(false);
 const [error,setError]=useState('');
 const answered=answers.filter(Boolean).length;
 async function conferir(){
  setLoading(true);setError('');
  try{
   const response=await fetch('/api/etec/corrigir',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({answers})});
   if(!response.ok)throw new Error('correcao');
   setResult(await response.json());record('etec939','resultado');
  }catch{setError('Não foi possível conferir agora. Tente novamente.');}
  finally{setLoading(false);}
 }
 return <section className="colecao-treino" aria-labelledby="treino-titulo">
  <div className="colecao-treino-cab"><div><p className="gb-eyebrow">ETEC · 2026/2</p><h2 id="treino-titulo">Marque suas respostas</h2></div><p aria-live="polite">{answered} de 50 respondidas</p></div>
  <p>Marque pelo menos uma resposta. Quando terminar, use o botão no fim da folha para conferir o gabarito.</p>
  <div className="colecao-lista">{answers.map((selected,i)=><fieldset disabled={loading||!!result} key={i} className="colecao-questao"><legend>Questão {i+1}</legend><div className="colecao-alternativas">{['A','B','C','D','E'].map(letter=><label key={letter} className={selected===letter?'selecionada':''}><input type="radio" name={'questao-'+i} value={letter} checked={selected===letter} onChange={()=>{if(!answered)record('etec939','treino');setAnswers(current=>current.map((value,index)=>index===i?letter:value));setResult(null);}}/><span>{letter}</span></label>)}</div>{result&&<p className="colecao-feedback">{selected?(selected===result.correct.at(i)?'Acertou!':'Sua resposta: '+selected+'.'):'Não respondida.'} Gabarito: <strong>{result.correct.at(i)}</strong></p>}</fieldset>)}</div>
  {error&&<p role="alert">{error}</p>}
  {!result?<button type="button" className="colecao-botao" onClick={conferir} disabled={loading||!answered}>{loading?'Conferindo…':'Terminei · conferir gabarito'}</button>:<div className="colecao-resultado" role="status"><h3>Seu resultado</h3><p><strong>{result.score} {result.score===1?'acerto':'acertos'}</strong> em {answered} {answered===1?'resposta marcada':'respostas marcadas'}. Você pode revisar suas escolhas acima.</p><a href={answerUrl} target="_blank" rel="noopener noreferrer">Consultar o gabarito oficial ↗</a><p><a onClick={()=>record('etec939','interesse')} href="#indice939" >Revisar por matéria · conhecer o caderno</a></p><p><button type="button" onClick={()=>setResult(null)}>Ocultar gabarito e revisar</button></p></div>}
 </section>
}
