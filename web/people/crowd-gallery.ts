// The gallery of the great hall in Paris. It runs round all four sides, ten metres over
// the sand, and costs nothing to go up to: on the day of the Grand Prix it is as full as
// the stands. Nobody has a seat there. Whoever came early leans on the rail, elbow to
// elbow and in clumps, the next ones look between two heads, and behind them people walk
// on, stop for a word or wait for a gap. Everybody follows from the course and the hall
// alone, so a replay finds the same ones.
import type {Course} from '../../content/courses'
import {stops} from '../../content/circuit'
import type {Person} from '../crowd'
import {rand} from '../mesh'
import {attendance} from '../season'
import {drift,pairFrom,type Guest} from './crowd-parties'
import {childrenOf,colourFor,coolness,dressOf,guestList,pale,railKit,standingKit,warmth,wool} from './crowd-wardrobe'

const {abs,cos,floor,hypot,max,min,sin,sqrt,PI}=Math
// The slab and its rail as palais-wall.ts builds them: `half` how far a side reaches,
// `bays` how many arches it has, `d` how far the wall is from the middle of the ring.
export const gallery={floor:10.42,rail:1.05,half:[63,78,63,78],bays:[14,18,14,18],d:[78,63,78,63]}
export type Spot={side:number,u:number,o:number}
// Metres along a side and from its wall towards the ring, as a place in the arena.
export const onSide=(side:number,u:number,o:number):[number,number]=>{const a=side*PI/2,q=gallery.d[side]-o;return [-q*sin(a)+u*cos(a),-q*cos(a)-u*sin(a)]}
// Where a rib of the roof comes down through the gallery, and where the great stair arrives.
const ribs=[0,2,4].map(k=>26+k*156/18)
// Whether somebody has room here: beside the piers, the ribs, the stair and the back of the screen.
export function room({side,u,o}:Spot,r=.3){
 const half=gallery.half[side],pitch=2*half/gallery.bays[side],v=((u+half)%pitch+pitch)%pitch
 if(abs(u)>half-1.2||o>gallery.rail-.2||o<-2.9)return false
 // In the wide window of the crossing there are no arches, only the slab and its rail.
 if(!(side%2&&abs(u)<25)&&min(v,pitch-v)<(o>.1?.42:.62)+r*.6)return false
 if(side%2&&ribs.some(z=>abs(abs(u)-z)<1.75+r*.5))return false
 if(!side&&(abs(u)<10||abs(u+27)<6.2))return false
 return true
}
const leans=[0,1,2,3,4,5],leaningPairs=[28,29,31],pairs=[24,25,26,27,30],upright=[6,7,8,9,10,11,12,13,14,15,16,17,18,20,21]

export function galleryPeople(c:Course|undefined,others:readonly Person[]=[],low=false):Guest[]{
 if(!c||c.home||c.mode===2||stops[c.circuit?.site??0].scene!=='glass')return []
 const out:Guest[]=[],sold=attendance(c),dress=dressOf(c),cool=coolness(c),lists={rail:guestList(railKit,c),standing:guestList(standingKit,c)},kids=childrenOf(railKit,c)
 const cells=new Map<string,{x:number,z:number,who:number,pale?:boolean}[]>(),key=(x:number,z:number)=>floor(x/2)+','+floor(z/2)
 const claim=(x:number,z:number,who=-1,light=false)=>{const k=key(x,z),l=cells.get(k),p={x,z,who,pale:light};if(l)l.push(p);else cells.set(k,[p])}
 const about=(x:number,z:number,reach:number)=>{const n=Math.ceil(reach/2),here:{x:number,z:number,who:number,pale?:boolean}[]=[];for(let a=-n;a<=n;a++)for(let b=-n;b<=n;b++)for(const p of cells.get(key(x+2*a,z+2*b))??[])if(hypot(p.x-x,p.z-z)<reach)here.push(p);return here}
 for(const p of others)if(p.y>9.5&&p.y<11.5)claim(p.x,p.z)
 const pick=(w:number[],from:readonly number[],r:()=>number)=>{let sum=0;for(const i of from)sum+=w[i]??0;let k=r()*sum;for(const i of from){k-=w[i]??0;if(k<=0&&(w[i]??0)>0)return i}return from[floor(r()*from.length)]}
 // One person, or two who stand arm in arm on one picture.
 const add=(at:Spot,turn:number,from:readonly number[],r:()=>number,sheet:'rail'|'standing'='rail',more:Partial<Guest>={}):boolean=>{
  const two=from[0]>=pairFrom&&sheet==='rail',[x,z]=onSide(at.side,at.u,at.o);if(!room(at,two?.55:.3)||about(x,z,two?.72:.46).length)return false
  const base=sheet==='rail'?0:100,met=about(x,z,3.4);let who=from.length===1?from[0]:pick(lists[sheet],from,r)
  for(let i=0;i<8&&from.length>1&&met.some(p=>p.who===base+who);i++)who=pick(lists[sheet],from,r)
  // Quiet colours, and never two pale sleeves side by side: up there everybody stands before a window.
  const shy=r();let cloth=colourFor(dress,cool,shy,r());if(pale(cloth)&&(warmth[sheet].includes(who)||met.some(p=>p.pale)))cloth=wool(shy*3571%1)
  out.push({x,y:gallery.floor,z,yaw:at.side*PI/2+turn,size:two?1:.93+.13*sqrt(r()),phase:r()*6.283,shade:.92,stand:true,sheet,who,cloth,mirror:r()<.5,tilt:two?0:(r()-.5)*.08,packed:0,sky:1,follow:1,...more})
  claim(x,z,base+who,pale(cloth));return true
 }
 for(let side=0;side<4;side++){
  const half=gallery.half[side],n=gallery.bays[side],pitch=2*half/n
  for(let bay=0;bay<n;bay++){
   const u0=-half+bay*pitch,mid=u0+pitch/2,r=rand(6151+side*977+bay*131),[mx,mz]=onSide(side,mid,1)
   // The middle of a long side sees every fence, the corners see little. Above the way in one sees who comes next.
   const best=side===2?1-.35*abs(mid)/half:side?1-.55*(abs(mid)/half)**1.7:.92-.4*max(0,abs(mid)-20)/43
   const want=min(1,max(.05,best*(.48+.78*drift(mx+7,mz-11,11))+.16*(r()-.5)))*(.30+.70*sold)*(low?.42:1)
   // The first row: a company, a gap, the next company.
   for(let u=u0+.5+.5*r();u<u0+pitch-.4;){
    if(r()>want*1.12){u+=.7+1.3*r();continue}
    const size=r()<.18?1:r()<.62?2:3+floor(2*r());let came=0
    for(let k=0;k<size&&u<u0+pitch-.4;k++){
     const q=r();let step=.56+.16*r()
     if(k+1<size&&q<.30){if(add({side,u:u+.26,o:.55},(r()-.5)*.22,[leaningPairs[floor(3*r())]],r)){came++;k++;step+=.52}}
     // A child reaches the rail with the chin and stands right at it.
     else if(kids.length&&k&&q<.40){if(add({side,u,o:.72},(r()-.5)*.3,kids,r,'rail',{size:.80+.22*r()}))came++;step=.46}
     else if(add({side,u,o:q<.80?.54+.05*r():.60+.1*r()},(r()-.5)*.36,q<.80?leans:upright,r))came++
     u+=step
     // Two rows deep where it is full.
     if(came&&!low&&r()<(want-.42)*.95)add({side,u:u-step*.5+(r()-.5)*.12,o:-.10-.22*r()},(r()-.5)*.24,upright,r,r()<.7?'rail':'standing')
    }
    u+=.18+(1-want)*2.4*r()*r()
   }
   if(low||r()>.30+.55*want)continue
   // On the walk behind them: a couple that strolls, friends in a ring, somebody alone with the programme.
   const u=u0+1.5+(pitch-3)*r(),o=-1.15-1.1*r(),q=r()
   if(q<.34)add({side,u,o},(r()<.5?1:-1)*(1.2+.5*r()),[pairs[floor(pairs.length*r())]],r,'rail',{follow:.45})
   else if(q<.80){const m=2+floor(2.4*r()),turn=r()*6.283,wide=.32+.08*m;for(let i=0;i<m;i++){const a=turn+i/m*2*PI+.35*r(),x=wide*cos(a)*1.2,y=wide*sin(a)*.8;add({side,u:u+x,o:o+y},Math.atan2(-x,-y)+(r()-.5)*.5,upright,r,r()<.6?'rail':'standing',{follow:.35})}}
   else add({side,u,o},(r()-.5)*2.4,upright,r,'standing',{follow:.6})
  }
 }
 return out
}
