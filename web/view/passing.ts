// What the lens beside him (Trackside, Grandstand) rides through in the country: the owl beside a fence, a hay
// wagon, a stall, a trunk, a shrub. Nobody asked for that, and behind the result of Burghley there were two seconds of
// brown wood. So a runner goes round the course before the class, as they do for television, and writes down for each
// metre how near to him the lens has to come there and how high up, so that it passes between him and the owl. That is
// done once, behind the loading screen, and only the two lists of numbers are kept.
import * as T from 'three'
import {suggested,type Course} from '../../content/courses'
import {clip} from '../mesh'
import {propsOf,sizeOf} from '../nature/props'
import {skirts} from '../nature/skirts'
import {stand} from '../grandstand'
import {Spring} from '../pursuit'
import {relief} from '../wild-relief'
import {bodyAt,seenAt} from './flank'
import {numbersIn,type Plain} from '../engine/kept'
import {ofCourse} from '../nature/of-land'
const {abs,max,min,hypot,sin,cos,floor,PI}=Math
export const passing={
 away:[6.4,5.7,5,4.4,3.8,3.3], // metres beside him at which it can go along, the first one where nothing stands
 up:[[0,-.5,.6,1.2,1.8,2.4],[0,-.9,-1.6,-2.3,.9,1.8]], // and metres that Trackside and Grandstand can go up, or down under a bough
 nearer:.03,higher:.05,        // what each metre of that costs, as a share of the pair that is hidden
 hurry:.10,                    // and each metre by which it moves on the way
 clear:1.1,                    // metres before the lens in which nothing may hang
 soft:6,                       // metres over which it is drawn out into a slope, to both sides
 off:[4,9],                    // metres from the way between which it no longer holds
 weight:7                      // how heavily it goes where he leaves the way and comes back
}
// --- What stands there ----------------------------------------------------------
// A square of a quarter of a metre has one bit for each quarter of a metre above the ground, up to eight metres.
export type Solid=Map<number,number>&{busy?:Set<number>}
const fine=4,key=(i:number,j:number)=>i*65536+j
type Tree={x:number,z:number,h:number,w:number,yaw:number,kind:string,name?:string}
// What of the place can stand there: only what is a mesh of its own while the place is built.
const things=(root:T.Object3D)=>root.children.filter((o):o is T.Mesh=>o instanceof T.Mesh&&!(o instanceof T.InstancedMesh)&&/^(Landmark|Great|Longer way|Stall|Bank|Yew walk|White boards|Park)/.test(o.name)&&!(/afar|middle/.test(o.name)&&o.userData.instead))
export function solids(root:T.Object3D,c:Course,trees:readonly Tree[],people:readonly {x:number,z:number}[]=[]):Solid{
 const r=relief(c)!,all:Solid=new Map(),busy=all.busy=new Set<number>(),{x:x0,y:z0}=r.box,a=new T.Vector3(),b=new T.Vector3(),d=new T.Vector3()
 const inside=(x:number,z:number,room=0)=>{const n=r.near(x,-z);return n<9.5+room}
 const put=(x:number,z:number,h0:number,h1:number)=>{
  const k0=max(0,floor(h0*fine)),k1=min(31,floor(h1*fine));if(k1<k0)return
  const k=key(floor((x-x0)*fine),floor((z-z0)*fine));let m=all.get(k)??0;for(let i=k0;i<=k1;i++)m|=1<<i;all.set(k,m);busy.add(key(floor((x-x0)/4),floor((z-z0)/4)))
 }
 root.updateMatrixWorld(true)
 for(const o of things(root)){
  const p=o.geometry.getAttribute('position'),index=o.geometry.index,n=index?.count??p.count,at=(i:number)=>index?index.getX(i):i
  for(let i=0;i<n;i+=3){
   a.fromBufferAttribute(p,at(i)).applyMatrix4(o.matrixWorld);if(!inside(a.x,a.z,4))continue
   b.fromBufferAttribute(p,at(i+1)).applyMatrix4(o.matrixWorld);d.fromBufferAttribute(p,at(i+2)).applyMatrix4(o.matrixWorld)
   const long=max(a.distanceTo(b),b.distanceTo(d),d.distanceTo(a)),m=min(80,Math.ceil(long*fine*1.3)||1)
   // Most of them are smaller than one of the squares.
   if(long<.2){const x=(a.x+b.x+d.x)/3,z=(a.z+b.z+d.z)/3;if(inside(x,z)){const h=(a.y+b.y+d.y)/3-r.height(x,-z);if(h>.2)put(x,z,h,h)}continue}
   for(let j=0;j<=m;j++)for(let k=0;k<=m-j;k++){const u=j/m,w=k/m,t=1-u-w,x=a.x*t+b.x*u+d.x*w,z=a.z*t+b.z*u+d.z*w,h=a.y*t+b.y*u+d.y*w-r.height(x,-z);if(h>.2&&inside(x,z))put(x,z,h,h)}
  }
 }
 // Whoever looks on, and casks, crates and baskets.
 const post=(x:number,z:number,wide:number,high:number)=>{if(inside(x,z))for(let u=x-wide;u<=x+wide;u+=1/fine)for(let w=z-wide;w<=z+wide;w+=1/fine)put(u,w,.2,high)}
 for(const p of people)post(p.x,p.z,.25,1.8)
 for(const {name,m} of propsOf(root)){const s=sizeOf(name);if(!s)continue;a.setFromMatrixPosition(m);b.setFromMatrixScale(m);post(a.x,a.z,.42*max(s[0]*b.x,s[2]*b.z),a.y+s[1]*b.y-r.height(a.x,-a.z))}
 // A trunk, and the crown from its lowest twigs upwards. A shrub is one mass.
 for(const t of trees){
  if(!inside(t.x,t.z,12))continue
  const q=t.kind==='scrub'?undefined:skirts[(t.name??'').replace('!','')],reach=q?12*t.h/q[0]:.42*t.w,thick=.06+.0105*t.h
  if(!inside(t.x,t.z,reach))continue
  for(let x=t.x-reach;x<=t.x+reach;x+=1/fine)for(let z=t.z-reach;z<=t.z+reach;z+=1/fine){
   const e=hypot(x-t.x,z-t.z);if(e>reach||!inside(x,z))continue
   const lift=r.height(t.x,-t.z)-r.height(x,-z)
   if(t.kind==='scrub'){put(x,z,.2,lift+.86*t.h*Math.sqrt(1-(e/reach)**2));continue}
   if(e<thick+.1)put(x,z,0,8)
   if(!q)continue
   const k=t.h/q[0],i=floor(((Math.atan2(z-t.z,x-t.x)+t.yaw)/(2*PI)%1+1)%1*12),low=parseInt(q[2][12*i+min(11,floor(e/k))],36)*.25*k;if(low<8.7*k)put(x,z,lift+low,8)
  }
 }
 return all
}
// Whether something stands between two points, and how many metres before the first one. What brushes his own arm, the
// last metre before him, is the business of the wood and not of the lens.
export function between(all:Solid,c:Course,from:readonly number[],to:readonly number[]){
 const r=relief(c)!,{x:x0,y:z0}=r.box,far=hypot(to[0]-from[0],to[1]-from[1],to[2]-from[2]),parts=far*fine*1.2
 for(let k=0;k<parts-fine;k++){const t=k/parts,x=from[0]+(to[0]-from[0])*t,z=from[2]+(to[2]-from[2])*t,m=all.get(key(floor((x-x0)*fine),floor((z-z0)*fine)));if(!m)continue
  const h=floor((from[1]+(to[1]-from[1])*t-r.height(x,-z))*fine);if(h>=0&&h<32&&m>>>h&1)return t*far}
 return -1
}
// --- What the runner writes down --------------------------------------------------
type Way={x:Float32Array,z:Float32Array,away:[Float32Array,Float32Array],up:[Float32Array,Float32Array]}
const spots=[...seenAt,...bodyAt]
// By the line of the course: whoever changes its weather has another course with the same line.
const written=new WeakMap<Course['route'],Way>()
// Trackside and Grandstand: metres ahead of him and above his ground.
export const lenses=[[1,1.25],[stand.ahead,stand.up]] as const
export function survey(c:Course,all:Solid){
 const r=relief(c)!,alt=suggested(c,true),put=(p:readonly (readonly number[])[])=>{let was=p[0];const out:number[][]=[[...was]];for(const q of p)if(hypot(q[0]-was[0],q[1]-was[1])>=1){out.push([...q]);was=q};return out}
 const lines=[put(c.route)];for(let i=1;i<alt.length;i++)if(alt[i]!==c.route[i]){let k=i;while(k<alt.length&&alt[k]!==c.route[k])k++;lines.push(put(alt.slice(max(0,i-12),k+12)));i=k}
 const total=lines.reduce((n,l)=>n+l.length,0),way:Way={x:new Float32Array(total),z:new Float32Array(total),away:[new Float32Array(total),new Float32Array(total)],up:[new Float32Array(total),new Float32Array(total)]}
 let at=0
 for(const l of lines){
  const m=l.length,yaw=l.map((_,i)=>{const p=l[max(0,i-3)],q=l[min(m-1,i+3)];return Math.atan2(q[0]-p[0],q[1]-p[1])})
  lenses.forEach(([on,high],which)=>{
   const K=passing.away.flatMap(a=>passing.up[which].map(u=>[a,u] as const)),n=K.length,step=K.map(([a,u])=>K.map(([b,v])=>passing.hurry*(abs(a-b)+abs(u-v))))
   const sum=new Float32Array(m*n),from=new Uint8Array(m*n)
   const look=(i:number,k:number)=>{
    const [x,v]=l[i],dx=sin(yaw[i]),dz=-cos(yaw[i]),y=r.height(x,v),[away,up]=K[k],lens=[x+dx*on-dz*away,y+high+up,-v+dz*on+dx*away];let out=0
    // The ground may rise beside him, and the lens then goes up by itself.
    lens[1]=max(lens[1],r.height(lens[0],-lens[2])+1.1)
    spots.forEach(([a,h],j)=>{const d=between(all,c,lens,[x+dx*a,y+h,-v+dz*a]);if(d>=0)out+=(j<3?1:.4)/4.2*(1+max(0,1-d/passing.clear))})
    return out
   }
   // First from the place where it always stood. Nobody has to look further where nothing is in the way for some strides.
   const plain=l.map(([x,v],i)=>{const dx=sin(yaw[i]),dz=-cos(yaw[i]);let some=false
    for(let a=-1;a<=1&&!some;a++)for(let b=-1;b<=1&&!some;b++)some=!!all.busy?.has(key(floor((x+3*dx-dz*3.5-r.box.x)/4)+a,floor((-v+3*dz+dx*3.5-r.box.y)/4)+b))
    return some?look(i,0):0})
   for(let i=0;i<m;i++){
    let near=false;for(let j=max(0,i-24);j<=min(m-1,i+24)&&!near;j++)near=plain[j]>0
    for(let k=0;k<n;k++){
     const [away,up]=K[k];sum[i*n+k]=passing.nearer*(passing.away[0]-away)+passing.higher*abs(up)+(k?near?look(i,k):0:plain[i])
     if(!i)continue
     let least=1e9;for(let o=0;o<n;o++){const s=sum[(i-1)*n+o]+step[o][k];if(s<least){least=s;from[i*n+k]=o}}
     sum[i*n+k]+=least
    }
   }
   let k=0;for(let q=1;q<n;q++)if(sum[(m-1)*n+q]<sum[(m-1)*n+k])k=q
   const raw=new Uint8Array(m);for(let i=m-1;i>=0;i--){raw[i]=k;k=from[i*n+k]}
   // It is there before the thing begins and stays until it has ended, and the slope lies outside.
   const S=passing.soft,A=new Float32Array(m),U=new Float32Array(m),held=(f:(q:readonly [number,number])=>number,i:number,by:(...v:number[])=>number)=>{let b=f(K[raw[i]]);for(let j=-S;j<=S;j++)b=by(b,f(K[raw[max(0,min(m-1,i+j))]]));return b}
   for(let i=0;i<m;i++){A[i]=held(q=>q[0],i,min);U[i]=held(q=>q[1],i,(a,b)=>abs(b)>abs(a)?b:a)}
   for(let i=0;i<m;i++){let a=0,u=0,w=0;for(let j=-S;j<=S;j++){const q=max(0,min(m-1,i+j)),e=1+cos(PI*j/(S+1));a+=e*A[q];u+=e*U[q];w+=e}way.away[which][at+i]=a/w;way.up[which][at+i]=u/w}
  })
  l.forEach(([x,v],i)=>{way.x[at+i]=x;way.z[at+i]=-v});at+=m
 }
 written.set(c.route,way);return way
}
// Both, for a place that has just been built. The answer depends on the course and on all that stands beside it.
export function runner(root:T.Object3D,c:Course,trees:readonly Tree[],people:readonly {x:number,z:number}[]){
 root.updateMatrixWorld(true)
 const stand=things(root).map(o=>[numbersIn(o.geometry,'position'),o.geometry.index?.array as Plain,o.matrixWorld.elements]),lie=propsOf(root).map(({name,m})=>[name,sizeOf(name),m.elements])
 written.set(c.route,ofCourse('beside the way',c,[stand,lie,trees.map(t=>[t.x,t.z,t.h,t.w,t.yaw,t.kind==='scrub',t.name]),people.map(p=>[p.x,p.z])],()=>survey(c,solids(root,c,trees,people))))
}
// --- The way of the lens ------------------------------------------------------------
export type Room={away:number,up:number}
export function roomBeside(){
 const near=new Spring(),high=new Spring();let last=-1,index=0,of:Way|undefined
 return (c:Course,s:Float32Array,which:0|1,cut:boolean):Room=>{
  const way=written.get(c.route),time=s[0]/120,dt=time-last,fresh=cut||dt<0||dt>.55||way!==of;last=time;of=way
  if(!way)return {away:passing.away[0],up:0}
  const n=way.x.length,x=s[1],z=-s[2],far=(i:number)=>(way.x[i]-x)**2+(way.z[i]-z)**2
  let best=min(index,n-1);if(!fresh)for(let i=max(0,index-12);i<min(n,index+24);i++)if(far(i)<far(best))best=i
  if(fresh||far(best)>9)for(let i=0;i<n;i++)if(far(i)<far(best))best=i
  index=best
  // Between two marks it goes evenly.
  const e=max(0,min(n-1,best+((x-way.x[best])*sin(s[3])-(z-way.z[best])*cos(s[3])))),i=floor(e),j=min(n-1,i+1),f=e-i
  const [a,b]=passing.off,on=1-clip((Math.sqrt(far(best))-a)/(b-a)),step=fresh?0:dt
  return {away:near.track(passing.away[0]+on*(way.away[which][i]*(1-f)+way.away[which][j]*f-passing.away[0]),step,passing.weight),up:high.track(on*(way.up[which][i]*(1-f)+way.up[which][j]*f),step,passing.weight)}
 }
}
