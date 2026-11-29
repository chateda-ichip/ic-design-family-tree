function details() { const a = $('detail'); a.replaceChildren(); const top = el('div', 'detail-header'); top.append(el('h2', 'section-label', tr('Researcher profile', '学者档案'))); top.firstChild.style.cssText = 'font:700 10px/1.4 sans-serif;letter-spacing:.115em;text-transform:uppercase;color:var(--muted);margin:0'; if (state.selected) {
    const b = el('button', '', '×');
    b.setAttribute('aria-label', tr('Clear selection', '清除选中'));
    b.onclick = () => { state.selected = null; if (state.scope === 'focus')
        state.scope = 'all'; render({ fitView: true }); details(); };
    top.append(b);
} a.append(top); if(state.groupView){a.append(el('h2','',tr('Academic group overview','学术谱系聚类总览')),el('p','note',tr('Each researcher belongs to exactly one visual group. Lines aggregate all recorded relationships between groups; they are not new advisor claims. Select a group to view its members.','每人仅属于一个可视化分组。连线汇总组间已有关系，并不新增师承结论。点击分组查看成员。')));return;} if(state.scope==='cluster'){const g=groupById.get(state.clusterId),n=groupGraph.links.filter(l=>l.advisor===g.id||l.student===g.id).reduce((s,l)=>s+l.count,0);a.append(el('p','note',tr(`Group: ${g.members.length} researchers; ${n} external relationships not drawn here. Profiles retain all links.`,`聚类：${g.members.length} 人；另有 ${n} 条组间关系未在此图绘制。档案保留全部关系。`)));const back=el('button','detail-action',tr('Back to groups','返回聚类总览'));back.onclick=()=>{$('groupToggle').click();};a.append(back);} if (!state.selected) {
    a.append(el('p', 'empty', tr('Select a name on the graph or search for a researcher to inspect their doctoral links.', '点击族谱中的学者或搜索姓名，查看博士师承关系。')));
    return;
} const p = P.get(state.selected), initials = p.name.split(/\s+/).filter(Boolean).map(s => s[0]).slice(0, 2).join(''); const av = el('div', 'avatar', initials); av.style.color = color(p.id); a.append(av, el('h2', '', displayName(p)), el('p', 'edu', (p.degreeType ? p.degreeType + ' · ' : tr('PhD · ', '博士 · ')) + degree(p))); if (p.affiliation)
    a.append(el('p', 'edu', tr('Affiliation in source: ', '资料记载的去向：') + p.affiliation)); if (p.profile || p.homepage) {
    const l = el('a', '', tr('Official profile ↗', '官方主页 ↗'));
    l.href = p.profile || p.homepage;
    l.target = '_blank';
    l.rel = 'noopener';
    a.append(l);
} const proposal = el('a', 'contribution-link', tr('Suggest a correction / add a relation ↗', '补充或纠正学术关系 ↗')); const params = new URLSearchParams({ title: 'Data: ' + p.name, body: 'Scholar ID: ' + p.id + '\nScholar: ' + p.name + '\nProposed change:\nEvidence URL:\nRecord locator / supporting passage:\n' }); proposal.href = 'https://github.com/chateda-ichip/ic-design-family-tree/issues/new?' + params.toString(); proposal.target = '_blank'; proposal.rel = 'noopener'; a.append(proposal); appendShareLink(a,p); if(state.strict)a.append(el('p','note',tr('Graph: recorded advisors only. This profile still lists all recorded relationships.','族谱仅展示档案记载导师。此档案仍列出全部关系。'))); appendProfileEnrichment(a, p); if (p.nameForm === 'romanized_from_chinese')
    a.append(el('p', 'note', tr('Romanized name; official English spelling not yet checked.', '英文姓名为转写，正式英文拼写待核实。'))); const changes = (D.corrections || []).filter(c => c.name === p.name); if (changes.length) {
    const sec = el('section', 'relations');
    sec.append(el('h3', '', tr('Record corrections / conflicts', '历史纠错 / 来源冲突')));
    for (const c of changes) {
        const r = el('div', 'relation');
        r.append(el('b', '', c.kind === 'identity_merge_and_relation_correction' ? tr('Identity merged; doctoral edge withdrawn', '身份合并；撤下博士关系') : c.kind === 'name_correction' ? tr('Official name corrected', '正式姓名更正') : tr('Degree year conflict', '学位年份冲突')), el('small', '', [c.selected ?? tr('Unknown', '待核实'), c.alternative].filter(x => x !== undefined).join(' / ')), el('small', '', c.reason));
        for (const id of c.sources || []) {
            const l = el('a', '', D.sources[id].title + ' ↗');
            l.href = D.sources[id].url;
            l.target = '_blank';
            l.rel = 'noopener';
            r.append(l);
        }
        sec.append(r);
    }
    a.append(sec);
} if (p.profileOnly)
    a.append(el('p', 'tag-muted', tr('Profile only · doctoral lineage not yet recorded', '仅人物档案 · 师承待补'))); if ((p.sourceIds || []).length) {
    const section = el('section', 'relations');
    section.append(el('h3', '', tr('Profile evidence', '人物资料来源')));
    for (const sid of p.sourceIds) {
        const so = D.sources[sid];
        if (!so)
            continue;
        const l = el('a', 'profile-source', so.title + ' ↗');
        l.href = so.url;
        l.target = '_blank';
        l.rel = 'noopener';
        section.append(l);
    }
    a.append(section);
} const action = el('button', 'detail-action', state.scope === 'focus' ? tr('Show all lineages', '显示全部谱系') : tr('Trace academic lineage', '追溯学术师承')); action.onclick = () => { state.scope = state.scope === 'focus' ? 'all' : 'focus'; render({ fitView: true }); details(); }; a.append(action); const stats = el('div', 'detail-stats'); for (const [n, l] of [[incoming.get(p.id).length, tr('Incoming links', '上游关系')], [outgoing.get(p.id).length, tr('Outgoing links', '下游关系')]]) {
    const d = el('div');
    d.append(el('b', '', n), el('small', '', l));
    stats.append(d);
} a.append(stats); for (const [list, label, key] of [[incoming.get(p.id), tr('Advisors / doctoral group', '导师 / 博士培养'), 'advisor'], [outgoing.get(p.id), tr('Doctoral students / alumni', '博士学生 / 毕业生'), 'student']]) {
    const section = el('section', 'relations');
    section.append(el('h3', '', label));
    if (!list.length)
        section.append(el('p', 'note', tr('Not recorded in this dataset.', '当前数据集尚未收录。')));
    for (const e of [...list].sort((a, b) => (P.get(a[key]).year ?? 9999) - (P.get(b[key]).year ?? 9999) || a[key].localeCompare(b[key]))) {
        const other = P.get(e[key]), item = el('div', 'relation'), button = el('button', '', displayName(other));
        button.onclick = () => choose(other.id, { focus: true });
        const link = el('a', '', D.sources[e.source].title + ' ↗');
        link.href = D.sources[e.source].url;
        link.target = '_blank';
        link.rel = 'noopener';
        item.append(button, el('small', '', [other.school, other.year].filter(Boolean).join(' · ') || tr('Degree not recorded', '学位信息待补')), el('small', 'evidence-kind', e.type === 'doctoral_alumnus' ? tr('Alumni roster · verify formal advisor', '毕业生名录 · 正式导师待核实') : tr('Recorded advisor', '档案记载导师')), link, el('small', '', tr('Record: ', '条目：') + (e.locator || other.name)));
        if (e.supervisionRole)
            item.append(el('small', 'evidence-kind', e.supervisionRole === 'codirector' ? tr('Co-director', '共同导师') : e.supervisionRole === 'joint_named' ? tr('Jointly named advisor', '共同指导教师') : tr('Doctoral director', '博士导师')));
        item.append(el('small','note',e.reviewed?tr('Evidence check recorded: ','证据核验记录：')+e.reviewed:tr('Historical record · check date not recorded','历史记录 · 未记录核验日期')));
        for (const sid of e.additionalSources || []) {
            const l = el('a', '', D.sources[sid].title + ' ↗');
            l.href = D.sources[sid].url;
            l.target = '_blank';
            l.rel = 'noopener';
            item.append(l);
        }
        section.append(item);
    }
    a.append(section);
} const pending = (D.candidates || []).filter(c => c.mentor === p.name); if (pending.length) {
    const sec = el('section', 'relations');
    sec.append(el('h3', '', tr('Separate training / review records', '联合培养及待核验记录')));
    for (const c of pending) {
        const row = el('div', 'relation');
        row.append(el('b', '', c.name + (c.zh ? ' · ' + c.zh : '')), el('small', '', c.type === 'joint_training' ? tr('Joint training — not a formal advisor edge', '联合培养 — 不作为正式导师边') : tr('Pending review', '待核验')));
        const l = el('a', '', D.sources[c.source].title + ' ↗');
        l.href = D.sources[c.source].url;
        l.target = '_blank';
        l.rel = 'noopener';
        row.append(l);
        sec.append(row);
    }
    a.append(sec);
} a.append(el('p', 'note', tr('Sources are initial evidence, not independently corroborated for every record.', '资料为初步证据，尚未完成每条记录的独立交叉核验。'))); }
function normalized(s) { return s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[.\s-]+/g, ''); }
function search() { const q = normalized($('search').value.trim()), r = $('results'); r.replaceChildren(); if (!q)
    return; const matches = D.people.filter(p => normalized(searchText(p)).includes(q)); if (!matches.length) {
    r.append(el('div', 'empty', tr('No matches', '未找到学者')));
    return;
} for (const p of matches) {
    const b = el('button', '', displayName(p));
    b.append(el('small', '', [degree(p), p.affiliation].filter(Boolean).join(' · ')));
    b.onclick = () => { $('search').value = p.name; r.replaceChildren(); choose(p.id, { focus: true }); };
    r.append(b);
} }
function showTab(tab) { state.tab = tab; document.querySelectorAll('[data-tab]').forEach(b => b.classList.toggle('active', b.dataset.tab === tab)); $('explore').style.display = tab === 'explore' ? '' : 'none'; for (const key of ['catalog', 'directory', 'analytics', 'review', 'sources','contribute'])
    $(key).classList.toggle('active', tab === key); if (tab === 'explore') {
    render({ fitView: true });
    details();
} if (tab === 'directory')
    directory(); if (tab === 'catalog')
    catalog(); if (tab === 'review')
    reviewQueue(); if (tab === 'analytics')
    analytics(); if(tab==='contribute') contributionDesk(); }
function directory() { const q = normalized($('directorySearch').value), school = $('institution').value, ev = $('evidenceFilter').value, rows = $('directoryRows'); rows.replaceChildren(); const people = D.people.filter(p => (!school || p.school === school) && (normalized(searchText(p)).includes(q)) && (!ev || (ev === 'profile' ? p.profileOnly : [...incoming.get(p.id), ...outgoing.get(p.id)].some(e => e.type === ev)))).sort((a, b) => a.name.localeCompare(b.name)); $('directoryCount').textContent = tr(`${people.length} records`, `${people.length} 条记录`); for (const p of people) {
    const row = el('tr'), n = el('td'), b = el('button', '', displayName(p));
    b.onclick = () => { state.scope = 'focus'; state.selected = p.id; showTab('explore'); };
    n.append(b);
    row.append(n, el('td', '', p.school || '—'), el('td', '', p.year ?? '—'), el('td', '', p.affiliation || '—'), el('td', '', incoming.get(p.id).length), el('td', '', outgoing.get(p.id).length), el('td', 'record-type', p.profileOnly ? tr('Profile only', '人物档案') : tr('Linked', '有已收录关系')));
    rows.append(row);
} }
const batchByMentor = new Map((D.batches || []).map(b => [b.mentorId, b]));
const regions = { 'North America': '北美', 'Europe': '欧洲', 'East Asia': '东亚', 'China mainland': '中国大陆', 'Hong Kong / Macao': '港澳', 'Taiwan': '台湾', 'South Asia': '南亚', 'Other / unclassified': '其他 / 尚未分类' };
function catalog() { const q = normalized($('catalogSearch').value.trim()), reg = $('catalogRegion').value, box = $('catalogCards'); box.replaceChildren(); const records = [...P.values()].filter(p => outgoing.get(p.id).length > 0).map(p => { const b = batchByMentor.get(p.id); return { p, region: b?.region || 'Other / unclassified', topic: b?.topic || '', n: outgoing.get(p.id).length }; }).filter(r => (!reg || r.region === reg) && normalized([searchText(r.p), r.region, r.topic, regions[r.region]].join(' ')).includes(q)).sort((a, b) => b.n - a.n || a.p.name.localeCompare(b.p.name)); $('catalogCount').textContent = tr(`${records.length} lineages`, `${records.length} 个谱系`); for (const r of records) {
    const { p, n } = r, card = el('article', 'catalog-card');
    card.append(el('span', 'tag-muted', tr(r.region, regions[r.region])), el('h3', '', displayName(p)), el('p', '', p.affiliation || degree(p)), el('p', '', r.topic || tr('Research topic not tagged', '研究方向尚未标注')));
    const stat = el('div', 'catalog-stats');
    for (const [v, t] of [[n, tr('Direct links', '直接关系')], [outgoing.get(p.id).filter(e => e.type === 'phd_advisor').length, tr('Advisor records', '导师记录')], [family(p.id).size, tr('Family view', '谱系人数')]]) {
        const a = el('span');
        a.append(el('b', '', v), el('small', '', t));
        stat.append(a);
    }
    card.append(stat);
    const btn = el('button', '', tr('Explore this lineage →', '浏览该谱系 →'));
    btn.onclick = () => { state.selected = p.id; state.scope = 'focus'; showTab('explore'); };
    card.append(btn);
    box.append(card);
} }
const reviewKinds = { relation_type_review: ['Conflicting relationship classification', '关系类型冲突'], degree_completion_review: ['Degree completion review', '毕业状态待核验'], joint_training: ['Joint training', '联合培养'], identity_review: ['Identity review', '身份核验'], collaborative_doctoral_alumnus: ['Collaborative doctoral alumnus', '合作培养博士'], multi_pi_lab_alumnus: ['Multi-supervisor lab alumnus', '多导师研究室毕业生'], current_doctoral_student: ['Current doctoral student', '在读博士'], mentor_review: ['Mentor review', '导师关系待核验'], lab_roster_review: ['Lab roster review', '毕业生名录待核验'] };
function reviewLabel(k) { const a = reviewKinds[k]; return a ? tr(a[0], a[1]) : k.replaceAll('_', ' '); }
function reviewQueue() { const audit = $('auditSummary'); audit.replaceChildren(); const h = el('p', '', tr(`Audit: ${(D.identityReview || []).length} unresolved same-name groups; ${(D.corrections || []).length} correction events.`, `核验记录：${(D.identityReview || []).length} 组同名待核验；${(D.corrections || []).length} 项历史修订。`)); audit.append(h); for (const a of D.identityReview || []) {
    audit.append(el('p', 'note', a.name + ' — ' + a.records.map(r => [r.school, r.year].filter(Boolean).join(' · ') || tr('Degree not recorded', '学位待补')).join(' / ')));
} const q = normalized($('reviewSearch').value.trim()), kind = $('reviewKind').value, rows = $('reviewRows'); rows.replaceChildren(); const records = (D.candidates || []).filter(c => (!kind || kind === c.type) && normalized([c.name, c.zh, c.mentor, c.group, c.year].filter(Boolean).join(' ')).includes(q)); $('reviewCount').textContent = tr(`${records.length} pending records`, `${records.length} 条待核验记录`); for (const c of records) {
    const r = el('tr'), name = el('td', '', c.name + (c.zh ? ' · ' + c.zh : '') + (c.year ? ' · ' + c.year : '')), mentor = el('td', '', c.mentor || c.group || '—'), type = el('td', 'record-type', reviewLabel(c.type)), td = el('td');
    const l = el('a', '', D.sources[c.source].title + ' ↗');
    l.href = D.sources[c.source].url;
    l.target = '_blank';
    l.rel = 'noopener';
    td.append(l);
    r.append(name, mentor, type, td);
    rows.append(r);
} }
function filterLabels() { const r = $('catalogRegion'), rv = r.value; r.replaceChildren(new Option(tr('All group regions', '全部研究组地区'), '')); for (const [en, zh] of Object.entries(regions))
    r.append(new Option(tr(en, zh), en)); r.value = rv; const k = $('reviewKind'), kv = k.value; k.replaceChildren(new Option(tr('All review categories', '全部核验类别'), '')); for (const type of [...new Set((D.candidates || []).map(c => c.type))].sort())
    k.append(new Option(reviewLabel(type), type)); k.value = kv; const ev = $('evidenceFilter'), vv = ev.value; ev.replaceChildren(new Option(tr('All records', '全部记录'), ''), new Option(tr('Recorded doctoral advisor', '档案记载导师'), 'phd_advisor'), new Option(tr('Doctoral alumni roster', '博士毕业生名录'), 'doctoral_alumnus'), new Option(tr('Profile only', '仅人物档案'), 'profile')); ev.value = vv; $('catalogSearch').placeholder = tr('Search researcher, institution or topic…', '搜索学者、机构或方向…'); $('reviewSearch').placeholder = tr('Search name or proposed mentor…', '搜索姓名或关联导师…'); }
function sourceList() { const list = $('sourceList'); list.replaceChildren(); for (const [id, s] of Object.entries(D.sources)) {
    const a = el('article'), l = el('a', '', s.title + ' ↗');
    l.href = s.url;
    l.target = '_blank';
    l.rel = 'noopener';
    const b = el('b');
    b.append(l);
    const n = E.filter(e => e.source === id || (e.additionalSources || []).includes(id)).length;
    a.append(b, el('small', '', tr(`${n} recorded links cite this source · accessed ${s.accessed}.`, `${n} 条已记录关系引用该资料 · 查阅日期 ${s.accessed}。`)));
    list.append(a);
} }
function language() { document.documentElement.lang = state.zh ? 'zh-Hans' : 'en'; document.querySelectorAll('[data-i18n]').forEach(n => n.textContent = translate(n.dataset.i18n)); $('lang').textContent = tr('中文', 'English'); $('search').placeholder = tr('Name, Chinese name, institution…', '中英文姓名或院校…'); $('directorySearch').placeholder = tr('Search name or institution…', '搜索姓名或院校…'); $('institution').options[0].textContent = tr('All doctoral institutions', '全部博士毕业院校'); sourceList(); filterLabels(); evidenceLabels(); releaseAudit(); if (state.tab === 'explore') {
    render({ fitView: true });
    details();
    search();
}
else if (state.tab === 'directory')
    directory();
else if (state.tab === 'catalog')
    catalog();
else if (state.tab === 'review')
    reviewQueue();
else if (state.tab === 'analytics')
    analytics(); else if(state.tab==='contribute') contributionDesk(); }
function exportGraph() { const clone = $('graph').cloneNode(true), [x, y, w, h] = state.bounds; clone.classList.remove('placement-lod', 'placement-far'); clone.setAttribute('viewBox', `${x} ${y} ${w} ${h}`); clone.setAttribute('width', Math.ceil(w)); clone.setAttribute('height', Math.ceil(h)); clone.querySelector('#world').removeAttribute('transform'); clone.setAttribute('style', 'font-family:Arial,sans-serif;background:#fff'); const bg = svg('rect', { x, y, width: w, height: h, fill: '#fff' }); clone.insertBefore(bg, clone.firstChild); const a = el('a'), u = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(clone)], { type: 'image/svg+xml' })); a.href = u; a.download = 'ic-design-family-tree-' + (state.groupView?'groups':state.layout) + '.svg'; a.click(); setTimeout(() => URL.revokeObjectURL(u), 1000); }
