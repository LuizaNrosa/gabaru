// © 2026 Luiza Nascimento Rosa e Felipe Nascimento Rosa. Todos os direitos reservados.
"use client";

import { useEffect, useState } from "react";

/**
 * Folha de respostas para treino nos exames cujas questões ainda não têm
 * correção automática (FUVEST, Unesp e Unicamp hoje). O aluno marca as
 * alternativas enquanto lê o caderno no leitor integrado — no site — e,
 * no fim, confere com o gabarito oficial ao lado.
 *
 * As marcações ficam no localStorage, por exame e por documento, então
 * recarregar a página não perde a sessão de treino.
 */
const LETRAS = ["A", "B", "C", "D", "E"] as const;
const quantidade = (n: number, singular: string, plural: string) => `${n} ${n === 1 ? singular : plural}`;

export function FolhaDeRespostas({
  id,
  titulo,
  sugeridas = 90,
  gabarito: gabaritoInicial,
  correcaoUrl,
  anuladas = [],
  compacto = false,
  alternativas = LETRAS,
}: {
  /** Chave única da sessão (ex.: "fuvest-2026-fase1"). */
  id: string;
  titulo: string;
  /** Quantidade de questões sugerida pela prova deste documento. */
  sugeridas?: number;
  gabarito?: string[];
  correcaoUrl?: string;
  anuladas?: readonly number[];
  compacto?: boolean;
  alternativas?: readonly string[];
}) {
  const opcoes = Array.from(new Set([sugeridas, 50, 90, 120, 180])).sort(
    (a, b) => a - b,
  );
  const [gabaritoRemoto, setGabaritoRemoto] = useState<string[]>();
  const [corrigindo, setCorrigindo] = useState(false);
  const [erro, setErro] = useState("");
  const gabarito = gabaritoInicial ?? gabaritoRemoto;
  const automatico = !!(gabaritoInicial || correcaoUrl);
  const anulada = (n: number) => anuladas.includes(n) || gabaritoInicial?.[n - 1] === "*";
  const [total, setTotal] = useState(sugeridas);
  const [respostas, setRespostas] = useState<Record<number, string>>({});
  const [questaoAtual, setQuestaoAtual] = useState(1);
  const [finalizado, setFinalizado] = useState(false);
  const [carregado, setCarregado] = useState(false);
  // 4.1.3 (mensagens de status): o resultado da cópia é anunciado por
  // região de status, não apenas pela mudança silenciosa do botão.
  const [copiado, setCopiado] = useState<"ok" | "falha" | null>(null);

  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
    if (cancelled) return;
    setCarregado(false);
    try {
      const salvo = localStorage.getItem(`gabaru:folha:${id}`);
      if (salvo) {
        const dados = JSON.parse(salvo) as {
          total?: number;
          respostas?: Record<number, string>;
          finalizado?: boolean;
          questaoAtual?: number;
          gabaritoRemoto?: string[];
        };
        if (dados.total && !automatico) setTotal(dados.total);
        if (dados.respostas) setRespostas(dados.respostas);
        if (correcaoUrl && dados.gabaritoRemoto?.length === sugeridas) setGabaritoRemoto(dados.gabaritoRemoto);
        if ((!correcaoUrl || dados.gabaritoRemoto?.length === sugeridas) && dados.finalizado && Object.values(dados.respostas ?? {}).every(letra => alternativas.includes(letra))) setFinalizado(true);
        if (dados.questaoAtual && dados.questaoAtual >= 1 && dados.questaoAtual <= sugeridas) setQuestaoAtual(dados.questaoAtual);
      }
    } catch {
      /* sem localStorage: sessão temporária */
    }
    setCarregado(true);
    });
    return () => { cancelled = true; };
  }, [id, automatico, correcaoUrl, sugeridas, alternativas]);

  useEffect(() => {
    if (!carregado) return;
    try {
      localStorage.setItem(
        `gabaru:folha:${id}`,
        JSON.stringify({ total, respostas, finalizado, questaoAtual, gabaritoRemoto }),
      );
    } catch {
      /* modo privado: apenas não persistir */
    }
  }, [id, total, respostas, finalizado, questaoAtual, carregado, gabaritoRemoto]);

  async function corrigir() {
    if (!correcaoUrl) {
      setFinalizado(true);
      return;
    }
    setCorrigindo(true);
    setErro("");
    try {
      const response = await fetch(correcaoUrl, {method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({id, respostas})});
      const data = await response.json() as {gabarito?: string[]};
      if (!response.ok || data.gabarito?.length !== sugeridas) throw new Error("Correção indisponível");
      setGabaritoRemoto(data.gabarito);
      setFinalizado(true);
    } catch {
      setErro("Não foi possível corrigir agora. Suas respostas foram mantidas.");
    } finally {
      setCorrigindo(false);
    }
  }

  const invalidas = Object.entries(respostas).filter(([, letra]) => !alternativas.includes(letra)).map(([n]) => Number(n));
  const respondidas = Object.keys(respostas).length;
  const lista = Object.entries(respostas)
    .sort((a, b) => Number(a[0]) - Number(b[0]))
    .map(([n, l]) => `${n}-${l}`)
    .join(" ");

  return (
    <section
      className={compacto ? "rounded-lg border border-n2 bg-white p-4" : "mt-10 rounded-lg border-2 border-dashed border-n3 p-6 sm:p-8"}
      aria-label="Folha de respostas do treino"
    >
      <p className="gb-eyebrow">TREINE AQUI · FOLHA DE RESPOSTAS</p>
      <h2 className={compacto ? "mt-2 text-xl font-bold" : "gb-section-title mt-3"}>
        Marque as suas respostas em {titulo}
      </h2>
      <p className="mt-3 text-sm leading-relaxed text-n5">
        Leia o caderno no leitor acima e marque as alternativas aqui — você
        não precisa sair do Gabaru. {automatico ? "Correção automática pelo gabarito oficial conferido." : "Conferência manual: compare suas marcações com o gabarito oficial da mesma prova e versão."} As respostas ficam salvas neste navegador.
      </p>

      <label className="mt-5 flex flex-wrap items-center gap-3 text-sm font-semibold">
        Número de questões
        <select disabled={automatico}
          className="min-h-12 rounded border border-n4 bg-white px-3"
          value={total}
          onChange={(e) => setTotal(Number(e.currentTarget.value))}
        >
          {opcoes.map((n) => (
            <option key={n} value={n}>
              {n} questões
            </option>
          ))}
        </select>
      </label>

      <p className="mt-5" role="status">
        <strong>{respondidas}</strong> de {total} respondidas
      </p>

      {invalidas.length > 0 && <p className="gb-notice mt-3" role="alert">Revise as marcações fora das alternativas desta prova: {invalidas.join(", ")}. Selecione uma alternativa válida antes de corrigir.</p>}
      {compacto && <p className="mt-3 text-sm text-n5">Selecione o mesmo número da questão que está lendo no caderno.</p>}
      {compacto && <label className="mt-4 flex items-center gap-3 font-semibold">Questão
        <select className="min-h-12 rounded border border-n4 bg-white px-3" value={questaoAtual} onChange={e => setQuestaoAtual(Number(e.currentTarget.value))}>
          {Array.from({length: total}, (_,i) => <option value={i+1} key={i+1}>{i+1}{anulada(i+1) ? " · anulada" : respostas[i+1] ? " · respondida" : ""}</option>)}
        </select> de {total}</label>}
      {compacto && anulada(questaoAtual) && <div className="gb-notice mt-3 flex flex-wrap items-center gap-3" role="status"><span className="gb-stamp gb-stamp-sm">Questão anulada</span><span>No gabarito oficial; não entra nos acertos, erros ou questões em branco.</span></div>}
      <ol className={compacto ? "mt-4 grid gap-2" : "mt-4 grid gap-2 sm:grid-cols-2"}>
        {(compacto ? [questaoAtual] : Array.from({ length: total }, (_, i) => i + 1)).map((n) => (
          <li
            key={n}
            className={`flex flex-wrap items-center justify-between gap-3 rounded border p-2 ${
              respostas[n] ? "border-n3 bg-[#f2cdb4]" : "border-n2 bg-white/70"
            }`}
          >
            <span className="w-10 shrink-0 text-center font-mono text-xs font-bold text-n5">
              {String(n).padStart(2, "0")}
              {!compacto && anulada(n) && <span className="gb-stamp gb-stamp-sm mt-2">Anulada</span>}
            </span>
            <div className="flex gap-1.5" role="group" aria-label={`Questão ${n}`}>
              {alternativas.map((l) => (
                <label key={l} className="cursor-pointer">
                  <input
                    type="radio"
                    name={`folha-${id}-q${n}`}
                    className="peer sr-only"
                    checked={respostas[n] === l}
                    disabled={finalizado || corrigindo || anulada(n)}
                    onChange={() =>
                      setRespostas((atuais) => {
                        const prox = { ...atuais };
                        if (prox[n] === l) delete prox[n];
                        else prox[n] = l;
                        return prox;
                      })
                    }
                  />
                  <span
                    className={`grid size-11 place-items-center rounded-full border font-mono text-sm font-bold transition ${
                      respostas[n] === l
                        ? "border-ink bg-ink text-white"
                        : "border-n2 bg-paper text-ink hover:border-ink"
                    } peer-focus-visible:ring-2 peer-focus-visible:ring-anil`}
                  >
                    {l}
                  </span>
                  <span className="sr-only">Questão {n}, alternativa {l}</span>
                </label>
              ))}
            </div>
          </li>
        ))}
      </ol>

      {compacto && <div className="mt-4 flex flex-wrap gap-2"><button type="button" disabled={questaoAtual === 1} className="min-h-12 rounded border border-n2 px-3" onClick={()=>setQuestaoAtual(questaoAtual-1)}>← Anterior</button><button type="button" disabled={questaoAtual === total} className="min-h-12 rounded border border-n2 px-3" onClick={()=>setQuestaoAtual(questaoAtual+1)}>Próxima →</button></div>}
      {automatico && !finalizado && <button type="button" className="gb-button mt-6" disabled={invalidas.length > 0 || corrigindo || (!!correcaoUrl && !respondidas)} onClick={corrigir}>{corrigindo?"Corrigindo…":"Corrigir prova →"}</button>}
      {erro && <p className="gb-notice mt-3" role="alert">{erro}</p>}
      {gabarito && finalizado && <div className="gb-notice mt-6" role="status"><h3 className="font-bold">Resultado da prova</h3><p>{quantidade(gabarito.filter((g,i)=>g !== "*" && !!respostas[i+1] && g.includes(respostas[i+1])).length,"acerto","acertos")} · {quantidade(gabarito.filter((g,i)=>g !== "*" && respostas[i+1] && !g.includes(respostas[i+1])).length,"erro","erros")} · {gabarito.filter((g,i)=>g !== "*" && !respostas[i+1]).length} em branco · {quantidade(gabarito.filter(g=>g === "*").length,"anulada","anuladas")}.</p><details className="mt-3"><summary>Revisar respostas e gabarito</summary><ol className="mt-3 grid gap-2 sm:grid-cols-2">{gabarito.map((g,i)=><li key={i}>Questão {i+1}: sua resposta {respostas[i+1] ?? "—"} · gabarito <strong>{g === "*" ? "Anulada" : g.split("").join(" ou ")}</strong></li>)}</ol></details><button type="button" className="gb-text-link mt-4" onClick={()=>{setFinalizado(false);setGabaritoRemoto(undefined);}}>Voltar às respostas</button></div>}
      <div className="mt-6 flex flex-wrap gap-3">
        <button
          type="button"
          className="min-h-12 rounded border border-n2 bg-white px-4 font-semibold"
          disabled={corrigindo}
          onClick={() => {
            if (window.confirm("Apagar todas as marcações desta sessão?"))
              { setRespostas({}); setFinalizado(false); setGabaritoRemoto(undefined); setErro(""); setQuestaoAtual(1); }
          }}
        >
          Limpar marcações
        </button>
        {respondidas > 0 && (
          <button
            type="button"
            className="min-h-12 rounded bg-ink px-4 font-semibold text-white"
            onClick={async () => {
              setCopiado(null);
              try {
                await navigator.clipboard.writeText(`Minhas respostas — ${titulo}: ${lista}`);
                setCopiado("ok");
              } catch {
                setCopiado("falha");
              }
            }}
          >
            Copiar respostas
          </button>
        )}
      </div>
      <p role="status" aria-live="polite" className="mt-3 text-sm">
        {copiado === "ok"
          ? "Respostas copiadas para a área de transferência."
          : copiado === "falha"
            ? "Não foi possível copiar automaticamente. Anote suas marcações ou use o botão com o navegador aberto na área visível."
            : ""}
      </p>
    </section>
  );
}
