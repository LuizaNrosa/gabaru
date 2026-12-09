"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { CarimboResultado } from "@/components/carimbo-resultado";
import { calcularMediaSisu } from "@/lib/nota-corte/sisu-calc.mjs";

type IesResumo = {
  id: string;
  sigla: string;
  nome: string;
  uf: string;
  categoria: string;
  cursos: number;
  comCorte: number;
};

type SisuIndice = {
  edicao: string;
  chamada: string;
  fontePortal: string;
  fonteDados: string;
  dataColeta: string;
  totalIes: number;
  totalUfs: number;
  totalCursos: number;
  totalOfertas: number;
  totalComCorte: number;
  ufs: string[];
  ies: IesResumo[];
};

type SisuModalidade = {
  tipo: string;
  mod: string;
  descId: number;
  bonus: number;
  vagas: number;
  inscritos: number;
  corte: number | null;
};

type SisuCurso = {
  cod: string;
  nome: string;
  grau: string;
  turno: string;
  campus: string;
  cidade: string;
  pesos: { red: number; lin: number; mat: number; hum: number; nat: number };
  minimas: { red: number; lin: number; mat: number; hum: number; nat: number; media: number };
  modalidades: SisuModalidade[];
};

type SisuIesDados = {
  id: string;
  sigla: string;
  nome: string;
  uf: string;
  categoria: string;
  descricoes: string[];
  cursos: SisuCurso[];
};

const iesCache = new Map<string, SisuIesDados>();
const fmt = (n: number, casas = 2) =>
  n.toLocaleString("pt-BR", { minimumFractionDigits: casas, maximumFractionDigits: casas });
const fmtPeso = (n: number) => n.toLocaleString("pt-BR", { maximumFractionDigits: 2 });

function cursoKey(c: SisuCurso): string {
  return `${c.cod}|${c.campus}|${c.turno}`;
}

function parseNota(raw: string): number | null {
  if (!raw.trim()) return null;
  const n = Number(raw.replace(",", "."));
  if (!Number.isFinite(n) || n < 0 || n > 1000) return null;
  return n;
}

export function NotaCorteSisuUfcTool() {
  const ufId = useId();
  const iesIdDom = useId();
  const cursoIdDom = useId();
  const modIdDom = useId();
  const redId = useId();
  const linId = useId();
  const matId = useId();
  const humId = useId();
  const natId = useId();

  const [indice, setIndice] = useState<SisuIndice | null>(null);
  const [erroIndice, setErroIndice] = useState(false);
  const [uf, setUf] = useState("");
  const [iesId, setIesId] = useState("");
  const [iesDados, setIesDados] = useState<SisuIesDados | null>(null);
  const [carregandoIes, setCarregandoIes] = useState(false);
  const [erroIes, setErroIes] = useState(false);
  const [ofertaKey, setOfertaKey] = useState("");
  const [modalidadeKey, setModalidadeKey] = useState("");

  const [redRaw, setRedRaw] = useState("");
  const [linRaw, setLinRaw] = useState("");
  const [matRaw, setMatRaw] = useState("");
  const [humRaw, setHumRaw] = useState("");
  const [natRaw, setNatRaw] = useState("");

  useEffect(() => {
    let cancelled = false;
    fetch("/dados/sisu-2026/indice.json")
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<SisuIndice>;
      })
      .then((data) => {
        if (!cancelled) setIndice(data);
      })
      .catch(() => {
        if (!cancelled) setErroIndice(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const reqSeqRef = useRef(0);

  const aoSelecionarIes = (novoId: string) => {
    const seq = ++reqSeqRef.current;
    setIesId(novoId);
    setOfertaKey("");
    setModalidadeKey("");
    setErroIes(false);

    if (!novoId) {
      setIesDados(null);
      setCarregandoIes(false);
      return;
    }

    const cached = iesCache.get(novoId);
    if (cached) {
      setIesDados(cached);
      setCarregandoIes(false);
      return;
    }

    setIesDados(null);
    setCarregandoIes(true);
    fetch(`/dados/sisu-2026/ies/${encodeURIComponent(novoId)}.json`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<SisuIesDados>;
      })
      .then((data) => {
        iesCache.set(novoId, data);
        if (reqSeqRef.current === seq) {
          setIesDados(data);
          setCarregandoIes(false);
        }
      })
      .catch(() => {
        if (reqSeqRef.current === seq) {
          setErroIes(true);
          setCarregandoIes(false);
        }
      });
  };

  const iesFiltradas = useMemo(() => {
    if (!indice) return [];
    const list = uf ? indice.ies.filter((item) => item.uf === uf) : indice.ies;
    return [...list].sort(
      (a, b) => a.sigla.localeCompare(b.sigla, "pt-BR") || a.nome.localeCompare(b.nome, "pt-BR"),
    );
  }, [indice, uf]);

  const cursos = iesDados?.cursos ?? [];
  const cursoSelecionado = useMemo(
    () => cursos.find((c) => cursoKey(c) === ofertaKey) ?? null,
    [cursos, ofertaKey],
  );

  const modalidades = cursoSelecionado?.modalidades ?? [];
  const escolhido = useMemo(
    () => modalidades.find((m, idx) => `${m.mod}|${idx}` === modalidadeKey) ?? null,
    [modalidades, modalidadeKey],
  );

  const descricaoModalidade =
    escolhido && iesDados ? (iesDados.descricoes.at(escolhido.descId) ?? "") : "";

  const notasValidas = useMemo(() => {
    const red = parseNota(redRaw);
    const lin = parseNota(linRaw);
    const mat = parseNota(matRaw);
    const hum = parseNota(humRaw);
    const nat = parseNota(natRaw);
    if (red === null || lin === null || mat === null || hum === null || nat === null) return null;
    return { red, lin, mat, hum, nat };
  }, [redRaw, linRaw, matRaw, humRaw, natRaw]);

  const calculo = useMemo(() => {
    if (!notasValidas || !cursoSelecionado || !escolhido) return null;
    return calcularMediaSisu(
      notasValidas,
      cursoSelecionado.pesos,
      cursoSelecionado.minimas,
      escolhido.bonus,
    );
  }, [notasValidas, cursoSelecionado, escolhido]);

  const concorrencia =
    escolhido && escolhido.vagas > 0 ? escolhido.inscritos / escolhido.vagas : null;

  return (
    <section
      aria-label="Consulta de corte Sisu 2026"
      className="rounded-lg border border-n2 bg-white/70 p-5 sm:p-8"
    >
      <p className="gb-eyebrow">1 · SEU OBJETIVO NO SISU 2026</p>
      <p className="mt-2 text-n5">
        {indice
          ? `${indice.totalIes} instituições públicas em ${indice.totalUfs} estados · ${indice.totalComCorte.toLocaleString("pt-BR")} notas de corte oficiais da chamada regular`
          : "Carregando catálogo nacional do Sisu 2026…"}
      </p>

      {erroIndice && (
        <p className="gb-notice mt-4" role="status">
          Não foi possível carregar o catálogo do Sisu 2026 agora. Atualize a página para tentar novamente.
        </p>
      )}

      <div className="mt-4 grid gap-5 md:grid-cols-2">
        <div>
          <label htmlFor={ufId} className="font-semibold">
            Estado (UF)
          </label>
          <select
            id={ufId}
            value={uf}
            disabled={!indice}
            onChange={(e) => {
              setUf(e.target.value);
              aoSelecionarIes("");
            }}
            className="mt-2 block min-h-12 w-full rounded border border-n2 bg-white px-3 font-normal disabled:opacity-60"
          >
            <option value="">Todos os estados ({indice?.totalUfs ?? 26})</option>
            {(indice?.ufs ?? []).map((u) => (
              <option key={u} value={u}>
                {u}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor={iesIdDom} className="font-semibold">
            Universidade ou Instituto
          </label>
          <select
            id={iesIdDom}
            value={iesId}
            disabled={!indice}
            onChange={(e) => aoSelecionarIes(e.target.value)}
            className="mt-2 block min-h-12 w-full rounded border border-n2 bg-white px-3 font-normal disabled:opacity-60"
          >
            <option value="">
              {indice
                ? `Escolha a instituição (${iesFiltradas.length})`
                : "Carregando instituições…"}
            </option>
            {iesFiltradas.map((item) => (
              <option key={item.id} value={item.id}>
                {item.sigla} · {item.nome} ({item.uf})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor={cursoIdDom} className="font-semibold">
            Campus, curso e turno
          </label>
          <select
            id={cursoIdDom}
            value={ofertaKey}
            disabled={!iesId || carregandoIes || cursos.length === 0}
            onChange={(e) => {
              setOfertaKey(e.target.value);
              setModalidadeKey("");
            }}
            className="mt-2 block min-h-12 w-full rounded border border-n2 bg-white px-3 font-normal disabled:opacity-60"
          >
            <option value="">
              {carregandoIes
                ? "Carregando cursos da instituição…"
                : iesId
                  ? `Escolha o curso (${cursos.length})`
                  : "Escolha a instituição primeiro"}
            </option>
            {cursos.map((c) => {
              const key = cursoKey(c);
              return (
                <option key={key} value={key}>
                  {c.nome} ({c.grau}) · {c.turno} · {c.campus} — {c.cidade}
                </option>
              );
            })}
          </select>
        </div>

        <div>
          <label htmlFor={modIdDom} className="font-semibold">
            Modalidade de concorrência
          </label>
          <select
            id={modIdDom}
            value={modalidadeKey}
            disabled={!cursoSelecionado}
            onChange={(e) => setModalidadeKey(e.target.value)}
            className="mt-2 block min-h-12 w-full rounded border border-n2 bg-white px-3 font-normal disabled:opacity-60"
          >
            <option value="">
              {cursoSelecionado
                ? `Escolha a modalidade (${modalidades.length})`
                : "Escolha o curso primeiro"}
            </option>
            {modalidades.map((m, idx) => (
              <option key={`${m.mod}|${idx}`} value={`${m.mod}|${idx}`}>
                {m.mod} · {m.corte !== null ? `${fmt(m.corte)} pts` : "sem corte"}
                {m.bonus > 0 ? ` (+${m.bonus}% bônus)` : ""}
              </option>
            ))}
          </select>
        </div>
      </div>

      {erroIes && (
        <p className="gb-notice mt-4" role="status">
          Não foi possível carregar os cursos desta instituição agora. Tente selecionar novamente.
        </p>
      )}

      {cursoSelecionado && (
        <div className="mt-6 rounded border border-n2 bg-paper p-4 text-sm">
          <p className="font-semibold">
            Pesos oficiais do curso ({cursoSelecionado.nome} · {cursoSelecionado.turno})
          </p>
          <p className="mt-1 text-n5">
            Redação: <strong>{fmtPeso(cursoSelecionado.pesos.red)}</strong> · Linguagens:{" "}
            <strong>{fmtPeso(cursoSelecionado.pesos.lin)}</strong> · Matemática:{" "}
            <strong>{fmtPeso(cursoSelecionado.pesos.mat)}</strong> · Humanas:{" "}
            <strong>{fmtPeso(cursoSelecionado.pesos.hum)}</strong> · Natureza:{" "}
            <strong>{fmtPeso(cursoSelecionado.pesos.nat)}</strong>
          </p>
          {(cursoSelecionado.minimas.red > 0 ||
            cursoSelecionado.minimas.lin > 0 ||
            cursoSelecionado.minimas.mat > 0 ||
            cursoSelecionado.minimas.hum > 0 ||
            cursoSelecionado.minimas.nat > 0 ||
            cursoSelecionado.minimas.media > 0) && (
            <p className="mt-1 text-n5">
              Notas mínimas exigidas: Red {fmtPeso(cursoSelecionado.minimas.red)} · Lin{" "}
              {fmtPeso(cursoSelecionado.minimas.lin)} · Mat {fmtPeso(cursoSelecionado.minimas.mat)} · Hum{" "}
              {fmtPeso(cursoSelecionado.minimas.hum)} · Nat {fmtPeso(cursoSelecionado.minimas.nat)}
              {cursoSelecionado.minimas.media > 0
                ? ` · Média ENEM mín. ${fmtPeso(cursoSelecionado.minimas.media)}`
                : ""}
            </p>
          )}
        </div>
      )}

      <div aria-live="polite" className="mt-6 grid gap-4 md:grid-cols-3">
        {escolhido ? (
          <>
            <div className="rounded border border-n2 p-4">
              <p className="text-sm text-n5">Nota de corte · Sisu 2026</p>
              <p className="mt-1 text-3xl font-bold">
                {escolhido.corte !== null ? (
                  <>
                    {fmt(escolhido.corte)} <span className="text-base font-normal">pontos</span>
                  </>
                ) : (
                  <span className="text-lg">Não divulgado</span>
                )}
              </p>
            </div>
            <div className="rounded border border-n2 p-4">
              <p className="text-sm text-n5">Vagas e inscritos</p>
              <p className="mt-1 font-semibold">
                {escolhido.vagas.toLocaleString("pt-BR")} vagas ·{" "}
                {escolhido.inscritos.toLocaleString("pt-BR")} inscritos
              </p>
              {concorrencia !== null && (
                <p className="mt-1 text-xs text-n5">{fmt(concorrencia)} candidatos por vaga</p>
              )}
            </div>
            <div className="rounded border border-n2 p-4">
              <p className="text-sm text-n5">Oferta selecionada</p>
              <p className="mt-1 text-sm font-semibold">
                {iesDados?.sigla} · {cursoSelecionado?.campus}
              </p>
              <p className="mt-1 text-xs text-n5">
                {escolhido.mod}
                {escolhido.bonus > 0 ? ` · bônus regional/específico de ${escolhido.bonus}%` : ""}
              </p>
            </div>
          </>
        ) : (
          <div className="rounded border border-n2 p-4 md:col-span-3">
            <p className="text-n5">
              Escolha estado (opcional), instituição, curso e modalidade para consultar o corte oficial do Sisu 2026.
            </p>
          </div>
        )}
      </div>

      {descricaoModalidade && (
        <p className="mt-3 text-sm text-n5">
          <strong>Modalidade {escolhido?.mod}:</strong> {descricaoModalidade}
        </p>
      )}

      {escolhido && (
        <div className="mt-8 border-t border-n2 pt-6">
          <p className="gb-eyebrow">2 · SIMULE SUA NOTA DO ENEM (OPCIONAL)</p>
          <p className="mt-2 text-sm text-n5">
            Informe suas 5 notas do ENEM (0 a 1000) para calcular sua média ponderada exata com os pesos e notas mínimas deste curso.
          </p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 md:grid-cols-5">
            <label htmlFor={redId} className="text-sm font-semibold">
              Redação
              <input
                id={redId}
                type="number"
                min={0}
                max={1000}
                step="0.01"
                placeholder="ex: 820"
                value={redRaw}
                onChange={(e) => setRedRaw(e.target.value)}
                className="mt-1 block min-h-12 w-full rounded border border-n2 bg-white px-3 font-normal"
              />
            </label>
            <label htmlFor={linId} className="text-sm font-semibold">
              Linguagens
              <input
                id={linId}
                type="number"
                min={0}
                max={1000}
                step="0.01"
                placeholder="ex: 640"
                value={linRaw}
                onChange={(e) => setLinRaw(e.target.value)}
                className="mt-1 block min-h-12 w-full rounded border border-n2 bg-white px-3 font-normal"
              />
            </label>
            <label htmlFor={matId} className="text-sm font-semibold">
              Matemática
              <input
                id={matId}
                type="number"
                min={0}
                max={1000}
                step="0.01"
                placeholder="ex: 710"
                value={matRaw}
                onChange={(e) => setMatRaw(e.target.value)}
                className="mt-1 block min-h-12 w-full rounded border border-n2 bg-white px-3 font-normal"
              />
            </label>
            <label htmlFor={humId} className="text-sm font-semibold">
              Humanas
              <input
                id={humId}
                type="number"
                min={0}
                max={1000}
                step="0.01"
                placeholder="ex: 680"
                value={humRaw}
                onChange={(e) => setHumRaw(e.target.value)}
                className="mt-1 block min-h-12 w-full rounded border border-n2 bg-white px-3 font-normal"
              />
            </label>
            <label htmlFor={natId} className="text-sm font-semibold">
              Natureza
              <input
                id={natId}
                type="number"
                min={0}
                max={1000}
                step="0.01"
                placeholder="ex: 650"
                value={natRaw}
                onChange={(e) => setNatRaw(e.target.value)}
                className="mt-1 block min-h-12 w-full rounded border border-n2 bg-white px-3 font-normal"
              />
            </label>
          </div>

          {calculo && (
            <div className="mt-5" aria-live="polite">
              <p className="text-sm font-semibold">
                Sua média ponderada calculada:{" "}
                <span className="text-lg text-[#b3400c]">{fmt(calculo.media)} pontos</span>
                {escolhido.bonus > 0 && ` (sem bônus: ${fmt(calculo.mediaSemBonus)} pontos · +${escolhido.bonus}%)`}
              </p>

              {calculo.bloqueios.length > 0 ? (
                <div className="gb-notice mt-4" role="status">
                  <p className="font-bold">Requisito de nota mínima do curso não atingido</p>
                  <ul className="mt-2 list-disc pl-5 text-sm">
                    {calculo.bloqueios.map((b) => (
                      <li key={b}>{b}</li>
                    ))}
                  </ul>
                </div>
              ) : (
                <CarimboResultado
                  resultado={calculo.media}
                  referencia={escolhido.corte}
                  margemProximidade={25}
                  unidade="pontos"
                  treinoHref="/provas/enem"
                />
              )}
            </div>
          )}
        </div>
      )}

      <p className="mt-6 text-sm leading-relaxed text-n5">
        Referência histórica da chamada regular do Sisu 2026; não garante aprovação em outra edição nem inclui chamadas da lista de espera. Conferência obrigatória dos pesos e ações afirmativas no edital e no termo de adesão de cada instituição.
      </p>
      <p className="mt-3 text-sm text-n5">
        Fontes oficiais:{" "}
        <a
          href={indice?.fonteDados ?? "https://dadosabertos.mec.gov.br/sisu"}
          className="underline"
          target="_blank"
          rel="noopener noreferrer"
        >
          Dados Abertos do MEC — Sisu 2026 ↗
        </a>{" "}
        ·{" "}
        <a
          href={indice?.fontePortal ?? "https://acessounico.mec.gov.br/sisu"}
          className="underline"
          target="_blank"
          rel="noopener noreferrer"
        >
          Portal Único de Acesso ao Ensino Superior (MEC) ↗
        </a>
        .
      </p>
      <div className="gb-actions">
        <Link href="/provas/enem" className="gb-button">
          Treinar provas do ENEM →
        </Link>
        <Link href="/nota-de-corte" className="gb-text-link">
          Consultar outras provas →
        </Link>
      </div>
    </section>
  );
}
