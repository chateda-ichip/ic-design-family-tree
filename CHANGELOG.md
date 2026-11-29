# 1.0.0-rc1 — 2026-11-29

- Add 6 profiles and 9 explicitly recorded advisor relationships from Tokyo Tech thesis archives; resolve 5 pending candidates; enrich Okada, Matsuzawa and Siriburanon profiles.
- Evidence filter applies to traversal, placement, radial, tree and group views; profiles retain all evidence.
- Stable scholar links and canonical JSON download; source and relationship dates displayed.
- Stricter date, legacy allowlist and source type validation; corpus-size-independent regression tests.
- Preserve all existing layout anchors; release workflow includes browser tests.
- Candidate only: no online deployment, no portrait assets, historical records not fully independently audited.

# Changelog

## 0.9.0-dev
- Congestion-aware candidate generation and two-pass rip-up/reroute, segment-overlap and crossing measurement; global geometry is precomputed during builds.
- Stable global placement anchor and non-overlapping incremental insertion; explicit full reflow only. Commit reviewed anchor updates when publishing a new data snapshot.
- Two-level visual group overview (79 groups for the unchanged 1,036-person corpus). Aggregation preserves all recorded relationships without asserting new doctoral relationships.
- Local CSV-to-JSON proposal desk, independent Python checks and review-only staging; no automatic data writes or evidence approval.
- 15 Node tests, 12 Python unit tests, browser regression coverage and same-corpus benchmark. Data/portrait policy unchanged.
- Limitations: residual crossings and shared tracks, greater routed length and build time; local views are recomputed; graph groups are algorithmic; new-node routing on arbitrary anchors and 5k routing not fully evaluated. No GitHub publication or new academic fact verification.

## 0.8.0-dev
- Independent deterministic component placement, density forces, legal-site assignment, detailed local optimization and packing.
- Card-obstacle-aware routing and arrowheads, layout metrics, legacy views retained.
- Modular source and canonical editable data tables; standalone HTML generated in `dist/`.
- Contribution guides, issue and PR forms, automated checks and optional manual Pages workflow.
- Cancel portrait registry; display initials only. No portrait assets retained.
- V0.7 corpus preserved (1,036 scholars, 1,008 relationships, 144 sources, 79 candidates). Explicit 300 legacy relationships without review dates; no dates invented. No new evidence verification in this release.
- Known limitations: free placement can reverse horizontal generation direction; edges may cross/share channels; labels at overview scale are sparse; no hosted deployment or comprehensive academic verification.

## RC1 public-source hygiene

Source-only export, release audit, privacy checks, duplicate log removal and browser resource policy. Academic data unchanged.
