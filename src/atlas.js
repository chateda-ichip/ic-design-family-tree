const factsByPerson = new Map();
for (const f of D.profileFacts || []) {
    if (!factsByPerson.has(f.personId))
        factsByPerson.set(f.personId, []);
    factsByPerson.get(f.personId).push(f);
}
function sourceAnchor(id) { const src = D.sources[id], a = el('a', '', src.title + ' ↗'); a.href = src.url; a.target = '_blank'; a.rel = 'noopener'; return a; }
const topicZh = { 'Analog IC': '模拟集成电路', 'Mixed-signal IC': '混合信号', 'ADC': '数据转换器', 'RF IC': '射频集成电路', 'Millimeter-wave IC': '毫米波集成电路', 'Digital IC': '数字集成电路', 'Low-power IC': '低功耗集成电路', 'High-speed interfaces': '高速接口', 'AI accelerators': 'AI加速器', 'Compute-in-memory': '存内计算', 'Sensor interfaces': '传感器接口', 'Silicon photonics': '硅光', 'Analog automation': '模拟设计自动化', 'Circuit simulation': '电路仿真', 'Integrated circuits': '集成电路', 'Computer architecture': '计算机体系结构', 'Agile hardware': '敏捷硬件设计', 'Device modeling': '器件建模', 'Wireless communications': '无线通信', 'Wireless systems': '无线系统', 'Biomedical IC': '生物医学电路', 'Embedded systems': '嵌入式系统', 'Embedded machine learning': '嵌入式机器学习', 'Energy harvesting': '能量采集', 'Video coding': '视频编码', 'Semiconductor manufacturing': '半导体制造', 'Analog computing': '模拟计算', 'Radio engineering': '无线电工程', 'Electronics': '电子工程', 'TCAD': 'TCAD' };
function appendProfileEnrichment(a, p) {
    if (p.topics?.length) {
        const sec = el('section', 'relations');
        sec.append(el('h3', '', tr('Research interests', '研究方向')));
        const tags = el('div', 'profile-tags');
        for (const t of p.topics)
            tags.append(el('span', '', tr(t, topicZh[t] || t)));
        sec.append(tags);
        a.append(sec);
    }
    if (p.career?.length) {
        const sec = el('section', 'relations profile-timeline');
        sec.append(el('h3', '', tr('Career timeline', '任职与职业履历')), el('p', 'note', tr('Selected source records; an open end means no end date recorded.', '选录公开履历；结束年份未记录时不推断仍在任。')));
        for (const c of [...p.career].sort((x, y) => (x.start ?? 9999) - (y.start ?? 9999))) {
            const row = el('div', 'relation');
            row.append(el('small', '', `${c.start ?? '—'} – ${c.end ?? tr('not recorded', '未记录')}`), el('b', '', c.institution), el('small', '', c.role), sourceAnchor(c.source));
            sec.append(row);
        }
        a.append(sec);
    }
    if (p.honors?.length) {
        const sec = el('section', 'relations');
        sec.append(el('h3', '', tr('Selected honors', '学术荣誉')));
        for (const h of p.honors) {
            const row = el('div', 'relation');
            row.append(el('b', '', h.title), el('small', '', h.year ?? tr('Year not recorded', '年份尚未收录')), sourceAnchor(h.source));
            sec.append(row);
        }
        a.append(sec);
    }
    const facts = factsByPerson.get(p.id) || [];
    if (facts.length) {
        const d = el('details', 'profile-facts');
        d.append(el('summary', '', tr(`${facts.length} field-level evidence records`, `${facts.length} 条字段级证据`)));
        for (const f of facts) {
            const r = el('div', 'relation');
            r.append(el('b', '', f.field), el('small', '', typeof f.value === 'object' ? JSON.stringify(f.value) : String(f.value)), el('small', '', f.locator), sourceAnchor(f.source));
            d.append(r);
        }
        a.append(d);
    }
}
function atlasSelection() { const school = $('atlasSchool').value; return D.people.filter(p => !school || p.school === school); }
function atlasCounts(items) { const m = new Map(); for (const x of items)
    m.set(x, (m.get(x) || 0) + 1); return [...m].sort((a, b) => b[1] - a[1] || String(a[0]).localeCompare(String(b[0]))); }
function atlasBars(id, rows, { max = null, click = null } = {}) { const box = $(id); box.replaceChildren(); if (!rows.length) {
    box.append(el('p', 'atlas-empty', tr('No matching records.', '没有符合条件的记录。')));
    return;
} const scale = max ?? Math.max(1, ...rows.map(x => x[1])); for (const [key, value] of rows) {
    const r = el('div', 'atlas-bar');
    let label = el('span', '', key);
    if (click) {
        const b = el('button', '', key);
        b.onclick = () => click(key);
        label = b;
    }
    const track = el('div', 'atlas-track'), fill = el('div', 'atlas-fill');
    fill.style.width = `${Math.min(100, value / Math.max(1, scale) * 100)}%`;
    track.append(fill);
    r.append(label, track, el('strong', '', value));
    box.append(r);
} }
function longestChain(edges, eligible) { const adj = new Map([...P.keys()].map(id => [id, []])), ind = new Map([...P.keys()].map(id => [id, 0])), depth = new Map([...P.keys()].map(id => [id, 1])), prev = new Map(); for (const e of edges) {
    adj.get(e.advisor).push(e);
    ind.set(e.student, ind.get(e.student) + 1);
} const queue = [...P.keys()].filter(id => ind.get(id) === 0).sort(); for (let i = 0; i < queue.length; i++) {
    const a = queue[i];
    for (const e of adj.get(a)) {
        const b = e.student;
        if (depth.get(a) + 1 > depth.get(b)) {
            depth.set(b, depth.get(a) + 1);
            prev.set(b, e);
        }
        ind.set(b, ind.get(b) - 1);
        if (ind.get(b) === 0)
            queue.push(b);
    }
} let end = null; for (const p of eligible) {
    if (end === null || depth.get(p.id) > depth.get(end))
        end = p.id;
} const chain = []; while (end) {
    const edge = prev.get(end);
    chain.unshift({ p: P.get(end), edge });
    end = edge?.advisor;
} return chain; }
function analytics() {
    const school = $('atlasSchool').value, evidence = $('atlasEvidence').value, allOpts = $('atlasSchool');
    allOpts.replaceChildren(new Option(tr('All doctoral institutions', '全部博士毕业院校'), ''));
    for (const name of [...new Set(D.people.map(p => p.school).filter(Boolean))].sort())
        allOpts.append(new Option(name, name));
    allOpts.value = school;
    $('atlasEvidence').replaceChildren(new Option(tr('All recorded links', '全部已收录关系'), 'all'), new Option(tr('Recorded doctoral advisors only', '仅明确导师记录'), 'strict'));
    $('atlasEvidence').value = evidence;
    const selected = atlasSelection(), ids = new Set(selected.map(p => p.id)), edges = E.filter(e => evidence !== 'strict' || e.type === 'phd_advisor'), incomingEdges = edges.filter(e => ids.has(e.student)), knownYears = selected.filter(p => p.year != null), both = selected.filter(p => p.school && p.affiliation), chain = longestChain(edges, selected), metrics = $('atlasMetrics');
    metrics.replaceChildren();
    $('atlasSelection').textContent = tr(`${selected.length} selected profiles`, `${selected.length} 份学者档案`);
    for (const [n, label] of [[selected.length, tr('Selected profiles', '学者档案')], [incomingEdges.length, tr('Incoming links in scope', '范围内上游关系')], [both.length, tr('Degree + affiliation records', '同时记录学位与去向')], [chain.length, tr('Longest chain · people', '最长师承链 · 人数')]]) {
        const a = el('div', 'atlas-metric');
        a.append(el('strong', '', n.toLocaleString()), el('small', '', label));
        metrics.append(a);
    }
    const decades = atlasCounts(knownYears.map(p => String(Math.floor(p.year / 10) * 10) + 's')).sort((a, b) => a[0].localeCompare(b[0]));
    if (selected.length > knownYears.length)
        decades.push([tr('Year unknown', '年份未知'), selected.length - knownYears.length]);
    atlasBars('cohorts', decades);
    atlasBars('atlasInstitutions', atlasCounts(selected.map(p => p.school || tr('Institution unknown', '院校未知'))).slice(0, 12), { click: key => { if ([...allOpts.options].some(o => o.value === key)) {
            allOpts.value = key;
            analytics();
        } } });
    const flows = $('atlasFlows');
    flows.replaceChildren();
    const pairs = atlasCounts(both.map(p => JSON.stringify([p.school, p.affiliation]))).slice(0, 9);
    if (!pairs.length)
        flows.append(el('p', 'atlas-empty', tr('No matching records.', '暂无符合条件的记录。')));
    for (const [key, n] of pairs) {
        const [src, dst] = JSON.parse(key), r = el('div', 'atlas-flow');
        r.append(el('span', '', src), el('span', '', '→'), el('span', '', dst), el('b', '', n));
        flows.append(r);
    }
    atlasBars('atlasCoverage', [[tr('Doctorate year', '博士毕业年份'), knownYears.length], [tr('Doctoral institution', '博士毕业院校'), selected.filter(p => p.school).length], [tr('Recorded affiliation', '资料记载去向'), selected.filter(p => p.affiliation).length], [tr('Chinese name', '中文姓名'), selected.filter(p => p.zh).length], [tr('Profile / homepage', '个人或团队主页'), selected.filter(p => p.profile || p.homepage).length], [tr('Personal topics', '个人研究方向'), selected.filter(p => p.topics?.length).length], [tr('Career events', '职业履历'), selected.filter(p => p.career?.length).length], [tr('Honors', '学术荣誉'), selected.filter(p => p.honors?.length).length], [tr('Field-level evidence', '字段级证据'), selected.filter(p => factsByPerson.has(p.id)).length]], { max: selected.length });
    const box = $('atlasChain');
    box.replaceChildren();
    const row = el('div', 'atlas-chain');
    for (const { p, edge } of chain) {
        if (edge)
            row.append(el('span', 'chain-arrow' + (edge.type === 'doctoral_alumnus' ? ' roster' : ''), edge.type === 'doctoral_alumnus' ? '⇢' : '→'));
        const b = el('button', '');
        b.append(el('b', '', displayName(p)), el('small', '', degree(p)));
        b.onclick = () => { state.selected = p.id; state.scope = 'focus'; showTab('explore'); };
        row.append(b);
    }
    box.append(row, el('p', 'note', tr('→ recorded advisor; ⇢ doctoral alumni roster. Missing ancestors can shorten the recorded chain.', '→ 明确导师记录；⇢ 毕业生名录。缺失祖先可能使链条变短。')));
    atlasBars('atlasTopics', atlasCounts(selected.flatMap(p => [...new Set(p.topics || [])].map(t => tr(t, topicZh[t] || t)))).slice(0, 12));
    atlasBars('atlasHonors', atlasCounts(selected.flatMap(p => [...new Set((p.honors || []).map(h => h.title))])).slice(0, 10));
}
function exportAtlas() { const csv = v => '"' + String(v ?? '').replace(/^[=+@-]/, "'$&").replaceAll('"', '""') + '"'; const rows = [['id', 'name', 'chinese_name', 'degree_type', 'doctorate_year', 'doctoral_institution', 'affiliation_source_snapshot', 'research_topics', 'honors', 'profile_evidence_source_ids'], ...atlasSelection().map(p => [p.id, p.name, p.zh, p.degreeType || 'PhD', p.year, p.school, p.affiliation, (p.topics || []).join('; '), (p.honors || []).map(h => h.title + (h.year ? ' ' + h.year : '')).join('; '), [...new Set([...(p.sourceIds || []), ...(factsByPerson.get(p.id) || []).map(f => f.source)])].join('; ')])]; const url = URL.createObjectURL(new Blob(['\ufeff' + rows.map(r => r.map(csv).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' })); const a = el('a'); a.href = url; a.download = 'ic-design-atlas-cohort-v0.8.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); }
$('atlasSchool').onchange = analytics;
$('atlasEvidence').onchange = analytics;
$('downloadAtlas').onclick = exportAtlas;
