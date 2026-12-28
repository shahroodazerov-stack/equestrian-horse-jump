// Where the camera stands that has two horses in its picture. From behind the first fence they come
// over it side by side, from a crane one sees the way of both of them on the sand, and beside the
// second fence stands a tripod that waits until the other one is there as well. Pure functions of
// the course and of the two ways, so a test can judge them.
import type {Course} from '../../../content/courses'
import {floorOf} from '../../../content/small'
import {free,open} from '../ground'
import {head,on,over,posted,side,sight,type Eye} from '../replay/shots'
import type {At} from '../replay/stock'
import {ofHis,ofMine,type Both,type Part,type Round} from './where'
export type Lens={name:Part['what'],room:number,eye:(k:number,mine:At,his:At,aspect:number)=>Eye}
const {hypot,atan,tan,min,max,abs,PI}=Math
const mix=(a:number,b:number,t:number)=>a+(b-a)*t,smooth=(t:number)=>{const u=max(0,min(1,t));return u*u*(3-2*u)}
const middle=(p:At,q:At,up:number):At=>[(p[0]+q[0])/2,up,(p[2]+q[2])/2]
// Half a horse to each side, and from the hoofs to over the helmet with its plate.
const half=1.75,top=3.1
// The angle of the lens at `at` that looks towards `to` and has all of these places in its picture,
// each with a whole horse in it, in degrees from its lower to its upper edge.
export function fit(at:At,to:At,places:readonly At[],aspect:number,tall=top,wide=half){
 let x=to[0]-at[0],y=to[1]-at[1],z=to[2]-at[2];const n=hypot(x,y,z);x/=n;y/=n;z/=n
 const l=hypot(x,z),rx=-z/l,rz=x/l,ux=-x*y/l,uy=l,uz=-z*y/l;let need=0
 for(const p of places)for(const up of [0,tall]){
  const a=p[0]-at[0],b=up-at[1],c=p[2]-at[2],deep=max(1,a*x+b*y+c*z)
  need=max(need,abs(a*ux+b*uy+c*uz)/deep,(abs(a*rx+c*rz)+wide)/deep/aspect)
 }
 return 2*atan(need)*180/PI
}
const far=(a:At,b:At)=>hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])
// Both of them at that tick, as the films have it.
export const pairAt=(b:Both,you:Round,rival:Round,k:number):[At,At]=>[you.film.body(ofMine(b,k)),rival.film.body(ofHis(b,k))]

// Head on through a long lens. They are abreast, so the picture is as wide as two horses.
function off(c:Course,b:Both,you:Round,rival:Round,p:Part):Lens{
 const e=b.mine[0],see=[0,.5,1].flatMap(u=>pairAt(b,you,rival,(e.down-e.lift)*u)),{shot,room}=head(c,b.gates[0],{lift:you.film.body(e.lift),land:you.film.body(e.down),see:[...see,...pairAt(b,you,rival,p.from)]})
 return {name:'off',room,eye:(_,m,h,aspect)=>{const at=shot.eye!(m,aspect,0).at,to=middle(m,h,mix(1.45,(m[1]+h[1])/2+.35,.6));return {at,to,fov:min(aspect<1?66:44,max(9,fit(at,to,[m,h],aspect,3.4,1.3))),open:.02}}}
}
// From a crane, or from the rope across the ring where there is a roof: so high that the two lines lie beside
// each other on the sand, and so that the one before is before in the picture too.
const heights=[7,5.5,9,4.2]
// The lines are what one looks at, so the last second of them is in the picture too. It is seven
// metres high at least. An upright screen has room for the two of them and no more.
const tail=120,looks=(m:At,h:At,back:readonly At[],by=.3):At=>{const p=middle(m,h,1),q=middle(back[0],back[1],1);return [mix(p[0],q[0],by),1,mix(p[2],q[2],by)]}
const crane=(at:At,to:At,q:readonly At[],back:readonly At[],aspect:number)=>aspect<1?min(80,fit(at,to,q,aspect,top,1.1)):min(62,max(2*atan(3.5/far(at,to))*180/PI,fit(at,to,q,aspect,top,1.9),fit(at,to,back,aspect,.1,.2)))
function way(c:Course,b:Both,you:Round,rival:Round,p:Part):Lens{
 const f=floorOf(c),n=8,at=Array.from({length:n+1},(_,i)=>pairAt(b,you,rival,mix(p.from,p.to,i/n))),backs=at.map((_,i)=>pairAt(b,you,rival,mix(p.from,p.to,i/n)-tail)),mids=at.map((q,i)=>looks(...q,backs[i])),list:{at:At,cost:number}[]=[]
 for(const up of heights)for(let x=1.5-f.half;x<=f.half-1.5;x+=2.5)for(let v=1.8-f.south;v<=f.north-1.8;v+=2.5){
  const eye:At=[x,up,-v],d=mids.map(m=>hypot(m[0]-x,m[2]+v));if(min(...d)<8.5||max(...d)>34)continue
  let cost=abs(up-7)*.04
  for(let i=0;i<=n;i++){
   const m=mids[i],lens=tan(crane(eye,m,at[i],backs[i],16/9)*PI/360),size=1.3/far(eye,m)/lens
   const next=mids[min(n,i+1)],last=mids[max(0,i-1)],dx=next[0]-last[0],dz=next[2]-last[2],go=hypot(dx,dz)||1,to=(dx*(x-m[0])+dz*(-v-m[2]))/go/d[i]
   // How far apart they are across the picture. That is what it is about, most of all at its end.
   const [q,r]=at[i],apart=abs((q[0]-r[0])*(m[2]+v)-(q[2]-r[2])*(m[0]-x))/d[i]/far(eye,m)/lens/1.78
   cost+=(max(0,.26-size)*6+(to<-.35?.5:to<0?.12:0)-apart*(i===n?2:.5))/(n+1)
  }
  if(at.some(q=>q.some(a=>posted(c,eye,a[0],a[2]))))cost+=.6
  list.push({at:eye,cost})
 }
 list.sort((a,b)=>a.cost-b.cost)
 // The legs of both, before and behind: a pillar with flowers that hides them for a moment is as bad as one before the
 // rider. Where every place has something before the legs, the one with the best view of the bodies is taken.
 const legs=at.flatMap((q,i)=>q.flatMap((a,j)=>{
  const u=at[min(n,i+1)][j],w=at[max(0,i-1)][j],dx=u[0]-w[0],dz=u[2]-w[2],l=hypot(dx,dz)||1
  return [-1,1].map((e):At=>[a[0]+e*dx/l,.45,a[2]+e*dz/l])
 }))
 let best=list[0]?.at??[0,9,0] as At,room=-9,whole=-9
 for(const {at:eye} of list){
  const r=min(free(c,eye[0],-eye[2])-.3,...at.flatMap(q=>q.map(a=>{const to:At=[a[0],1.2,a[2]];return min(sight(c,eye,to),open(c,eye,to))})))
  const seen=r>.2?1+max(-.7,min(0,...legs.map(to=>open(c,eye,to)))):min(r,.2)
  if(seen>whole){whole=seen;room=r;best=eye}
  if(seen>=1)break
 }
 return {name:'way',room,eye:(k,m,h,aspect)=>{const back=pairAt(b,you,rival,k-tail),to=looks(m,h,back,aspect<1?0:.3);return {at:best,to,fov:crane(best,to,[m,h],back,aspect),open:.006}}}
}
// Beside the second fence. The picture stands still: the one goes over it, and one counts until
// the other does. On an upright screen it goes along with them.
function last(c:Course,b:Both,you:Round,rival:Round,p:Part):Lens{
 const i=b.gates[1],g=c.g[i],m=b.mine[1].lift-b.mine[0].lift,h=(b.his[1].lift-b.his[0].lift)*b.stretch,[k1,k2]=[min(m,h),max(m,h)],first=b.won?0:1
 const lead=(k:number)=>pairAt(b,you,rival,k)[first],late=(k:number)=>pairAt(b,you,rival,k)[1-first],e=[b.mine,b.his][first][1],down=k1+(e.down-e.lift),[a]=over(g,lead(k1)),[z]=over(g,lead(down)),[w]=over(g,late(k1))
 // Whoever is far behind does not make the picture so wide that nobody sees the jump.
 const back=max(w,a-6.5)
 const see=[...[k1,(k1+down)/2,down].map(lead),...[k2,k2+(down-k1)/2].map(late),on(g,back+.3,0,1.3)]
 const {shot,room}=side(c,i,{lift:lead(k1),land:lead(down),see},(a-back)/2)
 // Metres between the two when the one before takes off.
 const apart=a-w
 return {name:'over',room,eye:(k,p,q,aspect)=>{
  const {at}=shot.eye!(lead(k1),aspect,0)
  if(aspect<1){
   // As near as that both of them, and otherwise first the one and then the other.
   const go=smooth((k-k1-62)/max(20,k2-8-k1-62)),[one,two]=first?[q,p]:[p,q],to=apart<4.8?middle(p,q,1.35):middle(one,one,1.35).map((v,i)=>i===1?v:mix(v,two[i],go)) as At
   return {at,to,fov:min(80,max(12,fit(at,to,apart<4.8?[p,q]:[to],aspect,3.2,1.2))),open:.012}
  }
  // Up to six and a half metres before the fence, but the edge of the picture is where the hoofs come down.
  const mid=on(g,(back+z)/2,0,1.35);return {at,to:mid,fov:min(64,max(12,fit(at,mid,[on(g,back,0,0),on(g,z,0,0)],aspect,3.2,1.6))),open:.012}
 }}
}
const all={off,way,over:last}
export const lensOf=(c:Course,b:Both,you:Round,rival:Round,p:Part)=>all[p.what](c,b,you,rival,p)
