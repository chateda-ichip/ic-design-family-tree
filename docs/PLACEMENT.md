# Genealogy Placement Engine (GPE)

Independent JavaScript implementation. Public APIs: `GenealogyPlacement.layout(ids, edges, options)` returns `pos` (Map), canvas dimensions, component count; `measure(pos,edges)` evaluates card overlap, bounding-box area, unweighted/weighted center Manhattan wirelength and left-to-right direction violations. `GenealogyRouting.route(pos,edges)` returns polyline routes keyed by edge ID and obstacle statistics. Both modules run in Node or a browser.

## Algorithm

1. Build all adjacency lists, weak connected components and DAG ranks. Reject cycles. Every co-advisor edge participates.
2. In each component seed positions on a bounded, aspect-aware site grid using rank and deterministic ordering. Optimize spring forces plus local-bin density repulsion. The rank seed is a soft guide, not a strict layer constraint. This is heuristic placement, not DREAMPlace or an analytic Nesterov implementation.
3. Assign exclusive legal sites using nearest-free ring search. The grid pitch exceeds card dimensions. Detailed moves/swaps reduce a weighted, site-unit Manhattan surrogate plus a soft rank penalty. Actual pixel Manhattan length is a separate measured metric.
4. Pack component bounding boxes with shelf packing over several target aspect ratios.
5. Clip endpoints to card boundaries. Check straight segments against unrelated card interiors via spatial bins; obstructed segments try orthogonal channel candidates using top/bottom ports and neighboring vertical channels. Choose a low-length/turn/segment-reuse candidate. When all candidates fail, retain a flagged direct fallback. This is not a full maze router and does not guarantee edge-edge nonintersection or separate parallel tracks. `countObstructed` independently checks resulting polyline segments with the same geometric predicate.

The renderer caches up to 12 graph scopes. The full layout is computed client-side; legacy tree and radial modes remain. Large overview labels hide progressively when zooming out. No offline precomputation, multi-level graph coarsening, worker, incremental stability or edge crossing minimization has been implemented yet. The 5,000-node synthetic fixture checks **placement only**, not browser rendering or routing.

## Quality and reproducibility

`node scripts/benchmark.js docs/benchmark-v08.json` measures five runs on the current corpus. `baseline` uses the original primary-forest tree layout; both use the same 200×32 card geometry for area/center-wirelength. Baseline uses curves, placement uses routed polylines; their true rendered line lengths are not directly compared. `backwardEdges` counts x_student <= x_advisor, including same-column edges: free placement trades strict generation direction for compactness, so arrows matter. Local detailed moves and packing do not guarantee a global optimum. Runtime depends on machine; benchmark excludes DOM rendering. `node --test tests/placement.test.js` runs synthetic and real corpus regression tests.

Future work: ranked focus placement, stronger spatial packing, route crossing/congestion quantification, incremental placement and Web Worker or precomputed global layout. Do not claim improvements without comparing a fixed graph and metric.

For the V0.9 congestion-aware router, anchor snapshot and graph coarsening, see [GPE 2.0](GPE_V09.md).
