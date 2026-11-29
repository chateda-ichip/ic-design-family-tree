$('search').oninput = search;
$('search').onkeydown = e => { if (e.key === 'Enter')
    $('results').querySelector('button')?.click(); if (e.key === 'Escape')
    $('results').replaceChildren(); };
document.addEventListener('click', e => { if (!e.target.closest('.search-wrap'))
    $('results').replaceChildren(); });
$('focus').onclick = () => { if (state.selected) {
    groupMode(false);
    state.scope = 'focus';
    render({ fitView: true });
    details();
} };
$('fit').onclick = fit;
for (const [id, f] of [['plus', 1.25], ['minus', .8]])
    $(id).onclick = () => zoom(f, $('viewport').clientWidth / 2, $('viewport').clientHeight / 2);
$('viewport').addEventListener('wheel', e => { if (e.target.closest('button'))
    return; e.preventDefault(); const r = $('viewport').getBoundingClientRect(); zoom(e.deltaY < 0 ? 1.12 : .89, e.clientX - r.left, e.clientY - r.top); }, { passive: false });
$('viewport').onpointerdown = e => { if (e.button !== 0 || e.target.closest('.node,button,.controls'))
    return; state.drag = [e.clientX - state.tx, e.clientY - state.ty]; $('viewport').setPointerCapture(e.pointerId); $('viewport').style.cursor = 'grabbing'; };
$('viewport').onpointermove = e => { if (state.drag) {
    state.tx = e.clientX - state.drag[0];
    state.ty = e.clientY - state.drag[1];
    transform();
} };
$('viewport').onpointerup = $('viewport').onpointercancel = () => { state.drag = null; $('viewport').style.cursor = ''; };
document.querySelectorAll('[data-layout]').forEach(b => b.onclick = () => { groupMode(false); state.layout = b.dataset.layout; document.querySelectorAll('[data-layout]').forEach(x => x.classList.toggle('active', x === b)); render({ fitView: true }); });
$('groupToggle').onclick=()=>{const was=state.groupView;state.scope='all';groupMode(!was);render({fitView:true});details();};
document.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => showTab(b.dataset.tab));
$('lang').onclick = () => { state.zh = !state.zh; language(); };
$('export').onclick = exportGraph;
$('browseLineages').onclick = () => showTab('catalog');
$('catalogSearch').oninput = catalog;
$('catalogRegion').onchange = catalog;
$('reviewSearch').oninput = reviewQueue;
$('reviewKind').onchange = reviewQueue;
$('evidenceFilter').onchange = directory;
filterLabels();
$('directorySearch').oninput = directory;
$('institution').onchange = directory;
$('institution').append(new Option('All doctoral institutions', ''));
for (const school of [...new Set(D.people.map(p => p.school).filter(Boolean))].sort())
    $('institution').append(new Option(school, school));
$('np').textContent = P.size;
$('ne').textContent = E.length;
$('ns').textContent = Object.keys(D.sources).length;
sourceList();
bindContribution();
bindRelease();
if(!applyProfileHash()){render({ fitView: true });details();}
new ResizeObserver(() => fit()).observe($('viewport'));
