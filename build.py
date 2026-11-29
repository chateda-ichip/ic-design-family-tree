"""Build a standalone HTML from canonical data and source modules."""
import argparse, json, subprocess
from pathlib import Path
from scripts.dataset import ROOT, load, validate

ORDER = ['placement.js','routing.js','routing-v2.js','incremental.js','clusters.js','state.js','legacy-layout.js','graph.js','group-view.js','directory.js','atlas.js','contribution.js','release.js','bootstrap.js']
def build(output):
    d=load(); counts=validate(d)
    d['visualLayout']=json.loads(subprocess.check_output(['node', str(ROOT/'scripts/layout-cache.js')],cwd=ROOT,text=True))
    html=(ROOT/'src/page.html').read_text(encoding='utf-8')
    css=(ROOT/'src/styles.css').read_text(encoding='utf-8')
    js='\n'.join('// --- '+name+' ---\n'+(ROOT/'src'/name).read_text(encoding='utf-8') for name in ORDER)
    for token in ('__DATASET__','__STYLES__','__SCRIPTS__'):
        if html.count(token)!=1:raise ValueError(f'Invalid template token: {token}')
    # Escape closing tags in embedded JSON; contributors never edit generated HTML.
    html=html.replace('__STYLES__',css).replace('__SCRIPTS__','<script>\n'+js+'\n</script>').replace('__DATASET__',json.dumps(d,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c'))
    output=Path(output);output.parent.mkdir(parents=True,exist_ok=True);output.write_text(html,encoding='utf-8')
    print('PASS:',counts,'→',output)

if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('--output',type=Path,default=ROOT/'dist/index.html');p.add_argument('--validate-only',action='store_true');a=p.parse_args()
    if a.validate_only:print('PASS:',validate(load()))
    else:build(a.output)
