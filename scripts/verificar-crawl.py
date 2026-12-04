"""Compare the public crawl files served over HTTP with the generated catalog."""

import json
import os
import re
import urllib.request
from urllib.robotparser import RobotFileParser
import xml.etree.ElementTree as ET
from datetime import datetime
from pathlib import Path

ORIGIN = "https://gabaru.com.br"
BASE = os.environ.get("VERIFY_BASE_URL", "http://localhost:3000").rstrip("/")
NS = {"s": "http://www.sitemaps.org/schemas/sitemap/0.9"}


def get(path):
    with urllib.request.urlopen(BASE + path, timeout=30) as response:
        return response.read().decode("utf-8")


def verify_sitemaps():
    manifest = json.loads(Path("src/data/seo-publico.json").read_text(encoding="utf-8"))
    root = ET.fromstring(get("/sitemap.xml"))
    assert root.tag == f"{{{NS['s']}}}sitemapindex"
    parts = [entry.text for entry in root.findall("s:sitemap/s:loc", NS)]
    assert len(parts) == len(set(parts)), "Partes duplicadas no índice"

    editorial_dates = json.loads(Path("src/data/editorial/atualizacoes-publicas.json").read_text(encoding="utf-8"))
    seen = set()
    dated = 0
    expected_parts = set()
    for family, records in manifest["families"].items():
        expected = {ORIGIN + record["loc"]: editorial_dates.get(record["loc"]) for record in records}
        actual = {}
        for offset in range(0, len(records), 2000):
            index = offset // 2000
            suffix = f"-{index}" if index else ""
            path = f"/sitemap-{family}{suffix}.xml"
            expected_parts.add(ORIGIN + path)
            document = ET.fromstring(get(path))
            assert document.tag == f"{{{NS['s']}}}urlset", path
            entries = document.findall("s:url", NS)
            assert 0 < len(entries) <= 2000, path
            for entry in entries:
                url = entry.findtext("s:loc", namespaces=NS)
                if url == ORIGIN:
                    url += "/"
                lastmod = entry.findtext("s:lastmod", namespaces=NS)
                assert url and url.startswith(ORIGIN + "/") and "?" not in url, url
                assert url not in seen, f"URL duplicada: {url}"
                if lastmod is not None:
                    datetime.fromisoformat(lastmod.replace("Z", "+00:00"))
                    dated += 1
                seen.add(url)
                actual[url] = lastmod
        assert actual == expected, f"URLs ou datas divergentes na família {family}"
        print(f"{family}: {len(actual)} URLs canônicas")
    assert set(parts) == expected_parts, "Índice aponta para partes inesperadas ou omite partes"
    print(f"Sitemap: {len(parts)} partes e {len(seen)} URLs únicas, {dated} com data editorial")


def verify_robots_and_llms():
    robots = get("/robots.txt")
    for agent in ("Googlebot", "Bingbot", "OAI-SearchBot", "ChatGPT-User", "GPTBot",
                  "ClaudeBot", "Claude-SearchBot", "Google-Extended", "PerplexityBot", "Amazonbot", "Applebot-Extended"):
        assert re.search(rf"^User-agent:\s*{re.escape(agent)}\s*$", robots, re.I | re.M), agent
    assert re.findall(r"^Sitemap:\s*(\S+)\s*$", robots, re.I | re.M) == [ORIGIN + "/sitemap.xml"]
    assert not re.search(r"^Host:", robots, re.I | re.M)
    for rule in ("/api/", "/painel", "/*?*sort=", "/*?*page=", "/*?*busca="):
        assert f"Disallow: {rule}" in robots
    assert not re.search(r"^Disallow:[ \t]*/[ \t]*$", robots, re.I | re.M)
    parser = RobotFileParser()
    parser.parse(robots.splitlines())
    for agent in ("Googlebot", "Bingbot", "OAI-SearchBot", "Claude-SearchBot", "PerplexityBot"):
        for path in ("/etec", "/guia-etec", "/provas/etec/2026-2", "/verificador"):
            assert parser.can_fetch(agent, ORIGIN + path), (agent, path)
        for path in ("/painel", "/api/v1/etec"):
            assert not parser.can_fetch(agent, ORIGIN + path), (agent, path)

    guide = get("/llms.txt")
    assert re.match(r"^# Gabaru\n\n> ", guide), "Descrição Markdown ausente no llms.txt"
    links = re.findall(r"^- \[([^\]]+)\]\((https://[^()\s]+)\)$", guide, re.M)
    manifest = json.loads(Path("src/data/seo-publico.json").read_text(encoding="utf-8"))
    expected = {
        ORIGIN + item["loc"]
        for family in ("hubs", "livros")
        for item in manifest["families"][family]
    } | {ORIGIN + "/llms-full.txt", ORIGIN + "/sitemap.xml"}
    assert len(links) == len(expected), "Links duplicados ou ausentes no llms.txt"
    assert {url for _label, url in links} == expected, "URLs fora do catálogo no llms.txt"
    full = get("/llms-full.txt")
    assert "# Gabaru" in full and ORIGIN in full
    print(f"robots.txt e llms válidos. {len(links)} links no índice Markdown.")


if __name__ == "__main__":
    verify_sitemaps()
    verify_robots_and_llms()
