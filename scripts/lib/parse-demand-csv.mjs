/** Parser CSV mínimo: aspas, vírgulas dentro de aspas, "" escapado, CRLF. */
export function parseCsv(texto) {
  const linhas = [];
  let linha = [];
  let campo = "";
  let emAspas = false;
  const textoLimpo = texto.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  for (let i = 0; i < textoLimpo.length; i++) {
    const c = textoLimpo[i];
    if (emAspas) {
      if (c === '"') {
        if (textoLimpo[i + 1] === '"') {
          campo += '"';
          i++;
        } else emAspas = false;
      } else campo += c;
    } else if (c === '"') emAspas = true;
    else if (c === ",") {
      linha.push(campo);
      campo = "";
    } else if (c === "\n") {
      linha.push(campo);
      campo = "";
      linhas.push(linha);
      linha = [];
    } else campo += c;
  }
  if (campo !== "" || linha.length) {
    linha.push(campo);
    linhas.push(linha);
  }
  const [cabecalho, ...resto] = linhas.filter((l) => l.length > 1);
  return resto.map((l) =>
    Object.fromEntries(
      cabecalho.map((h, i) => [h.trim(), (l[i] ?? "").trim()]),
    ),
  );
}
