type Events = {
  web_vital: { metric: string; value: number; rating: string; element: string };
  view_prova: { instituicao: string; ano: number; semestre?: number };
  begin_simulado: { instituicao: string; qtd_questoes: number };
  complete_simulado: { instituicao: string; acertos: number; erros: number };
  view_planos: Record<string, never>;
  begin_checkout: { plano: string; value: number; currency: "BRL" };
  click_cta_livro: { capitulo: string };
  click_verificado: { questao_slug: string };
  view_comparativo: Record<string, never>;
  use_calculadora: Record<string, never>;
};

type AnalyticsWindow = Window & {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
};

export const gaId = process.env.NEXT_PUBLIC_GA4_ID;
export const analyticsChoiceKey = "gabaru:analytics";
let active = false;
let vitalsStarted = false;

export function setAnalyticsConsent(accepted: boolean) {
  if (!gaId || !/^G-[A-Z0-9]+$/.test(gaId)) return;
  const analytics = window as AnalyticsWindow;
  active = accepted;
  Reflect.set(analytics, `ga-disable-${gaId}`, !accepted);
  const advertisingDisabled = { ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" };
  if (!accepted) {
    analytics.gtag?.("consent", "update", { ...advertisingDisabled, analytics_storage: "denied" });
    return;
  }
  if (!vitalsStarted) {
    vitalsStarted = true;
    void import("web-vitals/attribution").then(({ onCLS, onINP, onLCP }) => {
      const options = { generateTarget: (element: Node | null) => element instanceof Element ? element.tagName.toLowerCase() : "unknown" };
      onCLS(metric => trackAnalytics("web_vital", { metric: metric.name, value: Math.round(metric.value * 1000), rating: metric.rating, element: metric.attribution.largestShiftTarget ?? "unknown" }), options);
      onINP(metric => trackAnalytics("web_vital", { metric: metric.name, value: Math.round(metric.value), rating: metric.rating, element: metric.attribution.interactionTarget ?? "unknown" }), options);
      onLCP(metric => trackAnalytics("web_vital", { metric: metric.name, value: Math.round(metric.value), rating: metric.rating, element: metric.attribution.target ?? "unknown" }), options);
    }).catch(() => { vitalsStarted = false; });
  }
  if (!analytics.gtag) {
    const queue = analytics.dataLayer ?? [];
    analytics.dataLayer = queue;
    analytics.gtag = function () {
      // gtag expects the command as an Arguments object in the data layer.
      // eslint-disable-next-line prefer-rest-params
      queue.push(arguments);
    };
    analytics.gtag("consent", "default", { ...advertisingDisabled, analytics_storage: "denied" });
    analytics.gtag("js", new Date());
    analytics.gtag("config", gaId, { send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false });
    const script = document.createElement("script");
    script.async = true;
    script.src = "https://www.googletagmanager.com/gtag/js?id=" + gaId;
    document.head.append(script);
  }
  analytics.gtag?.("consent", "update", { ...advertisingDisabled, analytics_storage: "granted" });
}

export function trackAnalytics<Name extends keyof Events>(name: Name, params: Events[Name]) {
  if (!active) return;
  (window as AnalyticsWindow).gtag?.("event", name, {
    ...params,
    page_location: window.location.origin + window.location.pathname,
    page_referrer: "",
  });
}
