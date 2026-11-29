"""Validate a proposal and optionally write a separate, review-only staging tree.
Run as: python -m scripts.prepare_contribution proposal.json [--stage-dir PATH]
The canonical repository is never modified by this command.
"""
import argparse, copy, json, re, unicodedata
from datetime import date
from pathlib import Path
from scripts.dataset import ROOT, TABLES, load, validate, valid_url, check
KINDS={'dissertation_record','dissertation_index','official_profile','academic_genealogy','doctoral_alumni_roster','other_public_source'}
def text(x):return isinstance(x,str) and bool(x.strip())
def valid_date(x):
    try:return isinstance(x,str) and date.fromisoformat(x).isoformat()==x and date.fromisoformat(x)<=date.today()
    except (TypeError,ValueError):return False
def norm(s):return re.sub(r'[\s.\-]','',unicodedata.normalize('NFKC',s or '').lower())
def prepare(base,proposal):
    check(isinstance(proposal,dict) and proposal.get('schemaVersion')==1,'Unsupported proposal schema')
    check(set(proposal)<= {'schemaVersion','people','relationships','sources','warnings'},'Unsupported proposal fields')
    people=proposal.get('people');edges=proposal.get('relationships');sources=proposal.get('sources')
    check(isinstance(people,list) and isinstance(edges,list) and isinstance(sources,dict) and 1<=len(edges)<=500 and len(people)<=500 and len(sources)<=500,'Invalid proposal table sizes')
    d=copy.deepcopy(base);warnings=[];existing={p['id'] for p in d['people']};new_ids=set();existing_names={norm(x) for p in d['people'] for x in [p.get('name'),p.get('zh'),*p.get('aliases',[])] if x};eid={e['id'] for e in d['relationships']}
    for sid,s in sources.items():
        check(re.fullmatch(r's-[0-9a-f]{24}',sid) and sid not in d['sources'],f'Invalid or existing source ID: {sid}')
        check(isinstance(s,dict) and set(s)=={'title','url','kind','accessed'} and text(s['title']) and valid_url(s['url']) and s['kind'] in KINDS and valid_date(s['accessed']),f'Invalid source: {sid}')
    d['sources'].update(copy.deepcopy(sources))
    for p in people:
        check(isinstance(p,dict) and set(p)<= {'id','name','zh','school','year','sourceIds'} and text(p.get('name')), 'Invalid new scholar')
        i=p.get('id','');check(re.fullmatch(r'p-[0-9a-f]{24}',i) and i not in existing|new_ids,'Invalid or duplicate new scholar ID: '+i)
        check(isinstance(p.get('sourceIds'),list) and bool(p['sourceIds']) and set(p['sourceIds'])<=sources.keys(),'Missing new scholar sources')
        check(all(p.get(k) is None or text(p[k]) for k in ('school','zh')),'Invalid profile text')
        names={norm(x) for x in [p['name'],p.get('zh')] if x}
        if names&existing_names:warnings.append('Potential same-name scholar: '+p['name']+'; confirm identity, do not auto-merge.')
        existing_names.update(names);new_ids.add(i);d['people'].append(copy.deepcopy(p))
    for e in edges:
        check(isinstance(e,dict) and set(e)=={'id','advisor','student','source','type','status','locator','reviewed'},'Invalid relationship fields')
        i=e['id'];check(re.fullmatch(r'e-[0-9a-f]{24}',i) and i not in eid,'Invalid or duplicate relationship ID');eid.add(i)
        check(e['advisor'] in existing and e['student'] in existing|new_ids and e['source'] in sources and text(e['locator']) and valid_date(e['reviewed']) and e['status']=='source_backed','Invalid relationship endpoints/evidence')
        check(not(sources[e['source']]['kind']=='doctoral_alumni_roster' and e['type']=='phd_advisor'),'A roster alone cannot establish a formal advisor')
        d['relationships'].append(copy.deepcopy(e))
    check(new_ids<={e['student'] for e in edges},'New scholars without proposed links');counts=validate(d)
    return d,{'newScholars':len(people),'newRelationships':len(edges),'newSources':len(sources),'result':counts,'warnings':warnings,'status':'structure_checked_only'}
def main():
    p=argparse.ArgumentParser();p.add_argument('proposal',type=Path);p.add_argument('--stage-dir',type=Path);args=p.parse_args();base=load();d,report=prepare(base,json.loads(args.proposal.read_text(encoding='utf-8')))
    if args.stage_dir:
        dest=args.stage_dir.resolve();check(dest!=ROOT and ROOT not in dest.parents,'Stage outside the repository, into a new directory')
        dest.mkdir(parents=True,exist_ok=False)
        for k,path in TABLES.items():
            if k not in ('people','relationships','sources'):continue
            f=dest/path;f.parent.mkdir(parents=True,exist_ok=True);f.write_text(json.dumps(d[k],ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
        (dest/'REVIEW.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
    print(json.dumps(report,ensure_ascii=False,indent=2))
if __name__=='__main__':main()
