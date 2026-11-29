const placementCache = new Map();
function layouts(ids) {
    if (state.layout !== "placement")
        return legacyLayouts(ids);
    const key = (state.strict?"strict:":"all:")+[...ids].sort().join("|");
    const edges=activeEdges();
    if (placementCache.has(key))
        return placementCache.get(key);
    let result;
    if (ids.size === P.size && D.visualLayout) {
        const v=D.visualLayout;
        result={pos:new Map(Object.entries(v.positions)),metrics:v.metrics,routing:{...v.routing,routes:new Map(Object.entries(v.routes))},outer:0};
        if(state.strict){result.metrics=GenealogyPlacement.measure(result.pos,edges);result.routing={routes:result.routing.routes,unresolved:GenealogyRouting.countObstructed(result.pos,edges,result.routing.routes)};}
    } else {
        result = GenealogyPlacement.layout(ids, edges);
        result.metrics = GenealogyPlacement.measure(result.pos, edges);
        result.routing = GenealogyRoutingV2.route(result.pos, edges, {passes:1});
    }
    if (placementCache.size >= 12)
        placementCache.delete(placementCache.keys().next().value);
    placementCache.set(key, result);
    return result;
}
function render({ fitView = false } = {}) {
    if(state.groupView && state.scope === "all") return renderGroups({fitView});
    if(state.groupView) groupMode(false);
    $("graphLegend").hidden=false;
    const ids = visible(), es = activeEdges().filter(e => ids.has(e.advisor) && ids.has(e.student)), { pos, outer, metrics, routing } = layouts(ids), world = $('world'), chosen = state.selected ? family(state.selected,state.strict) : new Set(), rad = state.layout === 'radial', placement = state.layout === 'placement';
    world.replaceChildren();
    if (rad) {
        for (const r of [outer * .32, outer * .66, outer])
            world.append(svg('circle', { cx: 0, cy: 0, r, fill: 'none', stroke: '#dfe8e2', 'stroke-width': 1, 'stroke-dasharray': '3 5' }));
    }
    const edgeLayer = svg('g', { 'class': 'edge-layer' });
    world.append(edgeLayer);
    if (placement) {
        const defs = svg('defs'), marker = svg('marker', { id: 'advisor-arrow', viewBox: '0 0 8 8', refX: 7, refY: 4, markerWidth: 5, markerHeight: 5, orient: 'auto-start-reverse' });
        marker.append(svg('path', { d: 'M0 0 L8 4 L0 8 Z', fill: '#617b76' }));
        defs.append(marker);
        world.append(defs);
    }
    for (const e of es) {
        const a = pos.get(e.advisor), b = pos.get(e.student), highlight = chosen.has(e.advisor) && chosen.has(e.student), s = state.selected === e.advisor || state.selected === e.student;
        let d;
        if (rad) {
            const mid = (a.r + b.r) / 2;
            d = `M${a.x} ${a.y} C${Math.cos(a.a) * mid} ${Math.sin(a.a) * mid},${Math.cos(b.a) * mid} ${Math.sin(b.a) * mid},${b.x} ${b.y}`;
        }
        else if (placement) {
            d = GenealogyRouting.path(routing.routes.get(GenealogyRouting.edgeKey(e)));
        }
        else {
            const mid = (a.y + b.y) / 2;
            d = `M${a.x + 100} ${a.y + 16} C${a.x + 100} ${mid},${b.x + 100} ${mid},${b.x + 100} ${b.y - 16}`;
        }
        edgeLayer.append(svg('path', { d, fill: 'none', stroke: color(e.advisor), 'stroke-opacity': highlight ? .85 : .47, 'stroke-width': s ? 2.1 : 1.15, 'stroke-dasharray': e.type === 'doctoral_alumnus' ? '5 3' : 'none', 'data-relation':e.type, 'data-edge':e.id, ...(placement ? { 'marker-end': 'url(#advisor-arrow)' } : {}) }));
    }
    for (const [id, v] of pos) {
        const p = P.get(id), c = color(id), selected = id === state.selected, active = chosen.has(id), g = svg('g', { transform: `translate(${v.x} ${v.y})`, class: 'node', tabindex: 0, role: 'button', 'aria-label': p.name, 'data-person': id, ...(placement ? { 'data-hub': outgoing.get(id).length >= 5 || selected ? 'yes' : 'no' } : {}) });
        g.append(svg('title', {}, displayName(p) + ' · ' + degree(p)));
        if (rad) {
            const isInternal = !v.leaf, rr = isInternal ? (selected ? 7 : 5.5) : (selected ? 5.8 : 3.5);
            if (selected)
                g.append(svg('circle', { r: rr + 5, fill: c, 'fill-opacity': .16, stroke: 'none' }));
            g.append(svg('circle', { class: 'node-shape', r: rr, fill: selected || isInternal ? c : '#ffffff', stroke: c, 'stroke-width': selected ? 2 : 1.4 }));
            if (v.leaf) {
                let a = v.a * 180 / Math.PI, flip = Math.cos(v.a) < 0;
                if (flip)
                    a += 180;
                const tg = svg('g', { transform: `rotate(${a})` });
                tg.append(svg('text', { x: flip ? -10 : 10, y: 3.9, 'text-anchor': flip ? 'end' : 'start', 'font-size': 12.6, 'font-weight': selected ? 700 : active ? 600 : 400, fill: selected ? c : '#263b40' }, p.name));
                g.append(tg);
            }
            else {
                const w = Math.max(90, p.name.length * 7.2 + 19);
                g.append(svg('rect', { x: -w / 2, y: -30, width: w, height: 21, rx: 4, fill: '#fff', stroke: selected ? c : '#e0e8e2', 'stroke-width': selected ? 1.5 : .9 }), svg('text', { x: 0, y: -16, 'text-anchor': 'middle', 'font-size': 11.7, 'font-weight': 650, fill: c }, p.name));
            }
        }
        else {
            g.append(svg('rect', { class: 'node-shape', x: 0, y: -16, width: 200, height: 32, rx: 5, fill: selected ? '#e2f1eb' : '#fff', stroke: selected ? c : '#cbd8d3', 'stroke-width': selected ? 2 : 1 }), svg('rect', { x: 0, y: -16, width: 4, height: 32, rx: 2, fill: c }), svg('text', { x: 10, y: -1, 'font-size': 11.8, 'font-weight': selected ? 700 : 500, fill: '#25363b' }, p.name.length > 29 ? p.name.slice(0, 27) + '…' : p.name), svg('text', { x: 10, y: 11, 'font-size': 9, fill: '#72817e' }, [shortSchool(p.school), p.year].filter(Boolean).join(' · ') || tr('Not recorded', '尚未收录')));
        }
        g.addEventListener('click', () => choose(id));
        g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            choose(id);
        } });
        world.append(g);
    }
    $('placementStats').textContent = placement ? tr(`${metrics.overlaps} overlaps · ${routing.unresolved} obstructed links`, `${metrics.overlaps} 处卡片重叠 · ${routing.unresolved} 条遮挡连线`) : '';
    const b = world.getBBox();
    state.bounds = [b.x - 14, b.y - 14, Math.max(28, b.width + 28), Math.max(28, b.height + 28)];
    $('graphCount').textContent = tr(`${ids.size} researchers · ${es.length} links`, `${ids.size} 位学者 · ${es.length} 条关系`);
    $('graphTitle').textContent = state.scope === 'all' ? tr('All recorded lineages', '全部已收录谱系') : state.scope === 'focus' ? displayName(P.get(state.selected)) : state.scope === 'cluster' ? displayName(P.get(state.clusterId)) + tr(' · group',' · 聚类') : displayName(P.get(state.scope));
    renderBranches();
    if (fitView)
        fit();
    else
        transform();
}
function transform() { $('world').setAttribute('transform', `translate(${state.tx} ${state.ty}) scale(${state.scale})`); $('zoom').textContent = Math.round(state.scale * 100) + '%'; $('graph').classList.toggle('placement-lod', !state.groupView && state.layout === 'placement' && state.scale < .32); $('graph').classList.toggle('placement-far', !state.groupView && state.layout === 'placement' && state.scale < .12); }
function fit() { if (state.tab !== 'explore')
    return; const r = $('viewport').getBoundingClientRect(), [x, y, w, h] = state.bounds; if (!r.width || !r.height)
    return; state.scale = Math.min(1.35, (r.width - 36) / w, (r.height - 74) / h); state.tx = (r.width - w * state.scale) / 2 - x * state.scale; state.ty = (r.height - 26 - h * state.scale) / 2 - y * state.scale; transform(); }
function zoom(f, x, y) { const next = Math.max(.008, Math.min(6, state.scale * f)); state.tx = x - (x - state.tx) * next / state.scale; state.ty = y - (y - state.ty) * next / state.scale; state.scale = next; transform(); }
function choose(id, { focus = false } = {}) { if (!P.has(id))
    return; groupMode(false); state.selected = id; if (focus)
    state.scope = 'focus';
else if (state.scope === 'focus' || (state.scope !== 'all' && !visible().has(id)))
    state.scope = 'focus'; render({ fitView: focus || state.scope === 'focus' }); details(); }
function renderBranches() { const box = $('branches'); box.replaceChildren(); const all = el('button', 'branch all' + (state.scope === 'all' ? ' active' : '')); all.append(el('span', 'dot'), el('span', '', tr('All lineages', '全部谱系')), el('span', 'count', P.size)); all.firstChild.style.background = '#81928d'; all.onclick = () => { groupMode(false); state.scope = 'all'; render({ fitView: true }); }; box.append(all); const seen = new Set(); for (const id of [...D.featured, ...roots.filter(id => outgoing.get(id).length > 0)]) {
    if (seen.has(id))
        continue;
    seen.add(id);
    const p = P.get(id), n = family(id,state.strict).size, btn = el('button', 'branch' + (state.scope === 'focus' && state.selected === id ? ' active' : ''));
    const dot = el('span', 'dot');
    dot.style.background = color(id);
    btn.append(dot, el('span', '', displayName(p)), el('span', 'count', n));
    btn.onclick = () => { groupMode(false); state.scope = 'focus'; state.selected = id; render({ fitView: true }); details(); };
    box.append(btn);
} $('focus').disabled = !state.selected; $('focus').classList.toggle('active', state.scope === 'focus'); }
