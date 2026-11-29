"""Read and validate canonical contribution tables (standard library only)."""
import json
from collections import defaultdict, deque
from datetime import date
from pathlib import Path
from urllib.parse import urlparse
ROOT = Path(__file__).resolve().parents[1]
TABLES = {'people':'data/scholars.json', 'relationships':'data/relationships.json', 'sources':'data/sources.json', 'profileFacts':'data/profile-facts.json', 'candidates':'research/pending-review.json'}

def read(path):
    return json.loads(path.read_text(encoding='utf-8'))

def load(root=ROOT):
    root=Path(root)
    d=read(root/'data/metadata.json')
    for k, path in TABLES.items():
        if k in d: raise ValueError(f'Duplicate table in metadata: {k}')
        d[k]=read(root/path)
    return d

def check(condition, message):
    if not condition: raise ValueError(message)

def valid_url(s):
    if not isinstance(s,str) or any(ord(c)<32 for c in s): return False
    try:
        u=urlparse(s); _=u.port
        return u.scheme in ('https','http') and bool(u.hostname) and not u.username and not u.password
    except ValueError: return False

def valid_date(s):
    try: return isinstance(s,str) and date.fromisoformat(s).isoformat()==s and date.fromisoformat(s)<=date.today()
    except (TypeError,ValueError): return False

def validate(d):
    people, edges, sources = d['people'],d['relationships'],d['sources']
    ids={p['id'] for p in people}
    check(len(ids)==len(people),'Duplicate scholar ID')
    check(bool(people),'Empty scholar table')
    for k,s in sources.items():
        check(bool(k and s.get('title') and s.get('kind') and valid_date(s.get('accessed')) and valid_url(s.get('url'))),f'Invalid source: {k}')
    for p in people:
        id=p['id']; y=p.get('year')
        check(isinstance(id,str) and bool(id) and isinstance(p.get('name'),str) and bool(p['name'].strip()),f'Invalid scholar: {id}')
        check(y is None or (type(y) is int and 1800<=y<=2100),f'Invalid doctorate year: {id}')
        check(set(p.get('sourceIds',[]))<=sources.keys(),f'Unknown profile source: {id}')
        for key in ('profile','homepage'):
            check(not p.get(key) or valid_url(p[key]),f'Invalid profile URL: {id}')
        check(not any(k in p for k in ('portrait','portraitStatus','photo','image','imageUrl')),f'Portraits are out of scope: {id}')
        for ev in p.get('career',[]):
            check(ev['source'] in sources and ev['institution'] and ev['role'],f'Invalid career event: {id}')
            check(ev.get('start') is None or ev.get('end') is None or ev['start']<=ev['end'],f'Career date reversal: {id}')
        for h in p.get('honors',[]): check(h['source'] in sources and h['title'],f'Invalid honor: {id}')
    legacy_undated=set(d.get('legacyUndatedRelationshipIds',[]))
    pairs=set(); eids=set(); adj=defaultdict(list); indeg=dict.fromkeys(ids,0)
    for e in edges:
        a,b=e['advisor'],e['student']; eid=e['id']; pair=(a,b)
        check(a in ids and b in ids and a!=b,f'Missing endpoint or self loop: {eid}')
        check(pair not in pairs and eid not in eids,f'Duplicate edge: {eid}')
        check(e['type'] in ('phd_advisor','doctoral_alumnus'),f'Unrecognized relation: {eid}')
        check(e['source'] in sources and set(e.get('additionalSources',[]))<=sources.keys() and bool(e.get('locator')) and (valid_date(e.get('reviewed')) or (not e.get('reviewed') and eid in legacy_undated)),f'Missing relationship evidence: {eid}')
        check(e.get('supervisionRole') in (None,'director','codirector','joint_named'),f'Invalid supervision role: {eid}')
        check(not(e['type']=='phd_advisor' and sources[e['source']]['kind'] in ('doctoral_alumni_roster','multi_pi_roster')),f'Roster alone cannot establish formal advisor: {eid}')
        pairs.add(pair);eids.add(eid);adj[a].append(b);indeg[b]+=1
    check(legacy_undated=={e['id'] for e in edges if not e.get('reviewed')},'Legacy undated allowlist differs from actual undated records')
    q=deque(k for k,v in indeg.items() if not v); visited=0
    while q:
        a=q.popleft();visited+=1
        for b in adj[a]:
            indeg[b]-=1
            if not indeg[b]:q.append(b)
    check(visited==len(ids),'Cycle in academic graph')
    for f in d['profileFacts']:
        check(f['personId'] in ids and f['source'] in sources and f.get('locator') and valid_date(f.get('checkedOn')) and f.get('field') and 'value' in f,f'Invalid profile fact: {f}')
    for c in d['candidates']: check(c['source'] in sources and c.get('name') and c.get('type'),f'Invalid candidate: {c}')
    check(bool(d['featured']) and set(d['featured'])<=ids,'Invalid featured ID')
    # Legacy metadata is historical; no requirement that old merged IDs survive.
    for b in d.get('batches',[]):check(b['mentorId'] in ids and b['source'] in sources,f'Invalid lineage batch: {b}')
    return {'scholars':len(ids),'relationships':len(edges),'sources':len(sources),'candidates':len(d['candidates'])}
