// The first look at a place, in three takes. A fence close up, and the focus goes on to what
// the place is known for. Then that, or the full stand, for itself. Then over the shoulder of
// your own rider into the ring, and up from there to the crane of the page before the ride.
// Pure geometry: where a lens can stand, how it moves and what it sees, tried on every course.
import type {Course,Gate} from '../../../content/courses'
import {signs,posts} from '../../career/arrival/shots'
import type {Stand} from '../../interface/before-view'
import {free,open} from '../ground'
import {on,sight} from '../replay/shots'
import type {At} from '../replay/stock'
import type {Known,Move} from './known'
const {abs,atan,atan2,cos,hypot,max,min,sin,sqrt,tan,PI}=Math
export type Picture=Stand&{focus:number,open:number}
// `t` goes from 0 to 1 while the take is on.
export type Take={name:'fence'|'known'|'rise',long:number,see:(t:number)=>Picture}
export type Place={known:readonly Known[],stand:Stand,aspect:number,floor:(x:number,v:number)=>number}
const rad=PI/180,smooth=(t:number)=>{const u=max(0,min(1,t));return u*u*(3-2*u)},ease=(t:number)=>{const u=max(0,min(1,t));return u*u*u*(u*(6*u-15)+10)}
const mix=(a:number,b:number,k:number)=>a+(b-a)*k,between=(a:At,b:At,k:number):At=>[mix(a[0],b[0],k),mix(a[1],b[1],k),mix(a[2],b[2],k)]
const gap=(a:At,b:At)=>hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]),turned=(a:number)=>abs(atan2(sin(a),cos(a))),dir=(a:At,b:At)=>atan2(b[0]-a[0],b[2]-a[2])
const degrees=(half:number,away:number)=>2*atan(half/away)*180/PI
// On an upright screen a lens has to be wider for the same picture.
const slim=(fov:number,aspect:number)=>aspect<1.1?min(70,fov*1.3):fov
// Metres by which a line of sight clears everything that stands in the ring. In the country the
// ground is in the way as well.
export function clear(c:Course,from:At,to:At,floor:Place['floor'],own=-1){
 if(c.mode!==2)return min(sight(c,from,to,own),open(c,from,to),signs(c,from,to))
 let least=min(9,posts(c,from,to));const far=hypot(to[0]-from[0],to[2]-from[2])
 for(let d=3;d<far-2;d+=3){const p=between(from,to,d/far);least=min(least,p[1]-floor(p[0],-p[2])-.4)}
 return least
}
const room=(c:Course,p:At)=>c.mode===2?4:free(c,p[0],-p[2])
// Metres that a lens goes sideways at the fence, and forward or up for a view.
const slides=1.7,goes=3.2
// How far from the start a fence of the country may be, and what is known from the fence.
const reach=600,sees=420
type Found={at:At,to:At,side:At,back:At,cost:number,g:Gate}
// The fence that stands best before what the place is known for: near, low, and a little from
// the side, so that its poles lead into the picture.
export function fenceTake(c:Course,p:Place):Take|undefined{
 const {floor}=p,wild=c.mode===2;let best:Found|undefined,price=1e9
 const lift=(q:At):At=>[q[0],q[1]+floor(q[0],-q[2]),q[2]]
 c.g.forEach((g,i)=>{
  // In the country the fences far from the start are not drawn, and the ground is bare there.
  if(!g.k||g.alt||c.mode===2&&(g.k===7||hypot(g.p[0]-c.spawn[0],g.p[1]-c.spawn[1])>reach))return
  // In a ring it is the first row. In the country it is whatever stands near this fence, and
  // without anything it is the land.
  const near=(wild?p.known.filter(q=>{const d=hypot(g.p[0]-q.at[0],g.p[1]+q.at[2]);return d>40&&d<sees}):p.known.slice(0,1)).map(q=>q.at),all:(At|undefined)[]=wild||!near.length?[...near,undefined]:near
  for(const behind of all)for(const s of [1,-1])for(const along of [-5.2,-4.2,-6.4])for(const across of [0,.5,1])for(const up of [.95,1.3]){
   // Along a little less than square on, from the wing on one side.
   const at=lift(on(g,(along<0?along:along+g.l),s*(g.w/2*across+.4),up)),to=lift(on(g,g.l/2,-s*g.w*.16,max(.7,g.h*.62))),k=behind??lift(on(g,60,0,5)),a=dir(at,to),off=turned(dir(at,k)-a)
   const cost=off*3+abs(along+5.2)*.12+(1-across)*.35+(up-.95)*.6-min(1.5,g.h)*.8+(g.part>1?.3:0)+(behind?0:1.2)
   if(cost>=price||off>.5)continue
   const d=[to[0]-at[0],to[2]-at[2]],n=hypot(...d),side:At=[-d[1]/n*s,0,d[0]/n*s],end:At=[at[0]+side[0]*slides,at[1],at[2]+side[2]*slides]
   if(min(room(c,at),room(c,end))<.55||min(clear(c,at,to,floor,i),clear(c,end,to,floor,i))<.15)continue
   // And what is known stands over the fence, not behind the next one.
   if(behind&&clear(c,at,[k[0],k[1]+2,k[2]],floor,i)<-.5)continue
   price=cost;best={at,to,side,back:k,cost,g}
  }
 })
 if(!best)return
 const {at,to,side}=best,near=gap(at,to),k=p.known.find(q=>q.at===best!.back),far=gap(at,best.back)
 // At the end a tower stands in the picture up to its top, as long as the poles stay in it too.
 const high=k?min(.36*far,(k.at[1]+k.tall/2-at[1]-.28*far)/.7)+at[1]:0,back:At=[best.back[0],max(best.back[1],high),best.back[2]]
 return {name:'fence',long:3.6,see(t){
  const k=smooth(t)*slides,eye:At=[at[0]+side[0]*k,at[1]+.12*smooth(t),at[2]+side[2]*k],pull=ease((t-.42)/.34)
  // The lens turns from the poles towards what stands behind them, and the focus goes there.
  const aim=between([to[0],to[1]+.35,to[2]],[at[0]+(back[0]-at[0])/far*near,at[1]+(back[1]-at[1])/far*near,at[2]+(back[2]-at[2])/far*near],.25+.45*pull)
  // The focus runs on the scale of a lens, where near is wide and far is narrow.
  return {at:eye,to:aim,fov:slim(38-3*pull,p.aspect),focus:1/mix(1/near,1/far,pull),open:.05}
 }}
}
// Where nobody has written a row it is the full stand on the long side, and in the country
// the first water.
function usual(c:Course,floor:Place['floor']):Known{
 if(c.mode!==2)return {what:'the stand',at:[62,6,0],tall:9,half:24,move:'slide'}
 const g=c.g.find(q=>q.num===(c.fords??[])[0])??c.g.filter(q=>q.k)[1],[x,v]=g.p;return {what:'the water',at:[x,floor(x,v)+1.6,-v],tall:7,half:13,move:'slide'}
}
// What the place is known for, for itself, through a free line.
export function knownTake(c:Course,p:Place,q:Known|undefined=c.mode===2?p.known[0]:p.known[1]??p.known[0]):Take|undefined{
 const {floor}=p,k:Known=q??usual(c,floor)
 // How much of the picture it takes: six tenths of its height or nine of its width.
 // Of a long low row its middle is enough, or it is a line on the horizon.
 const broad=min(k.half,2.2*k.tall+.4*max(0,k.half-2.2*k.tall)),fills=(away:number)=>2*atan(max(k.tall/.62/2,broad/.9/p.aspect)/away)/rad
 // From the near end of a ring. What lies far behind the stands comes close in a long lens, and
 // the rows in front of it go past.
 const near=k.from?hypot(k.at[0]-k.from[0],k.at[2]-k.from[2]):max(20,hypot(k.at[0],k.at[2])-45),whole=fills(near)
 const move:Move=k.move??(c.mode!==2&&near>110&&whole<36?k.half>k.tall?'slide':'rise':k.tall>15&&(k.from||whole>30)?'tilt':'push')
 const wide=slim(k.fov??(move==='tilt'?50:k.from||c.mode!==2?max(k.from?22:18,min(40,whole)):34),p.aspect),half=tan(wide*rad/2),low=k.at[1]-k.tall/2,top=low+k.tall
 const dolly=(e:At,go:number,by:number,up=0):At=>{const a=dir(e,k.at);return [e[0]+sin(a)*go-cos(a)*by,e[1]+up,e[2]+cos(a)*go+sin(a)*by]}
 const want=max(k.tall/(move==='tilt'?1.1:.62)/2/half,broad*2/.9/2/half/p.aspect)
 let at=k.from,price=1e9
 if(!at){
  const wild=c.mode===2,[mx,mv]=wild?[k.at[0],-k.at[2]]:[0,0],[wx,wv]=wild?[want*1.5,want*1.5]:[34,50]
  for(let x=mx-wx;x<=mx+wx;x+=4)for(let v=mv-wv;v<=mv+wv;v+=4){
   const e:At=[x,floor(x,v)+1.7,-v];if(room(c,e)<1.1)continue
   const away=hypot(k.at[0]-x,k.at[2]+v),lean=move==='push'?0:.12,own=abs(away/want-1)*3+lean*abs(sin(dir(e,k.at)*2))
   if(own>=price)continue
   // Room for the rails that the lens runs on.
   if(min(...[-1,1].map(s=>{const q=dolly(e,move==='push'?s*goes/2:move==='tilt'?max(0,s*.8):0,move==='slide'?s*goes/2:0);return room(c,q)}))<.6)continue
   // The view is free from both ends of the rails, and over most of its width.
   const ends=move==='slide'?[dolly(e,0,-goes/2),dolly(e,0,goes/2)]:[e]
   if(min(...ends.flatMap(z=>[-.7,-.35,0,.35,.7].map(s=>{const q=k.at[0]-cos(dir(z,k.at))*s*k.half,o=k.at[2]+sin(dir(z,k.at))*s*k.half;return clear(c,z,[q,max(k.at[1],wild?floor(q,-o)+1.4:0),o],floor)})))<.2)continue
   price=own;at=e
  }
 }
 if(!at)return
 const from=at,a=dir(from,k.at),away=hypot(k.at[0]-from[0],k.at[2]-from[2])
 // From where the lens has found room it may be longer than was thought.
 const fov=k.from||k.fov||c.mode===2?wide:min(wide,max(18,fills(away)))
 // Half the height of the picture out there. The top of what is known stands a fifth below the
 // edge, and not in the middle under an empty sky: the name of the place covers what lies low.
 // Something flat stands a third below it, or the picture is all sand.
 const high=away*tan(fov*rad/2),above=.3+.3*max(0,min(1,(k.tall/high/2-.15)/.4)),still=min(k.at[1],top-above*high)
 return {name:'known',long:3.2,see(t){
  const u=smooth(t),go=move==='push'?goes*(u-.5):move==='tilt'?.8*u:0,by=move==='slide'?goes*(u-.5):0,up=move==='rise'?2.6*u:0
  const eye=dolly(from,go,by,up)
  // A tilt begins at the top and comes down until the foot of it stands in the picture. What
  // fits into the picture as a whole only settles in it.
  const aim=move!=='tilt'?still:k.tall>1.7*high?mix(top-.66*high,low+k.tall*.3,ease(t*1.12)):top-(above+mix(-.16,.06,ease(t*1.12)))*high
  return {at:eye,to:[k.at[0]-cos(a)*by*.4,aim,k.at[2]+sin(a)*by*.4],fov,focus:sqrt(away*away+(aim-eye[1])**2),open:.006}
 }}
}
// Over his shoulder into the ring, and then up and back until the crane has the picture that
// the page keeps. `x` and `v` are where the pair stands, and `yaw` is where it looks.
export function riseTake(c:Course,p:Place):Take{
 const {stand,floor}=p,[x,v]=c.spawn,a=c.yaw,f=[sin(a),-cos(a)],r=[cos(a),sin(a)],z=-v,g=floor(x,v),side=(stand.at[0]-x)*r[0]+(stand.at[2]-z)*r[1]<0?-1:1
 const spot=(back:number,out:number,up:number):At=>[x-f[0]*back+r[0]*out*side,g+up,z-f[1]*back+r[1]*out*side]
 const from=spot(2.1,1.05,2.25),two=spot(5.2,2.6,3),far=22,ahead:At=[x+f[0]*far-r[0]*side*1.5,g+2.2,z+f[1]*far-r[1]*side*1.5],n=gap(stand.at,stand.to),end:At=between(stand.at,stand.to,min(1,34/n)),fov=slim(46,p.aspect)
 // From the gate of a long ring it is a longer way up: the crane takes more time for it instead of going faster.
 const path=(k:number,creep:number):At=>{const m=1-k,at=stand.at.map((q,i)=>m*m*from[i]+2*m*k*two[i]+k*k*q) as At;at[0]-=f[0]*creep*m;at[2]-=f[1]*creep*m;return at},goes=(t:number)=>path(ease((t-.16)/.84),.25*smooth(t/.3))
 let most=0;for(let i=1,was=goes(0);i<=40;i++){const q=goes(i/40);most=Math.max(most,gap(q,was)*40);was=q}
 return {name:'rise',long:Math.max(5.4,most/11.5),see(t){
  const k=ease((t-.16)/.84),m=1-k
  return {at:goes(t),to:between(ahead,end,k),fov:mix(fov,stand.fov,k),focus:mix(3.1,gap(stand.at,[x,g+1.5,z]),k),open:.02*m*m}
 }}
}
export function takes(c:Course,p:Place):Take[]{return [fenceTake(c,p),knownTake(c,p),riseTake(c,p)].filter(q=>!!q) as Take[]}
