type Props = { pagina: string; pergunta: string; motivos: string[] };

export function AvaliarPagina({ pagina, pergunta, motivos }: Props) {
  return (
    <details data-nosnippet="" className="my-8 border-t border-current/20 pt-4">
      <summary className="cursor-pointer py-3 font-semibold underline underline-offset-4">
        Avaliar esta página
      </summary>
      <p className="mt-2 font-semibold">{pergunta}</p>
      <p className="mt-2 max-w-2xl text-sm">
        Escolha uma resposta para conversar com a Luiza no WhatsApp. Você pode editar a mensagem antes de enviar.
      </p>
      <div className="mt-4 flex flex-wrap gap-3">
        {motivos.map(motivo => (
          <a key={motivo} target="_blank" rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center rounded-lg border border-current/40 px-4 py-2 text-sm font-semibold hover:underline"
            href={"https://wa.me/5511981803906?text=" + encodeURIComponent(`Oi, Luiza! Sobre a página de ${pagina} do Gabaru: ${motivo}.`)}>
            {motivo}
          </a>
        ))}
      </div>
    </details>
  );
}
