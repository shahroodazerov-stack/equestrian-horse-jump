// The gallery of the great hall in Paris. It runs round all four sides, ten metres over
// the sand, and costs nothing to go up to: on the day of the Grand Prix it is as full as
// the stands. Nobody has a seat there. Whoever came early leans on the rail, elbow to
// elbow and in clumps, the next ones look between two heads, and behind them people walk
// on, stop for a word or wait for a gap. Everybody follows from the course and the hall
// alone, so a replay finds the same ones.
import type {Course} from '../../content/courses'
import {stops} from '../../content/circuit'
import {cross,gallery,onSide as place} from '../arena/palais-form'
import {lip,step} from '../arena/palais-stair'
import type {Person} from '../crowd'
import {rand} from '../mesh'
import {attendance} from '../season'
import {stature} from './crowd-bodies'
import {drift,pairFrom,type Guest} from './crowd-parties'
import {childrenOf,colourFor,coolness,dressOf,guestList,pale,railKit,seatedKit,standingKit,warmth,wool} from './crowd-wardrobe'

const {abs,cos,floor,hypot,max,min,sin,sqrt,PI}=Math
export type Spot={side:number,u:number,o:number}
// Metres along a side and from its wall towards the ring, as a place in the arena. The hall
// itself (arena/palais-form.ts) says how large it is and what stands on the slab.
export const onSide=(side:number,u:number,o:number):[number,number]=>{const [x,,z]=place(side,u,0,o);return [x,z]}
// Whether somebody has room here: beside the piers, the ribs, the stair and the back of the screen.
export function room({side,u,o}:Spot,r=.3){
 const half=gallery.half[side],pitch=2*half/gallery.bays[side],v=((u+half)%pitch+pitch)%pitch
 if(abs(u)>half-1.2||o>gallery.rail-.2||o<-2.9)return false
 // In the wide window of the crossing there are no arches, only the slab and its rail.
 if(!(side%2&&abs(u)<cross.pier-1)&&min(v,pitch-v)<(o>.1?.42:.62)+r*.6)return false
 if(side%2){const z=onSide(side,u,o)[1];if(gallery.ribs.some(q=>abs(z-q)<gallery.ribWide/2+.15+r*.5))return false}
 if(!side&&(abs(u)<gallery.stair||abs(u-gallery.screen.x)<gallery.screen.half))return false
 return true
}
const leans=[0,1,2,3,4,5],leaningPairs=[28,29,31],pairs=[24,25,26,27,30],upright=[6,7,8,9,10,11,12,13,14,15,16,17,18,20,21],sitting=[0,1,2,4,5,7,10,12,13,17,18,20,23,25,27]

export function galleryPeople(c:Course|undefined,others:readonly Person[]=[],low=false):Guest[]{
 if(!c||c.home||c.mode===2||stops[c.circuit?.site??0].scene!=='glass')return []
 const out:Guest[]=[],sold=attendance(c),dress=dressOf(c),cool=coolness(c),lists={rail:guestList(railKit,c),standing:guestList(standingKit,c),seated:guestList(seatedKit,c)},kids=childrenOf(railKit,c)
 const cells=new Map<string,{x:number,z:number,who:number,pale?:boolean}[]>(),key=(x:number,z:number)=>floor(x/2)+','+floor(z/2)
 const claim=(x:number,z:number,who=-1,light=false)=>{const k=key(x,z),l=cells.get(k),p={x,z,who,pale:light};if(l)l.push(p);else cells.set(k,[p])}
 const about=(x:number,z:number,reach:number)=>{const n=Math.ceil(reach/2),here:{x:number,z:number,who:number,pale?:boolean}[]=[];for(let a=-n;a<=n;a++)for(let b=-n;b<=n;b++)for(const p of cells.get(key(x+2*a,z+2*b))??[])if(hypot(p.x-x,p.z-z)<reach)here.push(p);return here}
 const [,behind]=onSide(0,0,0);for(const p of others)if(p.y>9.5&&p.y<11.5||abs(p.x)<9&&p.z<behind+18&&p.y>.1&&p.y<7)claim(p.x,p.z)
 const pick=(w:number[],from:readonly number[],r:()=>number)=>{let sum=0;for(const i of from)sum+=w[i]??0;let k=r()*sum;for(const i of from){k-=w[i]??0;if(k<=0&&(w[i]??0)>0)return i}return from[floor(r()*from.length)]}
 // One person, or two who stand arm in arm on one picture.
 const add=(at:Spot,turn:number,from:readonly number[],r:()=>number,sheet:'rail'|'standing'='rail',more:Partial<Guest>={}):boolean=>{
  const [x,z]=onSide(at.side,at.u,at.o);return room(at,from[0]>=pairFrom&&sheet==='rail'?.55:.3)&&put(x,gallery.floor,z,at.side*PI/2+turn,from,r,sheet,more)
 }
 const put=(x:number,y:number,z:number,yaw:number,from:readonly number[],r:()=>number,sheet:'rail'|'standing'|'seated'='rail',more:Partial<Guest>={}):boolean=>{
  const two=from[0]>=pairFrom&&sheet==='rail';if(about(x,z,two?.72:.46).length)return false
  const base=sheet==='rail'?0:sheet==='standing'?100:200,met=about(x,z,3.4);let who=from.length===1?from[0]:pick(lists[sheet],from,r)
  for(let i=0;i<8&&from.length>1&&met.some(p=>p.who===base+who);i++)who=pick(lists[sheet],from,r)
  // Quiet colours, and never two pale sleeves side by side: up there everybody stands before a window.
  const shy=r();let cloth=colourFor(dress,cool,shy,r());if(pale(cloth)&&(warmth[sheet].includes(who)||met.some(p=>p.pale)))cloth=wool(shy*3571%1,dress,cool)
  out.push({x,y,z,yaw,size:two?1:stature(r()),phase:r()*6.283,shade:.92,stand:true,sheet,who,cloth,mirror:r()<.5,tilt:two?0:(r()-.5)*.08,packed:0,sky:1,follow:1,...more})
  claim(x,z,base+who,pale(cloth));return true
 }
 for(let side=0;side<4;side++){
  const half=gallery.half[side],n=gallery.bays[side],pitch=2*half/n
  for(let bay=0;bay<n;bay++){
   const u0=-half+bay*pitch,mid=u0+pitch/2,r=rand(6151+side*977+bay*131),[mx,mz]=onSide(side,mid,1)
   // The middle of a long side sees every fence, the corners see little. Above the way in one sees who comes next.
   const best=side===2?1-.35*abs(mid)/half:side?1-.55*(abs(mid)/half)**1.7:.92-.4*max(0,abs(mid)-20)/(half-20)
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
 // The great stair looks down the whole ring. Along the balcony where its arms meet they lean
 // on the rail, and on the steps to both sides of the carpet friends stand or sit.
 const r=rand(7219),full=.35+.65*sold
 for(let x=-8.7+.4*r();x<8.8;x+=.56+.2*r())if(r()<(low?.3:.86)*full){const lean=r()<.72;put(x,gallery.floor,lip(x)-(lean?.46:.62+.2*r()),(r()-.5)*.36,lean?leans:upright,r)}else x+=.5*r()
 for(let i=1+floor(2*r());i<25;i+=1+floor(1.7*r()))for(const s of [-1,1]){
  const {y,w}=step(i),wide=w-1.9-1.95;if(wide<.3||r()>(low?.24:1-.006*i)*full)continue
  const many=!low&&wide>1.7&&r()<.8?2:1
  for(let g=0;g<many;g++){
   const u=1.95+wide*(g+r())/many,n=1+floor(3.3*r()),turn=(r()-.5)*.5,sits=!low&&i<21&&r()<.36
   for(let k=0;k<n;k++){
    const x=u+(k-(n-1)/2)*(.56+.1*r());if(x<1.85||x>w-1.6)continue
    // Some have sat down on the steps: two of them are as high as a chair.
    if(sits){put(s*x,y,step(i+2,x).z-.10,turn+(r()-.5)*.3,sitting,r,'seated',{stand:false,rest:r()<.6?[1,0]:[0,1],follow:.9});continue}
    const down=k%2&&i>2&&r()<.5?step(i-1,x):step(i,x);put(s*x,down.y,down.z-.13,turn+(n>1&&r()<.4?s*((n-1)/2-k)*.8:(r()-.5)*.4),upright,r,r()<.6?'rail':'standing',{follow:.8})
   }
  }
 }
 // In the rooms beside the way in a second row stands behind those at the window and looks
 // between their heads. The first row comes from the hall (web/salon.ts).
 if(!low)for(const p of others)if(abs(p.y-1.52)<.05&&p.z>gallery.d[2]-10){
  const q=rand(floor(p.x*97)+5003),n=1+floor(1.8*q());for(let k=0;k<n;k++)if(q()<.85*full)put(p.x+(q()-.5)*.9,p.y,p.z+.95+.7*q(),p.yaw+(q()-.5)*.8,upright,q,q()<.5?'rail':'standing',{follow:.7,shade:.8})
 }
 return out
}
