#!/usr/bin/env python3
"""Compare locally obtained, permitted season roster CSVs; never fetch websites."""
import argparse
import csv
import json
import unicodedata
from pathlib import Path

def key(name):
    return " ".join(unicodedata.normalize("NFC", name).casefold().split())

def load(path):
    result = {}
    with path.open(encoding="utf-8-sig", newline="") as f:
        reader = csv.DictReader(f)
        if not {"club", "name", "source"}.issubset(reader.fieldnames or []):
            raise ValueError("Required CSV columns: club,name,source")
        for row in reader:
            club, name, source = (row[k].strip() for k in ("club","name","source"))
            if not club or not name or not source.startswith(("https://","http://")):
                raise ValueError("Missing club/name/source URL")
            bucket = result.setdefault(club, {})
            bucket.setdefault(key(name), []).append({"name":name,"source":source})
    return result

def compare(previous, current, clubs):
    report = []
    for club in clubs:
        a, b = previous.get(club), current.get(club)
        if not a or not b:
            report.append({"club":club,"status":"missing input","missing":[s for s,v in [("1989/90",a),("1990/91",b)] if not v]})
            continue
        overlap = []
        ambiguous = []
        for k in sorted(a.keys() & b.keys()):
            if len(a[k]) != 1 or len(b[k]) != 1:
                ambiguous.append({"previous":a[k],"current":b[k]})
            else:
                overlap.append({"previous":a[k][0],"current":b[k][0],"confidence":"provisional continuity; verify transfers"})
        report.append({"club":club,"status":"compared","overlap":overlap,"ambiguous":ambiguous,
                       "current_only":[b[k] for k in sorted(b.keys()-a.keys())],
                       "previous_only":[a[k] for k in sorted(a.keys()-b.keys())]})
    return report

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("previous",type=Path)
    p.add_argument("current",type=Path)
    p.add_argument("output",type=Path)
    p.add_argument("--offset",type=int,default=0)
    p.add_argument("--limit",type=int,default=24)
    args=p.parse_args()
    if args.offset<0 or args.limit<1:
        p.error("offset must be nonnegative and limit positive")
    manifest=json.loads(Path(__file__).with_name("season-source-manifest.json").read_text(encoding="utf-8"))
    clubs=[r["club"] for r in manifest][args.offset:args.offset+args.limit]
    result=compare(load(args.previous),load(args.current),clubs)
    args.output.write_text(json.dumps({"cutoff":"1990-08-25","clubs":result},indent=2,ensure_ascii=False)+"\n",encoding="utf-8")
if __name__=="__main__":
    main()
