// Fills the ring: groups of the place between the lines, a tree beside each
// fence, a low row along the rail. ring-plan.ts finds the ground, ring-sets.ts
// knows the place. It all goes into the one lot of the ring.
import * as T from 'three'
import type {Course} from '../../content/courses'
import {floorOf,share as partOf} from '../../content/small'
import {dyes} from '../flora'
import {frameGate} from './gate-scenes'
import {clutter} from './clutter'
import {Craft} from './fences-craft'
import {Body} from './body'
import {identity} from './identity'
import {footOf,islesFor,planOf} from './isle'
import {call,crewOf,finalDay,lenses,prizes} from './ring-life'
import {Leaves} from './planters-leaves'
import {openAt} from './rail-table'
import {ringLot} from './planters-lot'
import {beside,settle,turned,type Disc} from './ring-plan'
import {others,spare,type Prop} from './ring-props'
import {ringSets,type Item} from './ring-sets'
import {settle as settle_} from './surfaces'
import {group} from '../mesh'
// What the filling may cost, in triangles.
export const share={high:172000,low:42000}
const spares=[spare(1),spare(2)],press=[0,1,2].map(v=>lenses(v)),table=prizes()
// Two trees of one kind are never of one green.
const shade=new T.Color()
const {hypot,PI,abs,max,ceil,min,sin}=Math
// A finished piece with the ground it covers, as a row of discs.
type Piece={k:Craft,l:Leaves,feet:Disc[],reach:number,deep:number,tris:number}
const measure=(k:Craft,l:Leaves,p:Prop):Piece=>{
 let X=0,Z=0,h=0;for(const [x,z] of crewOf(p)){X=max(X,abs(x)+.3);Z=max(Z,abs(z)+.3);h=1.8}
 for(const p of [k.pos,l.pos])for(let i=0;i<p.length;i+=3){X=max(X,abs(p[i]));Z=max(Z,abs(p[i+2]));h=max(h,p[i+1])}
 const long=X>Z,n=min(7,ceil(long?X/Z:Z/X)),step=2*(long?X:Z)/n,r=hypot(step/2,min(X,Z))*.94
 return {k,l,feet:Array.from({length:n},(_,i)=>{const t=(i-(n-1)/2)*step;return {x:long?t:0,z:long?0:t,r,h}}),reach:max(X,Z),deep:Z,tris:k.tris+l.tris}
}
// The pieces of the last place are kept: its next class starts sooner.
let kept:{site:number,low:boolean,made:Map<Prop,Piece>}={site:-1,low:false,made:new Map()}
export function dressRing(sc:T.Scene,c:Course,low:boolean){
 const lot=ringLot(sc);if(!lot||c.mode!==0&&c.mode!==3)return
 const floor=floorOf(c),part=partOf(floor),site=c.circuit?.site??0,sets=ringSets(site),at=planOf(c),stood:{x:number,z:number,R:number,kind?:number}[]=[],out:Disc[]=[],id=identity(site)
 if(kept.site!==site||kept.low!==low)kept={site,low,made:new Map()}
 let turns=0,own=0;const {made}=kept,jumps=c.g.filter(g=>g.k)
 const start=lot.craft.tris+lot.leaves.tris,used=()=>lot.craft.tris+lot.leaves.tris-start-own
 // Each piece is built once and set down as often as the ring asks for it.
 const piece=(p:Prop)=>{let m=made.get(p);if(!m){const n=made.size*7+site,fine=low?.4:.5,k=new Craft(low,n,fine),l=new Leaves(low,n,fine);p({k,l,size:'corner',site,paint:id.paint,d:id.dyes.map(d=>[...dyes(d)]),r:l.r});m=measure(k,l,p);made.set(p,m)}return m}
 const set=(p:Prop,x:number,z:number,ry:number,s=1)=>{const all=low?undefined:others.get(p),{k,l}=piece(all?all[turns++%all.length]:p),m=new T.Matrix4().makeRotationY(ry).scale(new T.Vector3(s,s,s)).setPosition(x,0,z);lot.craft.take(k,m);lot.leaves.take(l,m,shade.setRGB(.90+.24*lot.leaves.r(),.91+.18*lot.leaves.r(),.88+.20*lot.leaves.r()));call(sc,p,x,z,ry,s);out.push(...feet(p,x,z,ry,s))}
 const feet=(p:Prop,x:number,z:number,ry:number,s=1)=>turned(piece(p).feet.map(d=>({x:d.x*s,z:d.z*s,r:d.r*s,h:d.h*s})),x,z,ry),cost=(p:Prop)=>piece(p).tris
 const clear=(p:Prop,x:number,z:number,ry:number)=>feet(p,x,z,ry).every(d=>at.free(d)>=0&&!stood.some(o=>hypot(o.x-d.x,o.z-d.z)<o.R+d.r+.4))
 const price=(g:readonly Item[])=>g.reduce((a,[p])=>a+cost(p),0)
 // The large piece of the place comes before everything else.
 for(const [i,s] of islesFor(c).entries()){
  const {isle,x,z,ry}=s,m=new T.Matrix4().makeRotationY(ry).setPosition(x,0,z)
  if(isle.build){const {k,l}=piece(isle.build);lot.craft.take(k,m);lot.leaves.take(l,m);own+=k.tris+l.tris;call(sc,isle.build,x,z,ry)}
  if(isle.raise){const b=new Body(),g=group(sc,x,0,z);g.rotation.y=ry;isle.raise(b,low);b.into(g);settle_(g,{cast:!low||c.night});g.name='Isle'}
  out.push(...footOf(s));stood.push({x,z,R:Math.max(...isle.feet.map(([a,b,r])=>hypot(a,b)+r)),kind:90+i})
 }
 // What stands large needs fewer small things about it.
 const limit=(low?share.low:share.high*(sets.part??1))-own*.35
 // Few and strong: a ring is composed when nothing more could go away.
 const many=ceil((low?11:23)*part),count=()=>stood.filter(o=>o.kind!==undefined).length
 const groups=(list:readonly Item[][],n:number,part:number,first=0,air=2.6,goal=0)=>{const least=Math.min(...list.map(price));for(let i=0;i<n&&count()<many;i++){
  const kind=first+i%list.length,g=list[i%list.length];if(used()+price(g)>limit*part)continue
  // Where groups are missing a dear one does not take the place of two: each may cost its share of what is left.
  if(goal>count()&&price(g)>max(least,(limit*part-used())/(goal-count())))continue
  // The first two are the frame of the picture, one on each side.
  const spot=settle(at,g.flatMap(([p,x,z,ry=0,s])=>feet(p,x,z,ry,s)),stood,(i%3)*9,kind,first||i>1?0:i?-1:1,air);if(!spot)continue
  stood.push({...spot,kind});turned(g.map(([,x,z])=>({x,z,r:0,h:0})),spot.x,spot.z,spot.ry).forEach((q,j)=>set(g[j][0],q.x,q.z,spot.ry+(g[j][3]??0),g[j][4]))
 }}
 // Performance leaves out what is dear, so that the ring is full there too.
 const rich=low?[...sets.groups].sort((a,b)=>price(a)-price(b)).slice(0,ceil(sets.groups.length*.7)):sets.groups
 const day:Item[][]=[...finalDay(c)?[[[table,0,0]]] as Item[][]:[],...c.circuit?[[[press[(site*2+(site>>2))%3],0,0]]] as Item[][]:[]]
 groups([...rich.slice(0,2),...day,...rich.slice(2)],rich.length+day.length,.70)
 // A tall one outside the bed of every other fence, now left, now right, and not
 // where it would stand before the landmark.
 if(sets.flank.length)c.g.filter(g=>g.k).forEach((g,i)=>{
  if(i%2)return
  const p=sets.flank[(i>>1)%sets.flank.length],{reach,tris}=piece(p),ry=Math.atan2(-g.d[0],g.d[1])
  for(const s of i%4?[-1,1]:[1,-1]){
   const d=s*(g.w/2+4.7+reach),x=g.p[0]+d*g.d[1],z=-g.p[1]+d*g.d[0];if(used()+tris>limit*.86||abs(beside(at,x,z))<.07&&z>-20||!clear(p,x,z,ry))continue
   stood.push({x,z,R:reach});set(p,x,z,ry);if(g.num%3)break
  }})
 // Then what is tall and light, and more fences that wait, one after the other.
 const wait=low?[]:[1].map(v=>spares[v-1]).map((p,i):Item[]=>[[p,0,0,i?-.5:.6],[sets.flank[i%sets.flank.length],i?2.9:-2.9,-1.3]])
 const fill=sets.more?sets.fill:[...sets.fill.slice(0,2),...wait,...sets.fill.slice(2)]
 groups(fill,sets.more??30,.93,20)
 // A course that leaves little room gets its groups closer together.
 if(count()<(low?7:19)*part&&!sets.more)groups(fill,30,.95,20,.7,(low?7:19)*part);if(sets.more&&count()<7)groups(fill,8,.95,20,.7)
 // In a small ring with a long course only a single box finds a place, not a whole group.
 if(part<1&&count()<(low?7:19)*part)groups(sets.edge.map((p):Item[]=>[[p,0,0]]),24,.95,40,.4)
 // What lies about: beside a fence, a little too far from it, as things are.
 if(!low||site%2)clutter(site).forEach((p,i)=>{
  const g=jumps[(i*3+site)%jumps.length];if(!g||used()+piece(p).tris>limit)return
  for(let j=0;j<24;j++){
   const s=(i+site+(j>>2))%2?-1:1,d=s*(g.w/2+5.1+.7*(j%6)),e=-3.4+1.5*((j*3+i)%5)+.4*sin(site+i*5),x=g.p[0]+d*g.d[1]+e*g.d[0],z=-g.p[1]+d*g.d[0]-e*g.d[1],ry=site*1.7+i*2.3+j
   if(clear(p,x,z,ry)){stood.push({x,z,R:piece(p).reach});set(p,x,z,ry);return}
  }})
 // Along the rail, with gaps, so that the boards still speak.
 if(sets.edge.length){let i=0;for(const [side,from,to] of [[-1,5-floor.north,floor.south-5],[1,8-floor.north,floor.south-5],[0,7-floor.half,floor.half-6]] as const)for(let u=from;u<=to;u+=low?17:(sets.pace??8.5)*1.2){
  const p=sets.edge[i++%sets.edge.length],{deep,reach,tris}=piece(p),w=floor.half-.5-deep,x=side?side*w:u,z=side?u:.6-floor.north+deep,ry=side?-side*PI/2:0;if(used()+tris>limit)break
  // Where the second row leaves the view to the far end free, nothing stands before it.
  if((side||openAt(site,0,u)!=='none')&&clear(p,x,z,ry)){stood.push({x,z,R:reach});set(p,x,z,ry)}
 }}
 // For Riding, for the tests and for whoever wants to know what stands where.
 sc.userData.ringThings={things:out,groups:stood.filter(o=>o.kind!==undefined).length,tris:used(),isles:own}
 frameGate(sc,c,low)
}
