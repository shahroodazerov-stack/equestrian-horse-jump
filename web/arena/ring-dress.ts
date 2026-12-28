// Fills the ring: few planted groups of the place between the lines, a tree beside
// some fences, a low row along the rail; carts, boats and tents behind the boards. ring-plan.ts finds the ground, ring-sets.ts
// knows the place. It all goes into the one lot of the ring.
import * as T from 'three'
import {stops} from '../../content/circuit'
import type {Course} from '../../content/courses'
import {floorOf,share as partOf} from '../../content/small'
import {dyes} from '../flora'
import {frameGate} from './gate-scenes'
import {clutter} from './clutter'
import {Craft} from './fences-craft'
import {Body} from './body'
import {identity} from './identity'
import {footOf,islesFor} from './isle'
import {call,crewOf,finalDay,guests,lenses,prizes} from './ring-life'
import {Leaves} from './planters-leaves'
import {openAt} from './rail-table'
import {ringLot} from './planters-lot'
import {beside,planOf,settle,turned,type Disc} from './ring-plan'
import {others,spare,type Prop} from './ring-props'
import {ringSets,type Item,type Whole} from './ring-sets'
import {realCourse} from './real/stage'
import {behind} from './verge'
import {settle as settle_} from './surfaces'
import {group} from '../mesh'
// What the filling may cost, in triangles.
// A ring built after the real one has nothing in it that its own show does not put there.
const none:Whole={groups:[],fill:[],flank:[],edge:[],outside:[],bed:{trees:[],low:[]}}
export const share={high:156000,low:36500}
const spares=[spare(1),spare(2)],press=[0,1,2].map(v=>lenses(v)),table=prizes()
// Two trees of one kind are never of one green.
const shade=new T.Color()
const {hypot,PI,abs,max,ceil,min,sin}=Math
// A finished piece with the ground it covers, as a row of discs.
type Piece={k:Craft,l:Leaves,feet:Disc[],reach:number,deep:number,tris:number}
const measure=(k:Craft,l:Leaves,p:Prop,people=true):Piece=>{
 let X=0,Z=0,h=0;if(people)for(const [x,z] of crewOf(p)){X=max(X,abs(x)+.3);Z=max(Z,abs(z)+.3);h=1.8}
 for(const p of [k.pos,l.pos])for(let i=0;i<p.length;i+=3){X=max(X,abs(p[i]));Z=max(Z,abs(p[i+2]));h=max(h,p[i+1])}
 const long=X>Z,n=min(7,ceil(long?X/Z:Z/X)),step=2*(long?X:Z)/n,r=hypot(step/2,min(X,Z))*.94
 return {k,l,feet:Array.from({length:n},(_,i)=>{const t=(i-(n-1)/2)*step;return {x:long?t:0,z:long?0:t,r,h}}),reach:max(X,Z),deep:Z,tris:k.tris+l.tris}
}
// The pieces of the last place are kept: its next class starts sooner.
let kept:{site:number,low:boolean,made:Map<Prop,Piece>}={site:-1,low:false,made:new Map()}
export function dressRing(sc:T.Scene,c:Course,low:boolean){
 // A ring that is built as it really is (real/stage.ts) puts up its own things.
 if(realCourse(c))return
 const lot=ringLot(sc);if(!lot||c.mode!==0&&c.mode!==3)return
 // In a ring that is built as it really stands nothing is set out between the lines but what the photographs show there:
 // the fences with their own flowers, whoever takes pictures, and what somebody left beside a fence.
 const floor=floorOf(c),part=partOf(floor),site=c.circuit?.site??0,bare=!!c.circuit&&!!stops[site].real,sets=bare?none:ringSets(site),at=planOf(c),stood:{x:number,z:number,R:number,kind?:number}[]=[],out:Disc[]=[],past:(Disc&{x:number,z:number})[]=[],id=identity(site),roofed=site===5||site===8
 if(kept.site!==site||kept.low!==low)kept={site,low,made:new Map()}
 let turns=0,own=0;const {made}=kept,jumps=c.g.filter(g=>g.k)
 const start=lot.craft.tris+lot.leaves.tris,used=()=>lot.craft.tris+lot.leaves.tris-start-own
 // Each piece is built once and set down as often as the ring asks for it.
 const piece=(p:Prop)=>{let m=made.get(p);if(!m){const n=made.size*7+site,fine=low?.4:.5,k=new Craft(low,n,fine),l=new Leaves(low,n,fine);p({k,l,size:'corner',site,paint:id.paint,d:id.dyes.map(d=>dyes(d).map(c=>roofed&&Math.min(c.r,c.g,c.b)>.7?c.clone().multiplyScalar(1.42):c)),r:l.r});m=measure(k,l,p);made.set(p,m)}return m}
 const set=(p:Prop,x:number,z:number,ry:number,s=1,beyond=false)=>{const all=low?undefined:others.get(p),{k,l}=piece(all?all[turns++%all.length]:p),m=new T.Matrix4().makeRotationY(ry).scale(new T.Vector3(s,s,s)).setPosition(x,0,z);lot.craft.take(k,m);lot.leaves.take(l,m,shade.setRGB(.90+.24*lot.leaves.r(),.91+.18*lot.leaves.r(),.88+.20*lot.leaves.r()));call(sc,p,x,z,ry,s,h=>beyond||!guests(h));out.push(...feet(p,x,z,ry,s))}
 const feet=(p:Prop,x:number,z:number,ry:number,s=1)=>turned(piece(p).feet.map(d=>({x:d.x*s,z:d.z*s,r:d.r*s,h:d.h*s})),x,z,ry),cost=(p:Prop)=>piece(p).tris
 const clear=(p:Prop,x:number,z:number,ry:number)=>feet(p,x,z,ry).every(d=>at.free(d)>=0&&!stood.some(o=>hypot(o.x-d.x,o.z-d.z)<o.R+d.r+.4))
 const price=(g:readonly Item[])=>g.reduce((a,[p])=>a+cost(p),0)
 // The large piece of the place comes before everything else.
 for(const [i,s] of islesFor(c).entries()){
  const {isle,x,z,ry}=s,m=new T.Matrix4().makeRotationY(ry).setPosition(x,0,z)
  if(isle.build){const {k,l}=piece(isle.build);lot.craft.take(k,m);lot.leaves.take(l,m);own+=k.tris+l.tris;if(isle.out)call(sc,isle.build,x,z,ry);else call(sc,isle.build,x,z,ry,1,h=>!guests(h))}
  if(isle.raise){const b=new Body(),g=group(sc,x,0,z);g.rotation.y=ry;isle.raise(b,low);b.into(g);settle_(g,{cast:!low||c.night});g.name='Isle'}
  if(isle.out)past.push(...footOf(s));else{out.push(...footOf(s));stood.push({x,z,R:Math.max(...isle.feet.map(([a,b,r])=>hypot(a,b)+r)),kind:90+i})}
 }
 // What else a steward sends out of the ring stands behind the boards, nearest where he passes:
 // the table with the prizes on the day of the final, a cart, a boat, a tent, with a bed at its foot.
 const beyond:Prop[]=[...finalDay(c)?[table]:[],...sets.outside].slice(0,low?2:5),way=c.route.filter((_,i)=>i%6===0)
 for(const p of beyond){
  if(used()+cost(p)>(low?share.low:share.high)*.42)continue
  const f=piece(p).feet;let best=1e9,at_:ReturnType<typeof behind>[number]|undefined
  for(const q of behind(c,f)){if(past.some(o=>hypot(o.x-q.x,o.z-q.z)<o.r+13))continue;let d=99;for(const w of way)d=Math.min(d,hypot(w[0]-q.x,w[1]+q.z));if(d<best){best=d;at_=q}}
  if(!at_||best>18)continue
  const {x,z,ry}=at_,g=sets.bed.low[past.length%sets.bed.low.length],side=past.length%2?1:-1,u=side*(piece(p).reach+.9),was=out.length
  set(p,x,z,ry,1,true);past.push(...out.splice(was));if(!g)continue;set(g,x+u*Math.cos(ry),z-u*sin(ry),ry+.3*side,1.1,true);past.push(...out.splice(was))
 }
 // What stands large needs fewer small things about it.
 const limit=(low?share.low:share.high)*(sets.part??1)-own*.35
 // Few and strong: the sand of a real ring is empty between the fences.
 const many=ceil((low?6:11)*part),count=()=>stood.filter(o=>o.kind!==undefined).length
 // In a small hall the lap of honour needs the two corners by the gate.
 if(part<1)for(const s of [-1,1])stood.push({x:s*(floor.half-4.5),z:floor.south-5.5,R:4})
 const groups=(all:readonly Item[][],n:number,part:number,first=0,air=2.6,goal=0)=>{if(!all.length)return;const list=low&&roofed?all.map(g=>g.slice(0,2)):all,least=Math.min(...list.map(price));for(let i=0;i<n&&count()<many;i++){
  const kind=first+i%list.length,g=list[i%list.length];if(used()+price(g)>limit*part)continue
  // Where groups are missing a dear one does not take the place of two: each may cost its share of what is left.
  if(goal>count()&&price(g)>max(least,(limit*part-used())/(goal-count())))continue
  // The first two are the frame of the picture, one on each side.
  const spot=settle(at,g.flatMap(([p,x,z,ry=0,s])=>feet(p,x,z,ry,s)),stood,(i%3)*9,kind,first||i>1?0:i?-1:1,air);if(!spot)continue
  stood.push({...spot,kind});turned(g.map(([,x,z])=>({x,z,r:0,h:0})),spot.x,spot.z,spot.ry).forEach((q,j)=>set(g[j][0],q.x,q.z,spot.ry+(g[j][3]??0),g[j][4]))
 }}
 // Performance leaves out what is dear, so that the ring is full there too.
 const rich=low?[...sets.groups].sort((a,b)=>price(a)-price(b)).slice(0,ceil(sets.groups.length*.7)):sets.groups
 const day:Item[][]=[...c.circuit?[[[press[(site*2+(site>>2))%3],0,0]]] as Item[][]:[]]
 groups([...rich.slice(0,2),...day,...rich.slice(2)],rich.length+day.length,.70)
 // A tall one outside the bed of every third fence, now left, now right, and not
 // where it would stand before the landmark.
 if(sets.flank.length)c.g.filter(g=>g.k).forEach((g,i)=>{
  if((i+site)%3)return
  const p=sets.flank[(i/3|0)%sets.flank.length],{reach,tris}=piece(p),ry=Math.atan2(-g.d[0],g.d[1])
  for(const s of i%2?[-1,1]:[1,-1]){
   const d=s*(g.w/2+4.7+reach),x=g.p[0]+d*g.d[1],z=-g.p[1]+d*g.d[0];if(used()+tris>limit*.86||abs(beside(at,x,z))<.07&&z>-20||!clear(p,x,z,ry))continue
   stood.push({x,z,R:reach});set(p,x,z,ry);if(g.num%3)break
  }})
 // Then what is tall and light, and more fences that wait, one after the other.
 const wait=low||bare?[]:[1].map(v=>spares[v-1]).map((p,i):Item[]=>[[p,0,0,i?-.5:.6],[sets.flank[i%sets.flank.length],i?2.9:-2.9,-1.3]])
 const fill=sets.more?sets.fill:[...sets.fill.slice(0,2),...wait,...sets.fill.slice(2)]
 groups(fill,sets.more??30,.93,20)
 // A course that leaves little room gets its groups closer together.
 if(count()<(low?4:9)*part&&!sets.more)groups(fill,30,.95,20,.7,(low?4:9)*part);if(sets.more&&count()<7)groups(fill,8,.95,20,.7)
 // In a small ring with a long course only a single box finds a place, not a whole group.
 if(part<1&&count()<(low?4:9)*part)groups(sets.edge.map((p):Item[]=>[[p,0,0]]),24,.95,40,.4)
 // What lies about: beside a fence, a little too far from it, as things are.
 if(!low||site%2)clutter(site).slice(0,2).forEach((p,i)=>{
  const g=jumps[(i*3+site)%jumps.length];if(!g||used()+piece(p).tris>limit)return
  for(let j=0;j<24;j++){
   const s=(i+site+(j>>2))%2?-1:1,d=s*(g.w/2+5.1+.7*(j%6)),e=-3.4+1.5*((j*3+i)%5)+.4*sin(site+i*5),x=g.p[0]+d*g.d[1]+e*g.d[0],z=-g.p[1]+d*g.d[0]-e*g.d[1],ry=site*1.7+i*2.3+j
   if(clear(p,x,z,ry)){stood.push({x,z,R:piece(p).reach});set(p,x,z,ry);return}
  }})
 // Along the rail, with gaps, so that the boards still speak.
 if(sets.edge.length){let i=0;for(const [side,from,to] of [[-1,5-floor.north,floor.south-5],[1,8-floor.north,floor.south-5],[0,7-floor.half,floor.half-6]] as const)for(let u=from;u<=to;u+=low?21:(sets.pace??8.5)*1.7){
  const p=sets.edge[i++%sets.edge.length],{deep,reach,tris}=piece(p),w=floor.half-.5-deep,x=side?side*w:u,z=side?u:.6-floor.north+deep,ry=side?-side*PI/2:0;if(used()+tris>limit)break
  // Where the second row leaves the view to the far end free, nothing stands before it.
  if((side||openAt(site,0,u)!=='none')&&clear(p,x,z,ry)){stood.push({x,z,R:reach});set(p,x,z,ry)}
 }}
 // For Riding, for the tests and for whoever wants to know what stands where.
 sc.userData.ringThings={things:out,beyond:past,groups:stood.filter(o=>o.kind!==undefined).length,tris:used(),isles:own}
 frameGate(sc,c,low)
}
