"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { CarimboResultado } from "@/components/carimbo-resultado";
import dados2026 from "@/data/unesp-2026-cortes.json";
import dados2027 from "@/data/unesp-2027-cortes.json";

type Modalidade = "su" | "srvebp";
type RegistroUnesp = {
  codigo: string;
  curso: string;
  cidade: string | null;
  turno?: string;
  su: number;
  srvebp: number;
  pagina?: number;
};

export function NotaCorteUnespTool() {
  const anoId = useId();
  const cursoId = useId();
  const modalidadeId = useId();
  const pontosId = useId();

  const [ano, setAno] = useState<2026 | 2027>(2027);
  const [codigo, setCodigo] = useState("");
  const [modalidade, setModalidade] = useState<Modalidade>("su");
  const [acertos, setAcertos] = useState(45);
  const [informouAcertos, setInformouAcertos] = useState(false);

  const registros: RegistroUnesp[] =
    ano === 2027 ? dados2027.registros : dados2026.registros;
  const curso = registros.find((r) => r.codigo === codigo);
  const corte = curso ? (modalidade === "su" ? curso.su : curso.srvebp) : undefined;
  const diferenca = corte === undefined ? undefined : acertos - corte;

  return (
    <section aria-label="Consulta de corte Unesp" className="rounded-lg border border-n2 bg-white/70 p-5 sm:p-8">
      <p className="gb-eyebrow">1 · SEU OBJETIVO · VESTIBULAR {ano}</p>
      <div className="mt-4 grid gap-5 md:grid-cols-3">
        <label htmlFor={anoId} className="font-semibold">
          Edição
          <select
            id={anoId}
            value={ano}
            onChange={(e) => {
              const proximo = Number(e.target.value) as 2026 | 2027;
              const lista = proximo === 2027 ? dados2027.registros : dados2026.registros;
              if (!lista.some((r) => r.codigo === codigo)) setCodigo("");
              setAno(proximo);
            }}
            className="mt-2 block min-h-12 w-full rounded border border-n2 bg-white px-3 font-normal"
          >
            <option value={2027}>Unesp 2027</option>
            <option value={2026}>Unesp 2026</option>
          </select>
        </label>

        <label htmlFor={cursoId} className="font-semibold">
          Curso, turno e cidade
          <select
            id={cursoId}
            value={codigo}
            onChange={(e) => setCodigo(e.target.value)}
            className="mt-2 block min-h-12 w-full rounded border border-n2 bg-white px-3 font-normal"
          >
            <option value="">Escolha seu curso ({registros.length})</option>
            {registros.map((r) => (
              <option key={r.codigo} value={r.codigo}>
                {r.curso}
                {r.turno ? ` · ${r.turno}` : ""}
                {r.cidade ? ` · ${r.cidade}` : ""} · cód. {r.codigo}
              </option>
            ))}
          </select>
        </label>

        <label htmlFor={modalidadeId} className="font-semibold">
          Sistema de vagas
          <select
            id={modalidadeId}
            value={modalidade}
            onChange={(e) => setModalidade(e.target.value as Modalidade)}
            className="mt-2 block min-h-12 w-full rounded border border-n2 bg-white px-3 font-normal"
          >
            <option value="su">Sistema Universal (SU)</option>
            <option value="srvebp">Escola pública (SRVEBP e SRVEBP + PPI)</option>
          </select>
        </label>
      </div>

      <p className="mt-3 text-sm text-n5">
        O documento oficial da Vunesp/Unesp apresenta um valor conjunto para SRVEBP e SRVEBP + PPI (não é valor exclusivo de PPI).
      </p>

      <p className="gb-eyebrow mt-8">2 · SUA REFERÊNCIA</p>
      <label htmlFor={pontosId} className="mt-4 block font-semibold">
        Quantas questões você acertou ou pretende acertar na primeira fase (de 90)?{" "}
        <span className="font-bold text-[#b3400c]">{acertos}</span>
      </label>
      <input
        id={pontosId}
        className="mt-4 w-full accent-[#b3400c]"
        type="range"
        min={0}
        max={90}
        value={acertos}
        onChange={(e) => {
          setInformouAcertos(true);
          setAcertos(Number(e.target.value));
        }}
      />
      <input
        aria-label="Acertos (número)"
        type="number"
        min={0}
        max={90}
        value={acertos}
        onChange={(e) => {
          setInformouAcertos(true);
          setAcertos(Math.max(0, Math.min(90, Number(e.target.value))));
        }}
        className="mt-3 min-h-12 w-24 rounded border border-n2 bg-white px-3"
      />

      {informouAcertos && curso && (
        <CarimboResultado
          resultado={acertos}
          referencia={corte ?? null}
          margemProximidade={5}
          unidade="acertos"
          treinoHref="/provas/unesp"
        />
      )}

      <div className="mt-6 grid gap-4 md:grid-cols-2" aria-live="polite">
        <div className="rounded border border-n2 p-4">
          <p className="text-sm text-n5">Mínimo para a 2ª fase · Unesp {ano}</p>
          <p className="mt-1 text-3xl font-bold">
            {corte === undefined ? (
              "Selecione seu curso"
            ) : (
              <>
                {corte} <span className="text-base font-normal">acertos</span>
              </>
            )}
          </p>
        </div>
        <div className="rounded border border-n2 p-4">
          <p className="text-sm text-n5">Sua comparação</p>
          <p className="mt-1 font-semibold">
            {diferenca === undefined
              ? "Aguardando seleção"
              : diferenca === 0
                ? "Igual à referência"
                : diferenca > 0
                  ? `${diferenca} acima da referência`
                  : `${Math.abs(diferenca)} abaixo da referência`}
          </p>
        </div>
      </div>

      {curso?.codigo === "183" && (
        <p className="gb-notice mt-4">
          Treineiro é identificado separadamente na tabela da Unesp e não corresponde a uma vaga de curso.
        </p>
      )}

      <p className="mt-5 text-sm text-n5">
        Corte de 1ª fase não é nota de aprovação: indica apenas o número mínimo de acertos dos convocados à segunda fase na edição {ano}. A classificação final depende da 2ª fase e pode mudar a cada edição.
      </p>

      <p className="mt-3 text-sm text-n5">
        {ano === 2027 ? (
          <>
            Fontes oficiais:{" "}
            <a
              className="underline"
              href={dados2027.fonte}
              target="_blank"
              rel="noopener noreferrer"
            >
              documento oficial Vunesp/Unesp 2027 (07/12/2026) ↗
            </a>{" "}
            ·{" "}
            <a
              className="underline"
              href={dados2027.projeto}
              target="_blank"
              rel="noopener noreferrer"
            >
              página oficial do Vestibular Unesp 2027 (VNSP2514) ↗
            </a>
            .
          </>
        ) : (
          <>
            Fonte oficial:{" "}
            <a
              className="underline"
              href={`${dados2026.fonte}#page=${curso?.pagina ?? 1}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              tabela oficial Unesp 2026{curso?.pagina ? `, página ${curso.pagina}` : ""} ↗
            </a>
            .
          </>
        )}
      </p>

      <div className="gb-actions">
        <Link href="/provas/unesp" className="gb-button">
          Treinar provas da Unesp →
        </Link>
        <Link href="/nota-de-corte" className="gb-text-link">
          Consultar outras provas →
        </Link>
      </div>
    </section>
  );
}
