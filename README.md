# IC Design Family Tree

An open, evidence-linked academic genealogy of integrated-circuit design, curated by ChatEDA. **V1.0.0-rc1 release candidate:** 1,042 profiles, 1,017 recorded relationships, 152 sources. These are selected research records, not a census or academic ranking.

[Website / 网站](https://chateda-ichip.github.io/ic-design-family-tree/) · [贡献指南 / Contributing](CONTRIBUTING.md) · [部署指南 / Deployment](docs/DEPLOYMENT.md) · [Data model](docs/DATA_MODEL.md) · [Layout engine](docs/PLACEMENT.md) · [Changelog](CHANGELOG.md)

## Run locally

Python 3.10+ and Node.js 20+ (22 recommended). No npm install or server is needed for the application itself.

```sh
python build.py
# Open dist/index.html directly in a browser, or serve it:
python -m http.server 8000 --directory dist
# http://localhost:8000/
```

The standalone HTML contains the dataset, styles, scripts and precomputed global layout. The build invokes Node for offline routing; visitor browsers do not rerun that full optimization. External academic source links require internet access. Generated HTML is not the source of truth.

## Tests

```sh
python build.py --validate-only
python scripts/audit_release.py --tracked
python -m unittest discover -s tests -p 'test_release_privacy.py'
python -m unittest discover -s tests -p 'test_data.py'
python -m unittest discover -s tests -p 'test_contribution.py'
node --test tests/*.test.js
node scripts/benchmark-v09.js ../benchmark-current.json
python -m pip install -r requirements-dev.txt
python -m playwright install chromium
python tests/test_browser.py
```

`CHROMIUM_PATH=/path/to/chromium` optionally selects an installed browser. The historical V0.9 benchmark compares the old and new routers at fixed coordinates and tests stable insertion. See [benchmark-v09.json](docs/benchmark-v09.json) and [GPE 2.0](docs/GPE_V09.md). The original V0.8 placement benchmark remains available. See [RC1 release checklist](docs/RELEASE_RC1.md) and [data audit](docs/rc1-audit.json).

## Where to make changes

| Path | Role |
|---|---|
| `src/placement.js` | Pure graph placement engine; no DOM, no dependencies |
| `src/routing.js`, `src/routing-v2.js` | Baseline and congestion-aware detailed routing |
| `src/incremental.js`, `data/layout-anchor.json` | Stable global coordinates and local insertion |
| `src/clusters.js`, `src/group-view.js` | Graph partition and expandable group overview |
| `src/contribution.js`, `scripts/prepare_contribution.py` | Local batch proposal preparation and independent CLI checks |
| `src/graph.js` | Legacy layouts, rendering, viewport, graph interaction |
| `src/state.js` | Shared data indexes, state, translations |
| `src/directory.js` | Profiles, search, catalog, research queue |
| `src/atlas.js` | Research statistics and biographical details |
| `src/release.js` | Graph evidence scope, stable profile links, data download and audit |
| `src/page.html`, `src/styles.css` | Presentation |
| `data/` | Canonical editable scholars, relationships, sources, field facts |
| `research/` | Pending records and audit history; never auto-published as edges |
| `scripts/dataset.py`, `build.py` | Validation and reproducible standalone build |
| `tests/` | Data, geometry and browser regression tests |

## Contribute / deploy

Both code and data contributions are welcome. Open an issue or fork the repository, make a focused change, run tests, then open a pull request. A source-backed data submission is not automatically a verified academic fact; maintainers review the evidence before merging. Do not upload portraits or copy external website prose, screenshots, or photographs. See `CONTRIBUTING.md` and `DATA_NOTICE.md`.

GitHub Actions checks PRs. On the production site, `#scholar=<stable-id>&evidence=strict` selects a permanent profile and the recorded-advisor graph. The offline page provides the intended public address; it is not a claim that the site is already deployed. For publishing, set Settings → Pages → Source to GitHub Actions, then run **Publish website** manually on `main` once the maintainer has approved the data. The deployment workflow is intentionally manual. The local preview does not imply any GitHub deployment.

## Privacy and release hygiene

Only source, public academic evidence, reproducible layout anchors, tests, and project documentation belong in this repository. The source archive excludes generated HTML, screenshots, caches, credentials, and unrelated materials. Run `python scripts/audit_release.py --staged` after staging files and before committing. CI runs the same checks against tracked files; see [release hygiene](docs/RELEASE_HYGIENE.md). The website does not require login, telemetry or a remote data service.

## Acknowledgment

Inspired by Wei Li's [EDA Family Tree](https://wadmes.github.io/eda-family-tree/) and EDA placement concepts. The placement and routing implementation here is independently written. Source-linked facts and historic data are retained from previous project releases; the historical corpus is not fully independently corroborated. Code license: MIT (see LICENSE). Data and third-party rights: see DATA_NOTICE.md.
