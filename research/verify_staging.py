"""Verify the supplied raw research files before any gameplay import."""
import csv
import hashlib
import json
from collections import Counter
from pathlib import Path
import sys

def main():
    root = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).with_name("staging")
    manifest = json.loads(Path(__file__).with_name("staging-manifest.json").read_text(encoding="utf-8"))
    for item in manifest["files"]:
        data = (root / item["name"]).read_bytes()
        if len(data) != item["bytes"] or hashlib.sha256(data).hexdigest() != item["sha256"]:
            raise ValueError("File integrity mismatch: " + item["name"])
    rows = json.loads((root / "squads_1990_91.json").read_text(encoding="utf-8"))
    clubs = json.loads((root / "club_summaries_1990_91.json").read_text(encoding="utf-8"))
    with (root / "squads_1990_91.csv").open(encoding="utf-8-sig", newline="") as f:
        csv_rows = list(csv.DictReader(f))
    def keys(items):
        return Counter((r["club"], r["name"]) for r in items)
    if len(rows) != manifest["records"] or keys(rows) != keys(csv_rows):
        raise ValueError("Player record mismatch")
    if len(clubs) != manifest["clubs"] or len({r["club"] for r in clubs}) != manifest["clubs"]:
        raise ValueError("Club count mismatch")
    if {r["club"] for r in rows} != {r["club"] for r in clubs}:
        raise ValueError("Club coverage mismatch")
    if Counter(r["confidence"] for r in rows) != manifest["confidence"]:
        raise ValueError("Confidence counts mismatch")
    if sum(r["openingDayMember"] is True for r in rows) != manifest["openingDayMembers"]:
        raise ValueError("Opening-day count mismatch")
    print("Raw research integrity verified. No historical assertions or gameplay activation implied.")
if __name__ == "__main__":
    main()
