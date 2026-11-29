const test=require('node:test');
const assert=require('node:assert/strict');
const P=require('../src/placement.js');
const R=require('../src/routing.js');
const people=require('../data/scholars.json');
const edges=require('../data/relationships.json');
const ids=people.map(p=>p.id);
function makeGraph(n){const ids=Array.from({length:n},(_,i)=>`p${i}`);const edges=ids.slice(1).map((id,i)=>({id:`e${i}`,advisor:ids[Math.floor(i/3)],student:id,type:'phd_advisor'}));return {ids,edges};}
test('empty and singleton',()=>{assert.equal(P.layout([],[]).pos.size,0);assert.equal(P.layout(['a'],[]).pos.size,1);});
test('reject cycle',()=>assert.throws(()=>P.layout(['a','b'],[{advisor:'a',student:'b'},{advisor:'b',student:'a'}]),/acyclic/));
test('multi-advisor and disconnected components remain represented',()=>{const e=[{id:'e1',advisor:'a',student:'c',type:'phd_advisor'},{id:'e2',advisor:'b',student:'c',type:'doctoral_alumnus'}];const p=P.layout(['a','b','c','d'],e);assert.equal(p.components,2);assert.equal(p.pos.size,4);assert.equal(P.measure(p.pos,e).overlaps,0);assert.equal(R.route(p.pos,e).routes.size,2);});
test('deterministic output',()=>{const g=makeGraph(100);assert.deepEqual([...P.layout(g.ids,g.edges).pos],[...P.layout(g.ids,g.edges).pos]);});
test('current corpus: zero card overlap, all edges routed without unrelated card intersection',()=>{const p=P.layout(ids,edges);const m=P.measure(p.pos,edges);assert.equal(p.pos.size,ids.length);assert.equal(m.edges,edges.length);assert.equal(m.overlaps,0);const r=R.route(p.pos,edges);assert.equal(r.routes.size,edges.length);assert.equal(r.unresolved,0);assert.equal(R.countObstructed(p.pos,edges,r.routes),0);});
test('known obstacle triggers reroute',()=>{const pos=new Map([['a',{x:0,y:16}],['block',{x:224,y:16}],['b',{x:448,y:16}]]);const e=[{id:'e',advisor:'a',student:'b'}];const r=R.route(pos,e);assert.equal(r.blockedStraight,1);assert.equal(r.unresolved,0);assert.equal(R.countObstructed(pos,e,r.routes),0);});
test('synthetic 5k layout has no overlapping cards',()=>{const g=makeGraph(5000);const p=P.layout(g.ids,g.edges,{iterations:40});assert.equal(p.pos.size,5000);assert.equal(P.measure(p.pos,g.edges).overlaps,0);});
