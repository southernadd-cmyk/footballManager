# Bulk continuity research

The manifest derives 72 lower-division source pairs from the existing game database. The previous-season URLs are derived, not individually verified. Obtain roster CSVs through permitted access or manually transcribe them. Each CSV requires club,name,source (club must match manifest). Preserve one row per player identity; duplicate normalized names are flagged for manual review.

Run:

    python research/compare_seasons.py previous.csv current.csv report.json --offset 0 --limit 24

Use offsets 24 and 48 for subsequent divisions. No network fetching, access restriction bypass, or gameplay changes. Overlap is provisional evidence only; check transfers before activation. Missing input is explicitly reported rather than interpreted as an empty squad.
