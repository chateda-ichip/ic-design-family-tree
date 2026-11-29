'use strict';
const D = JSON.parse(document.getElementById('dataset').textContent), P = new Map(D.people.map(p => [p.id, p])), E = D.relationships, $ = id => document.getElementById(id), NS = 'http://www.w3.org/2000/svg';
const zhStrings = { kicker: '学术族谱 / 集成电路', title: '全球集成电路设计学术族谱', subtitle: '追溯集成电路设计领域的博士师承与学术传承。', people: '学者', links: '培养关系', sources: '资料库', explore: '浏览族谱', directory: '学者名录', method: '资料与方法', find: '搜索学者', lineages: '已收录谱系', focus: '聚焦选中学者', read: '阅读说明', readNote: '实线：档案记录的博士导师。虚线：实验室博士毕业生名录，正式导师仍需逐人核实。颜色区分谱系。', coverage: '当前为试验数据集。未收录不代表没有师承关系。', radial: '径向图', tree: '层次树', edgeLegend: '导师 / 培养关系', alumniLegend: '博士毕业生名录', fit: '适应', export: '导出 SVG', interact: '滚轮缩放 · 拖动画布 · 点击姓名查看详情', stage: '发布候选版 · v1.0 RC1', directoryNote: '按博士毕业院校或学者姓名查询已收录档案。院校指博士毕业院校，并非当前任职单位。', name: '学者', institution: '博士毕业院校', year: '博士毕业年', advisors: '导师', students: '学生', methodNote: 'V1.0 RC1 对部分人物档案建立字段级证据，并根据高校论文导师索引、学术族谱和明确分类的博士毕业生名录扩充数据，并保留少量有公开资料但尚未建立师承关系的人物档案。实线为导师档案关系，虚线为博士毕业生名录关系。尚未完成逐人交叉核验。联合培养、访问及身份待确认记录单独保存。', sourceNote: '缺失的学位资料留空。纠错请注明学者姓名、师承关系及公开证据。', contribute: '在 GitHub 提交纠错 ↗', footer: 'ChatEDA · 全球集成电路设计学术族谱 · 发布候选版 · 学术档案选录', inspiration: '参考 EDA Family Tree ↗' };
Object.assign(zhStrings, { catalog: '学术谱系索引', catalogNote: '浏览已有学术谱系。数量为当前数据集中直接下游关系数，并非学者累计指导人数；方向标签描述研究团队整体研究范围。', review: '待核验资料', reviewNote: '候选记录独立保留，不进入师承图。联合培养、多导师研究室历史毕业生及在读博士需要补充证据。', affiliation: '资料记载去向', recordType: '记录类型', mentor: '关联学者 / 研究室', source: '来源', advisors: '上游关系', students: '下游关系' });
Object.assign(zhStrings, { analytics: '研究图谱', atlasNote: '按博士毕业年代、院校及资料记载去向探索本数据库，并了解数据覆盖与证据情况。这是选录的学术档案，不代表整个半导体行业的人才普查。', downloadAtlas: '导出学者 CSV', atlasSchool: '博士毕业院校', atlasEvidence: '关系证据范围', cohort: '博士毕业年代', cohortNote: '按十年统计具有博士毕业年份的独立学者档案，缺失年份单列。', institutions: '博士毕业院校分布', institutionNote: '统计已收录人物，不是院校排名。', pathways: '博士毕业院校 → 资料记载去向', pathwaysNote: '仅统计两个字段均存在的人物。去向是来源记载的机构，可能为历史任职，不是完整人才流动轨迹，也不一定是现任单位。', dataCoverage: '人物档案覆盖度', dataCoverageNote: '字段存在比例，不等同于已完成独立交叉核验。', generations: '已收录学术代际', generationsNote: '按证据范围计算最长博士师承链。点击姓名可查看档案。院校筛选限制链条终点，不截断祖先。', individualTopics: '有出处的个人研究方向', topicNote: '仅统计已有个人研究方向证据的人物，一人可有多个标签，不把导师或团队方向自动分配给学生。', individualHonors: '有出处的学术荣誉', honorNote: '选录有明确出处的学术荣誉；未收录不代表未获奖。' });
Object.assign(zhStrings, { placement: "芯片布局式", contributeCode: "参与贡献 ↗", groups: "谱系聚类", contributionDesk: "数据贡献" });
Object.assign(zhStrings,{batchIntro:'在本地准备有证据支持的批量数据提案，不会自动上传或发布。单条纠错可使用 GitHub Issue。',issueForm:'提交 Issue ↗',findIds:'1. 查找已有学者 ID',idHint:'搜索姓名或院校，选中并复制稳定 ID。不要仅凭姓名合并人物。',batchTitle:'2. 准备批量 CSV',batchHint:'下载模板。导师须为已有 ID；新学生使用 new:student1 之类的临时标识，共同导师请重复使用同一标识与档案字段。已有学生的档案字段留空。必须填写关系类型、公开证据 URL、来源标题及类型、具体条目与核验日期（YYYY-MM-DD）。',templateCSV:'下载 CSV 模板',validateBatch:'检查提案',saveProposal:'下载提案 JSON',submitProposal:'3. 提交审核',submitHint:'将 JSON 以代码块粘贴到学术数据 Issue，或使用文档中的命令行工具准备 Pull Request。维护者负责事实审核和批准，不要提交照片、非公开资料或编造关系。'});
Object.assign(zhStrings,{graphEvidence:'族谱证据范围',graphEvidenceNote:'筛选同时应用于关系追溯及四种布局。人物档案仍保留全部已记录关系。',downloadData:'下载学术数据集（JSON）'});
const enStrings = {};
document.querySelectorAll('[data-i18n]').forEach(n => enStrings[n.dataset.i18n] = n.textContent);
const incoming = new Map([...P.keys()].map(id => [id, []])), outgoing = new Map([...P.keys()].map(id => [id, []]));
for (const e of E) {
    incoming.get(e.student).push(e);
    outgoing.get(e.advisor).push(e);
}
const roots = [...P.keys()].filter(id => !incoming.get(id).length), palette = ['#247568', '#386d9b', '#a16b36', '#8a6291'];
const state = { zh: false, tab: 'explore', layout: 'placement', scope: 'focus', selected: D.featured[0], scale: 1, tx: 0, ty: 0, bounds: [0, 0, 1, 1], drag: null, groupView: false, clusterId: null, strict: false };
const tr = (en, zh) => state.zh ? zh : en;
const translate = k => state.zh ? zhStrings[k] : enStrings[k];
function walk(id, dir, strict = false) { if(!P.has(id))return new Set(); const seen = new Set([id]), q = [id]; while (q.length) {
    for (const e of (dir === 'up' ? incoming : outgoing).get(q.shift()) || []) {
        if(strict && e.type !== 'phd_advisor')continue;
        const y = dir === 'up' ? e.advisor : e.student;
        if (!seen.has(y)) {
            seen.add(y);
            q.push(y);
        }
    }
} return seen; }
function family(id, strict = false) { return new Set([...walk(id, 'up', strict), ...walk(id, 'down', strict)]); }
const strictEdges=E.filter(e=>e.type==='phd_advisor');
const activeEdges=()=>state.strict?strictEdges:E;
const branches = new Map(roots.map((r, i) => [r, { ids: walk(r, 'down'), color: palette[i % palette.length] }]));
const branchIndex = new Map();
for (const [r, b] of branches)
    for (const id of b.ids)
        if (!branchIndex.has(id))
            branchIndex.set(id, r);
const branchOf = id => branchIndex.get(id);
const color = id => branches.get(branchOf(id))?.color || '#687a80';
function visible() { return state.scope === 'all' ? new Set(P.keys()) : state.scope === 'focus' ? family(state.selected,state.strict) : state.scope === 'cluster' ? new Set(groupById.get(state.clusterId)?.members || []) : (state.strict?walk(state.scope,'down',true):branches.get(state.scope)?.ids) || new Set(P.keys()); }
function svg(tag, attrs = {}, value) { const n = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(attrs))
    n.setAttribute(k, String(v)); if (value !== undefined)
    n.textContent = value; return n; }
function el(tag, cls, text) { const n = document.createElement(tag); if (cls)
    n.className = cls; if (text !== undefined)
    n.textContent = text; return n; }
function shortSchool(s) { return s?.replace(' University', '').replace('University of ', 'U. of ') || ''; }
function displayName(p) { return state.zh && p.zh ? p.zh + ' · ' + p.name : p.name + (p.zh ? ' · ' + p.zh : ''); }
function searchText(p) { return [p.name, p.zh, p.school, p.affiliation, ...(p.aliases || []), ...(p.topics || []), ...(p.honors || []).map(h => h.title)].filter(Boolean).join(' '); }
function degree(p) { return [p.school, p.year].filter(Boolean).join(' · ') || tr('Doctorate details not recorded', '博士信息尚未收录'); }
