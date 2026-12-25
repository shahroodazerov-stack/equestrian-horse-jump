// The deer of Burghley and the balloons of Kentucky: nobody comes too near to the rider at any pace, nobody stands in
// another, under the ground or in the air except in a leap, and the same ride shows the same, also after a jump.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {trails,inWater} from '../../content/country'
import {relief} from '../../web/wild-relief'
import {wayOf} from '../../web/nature/progress'
import {settle} from '../../web/wild-homes'
import type {Keep,Moment,Plan,Tree} from '../../web/nature/moments/cue'
globalThis.fetch=(async(f:string)=>{const b=readFileSync('public/'+f);return {json:async()=>JSON.parse(b.toString()),arrayBuffer:async()=>b.buffer.slice(b.byteOffset,b.byteOffset+b.length)}}) as never
const {loadAnimals}=await import('../../web/wild-life'),{deer,herdOf,herdAt,timeOf}=await import('../../web/nature/moments/deer')
await loadAnimals();console.warn=()=>{}
const wrong=new Set<string>(),ok=(good:boolean,text:string)=>{if(!good)wrong.add(text)},sun=new T.Vector3(-.65,.44,.62).normalize()
const stage=(id:string,plan:Plan,low:boolean)=>{
 const c=trails.find(t=>t.land===id)!,r=relief(c)!,way=wayOf(r),root=new T.Group(),homes=settle(root,r,sun,low),keep=homes.keep as Keep[],trees:Tree[]=[],clock={value:0};plan.claim?.(r,keep,trees,low);const known=new Set(root.children)
 const moment=plan.raise({root,r,way,sun,key:new T.Vector3(3,3,3),sky:1.2,clock,low})!,mine=root.children.filter(o=>!known.has(o)),s=new Float32Array(64),p:[number,number,number]=[0,0,0]
 const ride=(m:number,t:number,pace=10.5)=>{way.point(m,0,p);s[0]=Math.round(t*120);s[1]=p[0];s[2]=p[1];s[3]=Math.PI/2-p[2];s[4]=pace;clock.value=t;way.follow(s);moment.step(s[0]/120,s);const x=p[0]-6*Math.cos(p[2]),v=p[1]-6*Math.sin(p[2]);moment.roam?.(new T.Vector3(x,r.height(x,v)+3.2,-v))}
 const cost=()=>{let tris=0,calls=0;const see=(o:T.Object3D)=>{if(!o.visible)return;if(o instanceof T.Mesh){const g=o.geometry as T.InstancedBufferGeometry,n=g.isInstancedBufferGeometry?g.instanceCount:o instanceof T.InstancedMesh?o.count:1,own=(o.userData.own??((g.index?.count??g.getAttribute('position').count)/3)) as number;if(n){calls++;tris+=n*(own+(o.castShadow?(o.userData.shade??own) as number:0))}}o.children.forEach(see)};mine.forEach(see);return {tris,calls}}
 return {c,r,way,root,homes,trees,moment,ride,cost,mine}
}
// Counted, and the same after a jump into the middle.
const told=(m:Moment)=>[m.level,...m.at.toArray()]
function held(id:string,plan:Plan,low:boolean,span:[number,number],most:number,draws:number){
 const s=stage(id,plan,low),known=new Map<number,number[]>();let top=0,calls=0,loud=0
 for(let i=0;i<4;i++)s.ride(1,.1*i)
 for(let m=span[0]-60;m<span[1]+60;m+=1.5){s.ride(m,m/10.5);const c=s.cost();top=Math.max(top,c.tris);calls=Math.max(calls,c.calls);loud=Math.max(loud,s.moment.level);ok(s.moment.level>=0&&s.moment.level<=1,id+' level');if(m<span[0]||m>span[1])ok(c.calls===s.mine.filter(o=>o.visible&&!o.children.length).length||c.calls<=1,`${id}: ${c.calls} draws at ${m}`);if(Math.abs(m%30)<1.4&&s.moment.level>0)known.set(m,told(s.moment))}
 console.log(id,low?'Performance':'full','most triangles with shadows',Math.round(top),'draws',calls,'loudest',loud.toFixed(2));ok(top<=most,`${id} ${low?'low ':''}${Math.round(top)} triangles`);ok(calls<=draws,`${id} ${calls} draws`);ok(loud>.7,`${id} is not heard: ${loud}`)
 for(const m of [...known.keys()].reverse()){s.ride(0,2000);s.ride(m,m/10.5);told(s.moment).forEach((v,i)=>ok(Math.abs(v-known.get(m)![i])<(i?1.5:.08),`${id}: a jump to ${m.toFixed(0)} m shows ${v.toFixed(2)} and not ${known.get(m)![i].toFixed(2)}`))}
 return s
}
for(const low of [false,true]){
 const {r,way,c,trees}=held('autumn',deer,low,[1896,2236],low?16000:60000,7),all=herdOf(r,low),p:[number,number,number]=[0,0,0]
 for(const t of trees)ok(r.near(t.x,t.v)>12&&!inWater(c,t.x,t.v),'a tree of the spinney stands in the way')
 let nearest=1e9,tight=1e9,highest=0,longest=0,who='',pair='';const gaps:number[]=[]
 for(const pace of [6,7,8.5,10,11,12]){const crossed=new Map<number,number>()
  for(let t=0;t<330/pace;t+=1/15){const at=1896+pace*t,m=timeOf(t,{at});way.point(at,0,p);const now=herdAt(r,all,m,pace)
   now.forEach((a,i)=>{const d=Math.hypot(a.x-p[0],a.v-p[1]);if(d<nearest){nearest=d;who=`deer ${i} at ${at.toFixed(0)} m, pace ${pace}`}
    highest=Math.max(highest,a.lift);if(!a.leap)ok(a.lift<.01,'one runs in the air');ok(a.lift>=-.01,'one is under the ground');if(a.s>=all[i].over&&!crossed.has(i)){crossed.set(i,d);gaps.push(d)}
    for(let j=0;j<i;j++){const e=Math.hypot(a.x-now[j].x,a.v-now[j].v);if(e<tight){tight=e;pair=`${i} and ${j} at ${at.toFixed(0)}, ${a.s.toFixed(0)} of ${all[i].long.toFixed(0)} m`}}})
   longest=Math.max(longest,...now.map(a=>a.pace))}}
 gaps.sort((a,b)=>a-b);console.log('deer',all.length,'nearest to him',nearest.toFixed(1),who,'· to each other',tight.toFixed(2),pair,'· highest leap',highest.toFixed(2),'· fastest',longest.toFixed(1),'· ahead of him when they cross',gaps[0].toFixed(0),gaps[gaps.length>>1].toFixed(0),gaps.at(-1)!.toFixed(0))
 ok(nearest>=14,`one comes to ${nearest.toFixed(1)} m of him: ${who}`);ok(tight>.62,`two stand ${tight.toFixed(2)} m from each other`)
}
// The red deer of the Highlands go over the dyke and over the way before him.
const {hinds,hindsOf}=await import('../../web/nature/moments/hinds')
for(const low of [false,true]){
 const {r,way}=held('heather',hinds,low,[1700,2020],low?24000:80000,5),all=hindsOf(r,low),p:[number,number,number]=[0,0,0]
 let nearest=1e9,tight=1e9,highest=0,longest=0,who='';const gaps:number[]=[]
 for(const pace of [6,8.2,10.5,12]){const crossed=new Set<number>()
  for(let t=0;t<220/pace;t+=1/15){const at=1790+pace*t,m=timeOf(t-10/9.5,{at},1800),now=herdAt(r,all,m,pace);way.point(at,0,p)
   now.forEach((a,i)=>{const d=Math.hypot(a.x-p[0],a.v-p[1]);if(d<nearest){nearest=d;who=`${i} at ${at.toFixed(0)} m, pace ${pace}`}
    highest=Math.max(highest,a.lift);longest=Math.max(longest,a.pace);if(!a.leap)ok(a.lift<.01,'a hind runs in the air');ok(a.lift>=-.01,'a hind is under the ground');if(a.s>=all[i].over&&!crossed.has(i)){crossed.add(i);gaps.push(d)}
    for(let j=0;j<i;j++)tight=Math.min(tight,Math.hypot(a.x-now[j].x,a.v-now[j].v))})}
  ok(crossed.size===all.length,`${all.length-crossed.size} stay behind at ${pace} m/s`)}
 gaps.sort((a,b)=>a-b);console.log('hinds',all.length,'nearest to him',nearest.toFixed(1),who,'· to each other',tight.toFixed(2),'· highest leap',highest.toFixed(2),'· fastest',longest.toFixed(1),'· they cross',gaps[0].toFixed(0),'to',gaps[gaps.length-1].toFixed(0),'m before him')
 ok(nearest>=13,`a hind comes to ${nearest.toFixed(1)} m of him: ${who}`);ok(tight>.6,`two hinds stand ${tight.toFixed(2)} m from each other`)
}
const {balloons,heroAt,fleetAt,fleet,timeOf:hour}=await import('../../web/nature/moments/balloons')
for(const low of [false,true]){
 const {r,way,homes}=held('bluegrass',balloons,low,[1700,2420],low?9000:32000,5),p:[number,number,number]=[0,0,0]
 // The one in the meadow: clear of the ride while its basket is low, and clear of every building.
 for(const pace of [6,8.5,10.5,12])for(let t=0;t<760/pace;t+=.25){const at=1690+pace*t,m=hour(t,{at}),h=heroAt(r,m);way.point(at,0,p)
  ok(h.y>=r.height(h.x,h.v)-.6,'the first balloon is in the ground');if(h.high<14)ok(r.near(h.x,h.v)>18,`the first balloon hangs ${h.high.toFixed(0)} m high over the ride`);if(h.high<20)ok(Math.hypot(h.x-p[0],h.v-p[1])>13||h.high>4,'he rides into it')
  for(let i=0;i<fleet.length;i++){const f=fleetAt(r,i,m),ground=r.height(f.x,f.v);ok(f.y-ground>19,`balloon ${i} is ${(f.y-ground).toFixed(0)} m over the ground`);ok(Math.hypot(f.x-h.x,f.v-h.v)>30,`balloon ${i} meets the first`);if(f.y-ground<24)ok(r.near(f.x,f.v)>9,`balloon ${i} low over the ride`)
   for(const s of homes.solid as {x:number,z:number,w:number,h:number}[])if(Math.hypot(s.x-f.x,s.z+f.v)<s.w/2+3)ok(f.y>r.height(s.x,-s.z)+s.h+1,`balloon ${i} in a roof`)
   for(let j=0;j<i;j++){const g=fleetAt(r,j,m);ok(Math.hypot(g.x-f.x,g.v-f.v)>26,`balloons ${i} and ${j} touch`)}}}
}
assert.deepEqual([...wrong],[])
