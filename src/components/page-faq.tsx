import { JsonLd } from "@/components/json-ld";
import { jsonLd } from "@/lib/seo";

export function PageFaq({ items }: { items: { pergunta: string; resposta: string }[] }) {
  return (
    <section className="mt-8" aria-labelledby="perguntas-frequentes">
      <JsonLd dados={jsonLd.faq(items.map(({ pergunta, resposta }) => [pergunta, resposta]))} />
      <h2 className="gb-section-title" id="perguntas-frequentes">Perguntas frequentes</h2>
      <dl className="mt-5 max-w-3xl space-y-5">
        {items.map(({ pergunta, resposta }) => (
          <div key={pergunta}>
            <dt className="font-bold">{pergunta}</dt>
            <dd className="mt-1 text-n5">{resposta}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
