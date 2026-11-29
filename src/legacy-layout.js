function primaryForest(ids) { const primary = new Map(), kids = new Map([...ids].map(id => [id, []])); for (const id of ids) {
    const parents = incoming.get(id).filter(e => ids.has(e.advisor) && (!state.strict || e.type === 'phd_advisor')).sort((a, b) => (a.type === 'phd_advisor' ? 0 : 1) - (b.type === 'phd_advisor' ? 0 : 1) || a.advisor.localeCompare(b.advisor));
    if (parents.length) {
        primary.set(id, parents[0].advisor);
        kids.get(parents[0].advisor).push(id);
    }
} for (const k of kids.values())
    k.sort((a, b) => (P.get(a).year ?? 9999) - (P.get(b).year ?? 9999) || a.localeCompare(b)); const r = [...ids].filter(id => !primary.has(id)); return { kids, roots: r }; }
function legacyLayouts(ids) {
    const f = primaryForest(ids), pos = new Map(), leaf = new Map();
    function leaves(id) { let n = f.kids.get(id).reduce((s, k) => s + leaves(k), 0); leaf.set(id, n || 1); return n || 1; }
    const total = f.roots.reduce((s, r) => s + leaves(r), 0);
    if (state.layout === 'radial') {
        const gap = f.roots.length > 1 ? Math.min(.1, Math.PI / f.roots.length) : 0, unit = (Math.PI * 2 - gap * f.roots.length) / Math.max(total, 1);
        let cursor = -Math.PI / 2;
        let deepest = 0;
        function depth(id, d) { deepest = Math.max(deepest, d); f.kids.get(id).forEach(k => depth(k, d + 1)); }
        f.roots.forEach(r => depth(r, 0));
        const outer = Math.max(190, total * 9.1), inner = f.roots.length === 1 ? 0 : outer * .32;
        function put(id, start, level) { const count = leaf.get(id), angle = start + unit * count / 2, has = f.kids.get(id).length > 0; let radius = level === 0 ? inner : has ? inner + (outer - inner) * level / Math.max(1, deepest) : outer; pos.set(id, { x: Math.cos(angle) * radius, y: Math.sin(angle) * radius, a: angle, r: radius, root: level === 0, leaf: !has }); let s = start; for (const k of f.kids.get(id)) {
            put(k, s, level + 1);
            s += unit * leaf.get(k);
        } }
        for (const r of f.roots) {
            put(r, cursor, 0);
            cursor += leaf.get(r) * unit + gap;
        }
        return { pos, outer };
    }
    let column = 0;
    function place(id, level) { const children = f.kids.get(id); let x; if (children.length) {
        children.forEach(k => place(k, level + 1));
        x = (pos.get(children[0]).x + pos.get(children.at(-1)).x) / 2;
    }
    else {
        x = column * 245 + 25;
        column++;
    } pos.set(id, { x, y: level * 112 + 40, root: level === 0, leaf: !children.length }); }
    for (const r of f.roots) {
        place(r, 0);
        column += 1;
    }
    return { pos, outer: 0 };
}
