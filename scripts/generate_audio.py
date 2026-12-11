#!/usr/bin/env python3
"""
Slovo Batch Audio Builder (edge-tts en-US-AriaNeural)
Generates local /public/audio/<domain>__<slug>.mp3 files for sub-15ms offline playback.
Usage: pip install edge-tts && python3 scripts/generate_audio.py
"""
import asyncio
import json
import re
from pathlib import Path

VOICE = "en-US-AriaNeural"


def slugify(text: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")


async def synth_card(headword: str, out_file: Path, sem: asyncio.Semaphore) -> None:
    import edge_tts

    if out_file.exists():
        return
    async with sem:
        communicate = edge_tts.Communicate(headword, VOICE, rate="-4%")
        await communicate.save(str(out_file))


async def main() -> None:
    audio_dir = Path("public/audio")
    audio_dir.mkdir(parents=True, exist_ok=True)
    sem = asyncio.Semaphore(6)
    tasks = []

    for pack_file in sorted(Path("public/data/packs").glob("*.json")):
        cards = json.loads(pack_file.read_text(encoding="utf-8"))
        for card in cards:
            domain = card["domain"]
            slug = slugify(card["headword"])
            out_file = audio_dir / f"{domain}__{slug}.mp3"
            tasks.append(synth_card(card["headword"], out_file, sem))

    print(f"Synthesizing {len(tasks)} audio tracks with {VOICE}...")
    await asyncio.gather(*tasks)
    print("Audio generation complete.")


if __name__ == "__main__":
    asyncio.run(main())
