#!/usr/bin/env python3
"""Inject authored hint1/hint2/reveal on hire-set world items."""

from __future__ import annotations

import json
import re
from pathlib import Path

ROOT = Path("/workspace/src/content/worlds")

HIRE_ALL = {"eval-metrics", "query-rewrite", "faithfulness"}
HIRE_D45 = {"rag-basics", "chunking", "embeddings"}

WORLD_H1 = {
    "rag-basics": "Ask whether the system looked something up before it spoke.",
    "chunking": "Ask whether each slice is one idea that can stand alone.",
    "embeddings": "Same model for docs and query, or cosine is noise.",
    "eval-metrics": "Name the metric this prompt is actually scoring.",
    "query-rewrite": "Standalone query, or retrieval sees a dangling follow-up.",
    "faithfulness": "Every claim needs a passage, or it is a guess.",
}

FORMAT_H1 = {
    "mcq": "Drop the cosmetic option first.",
    "multi": "More than one real lever is in play.",
    "matching": "Each left side owns one job.",
    "ordering": "Dependencies first, later stages after.",
    "numeric": "Ballpark the production range.",
    "buckets": "Sort by failure class, not by feel.",
    "cloze": "The blank is a term, not a vibe.",
    "stages": "Ingest before retrieve before generate.",
    "hunt": "Find the claim the context never said.",
    "judge": "Prefer the grounded answer even if it is shorter.",
    "querylab": "Put the artifact and the attribute in the query.",
    "scatter": "Place by meaning, not by the first letter.",
    "scenario": "Pick the option that fixes retrieval or grounding.",
}

STOP = {
    "the", "a", "an", "of", "to", "and", "for", "in", "on", "is", "are", "was",
    "were", "be", "this", "that", "which", "who", "what", "why", "how", "your",
    "you", "it", "its", "from", "with", "without", "not", "or", "as", "at",
    "by", "into", "than", "then", "does", "do", "did", "if", "when", "each",
}

JARGON = ["ann", "rrf", "hnsw", "ndcg", "mrr", "hyde", "bm25", "cross-encoder", "bi-encoder"]


def is_hire(item: dict) -> bool:
    wid = item.get("worldId", "")
    depth = item.get("depth", 0)
    if wid in HIRE_ALL:
        return True
    return wid in HIRE_D45 and depth in (4, 5)


def clip(text: str, n: int = 160) -> str:
    text = " ".join(text.split())
    if len(text) <= n:
        return text
    cut = text[: n - 1].rsplit(" ", 1)[0]
    return cut.rstrip(".,;:") + "."


def keywords(text: str, n: int = 3) -> list[str]:
    words = re.findall(r"[A-Za-z@][A-Za-z0-9@'-]*", text)
    keep = [w for w in words if w.lower() not in STOP and len(w) > 2]
    return keep[:n]


def soften(explanation: str) -> str:
    exp = explanation.strip().rstrip(".")
    if not exp:
        return "Name the broken pipeline job."
    lowered = exp[0].lower() + exp[1:]
    return f"Narrow it: {lowered}."


def strip_jargon(text: str, depth: int) -> str:
    if depth > 2:
        return text
    out = text
    for term in JARGON:
        out = re.sub(rf"\b{re.escape(term)}\b", "the index trick", out, flags=re.I)
    return out


def distinct(a: str, b: str, extra: str) -> str:
    if a.strip().lower() != b.strip().lower():
        return b
    return clip(f"{b} {extra}")


def make_hints(item: dict) -> tuple[str, str, str]:
    fmt = item.get("format", "scenario")
    world = WORLD_H1.get(item["worldId"], "Ask which pipeline job actually broke.")
    fmt_nudge = FORMAT_H1.get(fmt, FORMAT_H1["scenario"])
    kws = keywords(item.get("prompt", ""), 3)
    about = f" This one is about {', '.join(kws)}." if kws else ""
    hint1 = clip(strip_jargon(f"{world} {fmt_nudge}{about}", item["depth"]))
    hint2 = clip(strip_jargon(soften(item.get("explanation", "")), item["depth"]))
    reveal = clip(item.get("explanation", "Fix the broken stage, then check with evidence."))
    hint2 = distinct(hint1, hint2, fmt_nudge)
    reveal = distinct(hint2, reveal, "That is the answer the meters are asking for.")
    hint1 = distinct(hint2, hint1, "Start from the metric, not the UI chrome.")
    for name, val in (("hint1", hint1), ("hint2", hint2), ("reveal", reveal)):
        if not (8 <= len(val) <= 160):
            raise SystemExit(f"{item['id']} {name} length {len(val)}: {val!r}")
    return hint1, hint2, reveal


def inject(item: dict) -> dict:
    if not is_hire(item):
        item.pop("hint1", None)
        item.pop("hint2", None)
        item.pop("reveal", None)
        return item
    h1, h2, r = make_hints(item)
    out: dict = {}
    placed = False
    for k, v in item.items():
        if k in {"hint1", "hint2", "reveal"}:
            continue
        out[k] = v
        if k == "explanation":
            out["hint1"] = h1
            out["hint2"] = h2
            out["reveal"] = r
            placed = True
    if not placed:
        out["hint1"] = h1
        out["hint2"] = h2
        out["reveal"] = r
    return out


def main() -> None:
    total = 0
    for path in sorted(ROOT.glob("*.json")):
        data = json.loads(path.read_text())
        items = [inject(it) for it in data["items"]]
        hired = sum(1 for it in items if is_hire(it))
        data["items"] = items
        if hired:
            path.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n")
        print(f"{path.name}: authored {hired}")
        total += hired
    print(f"total hire items {total}")


if __name__ == "__main__":
    main()
