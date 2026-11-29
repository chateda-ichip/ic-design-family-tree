# GPE 2.0 / V0.9 engineering notes

## Geometry and routing

The V0.8 engine provides independent placement and baseline obstacle routing. V0.9 keeps those coordinates and starts from baseline routes. `routing-v2.js` enumerates direct and multi-track orthogonal candidates, filters unrelated-card intersections, evaluates the actual positive-length collinear overlap and strict interior crossings against a spatial segment index, then accepts only lower-cost moves (unless the old route is obstructed). The default objective is `1*length + 1.1*pairwise overlap length + 400*proper segment crossings + 8*bends`. Two longest-first passes are deterministic. The algorithm is heuristic, not an exact minimum or a capacity-constrained industrial router; shared segments and crossings remain, including at hubs. T-junctions at endpoints are not proper crossings. Actual routes, not center distances, are measured. Run `node scripts/benchmark-v09.js docs/benchmark-v09.json` for the comparison, including trade-offs.

## Stable global placement

`incremental.js` preserves every valid anchor by ID and inserts newly recorded nodes near already placed neighbors into vacant sites, with a peripheral fallback. Anchors with overlapping or invalid coordinates fail. Full reflow is an explicit maintainer operation. The Python builder invokes `scripts/layout-cache.js` and embeds both positions and routes, so full-graph browsers consume precomputed geometry. Local family and expanded-group views recompute their own placement for readability, and the incremental stability guarantee applies only to the full global snapshot. The synthetic 100-node insertion test evaluates placement only, not detailed routing after changes. Area can grow while anchors are frozen. Further optimization should allow bounded displacement and explicit congestion constraints.

## Coarsening

`clusters.js` processes the underlying academic DAG in topological order, starting a group at roots or nodes with at least five outgoing relationships. Other nodes follow one deterministic preferred incoming link for *visual grouping only*. Group size is bounded by 100; all original inter-group links are counted, including multi-advisor relationships and roster edges. Group-to-group quotient graphs may contain cycles. A geometry-only acyclic orientation is used for placement; rendered group links preserve actual recorded direction, not the geometry orientation. Clicking a group expands only its member-induced subgraph; details retain external relationships and the omitted edge count is shown. This is two-level exploration rather than a general hierarchical clustering engine.

## Next work

- Track capacity, port assignment, bundle distinction and endpoint congestion; compare geometric and perceptual metrics.
- Bounded-displacement incremental routing with regression fixtures for irregular anchors.
- Larger graph rendering and accessibility benchmarks; the existing 5k fixture validates placement only.
- Evidence review improvements, more regional and industrial data; unchanged historical corpus in V0.9.
