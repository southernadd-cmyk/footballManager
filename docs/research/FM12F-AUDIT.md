# FM12F — Candidate roster audit

Run `node tools/roster-audit.cjs` or `node tools/roster-audit.cjs --json` for detailed evidence and review queues. The audit distinguishes active historical candidates, staged candidates, recovered names and explicitly fictional starting reserves. The previous audit incorrectly counted active historical candidates as fictional; this is corrected.

Cross-club normalized name matches flag potential transfers or distinct same-name players; never automatically delete either record. Within-club matches require identity review. Goalkeeper shortages and unavailable formations are reported, not silently padded. Source URL presence is not proof of membership, age, role or legal reuse. Opening-day and birth-date verification remain zero certified records until player-level evidence is recorded. No automatic activation or gameplay changes.

CI gates structural coverage and valid role keys, not historical truth. Subsequent stages must verify actual source records, transfer dates, ages and reserve coverage and establish a safe variable-squad activation policy.