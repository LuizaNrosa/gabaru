"use client";
import { trackAnalytics } from "@/lib/analytics";

import { useRef, useState } from "react";
import { useAuth } from "@/context/auth-context";
import type { BillingPlan, CheckoutResult } from "@/lib/billing/types";

const labels: Record<BillingPlan, string> = {
  "pix-30": "Pix: 1 mês (10% OFF)",
  "pix-180": "Pix: 6 meses (10% OFF)",
  "pix-365": "Pix: 12 meses (10% OFF)",
  "cartao-mensal": "Cartão: 1 mês (5% OFF)",
  "cartao-semestral": "Cartão: 6 meses (5% OFF)",
  "cartao-anual": "Cartão: 12 meses (5% OFF)",
  "pix-90": "Pix: 90 dias",
};

export function BillingCheckout({ prices }: { prices: Partial<Record<BillingPlan, number>> }) {
  const { user } = useAuth();
  const [plan, setPlan] = useState<BillingPlan>("pix-30");
  const [result, setResult] = useState<CheckoutResult | null>(null);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [copyStatus, setCopyStatus] = useState("");
  const id = useRef("");

  function changePlan(nextPlan: BillingPlan) {
    setPlan(nextPlan);
    id.current = "";
    setResult(null);
    setError("");
    setCopyStatus("");
  }

  async function buy() {
    if (!user) {
      setError("Entre na sua conta para pagar.");
      return;
    }

    setPending(true);
    setError("");
    setCopyStatus("");
    const amount = prices[plan];
    if (!id.current && amount !== undefined) {
      trackAnalytics("begin_checkout", { plano: plan, value: amount / 100, currency: "BRL" });
    }
    id.current ||= crypto.randomUUID();
    try {
      const response = await fetch("/api/billing/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${await user.getIdToken()}`,
        },
        body: JSON.stringify({ plan, requestId: id.current }),
      });
      const data = await response.json();
      if (!response.ok) throw Error(data.error);
      setResult(data);
    } catch (error) {
      setError(error instanceof Error ? error.message : "Não foi possível iniciar o pagamento.");
    } finally {
      setPending(false);
    }
  }

  async function copyPix(code: string) {
    setCopyStatus("");
    try {
      await navigator.clipboard.writeText(code);
      setCopyStatus("Código copiado para a área de transferência.");
    } catch {
      setCopyStatus("Não foi possível copiar automaticamente. Selecione e copie o código no campo acima.");
    }
  }

  return (
    <section className="gb-content-card" aria-labelledby="checkout-title">
      <h2 id="checkout-title">Escolha como acessar</h2>
      <p>Pix é pré-pago, sem renovação automática. A assinatura no cartão renova até você cancelar.</p>
      <label>
        Forma e período
        <select value={plan} disabled={pending} onChange={event => changePlan(event.target.value as BillingPlan)}>
          {Object.entries(labels).map(([value, label]) => {
            const price = prices[value as BillingPlan];
            if (value === "pix-90" && !price) return null;
            return (
              <option value={value} key={value} disabled={!price}>
                {label}{price ? ` — ${(price / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}` : " — indisponível"}
              </option>
            );
          })}
        </select>
      </label>
      <button type="button" className="gb-button" disabled={pending || !prices[plan]} onClick={buy}>
        {pending ? "Preparando pagamento…" : plan.startsWith("pix-") ? "Gerar Pix" : "Iniciar assinatura no cartão"}
      </button>
      {result?.kind === "pix" && (
        <div>
          <p>Seu acesso será liberado após a confirmação do pagamento.</p>
          {result.qrCodeBase64 && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              width={256}
              height={256}
              src={`data:image/png;base64,${result.qrCodeBase64}`}
              alt="QR Code Pix. O código Copia e Cola está no campo abaixo."
            />
          )}
          <label>Pix Copia e Cola<textarea readOnly value={result.qrCode ?? ""} /></label>
          <button type="button" disabled={!result.qrCode} onClick={() => copyPix(result.qrCode ?? "")}>
            Copiar código Pix
          </button>
          <p role="status" className="text-sm mt-2">{copyStatus}</p>
        </div>
      )}
      {result?.checkoutUrl && (
        <a href={result.checkoutUrl} rel="noopener noreferrer">Autorizar assinatura no Mercado Pago</a>
      )}
      {error && <p role="alert">{error}</p>}
    </section>
  );
}
