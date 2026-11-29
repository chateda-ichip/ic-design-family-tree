# Contributing / 贡献指南

We welcome researchers, students, IC designers and software developers. You can help with academic evidence even if you do not write code.

## Three ways to contribute / 三种参与方式

1. **Academic data / 学术资料**: use the `Academic data` issue template. Include scholar identity, degree institution/year, advisor or proposed relationship, public evidence URL and an exact locator. A lab alumni listing is not proof of formal supervision. Please do not send nonpublic records or portraits.
2. **Code / 源码**: fork the repository, create a branch, make a focused change in `src/` or `scripts/`, and add a regression test. Open a PR describing the problem, change, evidence or benchmark, and known limitations.
3. **Design & feedback / 界面与反馈**: report usability issues with browser/viewport, steps, and expected behavior. Use test data instead of personal information.

## First contribution / 首次贡献

```sh
git clone https://github.com/<your-account>/ic-design-family-tree.git
cd ic-design-family-tree
git switch -c contribution/my-change
python build.py
python -m unittest discover -s tests -p 'test_data.py'
python -m unittest discover -s tests -p 'test_contribution.py'
node --test tests/*.test.js
# Optional browser dependency:
python -m pip install -r requirements-dev.txt
python -m playwright install chromium
python tests/test_browser.py
git add path/to/reviewed-file
# Stage only files relevant to your change; do not commit generated files.
python scripts/audit_release.py --staged
git commit -m "fix: describe the change"
git push -u origin contribution/my-change
```

Open a PR against `main`. Avoid bundling unrelated refactors and data changes. Do not run a bulk overwrite on canonical data. Keep IDs stable when correcting a name or affiliation; never merge two people on name alone. Use independent IDs for genuinely different scholars. `python scripts/new_id.py p` or `python scripts/new_id.py e` generates a random stable ID (not derived from a name). If adding a degree or relationship, link a source and locator; put ambiguities in `research/pending-review.json` until resolved. See [the data model](docs/DATA_MODEL.md).

## Review checklist / 审核规则

- Code changes: tests, deterministic results, no hidden network dependency; if layout changes, attach same-corpus benchmark and explain trade-offs. Avoid changes that degrade keyboard navigation or SVG export.
- Data changes: check identity, date/degree institution, relationship semantics and exact source locator. Separate individual evidence from lab roster evidence. Prefer thesis record or official profile; record conflicts instead of inventing a resolution. Never add exceptions to the legacy undated-ID list to bypass review.
- Keep source descriptions short and factual. No bulk copyrighted biography text, photographs, personal contact details, credentials, private files, internal project material, or nonpublic personal information. Never include local paths or private screenshots in public issue/PR reports.
- Review is a maintainer decision. CI validates structure, not scholarly truth. For public release a maintainer manually runs the Pages workflow after review.

## Good first contributions / 适合首次参与的任务

- Add a public dissertation advisor citation to a roster-supported relationship.
- Resolve a missing Chinese name with an official bilingual faculty page.
- Improve keyboard focus or Chinese translations.
- Add a small deterministic graph fixture to reproduce a layout defect.
- Improve graph zoom labels or edge congestion metrics without changing academic data.

Treat other contributors respectfully, discuss evidence rather than rank or nationality, and report sensitive matters privately to maintainers using a suitable channel. Contribution and licensing expectations are in `DATA_NOTICE.md`.

## Batch proposals / 批量数据贡献

Open **Contribute data** in the local website. Search existing researcher IDs, download the CSV header, fill one row per proposed relationship, and run the structural check. New students use a local token (`new:student1`); repeat the token and identical profile fields for a second advisor. Existing student records are not overwritten. Advisors must already exist. A roster-only source must use `doctoral_alumnus`. Download the generated JSON and paste it in a fenced code block in an academic data issue, or add the JSON file in a suitable focused public PR. Use public evidence, never photos or private records. The proposed IDs are generated once when checking and retained in the downloaded proposal.

维护者先检查提交的证据、来源类型、身份和关系语义；同名警告须人工处理。网页生成的 JSON 不是已批准的数据。使用独立命令行校验：

```sh
python -m scripts.prepare_contribution /path/to/genealogy-proposal.json
# Only after reviewing evidence, stage separate copies outside the repo:
python -m scripts.prepare_contribution /path/to/genealogy-proposal.json --stage-dir ../review-staging
# Review differences; copy approved staged tables into data/ manually, then run tests.
```

The CLI refuses overwrite of existing IDs and rejects duplicate relationships, cycles, roster-as-formal-advisor, invalid dates and missing evidence. It never changes canonical files. This first batch tool supports additions only; corrections, merges, multi-new-advisor batches, and evidence upgrades use focused PRs or issues.

For an approved data release, update the layout anchor explicitly:

```sh
node scripts/layout-cache.js --write-anchor
# Only for an approved complete global reflow:
# node scripts/layout-cache.js --write-anchor --reflow
python build.py
```

Review the anchor diff and commit it with the data change. Existing positions are hard-fixed by default; the builder can insert additional records even if the snapshot has not yet been refreshed. Coordinates in `layout-anchor.json` are visual state, not academic facts. Do not edit generated `dist/` manually.

## Release candidate / 发布候选版

Permanent profile links use stable IDs, not names. Do not change existing IDs or coordinates without an evidence-backed migration. Keep the historical undated list unchanged except to remove entries when evidence is genuinely checked or a relationship is withdrawn. Never expand it to bypass required dates. See [release checklist](docs/RELEASE_RC1.md).
