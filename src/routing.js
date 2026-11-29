/* Card-obstacle aware edge routing for the regularized placement grid. */
(function (root, factory) { const api = factory(typeof module === 'object' && module.exports ? require('./placement.js') : root.GenealogyPlacement); if (typeof module === 'object' && module.exports)
    module.exports = api;
else
    root.GenealogyRouting = api; })(globalThis, function (placement) {
    'use strict';
    const C = placement.CARD;
    // Liang–Barsky clipping to the strict interior; touching a boundary is legal.
    function intersects(a, b, r) { let lo = 0, hi = 1; const dx = b[0] - a[0], dy = b[1] - a[1], eps = .0001; for (const [p, q] of [[-dx, a[0] - r.x - eps], [dx, r.x + C.width - eps - a[0]], [-dy, a[1] - r.y + C.height / 2 - eps], [dy, r.y + C.height / 2 - eps - a[1]]]) {
        if (Math.abs(p) < eps) {
            if (q < 0)
                return false;
        }
        else {
            const t = q / p;
            if (p < 0)
                lo = Math.max(lo, t);
            else
                hi = Math.min(hi, t);
            if (lo > hi)
                return false;
        }
    } return true; }
    function index(pos) { const bins = new Map(), sx = C.pitchX * 2, sy = C.pitchY * 4, k = (x, y) => `${x},${y}`; for (const [id, p] of pos) {
        for (let x = Math.floor(p.x / sx); x <= Math.floor((p.x + C.width) / sx); x++)
            for (let y = Math.floor((p.y - C.height / 2) / sy); y <= Math.floor((p.y + C.height / 2) / sy); y++) {
                const t = k(x, y);
                if (!bins.has(t))
                    bins.set(t, []);
                bins.get(t).push([id, p]);
            }
    } return (a, b, skip) => { const seen = new Set(); let count = 0; for (let x = Math.floor(Math.min(a[0], b[0]) / sx); x <= Math.floor(Math.max(a[0], b[0]) / sx); x++)
        for (let y = Math.floor(Math.min(a[1], b[1]) / sy); y <= Math.floor(Math.max(a[1], b[1]) / sy); y++)
            for (const [id, p] of bins.get(k(x, y)) || []) {
                if (skip.has(id) || seen.has(id))
                    continue;
                seen.add(id);
                if (intersects(a, b, p))
                    count++;
            } return count; }; }
    const edgeKey = e => e.id || `${e.advisor}|${e.student}`;
    const compact = pts => pts.filter((p, i) => !i || p[0] !== pts[i - 1][0] || p[1] !== pts[i - 1][1]);
    const pathLength = pts => pts.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);
    function route(pos, edges) {
        const hits = index(pos), routes = new Map(), usage = new Map();
        let blockedStraight = 0, unresolved = 0, totalLength = 0;
        const port = new Map();
        const available = edges.filter(e => pos.has(e.advisor) && pos.has(e.student)).sort((a, b) => edgeKey(a) < edgeKey(b) ? -1 : 1);
        for (const e of available) {
            for (const id of [e.advisor, e.student]) {
                if (!port.has(id))
                    port.set(id, []);
                port.get(id).push(edgeKey(e));
            }
        }
        const offset = (id, e) => { const items = port.get(id); return items.length <= 1 ? 0 : Math.round(-78 + 156 * items.indexOf(edgeKey(e)) / (items.length - 1)); };
        const segkey = (a, b) => [a.join(','), b.join(',')].sort().join('|');
        const blocked = (pts, skip) => pts.slice(1).some((p, i) => hits(pts[i], p, skip));
        for (const e of available) {
            const a = pos.get(e.advisor), b = pos.get(e.student), skip = new Set([e.advisor, e.student]), s = placement.segment(a, b);
            const direct = [[s[0], s[1]], [s[2], s[3]]];
            let chosen = direct;
            if (blocked(direct, skip)) {
                blockedStraight++;
                let best = Infinity;
                const xa = a.x + C.width / 2 + offset(e.advisor, e), xb = b.x + C.width / 2 + offset(e.student, e);
                for (const sa of [-1, 1])
                    for (const sb of [-1, 1])
                        for (const x of [a.x - (C.pitchX - C.width) / 2, a.x + C.width + (C.pitchX - C.width) / 2, b.x - (C.pitchX - C.width) / 2, b.x + C.width + (C.pitchX - C.width) / 2]) {
                            const ya = a.y + sa * C.pitchY / 2, yb = b.y + sb * C.pitchY / 2, pts = compact([[xa, a.y + sa * C.height / 2], [xa, ya], [x, ya], [x, yb], [xb, yb], [xb, b.y + sb * C.height / 2]]);
                            if (blocked(pts, skip))
                                continue;
                            let score = pathLength(pts) + 12 * (pts.length - 2);
                            for (let i = 1; i < pts.length; i++)
                                score += 18 * (usage.get(segkey(pts[i - 1], pts[i])) || 0);
                            if (score < best) {
                                best = score;
                                chosen = pts;
                            }
                        }
                if (best === Infinity)
                    unresolved++;
            }
            for (let i = 1; i < chosen.length; i++) {
                const k = segkey(chosen[i - 1], chosen[i]);
                usage.set(k, (usage.get(k) || 0) + 1);
            }
            routes.set(edgeKey(e), chosen);
            totalLength += pathLength(chosen);
        }
        return { routes, blockedStraight, unresolved, totalLength: Math.round(totalLength) };
    }
    function path(pts) { return pts.map((p, i) => `${i ? 'L' : 'M'}${p[0]} ${p[1]}`).join(' '); }
    function countObstructed(pos, edges, routes) { const hits = index(pos); let count = 0; for (const e of edges) {
        const pts = routes.get(edgeKey(e));
        if (!pts)
            continue;
        const skip = new Set([e.advisor, e.student]);
        if (pts.slice(1).some((p, i) => hits(pts[i], p, skip)))
            count++;
    } return count; }
    return { route, path, edgeKey, countObstructed };
});
