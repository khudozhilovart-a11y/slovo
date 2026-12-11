#!/usr/bin/env python3
"""
Slovo 2,500–5,000+ Vocabulary Hydration Pipeline (GEMINI_API_KEY)
Batched, deduplicated, schema-validated academic card builder for:
  - /public/data/packs/{psychology,cet6,economics,philosophy,physics}.json
  - /public/data/vocab/{b1,b2,c1,c2}.json
"""
import json
import os
import sys
from pathlib import Path
from typing import Any

TARGET_DISTRIBUTION = {
    "psychology": 1100,
    "cet6": 1300,
    "economics": 750,
    "philosophy": 650,
    "physics": 700,
}

REQUIRED_FIELDS = {
    "id",
    "headword",
    "ipa",
    "pos",
    "level",
    "domain",
    "subdomain",
    "meaningZh",
    "meaningRu",
    "registerVariants",
    "examples",
    "collocations",
}


def validate_card(card: dict[str, Any]) -> bool:
    if not REQUIRED_FIELDS.issubset(card.keys()):
        return False
    if card["level"] not in ("B1", "B2", "C1", "C2"):
        return False
    rv = card.get("registerVariants", {})
    if not all(k in rv for k in ("B1", "B2", "C1", "C2")):
        return False
    return bool(card["headword"] and card["meaningZh"] and card["meaningRu"])


def hydrate_domain(domain: str, target_count: int, batch_size: int = 40) -> None:
    api_key = os.environ.get("GEMINI_API_KEY")
    if not api_key:
        print("Error: GEMINI_API_KEY environment variable is required.", file=sys.stderr)
        sys.exit(1)

    from google import genai  # pip install google-genai

    client = genai.Client(api_key=api_key)
    out_path = Path("public/data/packs") / f"{domain}.json"
    out_path.parent.mkdir(parents=True, exist_ok=True)

    existing: list[dict[str, Any]] = []
    if out_path.exists():
        existing = json.loads(out_path.read_text(encoding="utf-8"))

    seen = {c["headword"].strip().lower() for c in existing}
    print(f"[{domain}] Existing: {len(existing)} / Target: {target_count}")

    while len(existing) < target_count:
        remaining = min(batch_size, target_count - len(existing))
        sample_seen = list(seen)[-80:]
        prompt = f"""
Generate {remaining} unique Academic English vocabulary cards (CEFR B1–C2) for domain "{domain}".
Exclude these already-generated headwords: {json.dumps(sample_seen)}.
Return ONLY a valid JSON array where each object strictly follows:
{{
  "id": "{domain}-<slug>",
  "headword": "<term>",
  "ipa": "/.../",
  "pos": "<n.|v.|adj.|adv.|n. phr.|v. phr.>",
  "level": "B1|B2|C1|C2",
  "domain": "{domain}",
  "subdomain": "<specific subfield>",
  "meaningZh": "<accurate Chinese gloss + nuance>",
  "meaningRu": "<accurate Russian gloss + nuance>",
  "registerVariants": {{"B1": "...", "B2": "...", "C1": "...", "C2": "..."}},
  "examples": [{{"en": "...", "zh": "...", "ru": "...", "contextTag": "..."}}],
  "collocations": [{{"phrase": "...", "zh": "...", "ru": "..."}}],
  "wordFamily": {{"noun": "...", "verb": "...", "adj": "..."}},
  "audioPath": "/audio/{domain}__<slug>.mp3"
}}
"""
        resp = client.models.generate_content(
            model="gemini-4-hydrogen",
            contents=prompt,
            config={"response_mime_type": "application/json"},
        )
        batch = json.loads(resp.text)
        added = 0
        for item in batch:
            hw = str(item.get("headword", "")).strip().lower()
            if hw and hw not in seen and validate_card(item):
                seen.add(hw)
                existing.append(item)
                added += 1
        out_path.write_text(json.dumps(existing, ensure_ascii=False, indent=2), encoding="utf-8")
        print(f"[{domain}] +{added} -> {len(existing)}/{target_count}")
        if added == 0:
            break


def rebuild_level_chunks() -> None:
    vocab_dir = Path("public/data/vocab")
    vocab_dir.mkdir(parents=True, exist_ok=True)
    buckets: dict[str, list[dict[str, Any]]] = {"b1": [], "b2": [], "c1": [], "c2": []}
    for pack_file in Path("public/data/packs").glob("*.json"):
        for card in json.loads(pack_file.read_text(encoding="utf-8")):
            lvl = card["level"].lower()
            if lvl in buckets:
                buckets[lvl].append(card)
    for lvl, cards in buckets.items():
        (vocab_dir / f"{lvl}.json").write_text(
            json.dumps(cards, ensure_ascii=False, indent=2), encoding="utf-8"
        )


if __name__ == "__main__":
    domains = sys.argv[1:] or list(TARGET_DISTRIBUTION.keys())
    for d in domains:
        if d in TARGET_DISTRIBUTION:
            hydrate_domain(d, TARGET_DISTRIBUTION[d])
    rebuild_level_chunks()
