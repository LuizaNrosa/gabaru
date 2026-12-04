"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useSyncExternalStore } from "react";
import { analyticsChoiceKey, gaId, setAnalyticsConsent, trackAnalytics } from "@/lib/analytics";

const eventName = "gabaru:analytics-choice";
type Choice = "accepted" | "declined";
let temporaryChoice: Choice | null = null;

function getChoice() {
  try {
    const value = localStorage.getItem(analyticsChoiceKey);
    return value === "accepted" || value === "declined" ? value : temporaryChoice;
  } catch {
    return temporaryChoice;
  }
}

function subscribe(onChange: () => void) {
  window.addEventListener(eventName, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(eventName, onChange);
    window.removeEventListener("storage", onChange);
  };
}

function saveChoice(choice: Choice) {
  temporaryChoice = choice;
  try { localStorage.setItem(analyticsChoiceKey, choice); } catch {}
  setAnalyticsConsent(choice === "accepted");
  window.dispatchEvent(new Event(eventName));
}

export function AnalyticsConsent() {
  const choice = useSyncExternalStore(subscribe, getChoice, () => null);
  const pathname = usePathname();
  const lastPath = useRef<string | null>(null);
  const enabled = Boolean(gaId && /^G-[A-Z0-9]+$/.test(gaId));

  useEffect(() => {
    if (!enabled) return;
    setAnalyticsConsent(choice === "accepted");
    if (choice !== "accepted") {
      lastPath.current = null;
      return;
    }
    if (lastPath.current === pathname) return;
    lastPath.current = pathname;
    const exam = pathname.match(/^\/provas\/([a-z]+)\/(\d{4})(?:-([12])(?:-|$)|$)/);
    if (exam) trackAnalytics("view_prova", { instituicao: exam[1], ano: Number(exam[2]), ...(exam[3] ? { semestre: Number(exam[3]) } : {}) });
    if (pathname === "/planos") trackAnalytics("view_planos", {});
    if (pathname === "/quanto-custa-cursinho-etec") trackAnalytics("view_comparativo", {});
  }, [choice, enabled, pathname]);

  useEffect(() => {
    if (!enabled) return;
    function recordClick(event: MouseEvent) {
      if (!(event.target instanceof Element)) return;
      const link = event.target.closest<HTMLElement>("[data-analytics-chapter], [data-analytics-verification]");
      if (link?.dataset.analyticsChapter) trackAnalytics("click_cta_livro", { capitulo: link.dataset.analyticsChapter });
      if (link?.dataset.analyticsVerification) trackAnalytics("click_verificado", { questao_slug: link.dataset.analyticsVerification });
    }
    document.addEventListener("click", recordClick);
    return () => document.removeEventListener("click", recordClick);
  }, [enabled]);

  if (!enabled) return null;
  return (
    <section className="gb-container py-4" aria-labelledby="analytics-title">
      <h2 id="analytics-title" className="font-bold">Medição de uso</h2>
      <p>Você pode permitir a medição opcional com Google Analytics. Sua escolha vale neste navegador e pode ser alterada aqui.</p>
      <p role="status">{choice === "accepted" ? "Medição permitida." : "Medição desativada."}</p>
      <div className="mt-2 flex flex-wrap gap-3">
        <button type="button" className="gb-button" onClick={() => saveChoice("accepted")}>Permitir medição</button>
        <button type="button" className="gb-button" onClick={() => saveChoice("declined")}>Desativar medição</button>
      </div>
    </section>
  );
}
