/* Usage: node scripts/layout-cache.js [--write-anchor] [--reflow]
 * Normal builds emit JSON to stdout; anchor updates are explicit reviewable changes. */
const fs=require('node:fs'),path=require('node:path'),P=require('../src/placement'),I=require('../src/incremental'),R=require('../src/routing-v2');
const root=path.resolve(__dirname,'..'),file=path.join(root,'data/layout-anchor.json'),ids=require('../data/scholars.json').map(p=>p.id),edges=require('../data/relationships.json');
const anchors=fs.existsSync(file)&&!process.argv.includes('--reflow')?JSON.parse(fs.readFileSync(file,'utf8')).positions:null;
const l=I.layout(ids,edges,anchors),positions=Object.fromEntries([...l.pos].sort(([a],[b])=>a.localeCompare(b)).map(([id,p])=>[id,{x:p.x,y:p.y}]));
if(process.argv.includes('--write-anchor')){fs.writeFileSync(file,JSON.stringify({version:1,positions},null,2)+'\n');console.error('Wrote layout anchor:',l.pos.size);}
else{if(process.argv.includes('--reflow'))throw Error('--reflow requires --write-anchor');const r=R.route(l.pos,edges);process.stdout.write(JSON.stringify({positions,routes:Object.fromEntries(r.routes),metrics:P.measure(l.pos,edges),routing:{overlapLength:r.overlapLength,crossings:r.crossings,routedLength:r.routedLength,bends:r.bends,unresolved:r.unresolved},retained:l.retained,added:l.added}));}
