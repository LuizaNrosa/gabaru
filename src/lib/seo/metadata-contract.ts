/** Bounds apply to emitted metadata, including the brand suffix, never to visible headings. */
const compact=(value:string)=>value.replace(/\s+/g,' ').trim();
// Words that cannot end a truncated title or sentence ("vestibulares e", "começar seu").
const DANGLING=/\s+(?:e|ou|de|do|da|dos|das|em|no|na|nos|nas|a|o|as|os|ao|aos|à|às|um|uma|seu|sua|seus|suas|para|por|com|sem|que)$/i;
function fit(value:string,max:number){if(value.length<=max)return value;let cut=value.slice(0,max).replace(/\s+\S*$/,'');let prev='';while(prev!==cut){prev=cut;cut=cut.replace(/[\s:;,—–|.]+$/,'').replace(DANGLING,'');}return cut;}
export function seoTitle(value:string){let base=compact(value).replace(/\s*[·|]\s*gabaru$/i,'');if(base.length<21)base+=': provas e estudo';if(base.length<21)base+=' no Brasil';return fit(base,51)+' · GABARU';}
export function seoDescription(value:string){let text=compact(value);const additions=[' Consulte fontes e questões no Gabaru.',' Organize sua preparação e pratique com os recursos de estudo disponíveis na plataforma.'];for(const addition of additions)if(text.length<120)text+=addition;return text.length>160?fit(text,159).replace(/[.!?]+$/,'')+'.':text;}
