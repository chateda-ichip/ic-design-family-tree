# V1.0.0-rc1 — Release acceptance / 发布验收

## Local acceptance

- [x] Canonical JSON validation, duplicate IDs and edge checks, DAG, date checks, no photo fields.
- [x] Source-backed targeted update: five Tokyo Tech doctoral candidates resolved, nine explicit advisor relationships added; original candidate records kept in `research/rc1-resolved.json`.
- [x] Existing 1,036 layout anchors retained; six new scholars inserted, no card overlaps or unrelated-card route obstructions in tested corpus.
- [x] Python and JavaScript unit tests, Chromium regression including four evidence-filtered views, permanent link resolution, data download and mobile horizontal overflow.
- [ ] Historical scholarly corroboration, 300 undated relationships, other 74 pending candidate records, more China/Japan coverage, IEEE official Fellow cross-reference.
- [ ] Safari/Firefox device testing; full 5k–10k rendering and routing scale test (5k layout-only test exists).

- [x] Source-only public export: duplicate historical files removed, release hygiene guard and privacy tests passed, no background HTTP(S) requests during Chromium regression. See `docs/RELEASE_HYGIENE.md`.

## Before public launch / 正式上线前

1. Review `docs/rc1-audit.json`, `DATA_NOTICE.md` and source/candidate history. Confirm public scope, factual-data publication, and the absence of photos.
2. Upload source, data, docs, tests and workflow files to the organization's repository. Do not overwrite unrelated history. `dist/` is generated and ignored.
3. Enable GitHub Issues, protect `main`, require CI and human review on pull requests, select GitHub Actions under Pages settings. The project does not impose permissions on a real repository from local code.
4. Run CI on the release branch and the manual `Publish website` workflow on main after approval. Test production URLs and issue forms, source links, hash-based profiles, downloads, desktop and mobile.
5. Publish a release with a clear description of data limitations and a call for sourced corrections. Never imply that every relationship is independently verified.

RC1 is a local release candidate. It is not a deployed public site. The official Japanese thesis sources exposed text naming the primary and secondary academic advisors and degree metadata, but page-image fetching failed in the review environment. The independent corroboration and image checks remain pending. The new evidence scope hides alumni-only edges from graph traversal and layout, not from the complete profile or dataset.
