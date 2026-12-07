# Build 21 — v1.7 catalog expansion

- SKPORT subTypeId 4/6 pages use dynamic data and their full lists were not accessible in this environment. Cross-reference: Warfarin Wiki localized v1.7 catalog lists (2026-11-25), not a claim of complete official SKPORT coverage.
- 2,028 rows, 118 new (41 equipment, 26 industrial materials, 44 resources, 7 other items), 14 existing rows updated. 291 individual equipment entries; 121 unique industrial product names from the compared list covered. Other item types were not exhaustively reconciled.
- Luminarite / 명형 식양 and CuPKG Luminarite Component / 적동 명양 부품 were already present in Build 20. Build 21 rechecks them, preserves existing ID, improves filtered search fallback, versioned data fetch and footer version display. Actual deployed site not verified or modified.
- 1,843 entries with thumbnail URLs, 185 without. New URL candidates are based on matched detail IDs; two sample URLs were directly opened, not every candidate. See unresolved-images.tsv and current-catalog-report.json.
- Full offline-preview data rebuild, JSON validation, JS syntax, application search/filter test (DOM stub), HTTP response test passed. Actual Chromium localhost navigation blocked by environment policy; real browser rendering and GitHub deployment unverified. Japanese reading generation is preview locally; CI full generation remains enabled.
- Existing aliases, category structure, left copy button, favorites and multilingual data retained. All 2,028 entries have nonempty names in four languages; this is not an independent official accuracy guarantee.
