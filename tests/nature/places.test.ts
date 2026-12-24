// The places to ride towards in the six wild landscapes: each land has five to eight and one great one, all of
// them stand on dry ground, nothing solid is near either of the ways a horse can take, there is one at least
// every seven hundred metres of the gallop, and together they keep inside their share of the picture.
import assert from 'node:assert/strict'
import {existsSync,readFileSync} from 'node:fs'
import * as T from 'three'
import {trails,inWater} from '../../content/country'
import {suggested} from '../../content/courses'
import {relief} from '../../web/wild-relief'
import {park,places,footpaths} from '../../web/nature/park'
import {biomes} from '../../web/wild-lands'

const wrong=new Set<string>(),ok=(good:boolean,text:string)=>{if(!good)wrong.add(text)},six=['alps','jungle','blossom','lavender','heather','bluegrass']
assert.deepEqual(Object.keys(places).sort(),[...six].sort())
const book=JSON.parse(readFileSync('public/trees/wild.json','utf8')) as Record<string,unknown>,plain=(n:string)=>n.replace(/[+!]$/,'')
const most={seen:0,calls:0,low:0};let count=0,apart=0
for(const c of trails){
 const set=places[c.land!];if(!set)continue
 const r=relief(c)!,ways=[c.route,suggested(c,true)],metres=[0];for(let i=1;i<c.route.length;i++)metres.push(metres[i-1]+Math.hypot(c.route[i][0]-c.route[i-1][0],c.route[i][1]-c.route[i-1][1]))
 assert.ok(set.length>=5&&set.length<=8,`${c.land}: ${set.length} places`);assert.equal(set.filter(p=>p.great).length,1,c.land+' has one great destination')
 assert.equal(new Set(set.map(p=>p.name)).size,set.length)
 const away=(x:number,v:number)=>Math.min(...ways.map(w=>{let b=1e9;for(let i=0;i<w.length;i++)b=Math.min(b,(w[i][0]-x)**2+(w[i][1]-v)**2);return Math.sqrt(b)}))
 for(const low of [false,true]){
  const root=new T.Group(),trees:{x:number,v:number,name?:string}[]=[],got=park(root,r,[],[],trees as never,low)
  for(const p of set)ok(got.some(g=>g.mark===p),`${c.land} ${p.name}: no ground was found for it`)
  for(const g of got){
   const p=g.mark as typeof set[number],free=away(g.x,g.v);if(!p.gate)ok(free>6+p.room*(p.size??1)*.4,`${c.land} ${p.name}: ${free.toFixed(1)} m from the ride`)
   if(!p.ford)ok(!inWater(c,g.x,g.v),`${c.land} ${p.name}: in the water`)
   // Whoever comes to a fence looks at the fence. What stands close to the ride keeps away from it.
   if(!p.ford&&!p.great){const d=Math.min(...c.g.filter(o=>o.k).map(o=>Math.hypot(o.p[0]-g.x,o.p[1]-g.v)));ok(d>26,`${c.land} ${p.name}: ${d.toFixed(0)} m from a fence`)}
  }
  // Up to the height of a rider with an arm in the air nothing solid stands within six metres.
  const parts=root.children.filter(o=>o.name.startsWith('Park')) as T.Mesh[]
  for(const o of parts){const p=o.geometry.getAttribute('position');for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i)+o.position.y,v=-p.getZ(i);assert.ok(Number.isFinite(x+y+v),o.name+' has a hole in it');const h=y-r.height(x,v);if(h<4.4&&h>.12&&r.near(x,v)<8){const d=away(x,v);ok(d>=6,`${c.land} ${o.name}: ${d.toFixed(1)} m from the line`)}}}
  for(const t of trees){ok(away(t.x,t.v)>8,`${c.land}: ${t.name} in the ride`);if(t.name){ok(!!book[t.name]||!!book[plain(t.name)]||existsSync(`public/trees/${plain(t.name)}.webp`),t.name+' has no picture');ok(Object.values(biomes[c.land!].woods).flat().some(n=>plain(n)===plain(t.name!)),`${c.land}: ${t.name} is not loaded with the land`)}}
  // What the lens takes in along the ride, as sight() in web/cells.ts decides it.
  for(let i=0;i<c.route.length-12;i+=10){
   const [x,v]=c.route[i],[u,w]=c.route[i+10],l=Math.hypot(u-x,w-v),dx=(u-x)/l,dz=-(w-v)/l,ex=x-6*dx,ez=-v-6*dz;let n=0,calls=0
   for(const o of root.children as T.Mesh[]){const b=o.geometry.boundingSphere!,a=b.center.x-ex,e=b.center.z-ez,d=Math.hypot(a,e);if(d-b.radius>(o.userData.far??1e9)||d-b.radius<(o.userData.instead?.userData.far??-1e9)||d>b.radius&&(a*dx+e*dz)/d<.62-b.radius/Math.max(d,1))continue;calls++;n+=(o.geometry.index?.count??o.geometry.getAttribute('position').count)/3}
   if(low)most.low=Math.max(most.low,n);else{most.seen=Math.max(most.seen,n);most.calls=Math.max(most.calls,calls)}
  }
  if(!low){
   count+=got.length;const at=got.map(g=>g.s).sort((a,b)=>a-b);for(let i=1;i<at.length;i++)apart=Math.max(apart,at[i]-at[i-1])
   ok((footpaths.get(r)??[]).length>=set.filter(p=>p.path).length-1,c.land+': a door without a path')
  }
 }
}
for(const w of wrong)console.log('wrong:',w)
assert.equal(wrong.size,0,'see above');assert.ok(apart<700,'the longest stretch without a place: '+apart.toFixed(0)+' m')
assert.ok(most.seen<=60000,'triangles in view: '+most.seen);assert.ok(most.calls<=11,'draw calls: '+most.calls);assert.ok(most.low<=13000,'on Performance: '+most.low)
console.log(`places: ${count} in six landscapes, at most ${apart.toFixed(0)} m of riding between two; at most in view ${most.seen} triangles in ${most.calls} calls, ${most.low} on Performance`)
