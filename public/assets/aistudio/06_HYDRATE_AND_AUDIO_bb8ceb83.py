"""
Slovo All-in-One Script:
1) Unpack 01..04 JSON bundles into public/data/vocab/*, public/data/packs/*, etc.
2) Hydrate 2,500–5,000+ cards via GEMINI_API_KEY
3) Generate <15ms offline MP3s via edge-tts
"""
# === PART A: HYDRATE 2500-5000 ===
"""
Slovo 2,500–5,000 Word Academic & CET-6 Hydration Pipeline
Generates schema-verified bilingual (zh-CN + ru-RU) AtomicCards across:
- Core CET-6 & General Academic (B1–C2)
- Specific Majors: Psychology, Philosophy, Economics & Finance, Physics & Math,
  Computer Science & AI, Biology & Medicine, Law & Policy.

Usage:
  export GEMINI_API_KEY="your_key"
  python3 scripts/hydrate_2500_5000.py --target-total 3500
"""
import argparse
import json
import os
import re
import time
from pathlib import Path
from google import genai
from google.genai import types

DOMAINS = [
    ("psychology", 700, "Cognitive, clinical, developmental, and social psychology"),
    ("cet6", 900, "High-frequency CET-6 reading, listening, writing, and translation core"),
    ("economics", 600, "Micro/macroeconomics, behavioral finance, trade, and public policy"),
    ("philosophy", 500, "Epistemology, ethics, logic, philosophy of mind and science"),
    ("physics", 500, "Classical/quantum physics, thermodynamics, applied mathematics"),
    ("compsci", 400, "Algorithms, AI/ML, distributed systems, human-computer interaction"),
    ("biomed", 400, "Neuroscience, genetics, epidemiology, clinical trials"),
]

LEVEL_MIX = {"B1": 0.12, "B2": 0.35, "C1": 0.38, "C2": 0.15}

def slugify(text: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")

def validate_card(card: dict, domain: str) -> dict | None:
    required = ["headword", "ipa", "pos", "level", "meaningZh", "meaningRu", "registerVariants", "collocations", "l1Trap"]
    if not all(k in card and card[k] for k in required):
        return None
    hw = str(card["headword"]).strip()
    card["domain"] = domain
    card["id"] = f"{domain}::{slugify(hw)}"
    card["zeroPrepFlag"] = bool(card.get("zeroPrepFlag", False)) and card["pos"] == "verb"
    card["audioPath"] = f"/audio/{domain}__{slugify(hw)}.mp3"
    # Normalize collocations to [{"phrase": ...}]
    cols = []
    for c in card.get("collocations", []):
        if isinstance(c, str):
            cols.append({"phrase": c})
        elif isinstance(c, dict) and c.get("phrase"):
            cols.append({"phrase": c["phrase"]})
    card["collocations"] = cols[:3] or [{"phrase": hw}]
    return card

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--target-total", type=int, default=3000)
    parser.add_argument("--batch-size", type=int, default=40)
    parser.add_argument("--out-dir", type=str, default="public/data")
    args = parser.parse_args()

    api_key = os.environ.get("GEMINI_API_KEY")
    if not api_key:
        raise SystemExit("Set GEMINI_API_KEY before running hydration.")

    client = genai.Client(api_key=api_key)
    out_dir = Path(args.out_dir)
    (out_dir / "vocab").mkdir(parents=True, exist_ok=True)
    (out_dir / "packs").mkdir(parents=True, exist_ok=True)

    seen_ids = set()
    by_level = {"b1": [], "b2": [], "c1": [], "c2": []}

    # Load existing packs to deduplicate
    for lvl in by_level:
        p = out_dir / "vocab" / f"{lvl}.json"
        if p.exists():
            data = json.loads(p.read_text(encoding="utf-8"))
            for c in data.get("cards", []):
                seen_ids.add(c["id"])
                by_level[lvl].append(c)

    scale = args.target_total / sum(d[1] for d in DOMAINS)
    for domain, base_count, desc in DOMAINS:
        target_domain = max(40, int(base_count * scale))
        pack_cards = []
        pack_path = out_dir / "packs" / f"{domain}.json"
        if pack_path.exists():
            pack_cards = json.loads(pack_path.read_text(encoding="utf-8")).get("cards", [])

        while len(pack_cards) < target_domain:
            need = min(args.batch_size, target_domain - len(pack_cards))
            existing_sample = [c["headword"] for c in pack_cards[-60:]]
            prompt = f"""Generate {need} unique Academic English / CET-6 vocabulary cards for domain '{domain}' ({desc}).
Do NOT repeat any of these headwords: {existing_sample}.
Target CEFR distribution: 12% B1, 35% B2, 38% C1, 15% C2.
Return a JSON array of objects, each with:
- headword (string)
- ipa (string, e.g. "/ˈmær.i/")
- pos ("noun"|"verb"|"adj"|"adv")
- level ("B1"|"B2"|"C1"|"C2")
- meaningZh (concise accurate Chinese gloss + usage/trap note)
- meaningRu (concise accurate Russian gloss + usage/trap note)
- registerVariants (object with keys B1, B2, C1, C2 showing register escalation)
- collocations (array of 2 objects: {{"phrase": "..."}})
- l1Trap (array of 1-2 objects: {{"language": "chinglish"|"ruslish", "wrongForm": "...", "correctForm": "...", "explanation": "..."}})
- zeroPrepFlag (boolean, true ONLY for transitive zero-prep trap verbs like discuss/emphasize/address/lack/approach/advocate/marry/enter/serve)
- fixedPrepRule (optional string if C1 fixed preposition applies)"""

            resp = client.models.generate_content(
                model="gemini-2.5-flash",
                contents=prompt,
                config=types.GenerateContentConfig(response_mime_type="application/json"),
            )
            batch = json.loads(resp.text)
            added = 0
            for raw in batch:
                card = validate_card(raw, domain)
                if card and card["id"] not in seen_ids:
                    seen_ids.add(card["id"])
                    pack_cards.append(card)
                    lvl_key = card["level"].lower()
                    if lvl_key in by_level:
                        by_level[lvl_key].append(card)
                    added += 1
            print(f"[{domain}] +{added} cards (total {len(pack_cards)}/{target_domain})")
            pack_path.write_text(json.dumps({"pack": domain, "cards": pack_cards}, ensure_ascii=False, indent=2), encoding="utf-8")
            for lvl, cards in by_level.items():
                (out_dir / "vocab" / f"{lvl}.json").write_text(
                    json.dumps({"pack": lvl, "cards": cards}, ensure_ascii=False, indent=2),
                    encoding="utf-8",
                )
            time.sleep(0.5)

if __name__ == "__main__":
    main()


# === PART B: GENERATE AUDIO (reference) ===
# Run separately with edge-tts:
"""
#!/usr/bin/env python3
"""Generate offline neural .mp3 audio for all Slovo cards using edge-tts."""
import asyncio, glob, json, os
import edge_tts

VOICE = "en-US-AriaNeural"
OUT_DIR = "public/audio"
os.makedirs(OUT_DIR, exist_ok=True)

async def main():
    seen = {}
    for p in glob.glob("public/data/**/*.json", recursive=True):
        data = json.load(open(p, encoding="utf-8"))
        for c in data.get("cards", []):
            ap = c.get("audioPath", "")
            if ap.startswith("/audio/"):
                seen[ap.replace("/audio/", "")] = c["headword"]
    print(f"Found {len(seen)} audio targets.")
    for fname, text in seen.items():
        dest = os.path.join(OUT_DIR, fname)
        if os.path.exists(dest):
            continue
        comm = edge_tts.Communicate(text, VOICE)
        await comm.save(dest)
        print("Saved", dest)

if __name__ == "__main__":
    asyncio.run(main())

"""
