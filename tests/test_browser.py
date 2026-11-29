"""End-to-end regression for the built standalone page."""
import json, os
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]; HTML=(ROOT/'dist/index.html').read_text(); N=len(json.loads((ROOT/'data/scholars.json').read_text())); E=len(json.loads((ROOT/'data/relationships.json').read_text()))
S=len(json.loads((ROOT/'data/sources.json').read_text())); C=len(json.loads((ROOT/'research/pending-review.json').read_text()))
shots=os.getenv('SCREENSHOT_DIR'); shots=Path(shots) if shots else None
if shots:shots.mkdir(parents=True,exist_ok=True)
def snap(page,name):
    if shots:page.screenshot(path=str(shots/f'ic-design-family-tree-rc1-{name}.png'))
def check_tree(page):
    assert page.evaluate('''() => {
        const cards = new Map([...document.querySelectorAll('.node')].map(node =>
            [node.dataset.person, node.transform.baseVal.getItem(0).matrix]));
        const {kids} = primaryForest(new Set(cards.keys()));
        for (const [advisor, students] of kids) {
            if (students.some(student => cards.get(student).f <= cards.get(advisor).f + 32))
                return false;
        }
        const edges = new Map(activeEdges().map(edge => [edge.id, edge]));
        return [...document.querySelectorAll('.edge-layer path')].every(path => {
            const edge = edges.get(path.dataset.edge);
            const a = cards.get(edge.advisor), b = cards.get(edge.student);
            const start = path.getPointAtLength(0), end = path.getPointAtLength(path.getTotalLength());
            return Math.abs(start.x - a.e - 100) < .1 && Math.abs(start.y - a.f - 16) < .1 &&
                Math.abs(end.x - b.e - 100) < .1 && Math.abs(end.y - b.f + 16) < .1;
        });
    }'''), 'Tree must place descendants below their primary advisor and connect card bottom to top'
with sync_playwright() as p:
    args={'headless':True};exe=os.getenv('CHROMIUM_PATH')
    if exe:args['executable_path']=exe
    b=p.chromium.launch(**args);page=b.new_page(viewport={'width':1440,'height':1000},accept_downloads=True);errors=[];remote_requests=[];page.on('pageerror',lambda e:errors.append(str(e)));page.on('request',lambda req:remote_requests.append(True) if req.url.startswith(('http://','https://')) else None)
    page.set_content(HTML);page.wait_for_selector('.node');assert page.locator('#np').inner_text()==str(N);assert page.locator('#ne').inner_text()==str(E);assert page.locator('#placementStats').inner_text()=='0 overlaps · 0 obstructed links';assert 'Nan Sun' in page.locator('#detail h2').last.inner_text();assert 'issues/new?' in page.locator('#detail .contribution-link').get_attribute('href');snap(page,'focus')
    page.locator('#branches .all').click();assert page.locator('.node').count()==N;assert page.locator('#placementStats').inner_text()=='0 overlaps · 0 obstructed links';snap(page,'overview')
    page.locator('#groupToggle').click();assert page.locator('.group-node').count()>1;assert page.locator('[data-group-link]').count()>0;snap(page,'groups')
    group=page.locator('.group-node').first;gid=group.get_attribute('data-group');group.evaluate('(e)=>e.dispatchEvent(new MouseEvent("click",{bubbles:true}))');assert page.locator('.group-node').count()==0;assert page.locator('[data-person]').count()>0;assert 'external relationships' in page.locator('#detail').inner_text();snap(page,'expanded')
    page.locator('[data-tab=contribute]').click();page.locator('#idSearch').fill('Nan Sun');assert page.locator('.id-result input').count()>=1;aid=page.locator('.id-result input').first.input_value();
    with page.expect_download() as dl:page.locator('#downloadTemplate').click()
    header=dl.value.path().read_text().strip();page.locator('#batchCSV').fill(header+'\n'+','.join([aid,'new:sample','TEST FIXTURE ONLY','','','2020','doctoral_alumnus','https://example.org/fixture','Fixture only','doctoral_alumni_roster','test locator','2020-01-01']));page.locator('#validateBatch').click();assert 'Structural check passed' in page.locator('#batchStatus').inner_text();snap(page,'contribute')
    with page.expect_download() as dl:page.locator('#saveProposal').click()
    proposal=json.loads(dl.value.path().read_text());assert len(proposal['people'])==1 and len(proposal['relationships'])==1;assert page.locator('#np').inner_text()==str(N)
    page.locator('#batchCSV').fill('invalid');page.locator('#validateBatch').click();assert page.locator('#saveProposal').is_disabled()
    page.locator('[data-tab=explore]').click();page.locator('#branches .all').click()
    for mode in ['radial','tree','placement']:
        page.locator(f'[data-layout={mode}]').click();assert page.locator('.node').count()==N;assert page.locator('[data-edge]').count()==E
        if mode=='tree':check_tree(page)
    t=page.locator('#world').get_attribute('transform');page.locator('#plus').click();assert t!=page.locator('#world').get_attribute('transform');page.locator('#fit').click()
    page.locator('#search').fill('曹越峰');page.locator('#results button').click();page.locator('#focus').click();assert all(n in page.locator('#detail').inner_text() for n in ['Yuefeng Cao','Yan Zhu','Chi Hang Chan','Minglei Zhang']);assert page.locator('#placementStats').inner_text()=='0 overlaps · 0 obstructed links';snap(page,'coadvisors')
    page.locator('[data-layout=tree]').click();check_tree(page);snap(page,'tree-focus');page.locator('[data-layout=placement]').click()
    with page.expect_download() as dl:page.locator('#export').click()
    assert 'Yuefeng Cao' in dl.value.path().read_text();assert 'advisor-arrow' in dl.value.path().read_text()
    page.locator('[data-tab=catalog]').click();page.locator('#catalogRegion').select_option('Europe');assert page.locator('.catalog-card').filter(has_text='Michiel Steyaert').count()==1
    page.locator('[data-tab=directory]').click();assert page.locator('#directoryRows tr').count()==N
    page.locator('[data-tab=analytics]').click();assert page.locator('#atlasChain button').count()>0
    page.locator('[data-tab=review]').click();assert page.locator('#reviewRows tr').count()==C
    page.locator('#lang').click();assert page.locator('h1').inner_text()=='全球集成电路设计学术族谱';page.locator('[data-tab=sources]').click();assert page.locator('#sourceList article').count()==S
    page.locator('[data-tab=explore]').click();page.locator('#lang').click();page.locator('#branches .all').click();page.locator('#graphEvidence').select_option('strict');strict_count=sum(e['type']=='phd_advisor' for e in json.loads((ROOT/'data/relationships.json').read_text()));
    assert page.locator('[data-relation=doctoral_alumnus]').count()==0 and page.locator('[data-relation=phd_advisor]').count()==strict_count
    for mode in ['radial','tree','placement']:
        page.locator(f'[data-layout={mode}]').click();assert page.locator('[data-relation=phd_advisor]').count()==strict_count
        if mode=='tree':check_tree(page)
    page.locator('#groupToggle').click();assert page.locator('.group-node').count()>1;assert page.locator('[data-group-link]').count()>0;assert page.evaluate('groupGraph.links.every(l=>l.roster===0)')
    page.locator('#search').fill('Teerachot Siriburanon');page.locator('#results button').click();assert all(n in page.locator('#detail').inner_text() for n in ['Kenichi Okada','Akira Matsuzawa','Co-director','Evidence check recorded']);assert page.locator('[data-relation=doctoral_alumnus]').count()==0;assert page.locator('[data-relation=phd_advisor]').count()==2;snap(page,'japan')
    href=page.locator('.share-link a').get_attribute('href');assert 'scholar=' in href and 'evidence=strict' in href
    page.locator('[data-tab=directory]').click();page.evaluate('(h)=>{location.hash=h}',href);page.wait_for_function('state.tab==="explore" && P.get(state.selected).name==="Teerachot Siriburanon"');assert page.locator('#graphEvidence').input_value()=='strict'
    page.locator('[data-tab=sources]').click();assert '300' in page.locator('#releaseAudit').inner_text()
    with page.expect_download() as dl:page.locator('#downloadData').click()
    export=json.loads(dl.value.path().read_text());assert len(export['people'])==N and len(export['relationships'])==E and 'visualLayout' not in export;snap(page,'release-audit')
    mobile=b.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True);mobile.set_content(HTML);mobile.wait_for_selector('.node');assert mobile.evaluate('document.documentElement.scrollWidth<=window.innerWidth');snap(mobile,'mobile');assert not errors,errors;assert not remote_requests,'Unexpected background network request';b.close()
print(f'PASS: {N} scholars/{E} links, three layouts, routing, zoom, bilingual search, co-advisors, contribution link, SVG, catalog, directory, atlas, {C} pending and {S} sources, mobile overflow.')
