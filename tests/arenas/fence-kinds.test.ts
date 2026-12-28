// A course is a row of different questions. How the fences of a ring are mixed, that each
// of them stands as the physics takes it, and that nothing lies in the way of the horse.
import assert from 'node:assert/strict'
import * as T from 'three'
import {backlot} from '../rig-canvas'
import {coursesAt,stops,visit} from '../../content/circuit'
import {floorAt} from '../../web/arena/fence-floor'
import {design,makeOf,polesAt} from '../../web/arena/fence-style'
import {dress} from '../../web/arena/fences'
import {lorries} from '../../web/arena/real/lorries'
import {hungBoard} from '../../web/arena/fence-boards'
import {tonesOf} from '../../web/arena/fences'
import {railFinish} from '../../web/rail-finish'
import {planOf} from '../../web/physics/plan'
import {obstacle} from '../../web/venue'
import {withDetail} from '../../web/mesh'
import {closeRing,openRing} from '../../web/arena/planters'
import type {Rails} from '../../web/rail-motion'
await backlot()
type C=ReturnType<typeof visit>
const jumps=(c:C)=>c.g.filter(g=>g.k===1),starts:string[]=[],posts=new Set<string>(),pairs=new Set<string>()
let courses=0,least=99
for(const site of stops.keys())if(site)for(const track of coursesAt(site)){
 const c=visit(track,site,0,stops[site].sand),fs=jumps(c),own=fs.map(g=>design(c,g)!),where=stops[site].city+' '+c.id
 own.forEach((d,i)=>assert(d,where+' '+i))
 // One number is one question: its parts belong together, the numbers do not.
 const first=fs.map((g,i)=>i).filter(i=>!i||fs[i].num!==fs[i-1].num).map(i=>own[i]),kinds=new Set(first.map(d=>d.kind))
 // The fences of a real show are the ones that stood there, see arena/real/gears.ts.
 if(first[0].gear){fs.forEach((g,i)=>assert(own[i].gear&&own[i].rails>=1&&own[i].rails<=5,where+' '+g.num));continue}
 // The lorry of a ring as it really is carries whole fences: none comes twice before all have been out,
 // and never two of one kind one after the other.
 if(lorries[site]){
  const sets=own.map(d=>d.own!);sets.forEach((s,i)=>{assert(s>=0,where);if(i)assert.notEqual(s,sets[i-1],where+' fence '+(i+1))})
  assert(new Set(sets).size>=Math.min(sets.length,lorries[site]!.length)-2,where+': '+sets)
 }else{
 assert.equal(first[0].kind,'sign',where)
 first.forEach((d,i)=>{if(!i)return;assert.notEqual(d.kind,first[i-1].kind,where+' number '+(i+1));assert.notEqual(d.wing,first[i-1].wing,where+' wing '+(i+1))})
 if(first.length>=12){courses++;least=Math.min(least,kinds.size);assert(kinds.size>=7,where+': '+[...kinds]);assert(new Set(first.map(makeOf)).size>=3,where+' uprights');assert(first.filter(d=>d.kind==='sign').length<=3,where)}
 }
 own.forEach(d=>posts.add(makeOf(d)))
 fs.forEach((g,i)=>{const d=own[i],low=d.level-(d.rails-1)*.305
  assert(d.rails>=1&&d.rails<=4&&d.hung.length<=3&&d.rails+(g.l?1:0)+d.hung.length<=8,where)
  // The top element is a pole and hides nothing: each board hangs clear below the last one.
  let y=low-.05;for(const h of d.hung){assert(h.y+h.height/2<=y+1e-6&&h.y-h.height/2>.07,where+' '+g.num+' board '+JSON.stringify(h)+' under '+y);assert(h.mass>4&&h.mass<26);y=h.y-h.height/2}
  if(d.room)assert(d.room<y+1e-6||d.kind==='sign',where+' '+g.num+' '+d.kind+' '+d.room+' under '+y)})
 if(track===coursesAt(site)[3])starts.push(first.slice(1,3).map(d=>d.kind+d.wing+(d.own===undefined?'':stops[site].city+d.own)).join())
}
assert(courses>30&&posts.size>=8,'uprights: '+[...posts])
starts.forEach((s,i)=>{if(i)assert.notEqual(s,starts[i-1],'neighbours start alike: '+stops[i+1].city)})
const at=new T.Vector3()
for(const site of [1,2,4,5,8,9,13,16,18,20,25,30])for(const low of [true,false])withDetail(low,()=>{
 const c=visit(coursesAt(site)[3],site,0,stops[site].sand),sc=new T.Scene(),enamel=railFinish(site)
 c.g.forEach((g,i)=>{if(g.k!==1)return
  const d=design(c,g)!,where=[stops[site].city,g.num,d.kind,low?'low':'high'].join(' '),still=new T.Group();pairs.add(d.wing+makeOf(d))
  dress(still,d,g,Math.max(1.55,g.h+.44),low);still.updateMatrixWorld(true)
  still.traverse(o=>{if(!(o instanceof T.Mesh))return;const p=o.geometry.attributes.position
   for(let k=0;k<p.count;k++){at.fromBufferAttribute(p,k).applyMatrix4(o.matrixWorld);if(Math.abs(at.x)>g.w/2-.10)continue
    assert(at.z<=.405,where+' lies '+at.z+' m before the front plane');assert(at.z>=-g.l-.35||d.kind==='water'&&at.z>-1.1,where+' lies behind '+at.z)
    assert(at.y<d.level-.05,where+' reaches the top pole '+at.y)}})
  // What is drawn loose is what the physics lets fall, piece by piece.
  const f=obstacle(sc,c,g,i,low,undefined,enamel),loose=f.local.children.filter(o=>o.userData.jumpingPole),plan=planOf(c,g,polesAt(c,g),floorAt(c,g)).rails
  assert.equal(loose.length,plan.length,where);loose.forEach((o,k)=>{assert(Math.abs(o.position.y-plan[k].y)<1e-6,where+' piece '+k);assert(Math.abs(o.position.z+plan[k].z)<1e-6,where+' piece '+k)})
  d.hung.forEach((h,n)=>{const b=new T.Box3().setFromObject(hungBoard(d,h,n,g.w,tonesOf(d),low,enamel),true),s=b.getSize(new T.Vector3())
   assert(s.y<=h.height+.06&&s.y>h.height*.7,where+' board '+s.y+' for '+h.height);assert(s.z<.12&&Math.abs(b.min.y+b.max.y)<.09,where+' middle '+(b.min.y+b.max.y)/2)})
 })
})
// Out of doors the wings lie with the flowers in one mesh. The one that is hit rocks with
// its upright, no other does, and afterwards it stands as it was built.
withDetail(false,()=>{
 const site=1,c=visit(coursesAt(site)[3],site,0,stops[site].sand),sc=new T.Scene(),enamel=railFinish(site);openRing(sc,site,false)
 const all=c.g.map((g,i)=>obstacle(sc,c,g,i,false,undefined,enamel));closeRing(sc)
 let mesh:T.Mesh|undefined;sc.traverse(o=>{if(o instanceof T.Mesh&&o.userData.wings)mesh=o});assert(mesh,'the wings are in the mesh of the ring')
 const i=c.g.findIndex(g=>g.k===1&&!!g.l),g=c.g[i],now=()=>Float32Array.from(mesh!.geometry.attributes.position.array),built=now(),state=new Float32Array(200);let lean=0
 const rails={wing:(n:number,k:number)=>n===i&&k===1?lean:0,at:()=>undefined} as unknown as Rails,turn=(a:number,t:number)=>{lean=a;state[0]=t;all[i].update(state,0,rails)}
 turn(0,1);assert.deepEqual(now(),built);turn(.08,2)
 all[i].local.updateWorldMatrix(true,false);const home=all[i].local.matrixWorld.clone().invert(),after=now();let moved=0,most=0
 for(let k=0;k<after.length;k+=3){const d=Math.hypot(after[k]-built[k],after[k+1]-built[k+1],after[k+2]-built[k+2]);if(d<1e-6)continue;moved++;most=Math.max(most,d);at.set(built[k],built[k+1],built[k+2]).applyMatrix4(mesh.matrixWorld).applyMatrix4(home);assert(at.x>g.w/2-.02&&at.z>-g.l/2,'another part went along at '+at.toArray())}
 assert(moved>300&&most>.08&&most<.30,'the wing rocks: '+moved+' corners, '+most+' m');turn(0,3)
 now().forEach((v,k)=>assert(Math.abs(v-built[k])<1e-6,'it does not come back'))
 console.log('a wing of '+moved+' corners rocks by '+most.toFixed(2)+' m and comes back')
})
console.log(courses+' long courses, at least '+least+' kinds in each; '+posts.size+' uprights; '+pairs.size+' pairs of wing and upright looked at')
