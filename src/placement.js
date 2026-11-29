/* Independent EDA-inspired graph placement. No DOM, dependencies or random state. */
(function (root, factory) {
    const api = factory();
    if (typeof module === 'object' && module.exports)
        module.exports = api;
    else
        root.GenealogyPlacement = api;
})(typeof globalThis === 'object' ? globalThis : this, function () {
    'use strict';
    const CARD = Object.freeze({ width: 200, height: 32, pitchX: 224, pitchY: 54 });
    const key = (x, y) => `${x},${y}`;
    const cmp = (a, b) => a < b ? -1 : a > b ? 1 : 0;
    const weight = e => e.type === 'phd_advisor' ? 1 : .72;
    // Weakly connected components, full adjacency and topological ranks.
    function graph(ids, edges) {
        const names = [...new Set(ids)].sort(cmp), idx = new Map(names.map((id, i) => [id, i]));
        const adj = names.map(() => []), out = names.map(() => []), indeg = names.map(() => 0), links = [];
        for (const e of edges) {
            const a = idx.get(e.advisor), b = idx.get(e.student);
            if (a === undefined || b === undefined || a === b)
                continue;
            const w = weight(e);
            adj[a].push([b, w]);
            adj[b].push([a, w]);
            out[a].push(b);
            indeg[b]++;
            links.push({ a, b, w });
        }
        const ranks = names.map(() => 0), q = names.map((_, i) => i).filter(i => !indeg[i]);
        for (let p = 0; p < q.length; p++) {
            const a = q[p];
            for (const b of out[a]) {
                ranks[b] = Math.max(ranks[b], ranks[a] + 1);
                if (!--indeg[b])
                    q.push(b);
            }
        }
        if (q.length !== names.length)
            throw Error('Placement requires an acyclic academic graph');
        const seen = new Set(), comps = [];
        for (let i = 0; i < names.length; i++) {
            if (seen.has(i))
                continue;
            const c = [i];
            seen.add(i);
            for (let p = 0; p < c.length; p++)
                for (const [j] of adj[c[p]])
                    if (!seen.has(j)) {
                        seen.add(j);
                        c.push(j);
                    }
            comps.push(c);
        }
        comps.sort((a, b) => b.length - a.length || a[0] - b[0]);
        return { names, adj, ranks, comps, links };
    }
    // A compact density grid is a set of exclusive sites; continuous global placement
    // uses spring forces and local bin repulsion before exact site legalization.
    function placeComponent(comp, g, iterations) {
        const n = comp.length, loc = new Map(comp.map((id, i) => [id, i])), adj = comp.map(id => g.adj[id].map(([j, w]) => [loc.get(j), w]));
        // Account for non-square cards by working in site units, with an x-distance cost.
        const aspect = CARD.pitchY / CARD.pitchX, cols = Math.max(1, Math.ceil(Math.sqrt(n * aspect * 1.65))), rows = Math.max(1, Math.ceil(n * 1.65 / cols));
        const sorted = comp.map((_, i) => i).sort((a, b) => g.ranks[comp[a]] - g.ranks[comp[b]] || adj[b].length - adj[a].length || comp[a] - comp[b]);
        const rankMax = Math.max(1, ...comp.map(i => g.ranks[i])), x = new Float64Array(n), y = new Float64Array(n), seedX = new Float64Array(n), seedY = new Float64Array(n);
        sorted.forEach((i, k) => { const r = g.ranks[comp[i]] / rankMax; x[i] = seedX[i] = Math.max(0, Math.min(cols - 1, r * (cols - 1) + .42 * Math.sin(k * 2.39996))); y[i] = seedY[i] = (k % rows) + .25 * Math.cos(k * 2.39996); });
        for (let it = 0; it < iterations && n > 1; it++) {
            const bins = new Map(), fx = new Float64Array(n), fy = new Float64Array(n);
            for (let i = 0; i < n; i++) {
                const k = key(Math.floor(x[i]), Math.floor(y[i]));
                if (!bins.has(k))
                    bins.set(k, []);
                bins.get(k).push(i);
            }
            for (let i = 0; i < n; i++) {
                // Rank is a soft guide in overview, not a hard ordering constraint.
                fx[i] += .035 * (seedX[i] - x[i]);
                fy[i] += .004 * (seedY[i] - y[i]);
                for (const [j, w] of adj[i]) {
                    const dx = x[j] - x[i], dy = y[j] - y[i], d = Math.hypot(dx * 1.8, dy) || .001, f = .12 * w * Math.max(-.4, Math.min(2, d - 1.05)) / Math.sqrt(Math.max(1, adj[i].length));
                    fx[i] += f * dx / d;
                    fy[i] += f * dy / d;
                }
                const bx = Math.floor(x[i]), by = Math.floor(y[i]);
                for (let u = -1; u <= 1; u++)
                    for (let v = -1; v <= 1; v++)
                        for (const j of bins.get(key(bx + u, by + v)) || []) {
                            if (j <= i)
                                continue;
                            let dx = x[j] - x[i], dy = y[j] - y[i];
                            if (Math.abs(dx) + Math.abs(dy) < 1e-8) {
                                dx = .01 * Math.sin(i + j + 1);
                                dy = .01 * Math.cos(i + j + 1);
                            }
                            const d = Math.hypot(dx, dy);
                            if (d >= 1.25)
                                continue;
                            const f = .20 * (1.25 - d) / d;
                            fx[i] -= f * dx;
                            fx[j] += f * dx;
                            fy[i] -= f * dy;
                            fy[j] += f * dy;
                        }
            }
            const step = .72 * (1 - it / (iterations + 20));
            for (let i = 0; i < n; i++) {
                x[i] = Math.max(0, Math.min(cols - 1, x[i] + Math.max(-.45, Math.min(.45, fx[i] * step))));
                y[i] = Math.max(0, Math.min(rows - 1, y[i] + Math.max(-.45, Math.min(.45, fy[i] * step))));
            }
        }
        // Legalization: choose unique nearest sites. Deterministic ring expansion.
        const sites = new Map(), slots = Array(n), order = comp.map((_, i) => i).sort((a, b) => adj[b].length - adj[a].length || comp[a] - comp[b]);
        for (const i of order) {
            const cx = Math.round(x[i]), cy = Math.round(y[i]);
            let best = null, bd = Infinity;
            for (let r = 0; r < Math.max(cols, rows); r++) {
                for (let u = -r; u <= r; u++)
                    for (let v = -r; v <= r; v++) {
                        if (Math.max(Math.abs(u), Math.abs(v)) !== r)
                            continue;
                        const a = cx + u, b = cy + v;
                        if (a < 0 || b < 0 || a >= cols || b >= rows || sites.has(key(a, b)))
                            continue;
                        const d = (a - x[i]) ** 2 + (b - y[i]) ** 2;
                        if (d < bd) {
                            bd = d;
                            best = [a, b];
                        }
                    }
                if (best && r * r > bd + 2)
                    break;
            }
            if (!best)
                throw Error('Legalization exhausted sites');
            slots[i] = best;
            sites.set(key(...best), i);
        }
        // Detailed placement: accept local moves/swaps that reduce weighted Manhattan wirelength
        // and a small soft rank-order penalty. Exact site occupancy stays legal.
        const cost = (i, p, other = -1, replacement = null) => { let c = .10 * Math.abs(p[0] - seedX[i]); for (const [j, w] of adj[i]) {
            const t = j === other ? replacement : slots[j];
            c += w * (1.8 * Math.abs(p[0] - t[0]) + Math.abs(p[1] - t[1]));
        } return c; };
        for (let pass = 0; pass < 6; pass++)
            for (const i of order) {
                const p = slots[i];
                let best = null, bestDelta = -1e-8;
                for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0], [0, -2], [0, 2]]) {
                    const q = [p[0] + dx, p[1] + dy];
                    if (q[0] < 0 || q[1] < 0 || q[0] >= cols || q[1] >= rows)
                        continue;
                    const j = sites.get(key(...q));
                    let delta = cost(i, q, j, p) - cost(i, p);
                    if (j !== undefined)
                        delta += cost(j, p, i, q) - cost(j, q);
                    if (delta < bestDelta) {
                        bestDelta = delta;
                        best = { q, j };
                    }
                }
                if (best) {
                    sites.delete(key(...p));
                    sites.set(key(...best.q), i);
                    slots[i] = best.q;
                    if (best.j !== undefined) {
                        slots[best.j] = p;
                        sites.set(key(...p), best.j);
                    }
                }
            }
        const minX = Math.min(...slots.map(p => p[0])), minY = Math.min(...slots.map(p => p[1])), maxX = Math.max(...slots.map(p => p[0])), maxY = Math.max(...slots.map(p => p[1]));
        return { comp, slots: slots.map(([a, b]) => [a - minX, b - minY]), w: (maxX - minX + 1) * CARD.pitchX, h: (maxY - minY + 1) * CARD.pitchY };
    }
    function pack(blocks) {
        if (!blocks.length)
            return { positions: [], width: 0, height: 0 };
        const gap = 42, area = blocks.reduce((s, b) => s + (b.w + gap) * (b.h + gap), 0), maxW = Math.max(...blocks.map(b => b.w));
        let best = null;
        for (const ratio of [1, 1.25, 1.55, 1.9, 2.3]) {
            const width = Math.max(maxW, Math.sqrt(area * ratio));
            let x = 0, y = 0, row = 0, used = 0;
            const positions = [];
            for (const b of [...blocks].sort((a, b) => b.h - a.h || b.w - a.w || a.comp[0] - b.comp[0])) {
                if (x && x + b.w > width) {
                    y += row + gap;
                    x = 0;
                    row = 0;
                }
                positions.push({ b, x, y });
                used = Math.max(used, x + b.w);
                row = Math.max(row, b.h);
                x += b.w + gap;
            }
            const h = y + row, score = used * h * (1 + .12 * Math.abs(Math.log(used / h / 1.5)));
            if (!best || score < best.score)
                best = { positions, width: used, height: h, score };
        }
        return best;
    }
    function layout(ids, edges, { iterations = 100 } = {}) { const g = graph(ids, edges); const packed = pack(g.comps.map(c => placeComponent(c, g, iterations))); const pos = new Map(); for (const { b, x, y } of packed.positions)
        b.comp.forEach((id, i) => { const [a, z] = b.slots[i]; pos.set(g.names[id], { x: x + a * CARD.pitchX, y: y + z * CARD.pitchY + CARD.height / 2, root: g.ranks[id] === 0, leaf: !g.links.some(e => e.a === id) }); }); return { pos, outer: 0, width: packed.width, height: packed.height, components: g.comps.length }; }
    // Clip straight segments to the card boundary. No obstacle routing is claimed.
    function segment(a, b) { const ax = a.x + CARD.width / 2, ay = a.y, bx = b.x + CARD.width / 2, by = b.y, dx = bx - ax, dy = by - ay; const t = Math.min(1, CARD.width / 2 / Math.max(Math.abs(dx), 1e-12), CARD.height / 2 / Math.max(Math.abs(dy), 1e-12)); return [ax + dx * t, ay + dy * t, bx - dx * t, by - dy * t]; }
    function measure(pos, edges) {
        const nodes = [...pos.values()];
        if (!nodes.length)
            return { nodes: 0, edges: 0, overlaps: 0, area: 0, wirelength: 0, weightedWirelength: 0, backwardEdges: 0 };
        let overlaps = 0, wirelength = 0, weightedWirelength = 0, backwardEdges = 0, count = 0;
        const bins = new Map();
        for (const p of nodes) {
            const bx = Math.floor(p.x / CARD.width), by = Math.floor(p.y / CARD.height);
            for (let x = -1; x <= 1; x++)
                for (let y = -1; y <= 1; y++)
                    for (const q of bins.get(key(bx + x, by + y)) || [])
                        if (Math.abs(p.x - q.x) < CARD.width - 1e-7 && Math.abs(p.y - q.y) < CARD.height - 1e-7)
                            overlaps++;
            const k = key(bx, by);
            if (!bins.has(k))
                bins.set(k, []);
            bins.get(k).push(p);
        }
        for (const e of edges) {
            const a = pos.get(e.advisor), b = pos.get(e.student);
            if (!a || !b)
                continue;
            const l = Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
            wirelength += l;
            weightedWirelength += weight(e) * l;
            count++;
            if (b.x <= a.x)
                backwardEdges++;
        }
        const w = Math.max(...nodes.map(p => p.x)) - Math.min(...nodes.map(p => p.x)) + CARD.width, h = Math.max(...nodes.map(p => p.y)) - Math.min(...nodes.map(p => p.y)) + CARD.height;
        return { nodes: nodes.length, edges: count, overlaps, area: w * h, width: w, height: h, wirelength: Math.round(wirelength), weightedWirelength: Math.round(weightedWirelength), backwardEdges };
    }
    return { CARD, layout, measure, segment };
});
