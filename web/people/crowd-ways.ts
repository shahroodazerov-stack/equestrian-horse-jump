// Who comes and goes. A stand is never still: somebody carries a tray up the stairs and
// looks for the row, somebody has a child by the hand, and a late guest squeezes past
// knees to a seat while the others half get up. They walk by the clock of the ride, so a
// replay finds them on the same step. Before the last fence they stop where they are and
// watch, like everybody else. And on the seats that stay empty lies what people put there.
import type {Course} from '../../content/courses'
import type {Person} from '../crowd'
import {rand} from '../mesh'
import type {Bearing,Nature} from './crowd-acting'
import {sitsUp,type Mood} from './crowd-mood'
import {rows,type Guest} from './crowd-parties'
import {colourFor,coolness,dressOf,pale} from './crowd-wardrobe'
import {lay,poseOf,restMix} from './crowd-rest'
import {landed,twoSteps} from './crowd-walk'

const {abs,atan2,cos,floor,hypot,max,min,round,sin,PI}=Math
const clip=(x:number)=>x<=0?0:x>=1?1:x,ease=(x:number)=>{const k=clip(x);return k*k*(3-2*k)}
type Spot={x:number,y:number,z:number,in?:[number,number]} // and the way from there to the middle of the stairs, a metre of it
export type Way={steps:Spot[],runs:Person[][],side:number,at:number}
const quarter=(p:Person)=>((round(p.yaw/(PI/2))%4)+4)%4
// The stairs of a stand: gaps of a stair's width, one above the other in every row.
export function waysUp(seated:Person[]):Way[]{
 const ends=new Map<string,{p:Person,run:Person[]}[]>(),lanes=new Map<string,{y:number,spot:Spot,run:Person[]}[]>()
 for(const l of rows(seated)){if(l.length<4)continue;for(const [p,run] of [[l[0],l],[l[l.length-1],[...l].reverse()]] as const){const k=round(p.y*8)+','+quarter(p),a=ends.get(k);if(a)a.push({p,run});else ends.set(k,[{p,run}])}}
 for(const list of ends.values())for(let i=0;i<list.length;i++)for(let j=0;j<i;j++){
  const a=list[i],b=list[j],d=hypot(a.p.x-b.p.x,a.p.z-b.p.z);if(a.run===b.run||d<1.35||d>2.3)continue
  // Many stairs have a rail in the middle: one goes up beside it, on the side of the row where one wants to sit.
  const q=quarter(a.p),mx=(a.p.x+b.p.x)/2,mz=(a.p.z+b.p.z)/2,u=q%2?mz:mx,end=(q%2?a.p.z>b.p.z:a.p.x>b.p.x)?a:b,off=max(0,min(.42,d/2-.56))/(d/2),x=mx+(end.p.x-mx)*off,z=mz+(end.p.z-mz)*off,key=q+','+round(u/.9);let l=lanes.get(key);if(!l)for(const n of [-1,1])l??=lanes.get(q+','+(round(u/.9)+n));if(!l)lanes.set(key,l=[])
  if(!l.some(o=>abs(o.y-a.p.y)<.1)){const w=hypot(mx-x,mz-z);l.push({y:a.p.y,spot:{x,y:a.p.y+.02,z,in:w>.1?[(mx-x)/w,(mz-z)/w]:[0,0]},run:end.run})}
 }
 const out:Way[]=[]
 for(const [key,l] of lanes){
  l.sort((a,b)=>a.y-b.y);let from=0
  for(let i=1;i<=l.length;i++)if(i===l.length||l[i].y-l[i-1].y>.95||hypot(l[i].spot.x-l[i-1].spot.x,l[i].spot.z-l[i-1].spot.z)>1.9){if(i-from>=5){const s=l.slice(from,i),q=+key[0],a=s[0].spot,e=s[s.length-1].spot,n=4*(s.length-1),dx=(e.x-a.x)/n,dz=(e.z-a.z)/n;/* The seats are over the edge of the half step. Who stands here stands on the tread before it. */for(const o of s){o.spot.x-=dx;o.spot.z-=dz}out.push({steps:s.map(o=>o.spot),runs:s.map(o=>o.run),side:q,at:q%2?s[0].spot.z:s[0].spot.x})}from=i}
 }
 return out.sort((a,b)=>a.side-b.side||a.at-b.at)
}
type Leg={t0:number,t1:number,a:Spot,b:Spot,yaw:number,from:number,row?:boolean,sit?:[number,number]}
// Where those are who pass in front of others at this moment, and how much.
export const passers:{x:number,y:number,z:number,w:number}[]=[]
export const roomFor=(g:{x:number,y:number,z:number})=>{let w=0;for(const p of passers)if(p.w>0&&abs(p.y-g.y)<.2)w=max(w,p.w*ease((1.02-hypot(p.x-g.x,p.z-g.z))/.5));return w}
export function comers(seated:Person[],list:Guest[],c:Course|undefined):{list:Guest[],walkers:Guest[]}{
 passers.length=0
 if(!c||c.mode===2||c.home||!seated.length)return {list,walkers:[]}
 const r=rand(5501+(c.circuit?.site??0)*613),all=waysUp(seated),walkers:Guest[]=[],used:Way[]=[],dress=dressOf(c),cool=min(3,coolness(c));if(!all.length)return {list,walkers}
 // Two sets of three, on the two sides that have the most stairs, near the middle of each.
 const sides=[0,1,2,3].map(k=>all.filter(w=>w.side===k)).filter(l=>l.length).sort((a,b)=>b.length-a.length).slice(0,2)
 const take=(l:Way[],want:number)=>{const free=l.filter(w=>!used.includes(w));if(!free.length)return;const mid=free.reduce((s,w)=>s+w.at,0)/free.length,w=[...free].sort((a,b)=>abs(a.at-mid-want)-abs(b.at-mid-want))[0];used.push(w);return w}
 const colour=()=>{let k=0;for(let i=0;i<4;i++){k=colourFor(dress,cool,.15+.85*r(),r());if(!pale(k))break}return k}
 const person=(more:Partial<Guest>):Guest=>({x:0,y:0,z:0,yaw:0,size:.96+.08*r(),phase:r()*6.283,shade:.95,sheet:'standing',cloth:colour(),mirror:false,tilt:0,packed:.1,sky:.6,job:'comes',step:0,going:0,follow:.30,sits:0,...more})
 // The way as a list of legs in time. Everybody waits, goes, looks for the row, goes on.
 const plan=(points:{at:Spot,wait?:number,yaw?:number,row?:boolean,sit?:boolean}[],speed:number)=>{
  const legs:Leg[]=[];let t=0,far=0
  points.forEach((p,i)=>{
   if(i){const a=points[i-1].at,b=p.at,d=hypot(a.x-b.x,a.y-b.y,a.z-b.z);if(d>.02){const v=p.row?speed*.62:speed;legs.push({t0:t,t1:t+d/v+.5,a,b,yaw:atan2(b.x-a.x,b.z-a.z),from:far,row:p.row});t+=d/v+.5;far+=d}}
   if(p.wait){legs.push({t0:t,t1:t+p.wait,a:p.at,b:p.at,yaw:p.yaw??legs.at(-1)?.yaw??0,from:far,...(p.sit?{sit:[1.3,1.3]}:{})});t+=p.wait}
  });return {legs,whole:t}
 }
 const set=(g:Guest,p:{legs:Leg[],whole:number},rise:number,offset:number,beside=0,passer?:{x:number,y:number,z:number,w:number})=>{
  const faces=(q:Leg|undefined)=>q?.yaw??0
  g.walk=now=>{
   const t=((now+offset)%p.whole+p.whole)%p.whole;let i=0;while(i<p.legs.length-1&&p.legs[i].t1<=t)i++
   const q=p.legs[i],s=t-q.t0,long=q.t1-q.t0,moves=q.a!==q.b,u=moves?clip((s-.25)/(long-.5)):0,k=moves?u*u*(3-2*u)*.35+u*.65:0,d=hypot(q.a.x-q.b.x,q.a.y-q.b.y,q.a.z-q.b.z)*k
   // Feet do not turn on the spot: half of the turn before, half after.
   const next=p.legs[(i+1)%p.legs.length],last=p.legs[(i+p.legs.length-1)%p.legs.length],turn=(a:number,b:number,w:number)=>a+atan2(sin(b-a),cos(b-a))*w
   let yaw=turn(faces(last),q.yaw,.5+.5*ease(s/.55));if(q.t1-t<.55)yaw=turn(yaw,q.yaw+.5*atan2(sin(next.yaw-q.yaw),cos(next.yaw-q.yaw)),ease(1-(q.t1-t)/.55))
   g.x=q.a.x+(q.b.x-q.a.x)*k-cos(yaw)*beside;g.z=q.a.z+(q.b.z-q.a.z)*k+sin(yaw)*beside;g.y=q.a.y+(q.b.y-q.a.y)*k;g.yaw=yaw
   g.going=moves?ease(s/.45)*ease((q.t1-t)/.45):0;g.step=(q.from+d)/(twoSteps(g.phase)*g.size)*2*PI+(beside?0:g.phase)
   // On the stairs a foot to each tread, and two of them to a row.
   const flat=hypot(q.b.x-q.a.x,q.b.z-q.a.z),rows=moves&&!q.row&&flat>.3?round(abs(q.b.y-q.a.y)/rise):0
   g.climb=rows?{rise:(q.b.y-q.a.y)/flat,row:flat/rows}:undefined;if(rows)g.step=(k*rows+landed)*2*PI
   g.sits=q.sit?ease(s/q.sit[0])*ease((q.t1-t)/q.sit[1]):0;g.ducks=q.row?ease(s/.8)*ease((q.t1-t)/.8):0;g.follow=moves?.22:q.sit?1:.55
   if(passer){passer.x=g.x;passer.y=g.y;passer.z=g.z;passer.w=q.row?1:q.sit?0:0}
  };g.walk(0);walkers.push(g)
 }
 const riser=(w:Way)=>(w.steps.at(-1)!.y-w.steps[0].y)/(w.steps.length-1)
 const away=(w:Way)=>w.steps.length>1?atan2(w.steps[1].x-w.steps[0].x,w.steps[1].z-w.steps[0].z):0
 // A long stand has a second set towards its end, or a camera at the rail finds the stairs empty.
 const sets=[...sides.map(l=>({l,by:0})),...sides.filter(l=>l.length>5).map((l,i)=>({l,by:i?-25:25}))]
 sets.forEach(({l,by},i)=>{
  const k=i%2
  // The tray. He stops two rows too low, looks along them, and goes on.
  const a=take(l,(k?-9:6)+by);if(a){const n=a.steps.length,j=min(n-1,5+floor(4*r())),out=away(a);set(person({figure:'job3',who:0,cloth:pale(dress.some[0])?0xd2cfc6:colour()}),plan([{at:a.steps[1],wait:4+5*r(),yaw:out},{at:a.steps[j-2],wait:3.2,yaw:out+1.1},{at:a.steps[j],wait:6+3*r(),yaw:out-1.35},{at:a.steps[1],wait:.1}],.60),riser(a),40*r())}
  // A child by the hand: his left in the right one of the grown-up.
  const b=take(l,(k?12:-7)+by);if(b){const n=b.steps.length,j=min(n-1,4+floor(5*r())),off=50*r(),two=(o:Spot)=>({x:o.x+.04*o.in![0],y:o.y,z:o.z+.04*o.in![1]}),p=plan([{at:two(b.steps[0]),wait:5+6*r(),yaw:away(b)+PI},{at:two(b.steps[j]),wait:4+3*r(),yaw:away(b)+1.3},{at:two(b.steps[0]),wait:.1}],.46),warm=cool<2;set(person({sheet:'rail',who:r()<.5?6:10,figure:undefined,size:1}),p,riser(b),off,-.20);if(warm)set(person({sheet:'rail',who:19,size:.86}),p,riser(b),off,.21)}
  // The late guest: up the stairs, past the knees of four or five, and down on the seat that was kept.
  const d=take(l,(k?2:-1)+by);if(d){
   const n=d.steps.length;let j=min(n-2,3+floor(3*r()));const run=d.runs[j],e=min(run.length-1,3+floor(3*r())),seat=run[e]
   if(seat){
    list=list.filter(g=>!(g.sheet==='seated'&&hypot(g.x-seat.x,g.z-seat.z)<.30&&abs(g.y-seat.y)<.2))
    const f=.22,s=sin(seat.yaw),w=cos(seat.yaw),front=(p:Person):Spot=>({x:p.x+s*f,y:p.y,z:p.z+w*f}),end=front(run[0]),own=front(seat),passer={x:0,y:-99,z:0,w:0};passers.push(passer)
    const who=cool<2?[1,7,31,38,13][floor(5*r())]:[12,20,25,17][floor(4*r())],g=person({sheet:'seated',who,rest:[2,1]}),stop={at:own,row:true} as const
    set(g,plan([{at:d.steps[0],wait:3+4*r(),yaw:away(d)},{at:d.steps[j-1],wait:2.4,yaw:away(d)-1.0},{at:d.steps[j]},{at:end,row:true},{...stop,wait:46+20*r(),yaw:seat.yaw,sit:true},{at:end,row:true},{at:d.steps[j]},{at:d.steps[0],wait:.1}],.56),riser(d),30*r(),0,passer)
   }
  }
 })
 // Whoever stood about on these stairs has made room.
 list=list.filter(g=>g.sheet==='seated'||g.y<1||g.who===19||!used.some(w=>w.steps.some(o=>abs(o.y-g.y)<.3&&hypot(o.x-g.x,o.z-g.z)<.95)))
 return {list,walkers}
}
// What they do on the way. The legs come from crowd-figures.ts.
export function goer(poses:string[]){
 const N:Record<string,number>={};poses.forEach((p,i)=>N[p]=i)
 const over=lay,mix=[0,0,0,0]
 const claps=(o:Bearing,n:Nature,now:number,w:number)=>{if(w<=.001)return;const f=now*(2.5+1.1*n.h[2])+n.guest.phase,x=f-floor(f),close=x<.30?1-ease((x+.32)/.40):ease((x-.30)/.22)*(1-ease((x-.68)/.40));over(o,N.sclapA,w);over(o,N.sclapB,w*close)}
 return (n:Nature,now:number,m:Mood,o:Bearing)=>{
  const g=n.guest,sits=g.sits??0,free=1-(g.going??0),tray=g.figure==='job3',child=g.sheet==='rail'&&g.who===19,adult=g.sheet==='rail'&&!child
  o.count=1;o.pose[0]=N.stand;o.weight[0]=1;o.lean=-.05*(g.going??0)-.05*(g.ducks??0);o.twist=o.lift=o.bounce=o.look=o.yaw=o.pitch=o.dismay=o.tied=o.held=o.away=0;o.cheer=.10;o.sway=.008*sin(now*.6+g.phase*5)
  if(sits>0){over(o,N.rise,min(1,3.4*sits*(1-sits)*1.3));over(o,0,sits*sits*(3-2*sits));if(n.rest&&sits>=1){restMix(g.phase,now,m.hush,g.rest![0],g.rest![1],mix);let sum=mix[0];for(let r=1;r<4;r++)if(mix[r]>0){sum+=mix[r];over(o,N[poseOf(g.who??0,r)],mix[r]/sum)}}}
  if(tray)over(o,N.tray,1);else if(child)over(o,N.led,1);else if(adult)over(o,N.lead,1)
  // Looking for the row, or down at the child.
  if(free>.5&&sits<.1&&m.hush<.8){const w=ease(free*2-1)*.75*(1-m.hush);o.look=w;o.yaw=.75*sin(now*.9+g.phase);o.pitch=.02+.06*sin(now*.7)}
  if(adult&&n.h[1]<.8){const w=.55*ease(sin(now*.33+g.phase)*2-1);o.look=max(o.look,w);o.pitch=-.34*w}
  if(tray&&(g.going??0)>.5){o.look=.7;o.yaw=0;o.pitch=-.16}
  // With both hands free they join in.
  if(!tray&&!child&&!adult&&sits<.05&&free>.5){const t=max(m.roar,m.polite)-.6;claps(o,n,now,ease(t/.4)*(1-ease((t-5)/1)));if(m.roar>0)o.cheer=.7*(1-ease((m.roar-7)/3))}
  if(m.roar>0)o.cheer=max(o.cheer,.6*(1-ease((m.roar-8)/3)))
  if(m.fall.power>0&&m.fall.age>.2)o.dismay=.7*ease((m.fall.age-.2)/.3)*(1-ease((m.fall.age-sitsUp-.3)/.7))
  return o
 }
}
// Jackets, a bag, a start list. `up` is the height of a seat above the tread.
export type Left={x:number,y:number,z:number,yaw:number,what:0|1|2,colour:number,seed:number}
export function leftOnSeats(empty:Person[],list:Guest[],c:Course|undefined):Left[]{
 if(!c||c.home)return []
 const cells=new Map<string,Guest[]>(),key=(x:number,z:number)=>floor(x)+','+floor(z),r=rand(8821+(c.circuit?.site??0)*31),dress=dressOf(c),cool=min(3,coolness(c)),out:Left[]=[]
 for(const g of list)if(g.sheet==='seated'){const k=key(g.x,g.z),l=cells.get(k);if(l)l.push(g);else cells.set(k,[g])}
 const near=(p:Person)=>{for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)for(const g of cells.get(key(p.x+a,p.z+b))??[])if(abs(g.y-p.y)<.15&&hypot(g.x-p.x,g.z-p.z)<.78)return true;return false}
 for(const p of empty){
  const u=r(),v=r(),q=r(),s=r();if(out.length>=130||!near(p)||u>.46)continue
  // More coats where the sky may open, more bags and hats in the sun.
  const coats=cool<.6?.34:cool<2?.66:.80,what=v<coats?0:v<coats+.5*(1-coats)?1:2
  out.push({x:p.x,y:p.y,z:p.z,yaw:p.yaw+(s-.5)*.7,what,colour:what===0?q<.5&&cool>.8&&cool<2?[0x2b568f,0xa83a2e,0xb8912c,0x2f5b46][floor(8*q)]:colourFor(dress,cool,.2+.8*q,s):what===1?[0x6b4a30,0x23262d,0xb29a72,0x7d3b36][floor(4*q)]:0xd9d6cc,seed:q*9+s})
 }
 return out
}
