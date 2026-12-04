#!/usr/bin/env python3
"""Auditoria de acessibilidade ao vivo — Gabaru (gabaru.com.br).
Verifica regras WCAG 2.1/2.2 A e AA automatizáveis em HTML renderizado (SSR).
"""
import argparse
import json
import re
import sys
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor, as_completed
from collections import defaultdict
import requests
from bs4 import BeautifulSoup

HEADERS = {"User-Agent": "GabaruAuditoriaA11y/1.0 (+acessibilidade WCAG 2.2 AA)"}

def txt(el):
    if el is None:
        return ""
    return re.sub(r"\s+", " ", el.get_text(" ", strip=True))

def audit(url):
    problemas = defaultdict(list)  # regra -> [evidências]
    try:
        r = requests.get(url, headers=HEADERS, timeout=30)
        if r.status_code != 200:
            return url, {"_http": [str(r.status_code)]}, {}
        html = r.text
    except Exception as e:
        return url, {"_erro": [type(e).__name__]}, {}
    soup = BeautifulSoup(html, "lxml")

    # --- 3.1.1 lang ---
    html_el = soup.find("html")
    if not html_el or not html_el.get("lang"):
        problemas["3.1.1 Idioma (lang ausente)"].append("<html> sem lang")

    # --- 2.4.1 skip link ---
    skip = soup.select_one('a[href="#conteudo-principal"], a[href="#conteudo"]')
    alvo_main = soup.find(id="conteudo-principal") or soup.find(id="conteudo")
    if not skip:
        problemas["2.4.1 Skip link ausente"].append("nenhum link 'Pular para o conteúdo'")
    elif not alvo_main:
        problemas["2.4.1 Skip link quebrado"].append(f"link #{skip.get('href')} sem alvo no DOM")

    # --- landmarks ---
    if not soup.find("main"):
        problemas["1.3.1 Landmark <main> ausente"].append("sem <main>")
    mains = soup.find_all("main")
    if len(mains) > 1:
        problemas["1.3.1 Múltiplos <main>"].append(f"{len(mains)} elementos <main>")

    # --- headings ---
    hs = soup.find_all(["h1", "h2", "h3", "h4", "h5", "h6"])
    niveis = [int(h.name[1]) for h in hs]
    if 1 not in niveis:
        problemas["1.3.1 Sem <h1>"].append("página sem h1")
    if niveis.count(1) > 1:
        problemas["1.3.1 Múltiplos <h1>"].append(f"{niveis.count(1)} h1")
    for i in range(1, len(niveis)):
        if niveis[i] - niveis[i-1] > 1:
            problemas["1.3.1 Salto de heading"].append(f"h{niveis[i-1]} -> h{niveis[i]}: '{txt(hs[i])[:60]}'")
            break
    for h in hs:
        if not txt(h):
            problemas["1.3.1 Heading vazio"].append(f"<{h.name}> sem texto")
            break

    # --- imagens ---
    for img in soup.find_all("img"):
        alt = img.get("alt")
        if alt is None:
            problemas["1.1.1 img sem alt"].append(img.get("src", "?")[:90])
        elif alt.strip() == "" and img.find_parent("a"):
            pass  # decorativa em link é problema de link sem nome, capturado abaixo
        elif alt and re.fullmatch(r"[\w\-./]+\.(png|jpe?g|svg|webp|gif)", alt.strip(), re.I):
            problemas["1.1.1 alt = nome de arquivo"].append(alt[:60])
    for svg in soup.find_all("svg"):
        if svg.get("aria-hidden") != "true" and not svg.get("role") and not txt(svg) \
           and not (svg.get("title") or svg.find("title")):
            problemas["1.1.1 svg sem nome acessível"].append(str(svg)[:80])

    # --- links e botões sem nome acessível ---
    for a in soup.find_all("a", href=True):
        nome = txt(a) or a.get("aria-label") or ""
        icon = a.find(["svg", "img"])
        if not nome:
            problemas["2.4.4 Link sem nome acessível"].append(a.get("href", "?")[:80])
        if a.find("img") and a.find("img").get("alt") == "" and not txt(a) and not a.get("aria-label"):
            problemas["2.4.4 Link só com imagem decorativa"].append(a.get("href", "?")[:80])
    for b in soup.find_all("button"):
        nome = txt(b) or b.get("aria-label") or b.get("title") or ""
        if not nome:
            problemas["4.1.2 Button sem nome acessível"].append(str(b)[:80])

    # --- formulários ---
    for inp in soup.find_all(["input", "textarea", "select"]):
        t = (inp.get("type") or "text").lower()
        if t in ("hidden", "submit", "button", "reset", "image"):
            continue
        iid = inp.get("id")
        label_for = soup.find("label", attrs={"for": iid}) if iid else None
        # label implícito: input dentro de <label> com texto
        pai = inp.find_parent("label")
        implicito = bool(pai and pai.get_text(strip=True))
        aria = inp.get("aria-label") or inp.get("aria-labelledby")
        if not label_for and not implicito and not aria:
            problemas["1.3.1/3.3.2 Campo sem label"].append(
                f"{inp.name}#{iid or 'sem-id'} name={inp.get('name','?')}")

    # --- duplicação de id ---
    ids = [e.get("id") for e in soup.find_all(id=True)]
    dup = {i for i in ids if ids.count(i) > 1}
    if dup:
        problemas["4.1.1 IDs duplicados"].append(", ".join(list(dup)[:5]))

    # --- tabindex positivo ---
    for el in soup.find_all(attrs={"tabindex": True}):
        try:
            if int(el["tabindex"]) > 0:
                problemas["2.4.3 tabindex positivo"].append(f"tabindex={el['tabindex']} em <{el.name}>")
        except ValueError:
            pass

    # --- iframes ---
    for ifr in soup.find_all("iframe"):
        if not ifr.get("title"):
            problemas["4.1.2 iframe sem title"].append(ifr.get("src", "?")[:80])

    # --- tabelas ---
    for tab in soup.find_all("table"):
        if not tab.find("caption") and not tab.get("aria-label") and not tab.get("role"):
            problemas["1.3.1 Tabela sem caption/label"].append(txt(tab)[:60])

    # --- viewport e zoom ---
    vp = soup.find("meta", attrs={"name": "viewport"})
    if vp and re.search(r"(user-scalable\s*=\s*no|maximum-scale\s*=\s*1(\.0)?\s*[\"'])", str(vp), re.I):
        problemas["1.4.4 Zoom bloqueado no viewport"].append(str(vp)[:120])

    # --- role=status / aria-live para resultados de busca dinâmicos (informativo) ---
    stats = {
        "h1": niveis.count(1),
        "imgs": len(soup.find_all("img")),
        "links": len(soup.find_all("a", href=True)),
        "buttons": len(soup.find_all("button")),
        "status_live": len(soup.select('[role="status"], [aria-live]')),
        "kb_bytes": len(html) // 1024,
        "title": txt(soup.title),
    }
    return url, dict(problemas), stats

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("urls", type=Path, help="Lista de URLs, uma por linha")
    parser.add_argument("saida", type=Path, help="Relatório JSON")
    parser.add_argument("--strict", action="store_true", help="Falha se houver problemas ou páginas não verificadas")
    args = parser.parse_args()
    urls = [u.strip() for u in args.urls.read_text(encoding="utf-8-sig").splitlines() if u.strip()]
    if not urls:
        parser.error("a lista de URLs está vazia")
    resultados = {}
    stats_all = {}
    with ThreadPoolExecutor(max_workers=10) as ex:
        futs = {ex.submit(audit, u): u for u in urls}
        for i, f in enumerate(as_completed(futs), 1):
            url, probs, st = f.result()
            resultados[url] = probs
            if st:
                stats_all[url] = st
            if i % 25 == 0:
                print(f"  ...{i}/{len(urls)}", file=sys.stderr)
    with args.saida.open("w", encoding="utf-8") as report:
        json.dump({"resultado": resultados, "stats": stats_all}, report, ensure_ascii=False, indent=1)
    # resumo
    totais = defaultdict(int)
    paginas_com_prob = 0
    for url, probs in resultados.items():
        if probs and "_http" not in probs and "_erro" not in probs:
            paginas_com_prob += 1
        for regra, evs in probs.items():
            totais[regra] += len(evs) if not regra.startswith("_") else 0
    print(f"\nPÁGINAS AUDITADAS: {len(resultados)}")
    print(f"PÁGINAS COM ≥1 PROBLEMA (excl. erros rede): {paginas_com_prob}")
    for regra, n in sorted(totais.items(), key=lambda x: -x[1]):
        if n:
            print(f"  {regra}: {n} ocorrências")
    if args.strict and any(resultados.values()):
        raise SystemExit(1)

if __name__ == "__main__":
    main()
