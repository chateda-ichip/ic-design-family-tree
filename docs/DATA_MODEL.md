# Data model / 数据维护规范

Canonical tables are editable JSON; generated `dist/index.html` is a build artifact. No database service is required. `data/metadata.json` contains featured IDs, old audit/correction records and legacy exceptions. `research/pending-review.json` never becomes a graph edge merely because it is listed.

## Scholar

```json
{"id":"p-EXAMPLE", "name":"Example Scholar", "zh":"示例学者", "school":"Example University", "year":null, "sourceIds":["example-thesis"]}
```

Example only, do not publish fictitious people. `school` is degree institution, `affiliation` is a source snapshot, not necessarily the current employer. `year` may be null. `career` and `honors` have their own sources. `profile-facts.json` stores specific field, value, source, locator and check date. Keep a stable opaque ID even after a name correction. Use `aliases` only for known variants.

## Source and relationship

```json
{"example-thesis":{"title":"University dissertation record", "url":"https://example.edu/dissertation", "kind":"dissertation_record", "accessed":"2026-11-29"}}
```

```json
{"id":"e-EXAMPLE", "advisor":"p-ADVISOR", "student":"p-STUDENT", "source":"example-thesis", "type":"phd_advisor", "status":"source_backed", "locator":"Dissertation record, advisor field", "reviewed":"2026-11-29"}
```

- `phd_advisor`: explicit doctoral advisor (or documented equivalent doctorate); a co-advisor is a separate edge. `supervisionRole` can specify co-advisor when explicit.
- `doctoral_alumnus`: the source lists a doctoral alumnus in a group, but the formal advisor is not established. Draw dashed. Upgrade only with explicit evidence.
- Joint training, postdoctoral supervision, visits and ambiguous multi-PI affiliations are **not** doctoral edges. Retain them in the research queue with a source and explanatory status.
- Each new edge must identify endpoints, evidence source, record locator and check date. `additionalSources` may corroborate an edge. Avoid unsupported “verified” wording. Existing undated relationships (300 in V0.7) are explicitly grandfathered in metadata; no date was inferred.
- Add profile field assertions in `data/profile-facts.json`: `personId`, `field`, `value`, `source`, `locator`, `checkedOn`.
- Corrections must preserve historical provenance. Confirm same-person identity across sources before merging and update references in all tables.

Validation catches duplicate IDs/edges, missing sources or endpoints, cycles, unsafe URL schemes, selected field inconsistencies, and forbidden photo fields. It does not validate the truth of evidence or cover every possible semantic inconsistency. Pending records remain separate; resolved candidate history is preserved in research/rc1-resolved.json. Data is deliberately incomplete; absence is not negative evidence.

RC1 validates real calendar dates and rejects future evidence-check dates, enforces exact correspondence between missing dates and the legacy allowlist, and rejects a generic doctoral alumni roster or multi-PI roster as the sole primary source for a formal advisor. Explicit named-supervisor rosters remain valid. A check date describes recorded evidence review, not independent corroboration.
