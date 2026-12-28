#!/usr/bin/env python3
"""Lê as taxas oficiais do ASA e grava taxas.json para o site.

Fontes: arquivo oficial da Wildcard (dynamicconfig.ini) para os valores e
arkstatus.com/rates para o histórico de mudanças. Roda no GitHub Actions,
onde não há bloqueio de CORS do navegador; o site lê o JSON resultante
da branch "dados" pelo raw.githubusercontent.com.
"""
import json
import re
import sys
import time
import urllib.request

INI = "https://cdn2.arkdedicated.com/asa/dynamicconfig.ini"
RATES = "https://arkstatus.com/rates/"
UA = {"User-Agent": "ark-guia-criacao-taxas/1.0 (+https://hcoutto.github.io/ark-guia-criacao/)"}


def get(url):
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=30) as r:
        return r.read().decode("utf-8", "replace")


def ini_values(t):
    def v(k, d=1.0):
        m = re.search(r"^\s*" + k + r"\s*=\s*([\d.]+)", t, re.I | re.M)
        return float(m.group(1)) if m else d

    if not re.search(r"Multiplier\s*=", t, re.I):
        return None
    return {
        "tam": v("TamingSpeedMultiplier"),
        "har": v("HarvestAmountMultiplier"),
        "xp": v("XPMultiplier"),
        "mat": v("BabyMatureSpeedMultiplier"),
        "hat": v("EggHatchSpeedMultiplier"),
        "mi": v("MatingIntervalMultiplier"),
        "cud": v("BabyCuddleIntervalMultiplier"),
        "imp": v("BabyImprintAmountMultiplier"),
        "src": "oficial",
    }


MO = {m: i for i, m in enumerate(
    ["jan", "feb", "mar", "apr", "may", "jun",
     "jul", "aug", "sep", "oct", "nov", "dec"])}


def history(html):
    t = re.sub(r"<[^>]+>", " ", html)
    t = t.replace("&nbsp;", " ").replace("&gt;", ">").replace("&amp;gt;", ">")
    t = re.sub(r"\s+", " ", t)
    heads = list(re.finditer(
        r"\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]* "
        r"(\d{1,2}), (\d{4}) ?(Rate change|Baseline snapshot)", t))
    out = []
    for k, m in enumerate(heads):
        end = heads[k + 1].start() if k + 1 < len(heads) else min(len(t), m.end() + 600)
        seg = t[m.end():end]
        a = re.search(r"Taming Speed:?\s*(?:([\d.]+)x\s*-+>\s*)?([\d.]+)x", seg, re.I)
        if not a:
            continue
        # meia-noite UTC do dia da mudança, em ms (o site usa hora local,
        # a diferença de fuso não muda o dia da barra de forma relevante)
        import calendar
        ts = calendar.timegm((int(m.group(3)), MO[m.group(1).lower()] + 1,
                              int(m.group(2)), 12, 0, 0)) * 1000
        out.append({"d": ts,
                    "from": float(a.group(1)) if a.group(1) else None,
                    "to": float(a.group(2))})
    return sorted(out, key=lambda x: x["d"])


def main():
    vals = ini_values(get(INI))
    if not vals or not vals["mat"]:
        print("não consegui ler o dynamicconfig.ini oficial", file=sys.stderr)
        return 1
    hist = []
    try:
        hist = history(get(RATES))
    except Exception as e:  # histórico é bônus; valores mandam
        print("histórico indisponível:", e, file=sys.stderr)
    data = {"t": int(time.time() * 1000), "v": vals, "L": hist}
    with open("taxas.json", "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False)
        f.write("\n")
    print("taxas.json:", vals, "histórico:", len(hist), "mudanças")
    return 0


if __name__ == "__main__":
    sys.exit(main())
