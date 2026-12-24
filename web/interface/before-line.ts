// The course as a white line on the ground, before a ride: a strip that lies in
// the ring, goes over the fences and behind whatever stands in front of it. It is
// made for one lens, so that it never becomes thinner than the eye can follow at
// the far end. The numbers stand over the fences as boards on their sticks.
import * as T from 'three'
import type {Course,Gate,P} from '../../content/courses'
import {nameOf,ridden} from './ahead'
import {lens,type Stand} from './before-view'
type Floor=(x:number,v:number)=>number
const {hypot,max,min,abs}=Math
const wide=.17,lies=.035
// How high the strip goes over each fence, by the metres to it along the line.
function rises(c:Course,way:P[],along:number[],wideWay:boolean){
 const list:{at:number,half:number,up:number}[]=[];let from=0
 c.g.forEach((g,i)=>{
  if(!g.k||!ridden(c,i,wideWay)||g.k===4||g.k===7)return
  const x=g.p[0]+g.d[0]*g.l/2,y=g.p[1]+g.d[1]*g.l/2;let best=Infinity,k=from
  for(let j=from;j<way.length;j++){const d=hypot(way[j][0]-x,way[j][1]-y);if(d<best-1e-6){best=d;k=j}else if(best<2&&d>best+12)break}
  if(best<4){from=k;list.push({at:along[k],half:4.3+g.h*1.6+g.l/2,up:(g.k===2||g.k===6?.4:g.h)+.38})}
 })
 // Between the parts of a combination it does not come down to a point.
 return (d:number)=>{let y=0;for(const q of list){const t=(d-q.at)/q.half;if(abs(t)<1)y+=(q.up*(1-t*t)**2)**3}return Math.cbrt(y)}
}
export function courseLine(c:Course,way:P[],e:Stand,win:{w:number,h:number},white:number,wideWay=false,floor:Floor=()=>0,most=Infinity){
 const along=[0];for(let i=1;i<way.length;i++)along.push(along[i-1]+hypot(way[i][0]-way[i-1][0],way[i][1]-way[i-1][1]))
 const total=min(most,along.at(-1)!),step=.3,n=max(2,Math.ceil(total/step)),up=rises(c,way,along,wideWay),see=lens(e,win.w/win.h)
 const points:number[][]=[];let j=0
 for(let i=0;i<=n;i++){
  const d=total*i/n;while(j<way.length-2&&along[j+1]<d)j++
  const t=min(1,(d-along[j])/(along[j+1]-along[j]||1)),x=way[j][0]+(way[j+1][0]-way[j][0])*t,v=way[j][1]+(way[j+1][1]-way[j][1])*t
  points.push([x,floor(x,v)+lies+up(d),-v])
 }
 const at=new Float32Array((n+1)*6),index:number[]=[],thin=max(1.6,win.h/1080*2.5);let half=wide
 for(let i=0;i<=n;i++){
  const p=points[i],a=points[max(0,i-2)],b=points[min(n,i+2)],l=hypot(b[0]-a[0],b[2]-a[2])||1,s=[-(b[2]-a[2])/l,(b[0]-a[0])/l]
  // How thick a metre across looks from there, measured across the line in the picture.
  const o=see(p),q=see([p[0]+s[0],p[1],p[2]+s[1]]),f=see([p[0]+s[1],p[1],p[2]-s[0]])
  let want=wide
  if(o.away>2&&q.away>2&&f.away>2){
   const fx=(f.x-o.x)*win.w,fy=(f.y-o.y)*win.h,m=hypot(fx,fy)||1,thick=abs((q.x-o.x)*win.w*fy-(q.y-o.y)*win.h*fx)/m
   want=max(wide,min(1.15,thin/2/max(thick,.01)))
  }
  half+=(want-half)*(i?.12:1)
  at.set([p[0]-s[0]*half,p[1],p[2]-s[1]*half,p[0]+s[0]*half,p[1],p[2]+s[1]*half],i*6)
  if(i<n)index.push(2*i,2*i+1,2*i+2,2*i+1,2*i+3,2*i+2)
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(at,3));g.setIndex(index)
 const m=new T.MeshBasicMaterial({color:new T.Color().setScalar(white),transparent:true,opacity:.94,depthWrite:false,side:T.DoubleSide,fog:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})
 const mesh=new T.Mesh(g,m);mesh.name='Course line';mesh.frustumCulled=false;mesh.renderOrder=3;mesh.userData.emitter=true
 return {mesh,
  // The part that is drawn, from 0 to 1.
  draw(part:number){g.setDrawRange(0,Math.round(n*min(1,max(0,part)))*6)},
  // Metres of the line at a gate, so that its board comes when the line does.
  passes:(x:number,v:number,from=0)=>{let best=Infinity,k=0;points.forEach((p,i)=>{if(i/n<from)return;const d=hypot(p[0]-x,-p[2]-v);if(d<best-1e-6){best=d;k=i}});return best<6?k/n:undefined},
  fade(o:number){m.opacity=.94*o;mesh.visible=o>.01},
  dispose(){mesh.removeFromParent();g.dispose();m.dispose()}}
}
// --- The boards ---
export type Board={name:string,key:boolean,foot:number[],top:number[],from:number,gates:number[]}
const pick=(c:Course,wideWay:boolean)=>c.g.map((g,i)=>({g,i})).filter(({g,i})=>g.k&&ridden(c,i,wideWay))
// A combination gets one board when its parts lie too close together in the picture.
export function boards(c:Course,e:Stand,win:{w:number,h:number},keys:number[],wideWay=false,floor:Floor=()=>0):Board[]{
 const see=lens(e,win.w/win.h),out:Board[]=[],all=pick(c,wideWay),red=(g:Gate)=>keys.some(k=>c.g[k]?.num===g.num)
 const over=(g:Gate,h:number)=>[g.p[0]+g.d[0]*g.l/2,floor(...g.p)+g.h+h,-g.p[1]-g.d[1]*g.l/2]
 for(const num of [...new Set(all.map(q=>q.g.num))]){
  const parts=all.filter(q=>q.g.num===num),at=parts.map(q=>see(over(q.g,1.35))),size=.034*win.h
  const close=parts.length>1&&at.slice(1).some((q,i)=>hypot((q.x-at[i].x)*win.w,(q.y-at[i].y)*win.h)<size*1.75)
  if(close){const m=parts[parts.length>>1].g;out.push({name:num+parts.map(q=>'ABC'[q.g.part-1]??'').join(''),key:red(m),foot:over(m,.12),top:over(m,1.35),from:0,gates:parts.map(q=>q.i)})}
  else for(const q of parts)out.push({name:nameOf(q.g),key:red(q.g),foot:over(q.g,.12),top:over(q.g,1.35),from:0,gates:[q.i]})
 }
 return out
}
export type Lying={x:number,y:number,stem:number,size:number,away:number,lift:number}
// Where they stand in the picture. `lifts` are the pixels by which some are raised
// so that none hides another one. They are found once for a stand, or the boards
// would jump while the crane moves.
export function place(list:Board[],e:Stand,win:{w:number,h:number},lifts?:number[]):(Lying|undefined)[]{
 const see=lens(e,win.w/win.h),unit=win.h/1080*min(1,.55+.3*win.w/win.h)
 return list.map((b,i)=>{
  const f=see(b.foot),t=see(b.top);if(f.away<4)return
  const size=max(14,unit*max(25,min(43,7+2050/f.away))),x=t.x*win.w,foot=f.y*win.h,lift=lifts?.[i]??0,y=min(t.y*win.h,foot-size*.55)-lift
  if(x<-60||x>win.w+60||foot<0||y>win.h)return
  return {x,y,stem:foot-y,size,away:f.away,lift}
 })
}
export function raise(list:Board[],e:Stand,win:{w:number,h:number}):number[]{
 const lifts=list.map(()=>0),put:{l:number,r:number,t:number,b:number}[]=[],at=place(list,e,win),order=at.map((q,i)=>({q,i})).filter(q=>q.q).sort((a,b)=>a.q!.away-b.q!.away)
 // The near ones stand low. A far one behind them grows a longer stick.
 for(const {q,i} of order){
  const w=q!.size*(.62+.4*list[i].name.length),box=(lift:number)=>({l:q!.x-w/2-3,r:q!.x+w/2+3,t:q!.y-lift-q!.size-q!.size*.3,b:q!.y-lift+q!.size*.3})
  let lift=0;for(let k=0;k<14;k++){const b=box(lift);if(!put.some(p=>p.l<b.r&&p.r>b.l&&p.t<b.b&&p.b>b.t))break;lift+=q!.size*.34}
  lifts[i]=lift;put.push(box(lift))
 }
 return lifts
}
