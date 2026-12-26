// No ten seconds without something within three metres of his side. The courses are built as the game builds them;
// then every way that a horse can take is walked metre by metre and asked what comes close: a corner of a mesh at least as
// high as his boot, within three metres beside him, or a bough, a garland, a lantern no higher than six and a half metres
// over him (web/nature/felt.ts). At 34 km/h ninety metres are nine and a half seconds.
// `GAPS=10 node_modules/.bin/tsx tests/nature/company.test.ts alps,shore` prints the longest empty stretches, `BARE=1` leaves the company out.
import * as T from 'three'
import assert from 'node:assert/strict'
import {trails} from '../../content/country'
import {relief} from '../../web/wild-relief'
import {settle} from '../../web/wild-homes'
import {woods} from '../../web/wild'
import {dressFences} from '../../web/fence-dress'
import {wayside} from '../../web/nature/wayside'
import {clearOf,growRooms,hides,sightsOf} from '../../web/nature/rooms'
import {buildRooms} from '../../web/nature/rooms-build'
import {startBox} from '../../web/nature/start-box'
import {planOf,alsoOf} from '../../web/nature/moments/index'
import {skirts} from '../../web/nature/skirts'
import {companyOf,gusts,pathsOf} from '../../web/nature/company'
import {kinds,lands} from '../../web/nature/company-shapes'
import {felt} from '../../web/nature/felt'

// The other four courses are asked by company-more.test.ts at the same time, because all eight take longer than one test may.
export const first=['alps','jungle','shore','autumn']
const show=Number(process.env.GAPS??0),given=process.argv[2]?.split(','),only=given?.[0]==='more'?trails.map(c=>c.land!).filter(l=>!first.includes(l)):given??first,low=!!process.env.LOW,sun=new T.Vector3(.5,.6,.5).normalize();console.warn=()=>{}
if(process.env.BARE)for(const id of Object.keys(gusts))delete (gusts as Record<string,unknown>)[id]
// Ten seconds of a gallop at 34 km/h, and what he may ride alone.
const alone=90
for(const c of trails){
 if(!only.includes(c.land!))continue
 const r=relief(c)!,root=new T.Group(),homes=settle(root,r,sun,low),before=homes.keep.length;for(const o of [planOf(c.land),...alsoOf(c.land)])o?.claim?.(r,homes.keep,homes.trees,low)
 const grown=growRooms(r,[...homes.solid.map(o=>({x:o.x,v:-o.z,r:o.w+1})),...homes.keep.slice(before),...homes.keep.filter(k=>(k as {field?:unknown}).field)],homes.keep,low),near=wayside(root,r,low)
 const plan=[...woods(r,homes.keep,[...homes.trees,...near.pines.map(o=>({...o,near:true}))],low),...grown.plants],clock={value:0}
 buildRooms(root,r,clock,low);dressFences(root,r,low);startBox(root,r,clock,low)
 const f=felt(r);f.scan(root)
 for(const p of plan)if(p.name&&skirts[p.name.replace('!','')]&&p.h>4){const s=skirts[p.name.replace('!','')];f.crown(p.name,p.x,-p.z,p.h,Math.min(1.42,Math.max(.42,p.w*2/(s[1]*p.h/s[0])*.58+.42)),p.yaw)}
 for(const p of grown.reach)f.tree(p)
 const main=f.ways[0].near,all=companyOf(r,low),gaps=f.gaps(show?20:alone)
 const triangles=all.length
 if(show)console.log(`${c.land} ${c.name}: ${Math.round(main.reduce((n,v)=>n+v,0)/main.length*100)} of 100 metres have company, ${triangles} things, ${all.filter(o=>o.over).length} of them over him; longest alone: ${gaps.slice(0,show).map(g=>`${g.way?`longer way ${g.way} `:''}${g.from}-${g.to} (${g.to-g.from})`).join(', ')}`)
 if(process.env.BARE)continue
 if(!show)assert.deepEqual(gaps.map(g=>`${c.name}, way ${g.way}: alone from metre ${g.from} to ${g.to}`),[])
 // Everything of it is soft or hangs high, and none of it stands before a fence.
 const clear=clearOf(r),sights=sightsOf(c),wrong=new Set<string>(),say=(o:{kind:string,m:number},t:string)=>wrong.add(`${c.land} ${o.kind} at metre ${o.m.toFixed(0)}: ${t}`)
 for(const o of all){const k=kinds[o.kind],d=clear(o.x,o.v)
  if(!o.over){if(d<k.min-.15)say(o,`its root is ${d.toFixed(2)} m from the way`);if(o.tall>.5&&sights.some(s=>Math.abs(s.gx-o.x)<62&&Math.abs(s.gv-o.v)<62&&hides(s,o.x,o.v,-.1)))say(o,'before a fence')}
  else if(k.min&&d<4.65)say(o,`its foot is ${d.toFixed(2)} m from the way`)}
 // Corner by corner: nothing within a metre and a quarter of the line of the horse, no wood within four and a half
 // metres of the way before it is higher than a horse, no twig over him lower than 3.3 m.
 const batch=root.getObjectByName('Company') as T.BatchedMesh,e=new T.Matrix4(),at=new T.Vector3(),pos=batch.geometry.getAttribute('position'),leaf=batch.geometry.getAttribute('leaf'),pick=(i:number)=>all[i]
 // Once more along the way, so that each is asked in the form that he meets.
 const eye=new T.Vector3(),p:[number,number,number]=[0,0,0],done=new Set<number>()
 for(const w of pathsOf(r))for(let m=0;m<=w.whole;m+=9){w.point(m,0,p);eye.set(p[0],r.height(p[0],p[1])+2,-p[1]);batch.userData.select(eye);for(let i=0;i<all.length;i++){const o=pick(i);if(done.has(i)||Math.hypot(o.x-p[0],o.v-p[1])>9)continue;done.add(i);batch.getMatrixAt(i,e);const g=batch.getGeometryRangeAt(batch.getGeometryIdAt(i))!
   for(let j=g.vertexStart;j<g.vertexStart+g.vertexCount;j++){at.fromBufferAttribute(pos,j).applyMatrix4(e);const x=at.x,v=-at.z,d=clear(x,v);if(d>4.45)continue;const y=at.y-r.height(x,v),wood=leaf.getX(j)<.5&&leaf.getY(j)<.05;if(o.over?wood?y<(d<4?3.4:2.2):d<4&&y<3.3:d<1.25&&y>.3)say(o,`${y.toFixed(2)} m above the ground, ${d.toFixed(2)} m from the way`)}}}
 assert.ok(!wrong.size||show,[...wrong].slice(0,25).join('\n'));if(show&&wrong.size)console.log(' wrong: '+[...wrong].slice(0,8).join('; ')+` … ${wrong.size}`)
 // No strip of the same thing: over every three hundred metres at least two kinds. On the strand of Norfolk, where only marram
 // has its feet dry, the second is what hangs over the way: bunting and nets.
 const own=all;for(let a=100;a<main.length-400;a+=100){const n=new Set(own.filter(o=>o.m>a&&o.m<a+300).map(o=>o.kind)).size;assert.ok(n>=2||show,`${c.name}: ${n} kinds from metre ${a} on`)}
 assert.ok(lands[c.land!])
}
if(!show)console.log('Company on every way')
