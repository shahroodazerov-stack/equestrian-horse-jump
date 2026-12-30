// Who came with whom. Seats are sold by the venue one at a time. Here the
// people in them become couples, families, friends and clubs: they arrive and
// stay away together, sit turned towards each other, and dress alike a little.
// Everything follows from where the seats are, so a replay fills the same ones.
import type {Does} from './crowd-tasks'
import type {Pace} from './crowd-walk'
import {stops} from '../../content/circuit'
import type {Course} from '../../content/courses'
import {floorOf,inside,sideOf,type Floor} from '../../content/small'
import type {Person} from '../crowd'
import {rand} from '../mesh'
import {attendance} from '../season'
import {stature} from './crowd-bodies'
import type {ScanName,Wear} from './crowd-scans'
import {flagged,mirrored,others} from './crowd-rest'
import {seatHigh} from './on-grass'
import {dressedUp,logeCloth,looks,lunching,settledAt} from './crowd-loge'
import {childrenOf,clubColour,colourFor,coolness,dressOf,guestList,pale,placeOf,railKit,seatedKit,standingKit,warmth,wool} from './crowd-wardrobe'

const {floor,min,max,abs,sin,cos,hypot,round,PI,atan2}=Math
export type Guest=Person&{sheet:'seated'|'standing'|'rail',cloth:number,mirror:boolean,tilt:number,
 // Neighbours in front and beside, from 0 to 1, and how much sky is above.
 packed:number,sky:number,
 // Whether there is a figure to stand in for the card.
 near?:boolean,
 // Whether a head is in the way. Whoever wants to see gets up.
 behind?:boolean,
 // In the rain (crowd-rain.ts): what they wear or hold, how long they wait with it, its
 // colour, towards whom the umbrella leans, whether they stay dry, and under whose umbrella.
 // `films`: has the telephone before the eyes for as long as there is a horse to see.
 films?:boolean,
 waves?:'linen'|'scarf'|'phone',gear?:number,wait?:number,dye?:number,shares?:number,dry?:boolean,under?:Guest,
 // People with a job (crowd-jobs.ts): which, the figure that plays them, and where a spare rail lies.
 // `has`: sits on her case, keeps a cooler ready, or talks to the one beside.
 job?:string,figure?:string,rail?:number,
 // Whoever was scanned from life (crowd-scans.ts): which of them, what they have on, and the two colours of a cap.
 scan?:ScanName,wears?:Wear[],hat?:[number,number],hatted?:boolean,brimmed?:boolean,mane?:number,/* Long hair over the shoulders 1, to the collar 2 (crowd-manes.ts). */loose?:1|2,has?:'case'|'cooler'|'talk'|'seat',
 // One of the public near by (crowd-public.ts): what is dyed of the clothes they were photographed in, and the colour that is
 // seen from afar. `pair` are the two of a card for two.
 // `twin`: at work beside somebody with the same face, so one of the public takes the place, in the shirt and trousers of the crew.
 twin?:boolean,legs?:number,
 dressed?:{top?:number,legs?:number,/* In shorts: 1 on a man, 2 on a woman. */bare?:1|2,/* What is on a shirt that has been dyed: 1 a check, 2 a print of leaves, 3 fine stripes, 4 a picture on the back and a small one on the chest. */print?:number,cloth:number},pair?:{scan:ScanName,dressed:NonNullable<Guest['dressed']>,mane?:number}[],bareheaded?:boolean,
 // `two` where somebody else says how many metres two steps of his are (crowd-course-walk.ts): then `step` is for his own legs.
 // On the way somewhere: sets the place for a time, how far through the step, and how much of a walk it is.
 walk?:(now:number,home?:number)=>void,step?:number,two?:number,going?:number,brisk?:Pace,climb?:{rise:number,row:number},
 // How far one of the ring crew bends down for a rail (crowd-crew.ts).
 bends?:number,
 // How far somebody in the lane has seen who comes, and claps once he is by (crowd-way-in.ts).
 sees?:number,glad?:number,
 // How they sit once they have settled (crowd-rest.ts): the first way, and the one they change to.
 rest?:[number,number],
 // The pattern of what they wear and its second colour (crowd-cloth.ts).
 weave?:number,alt?:number,
 // On the way to a seat (crowd-ways.ts): how far they sit already, how much they duck past knees, and who sits with the back to them.
 sits?:number,ducks?:number,leads?:boolean,
 // What they are busy with, both hands on it (crowd-tasks.ts). For those who lift a pole: seconds since they
 // stood before it, how high the cup is and how high the pole lay.
 does?:Does,doing?:number,high?:number,lies?:number}
// The seats that nobody has taken, for those who come late and for what lies on them.
export const emptySeats=new WeakMap<Guest[],Person[]>()
const place=(p:Person)=>(Math.imul(round(p.x*20),73856093)^Math.imul(round(p.y*20),19349663)^Math.imul(round(p.z*20),83492791))|0
// Smooth noise over the ground, so that a block fills or empties as one.
export function drift(x:number,z:number,size:number){
 const h=(i:number,j:number)=>{const n=sin(i*127.1+j*311.7)*43758.5453;return n-floor(n)},u=x/size,v=z/size,i=floor(u),j=floor(v),f=u-i,g=v-j,a=f*f*(3-2*f),b=g*g*(3-2*g)
 return (h(i,j)*(1-a)+h(i+1,j)*a)*(1-b)+(h(i,j+1)*(1-a)+h(i+1,j+1)*a)*b
}
// Seats that touch form a run. A stair or an empty chair ends it.
export function rows<T extends Person>(people:T[],reach=.80):T[][]{
 const cells=new Map<string,number[]>(),at=(x:number,z:number)=>floor(x)+','+floor(z),next=people.map((_,i)=>i),root=(i:number)=>{while(next[i]!==i)i=next[i]=next[next[i]];return i}
 people.forEach((p,i)=>{const k=at(p.x,p.z),l=cells.get(k);if(l)l.push(i);else cells.set(k,[i])})
 people.forEach((p,i)=>{for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)for(const j of cells.get(at(p.x+a,p.z+b))??[])if(j>i&&abs(people[j].y-p.y)<.14&&hypot(people[j].x-p.x,people[j].z-p.z)<reach)next[root(i)]=root(j)})
 const sets=new Map<number,T[]>();people.forEach((p,i)=>{const k=root(i),l=sets.get(k);if(l)l.push(p);else sets.set(k,[p])})
 return [...sets.values()].map(l=>{
  const s=l.reduce((a,p)=>a+sin(p.yaw),0),c=l.reduce((a,p)=>a+cos(p.yaw),0),n=hypot(s,c)||1
  return l.sort((a,b)=>(b.x-a.x)*c/n-(b.z-a.z)*s/n)
 })
}
type Party={people:Person[],kind:'one'|'two'|'family'|'friends',score:number,tone?:[number,number]}
// Sit or stand, most people come in twos.
function parties(run:Person[],r:()=>number){
 const out:Party[]=[]
 for(let i=0;i<run.length;){
  const u=r(),want=u<.13?1:u<.54?2:u<.70?3:u<.88?4:5+floor(3*r()),people=run.slice(i,i+want);i+=people.length
  const n=people.length;out.push({people,kind:n===1?'one':n===2?'two':n<=5&&r()<.45?'family':'friends',score:0})
 }
 return out
}
function draw(weights:number[],r:number){let sum=0;for(const w of weights)sum+=w;r*=sum;for(let i=0;i<weights.length;i++){r-=weights[i];if(r<=0)return i}return 0}

// `chill` is what rain adds to the clothes of the day.
export function invite(people:Person[],course?:Course,chill=0):Guest[]{
 const cool=min(3,coolness(course)+chill),dress=dressOf(course),sold=attendance(course),out:Guest[]=[],smart=placeOf(course).smart??0
 const lists={seated:guestList(seatedKit,course,chill),standing:guestList(standingKit,course,chill),rail:guestList(railKit,course,chill)},kits={seated:seatedKit,standing:standingKit,rail:railKit},young={seated:childrenOf(seatedKit,course,chill),standing:[] as number[],rail:childrenOf(railKit,course,chill)}
 // Everyone with a flag, a job or a fixed part keeps it, and their place.
 const free=(p:Person)=>p.who===undefined
 for(const p of people)if(!free(p)){const r=rand(place(p));out.push({...p,sheet:p.stand?'standing':'seated',cloth:p.dyed?colourFor(dress,cool,r(),r()):0xcfccc3,mirror:false,tilt:0,packed:0,sky:1})}
 const seated=people.filter(p=>free(p)&&!p.role&&!p.stand),upright=people.filter(p=>free(p)&&!p.role&&p.stand&&!p.watches)
 // The stand as a whole: which way it faces, how long and how high it is.
 const stands=new Map<number,{u0:number,u1:number,y0:number,y1:number}>(),side=(p:Person)=>((round(p.yaw/(PI/2))%4)+4)%4,along=(p:Person)=>side(p)%2?p.z:p.x
 for(const p of seated){const k=side(p),s=stands.get(k)??{u0:1e9,u1:-1e9,y0:1e9,y1:-1e9};s.u0=min(s.u0,along(p));s.u1=max(s.u1,along(p));s.y0=min(s.y0,p.y);s.y1=max(s.y1,p.y);stands.set(k,s)}
 const groups:Party[]=[]
 for(const run of rows(seated))groups.push(...parties(run,rand(place(run[0]))))
 // At a small show nobody fills the stand. They come down to the ring and sit together, and the empty seats are the upper ones.
 const few=max(0,min(1,(.93-sold)/.30))
 // Where the seats have numbers and it is noon they sit all over it, by twos and threes.
 const noon=!!placeOf(course).noon&&sold<.6&&!course?.night&&course?.circuit?.hour!=='evening',pull=noon?.25:1
 for(const g of groups){
  const p=g.people[0],s=stands.get(side(p))!,u=abs(2*(along(p)-s.u0)/max(1,s.u1-s.u0)-1),v=(p.y-s.y0)/max(1,s.y1-s.y0),r=rand(place(p)^91)
  // The middle sells first, then the ends, the very front and the top.
  g.score=1-pull*(.50*u**2.4+.34*v**2.2+.12*(v<.05?1-few:0)+1.5*few*v**1.2)+(.62-.34*few)*(drift(p.x,p.z,7.5)-.5)+(.36-.10*few)*(drift(p.x+31,p.z-17,15)-.5)+(noon?.55:.34-.12*few)*(r()-.5)
 }
 const order=groups.map((g,i)=>({i,s:g.score})).sort((a,b)=>b.s-a.s||a.i-b.i),limit=seated.length*sold;let taken=0
 const stay=new Set<number>();for(const {i} of order){if(taken>=limit)break;taken+=groups[i].people.length;stay.add(i)}
 // Clubs and pony camps take a block in one colour.
 const clubs:{x:number,y:number,z:number,wide:number,deep:number,colour:number,young:boolean}[]=[],r0=rand(40961+(course?.circuit?.site??0)*977)
 for(let k=0,n=round(seated.length/310*(placeOf(course).clubs??1));k<n;k++){const p=seated[floor(r0()*seated.length)];clubs.push({x:p.x,y:p.y,z:p.z,wide:1.5+2.1*r0(),deep:1.2+1.9*r0(),colour:clubColour(course,r0()),young:r0()<.4})}
 const club=(p:Person)=>clubs.find(c=>{const a=side(p)%2,du=(a?p.z-c.z:p.x-c.x)/c.wide,dv=(a?p.x-c.x:p.z-c.z)/c.deep;return du*du+dv*dv<1&&abs(p.y-c.y)<2.2})
 // Nobody sits near their double, in the same row or in the next few.
 const met=new Map<string,Person[]>(),block=(x:number,z:number)=>floor(x/3)+','+floor(z/3)
 const apart=(who:number,p:Person,sheet:string)=>{let d=9;for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)for(const q of met.get(sheet+block(p.x+3*a,p.z+3*b))??[])if(q.who===who)d=min(d,hypot(q.x-p.x,q.z-p.z));return d}
 const double=(who:number,p:Person,sheet:string)=>apart(who,p,sheet)<2.9
 const guest=(p:Person,sheet:'seated'|'standing'|'rail',r:()=>number,child=false):Guest=>{
  // A child whose double is already here stays at home and a grown-up comes.
  const start=r(),kids=child?young[sheet].filter(i=>!double(i,p,sheet)):[];let who=kids.length?kids[floor(start*kids.length)]:draw(lists[sheet],start)
  for(let i=0;i<9&&!kids.length&&double(who,p,sheet);i++)who=draw(lists[sheet],r())
  // In a full stand there are more seats around than bodies. Then the one comes whose double sits furthest away.
  if(!kids.length&&double(who,p,sheet)){const often=max(...lists[sheet])*.3;let far=apart(who,p,sheet);lists[sheet].forEach((w,i)=>{if(w<often)return;const d=apart(i,p,sheet);if(d>far){far=d;who=i}})}
  const kit=kits[sheet][who]??'',shy=r();let cloth=colourFor(dress,cool,shy,r());
  // Pale sleeves run into each other and into the hands. One of them is enough for a few seats.
  if(pale(cloth)){let next=false;for(let a=-1;a<=1&&!next;a++)for(let b=-1;b<=1&&!next;b++)for(const q of met.get('pale'+block(p.x+3*a,p.z+3*b))??[])if(hypot(q.x-p.x,q.z-p.z)<1.75){next=true;break}
   if(next&&shy*5333%1<.62)cloth=dress.most[floor(shy*7919%1*dress.most.length)];else if(warmth[sheet].includes(who))cloth=wool(shy*3571%1,dress,cool)}
  if(pale(cloth)){const k='pale'+block(p.x,p.z),l=met.get(k);if(l)l.push(p);else met.set(k,[p])}
  const key=sheet+block(p.x,p.z),here=met.get(key),me={...p,who};if(here)here.push(me);else met.set(key,[me])
  if(kit.includes('G'))cloth=[0xf0ede6,0xe8e5dd,0xdedbd2,0xc4bda9][floor(4*r())]
  const finer=smart&&sheet==='seated'?dressedUp(who,shy*9176%1/smart):undefined
  return {...p,who,sheet,cloth,...(finer?{figure:finer,weave:0}:{}),mirror:r()<.5,tilt:(r()-.5)*.09,size:stature(r())*(kit.includes('K')?.84+.2*r():1),packed:0,sky:1}
 }
 groups.forEach((g,i)=>{
  if(!stay.has(i))return
  const n=g.people.length,r=rand(place(g.people[0])^5077),w_=rand(place(g.people[0])^70921),mates=n>1&&w_()<(g.kind==='two'?.55:.40)?floor(w_()*(n-1)):-1,studies=w_()<.16,alike=r()<.30?[r(),r()]:undefined,lean=(r()-.5)*.5,adults=g.kind==='family'?max(1,n-1-(n>3?1:0)):n
  g.people.forEach((p,k)=>{
   const c=club(p),q=guest(p,'seated',r,g.kind==='family'&&k>0&&k<=n-adults||!!c?.young&&r()<.4),kit=seatedKit[q.who!]
   if(alike&&!kit.includes('G')&&r()<.6){const same=colourFor(dress,cool,alike[0],alike[1]);if(!pale(same))q.cloth=same}
   if(c&&!kit.includes('F')&&!kit.includes('G')&&r()<(c.young?.8:.46)){const w=.70+.62*w_(),f=(b:number)=>min(255,round((c.colour>>b&255)*w));q.cloth=f(16)<<16|f(8)<<8|f(0)}
   // Knees go where there is room. People who know each other turn and lean in.
   const e=n>1?(k<(n-1)/2?1:k>(n-1)/2?-1:0):0,near=g.kind==='two'?1:.6,s=sin(p.yaw),w=cos(p.yaw),dx=e*.03*near+(r()-.5)*.05,dz=(r()-.5)*.09
   q.x+=w*dx*-1+s*dz;q.z+=-s*dx*-1+w*dz
   q.yaw+=-e*(.10+.26*r())*near*(r()<.6?1:-.2)+(r()-.5)*.24+(g.kind==='friends'?lean*.4:0);q.tilt+=e*.035*near*r()
   if(q.who!<flagged||q.who!>=others){
    // How they have settled. Two of a party talk, some study the start list with their heads together, a few
    // look into their telephones, and nobody sits like the one beside. A child on its feet sees more.
    const u=w_(),v=w_(),chats=k===mates||k===mates+1,first=chats&&!studies?(k===mates||v<.5?3:2):u<.21?0:u<.52?1:u<.86?2:3,next=[floor(4*v),1+floor(2*v),v<.5?0:1,v<.6?2:0][first],side=chats?k===mates?1:-1:e
    q.rest=[first,next===first?(first+1)%3:next]
    q.mirror=mirrored(q.who!,first,side)??mirrored(q.who!,q.rest[1],side)??q.mirror
    // Most follow the horse. Some are a moment behind it, and one in fifteen has come for the company.
    const heed=w_();if(heed<.065)q.follow=.10;else if(heed<.24)q.follow=.45+.4*w_()
    if(kit.includes('K')&&cool<1.9&&!chill&&w_()<.085){q.sheet='rail';q.who=19;q.y+=.45;q.x+=.10*s;q.z+=.10*w;q.stand=true;delete q.rest;q.size=.90+.12*w_()}
    if(studies&&chats){q.tilt+=side*.07;q.yaw-=side*.16}
    // A third have not put their chairs to use: they sit across them, towards their friend or with an elbow over the back,
    // and only the head follows the horse. Row after row with the chest to the ring is a choir.
    const own=rand(place(p)^31337);if(own()<.34)q.yaw+=(side?-side:own()<.5?1:-1)*(.32+.36*own())
   }
   if(q.lawn!==undefined)q.y-=q.stand?.45:seatHigh*q.size
   out.push(q)
  })
 })
 // The boxes are sold out, and nobody there has wandered in from the stand.
 const lunch=!course?.night&&course?.circuit?.hour!=='evening'&&lunching.has(stops[course?.circuit?.site??0]?.place??'')
 for(const p of people)if(p.role&&free(p)){
  // Nobody sits near their double here either, and with so few to choose from the one comes who is furthest from it.
  const r=rand(place(p)^4211),sheet=p.stand?'standing':'seated',from=looks[sheet],alike=(l:typeof from[number])=>{let d=6;for(const q of out)if(q.role&&q.sheet===sheet&&q.who===l.who&&q.figure===l.figure)d=min(d,hypot(q.x-p.x,q.z-p.z));return d}
  let look=from[0],top=-1;for(const l of from){const s=alike(l)*(.55+.45*r())*min(1.25,.62+.25*l.often);if(s>top){top=s;look=l}}
  const who=look.who,q:Guest={...p,who,sheet,...(look.figure?{figure:look.figure,weave:0}:{}),cloth:logeCloth(look,r(),r(),lunch),mirror:r()<.5,tilt:(r()-.5)*.07,size:stature(r()),packed:0,sky:1,follow:r()<.2?.25:.85+.2*r()}
  if(!p.stand){q.rest=settledAt(r());q.mirror=mirrored(who,q.rest[0],r()<.5?1:-1)??q.mirror}
  out.push(q)
 }
 emptySeats.set(out,groups.filter((_,i)=>!stay.has(i)).flatMap(g=>g.people))
 const strolling=(p:Person,r:()=>number,near:'standing'|'rail'='standing')=>guest(p,near,r)
 out.push(...atTheRail(upright,strolling,lists.rail,sold,floorOf(course)))
 // At a board without seats behind it they come for the horse and nobody turns the back to it. Those in front have both arms on it.
 for(const p of people)if(p.watches&&free(p)){
  const r=rand(place(p)^9173),films=r()<.22,q=guest(p,!films&&(p.watches==='leans'?r()<.8:r()<.5)?'rail':'standing',r);if(films)q.films=true;if(q.sheet==='rail'){const arms=leaning.includes(q.who!),free_=leaning.filter(i=>(lists.rail[i]??0)>0&&!double(i,p,'rail'))
   if(p.watches==='leans'&&!arms&&r()<.30&&free_.length)q.who=free_[floor(r()*free_.length)];else if(p.watches!=='leans'&&arms)q.who=[10,17,18][floor(3*r())]}
  if(films||q.who===10||p.watches==='leans')q.follow=.9+.3*r();out.push(q)
 }
 // Stairs are never empty: somebody is late, or fetches coffee.
 out.push(...stairs(seated,r0).map(p=>strolling(p,rand(place(p)))))
 return out
}
// The rail stands .1 m behind the edge of the footing. Whoever leans on it has
// both feet half a metre further back, in the gaps between the flowers.
const lane={foot:.60,bed:6.4},leaning=[0,1,2,3,4,5],leaningPairs=[28,29,31],pairs=[24,25,26,27,30]
export const pairFrom=24
function atTheRail(people:Person[],guest:(p:Person,r:()=>number,near?:'standing'|'rail')=>Guest,weights:number[],sold:number,f:Floor){
 const out:Guest[]=[],used=new Set<string>(),choose=(from:number[],r:()=>number)=>{const w=from.map(i=>weights[i]??0);return w.some(v=>v>0)?from[draw(w,r())]:undefined}
 const side=(p:Person)=>f.outline||p.y>1?-1:abs(p.x)>f.half+2.4&&abs(p.x)<f.half+3.7&&p.z<f.south+.5&&p.z>-f.north-.5?p.x>0?3:1:abs(p.x)>=f.half+.5?-1:p.z>f.south+2.4&&p.z<f.south+3.7?2:p.z<-f.north-2.4&&p.z>-f.north-3.7?0:-1
 for(const run of rows(people,1.06)){
  const r=rand(place(run[0])^313)
  for(const g of parties(run,r)){
   const p=g.people[0],k=side(p),n=g.people.length
   if(k<0){
    // Guests on a deck or among the tents turn to each other, a few to the ring.
    const watch=f.outline&&p.y<1&&inside(f,p.x,p.z)>-7?.14:.6
    for(const [i,q] of g.people.entries()){const o=g.people[(i+1)%n],a=guest(q,r,r()<.45?'rail':'standing');if(leaning.includes(a.who!)&&a.sheet==='rail')a.who=10;if(n>1&&r()<watch&&hypot(o.x-q.x,o.z-q.z)<1.7)a.yaw=atan2(o.x-q.x,o.z-q.z)+(r()-.5)*.8;out.push(a)}
    continue
   }
   const yaw=[0,PI/2,PI,-PI/2][k],s=sin(yaw),c=cos(yaw),{d:edge,mid,half}=sideOf(f,k),end=half-1
   // u runs along the side as village.ts plants it, v away from the ring.
   const u0=g.people.reduce((t,q)=>t+q.x*c-q.z*s,0)/n,bed=floor((u0-mid+end-3)/lane.bed),middle=mid-end+3+lane.bed*(bed+.5),set=(q:Guest,u:number,v:number)=>{q.x=c*u-s*(edge+v);q.z=-s*u-c*(edge+v)},key=k+':'+bed
   if(!used.has(key)&&r()<.72&&abs(middle-mid)<end-3){
    // At the rail, elbow to elbow.
    used.add(key);let u=middle-.31*(n-1)-.15
    for(let i=0;i<n;i++){
     const two=i+1<n&&r()<.38?choose(leaningPairs,r):undefined,who=two??(r()<.78?choose(leaning,r):undefined),q=guest(g.people[i],r,'rail')
     if(who!==undefined)q.who=who;else if(leaning.includes(q.who!))q.who=10
     set(q,u+(two?.24:0),who===undefined?.75+.2*r():lane.foot-.06*r());q.yaw=yaw+(r()-.5)*.35;if(two!==undefined){q.size=1;i++;u+=.46}u+=.56+.16*r();out.push(q)
    }
   }else{
    // Behind them, in a loose ring with a coffee, or alone with a programme.
    const pair=n===2&&r()<.6?choose(pairs,r):undefined,v0=1.45+.55*r()
    if(pair!==undefined){const q=guest(p,r,'rail');q.who=pair;q.size=1;set(q,u0,v0);q.yaw=yaw+(r()-.5)*1.1;out.push(q);continue}
    for(let i=0;i<n;i++){
     const q=guest(g.people[i],r,r()<.7?'rail':'standing'),a=i/n*2*PI+r()*.7,wide=n===1?0:.34+.10*n;if(q.sheet==='rail'&&leaning.includes(q.who!))q.who=choose([6,7,9,10,12,17,18],r)??10
     const u=u0+wide*cos(a)*1.25,v=v0+wide*sin(a)*.8;set(q,u,max(.95,min(2.35,v)));q.yaw=n===1?yaw+(r()-.5)*.8:yaw+(r()<.55?atan2(-cos(a),-sin(a)*-1)*.8:(r()-.5)*.7);out.push(q)
    }
   }
  }
 }
 // The best places fill first: where people stand about, somebody has long
 // since taken the rail in front of them.
 const sides=people.map(p=>({k:side(p),p})).filter(q=>q.k>=0)
 for(let k=0;k<4;k++){
  const yaw=[0,PI/2,PI,-PI/2][k],s=sin(yaw),c=cos(yaw),{d:edge,mid,half}=sideOf(f,k),end=half-1,here=sides.filter(q=>q.k===k).map(q=>q.p.x*c-q.p.z*s)
  if(!here.length)continue
  for(let bed=0;-end+3+lane.bed*(bed+.5)<end-3;bed++){
   const middle=mid-end+3+lane.bed*(bed+.5),r=rand(k*7919+bed*131+5);if(used.has(k+':'+bed)||!here.some(u=>abs(u-middle)<4.2)||r()>.80*sold+.12)continue
   let u=middle-.95+.5*r();for(let n=2+floor(2.4*r());n>0;n--){
    const two=n>1&&r()<.4?choose(leaningPairs,r):undefined,who=two??choose(leaning,r);if(who===undefined)break
    const q=guest({x:c*u-s*edge,y:here.length?sides.find(q=>q.k===k)!.p.y:0,z:-s*u-c*edge,yaw,size:.95+.1*r(),phase:r()*6.283,shade:.92,stand:true},r,'rail');q.who=who
    if(two!==undefined){u+=.24;q.size=1}q.x=c*u-s*(edge+lane.foot-.06*r());q.z=-s*u-c*(edge+lane.foot-.06*r());q.yaw=yaw+(r()-.5)*.35;u+=.56+.18*r()+(two!==undefined?.46:0);if(two!==undefined)n--;out.push(q)
   }
  }
 }
 return out
}
// A gap of a stair's width between two runs of the same row.
function stairs(seated:Person[],r:()=>number){
 const out:Person[]=[],runs=rows(seated).filter(l=>l.length>3),ends=new Map<string,{p:Person,first:boolean}[]>()
 for(const l of runs)for(const [p,first] of [[l[0],true],[l[l.length-1],false]] as const){const k=round(p.y*8)+','+(((round(p.yaw/(PI/2))%4)+4)%4),a=ends.get(k);if(a)a.push({p,first});else ends.set(k,[{p,first}])}
 for(const list of ends.values())for(const a of list)for(const b of list){
  const d=hypot(a.p.x-b.p.x,a.p.z-b.p.z);if(!a.first||b.first||d<1.65||d>2.25)continue
  if(r()<.055){const up=r()<.5,yaw=a.p.yaw;out.push({x:(a.p.x+b.p.x)/2+(r()-.5)*.2,y:a.p.y+.02,z:(a.p.z+b.p.z)/2+(r()-.5)*.2,yaw:up?yaw+PI*(.85+.3*r()):yaw+(r()-.5)*.6,size:1,phase:r()*6.283,shade:.9*(a.p.shade+b.p.shade)/2,stand:true,follow:.25})}
 }
 return out
}
// How much of the light from the side is taken by the people around.
export function crush(list:Guest[]){
 const cells=new Map<string,Guest[]>(),at=(x:number,z:number)=>floor(x)+','+floor(z)
 for(const p of list){const k=at(p.x,p.z),l=cells.get(k);if(l)l.push(p);else cells.set(k,[p])}
 for(const p of list){
  let front=0,beside=0,hidden=false;const s=sin(p.yaw),c=cos(p.yaw)
  for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)for(const q of cells.get(at(p.x+a,p.z+b))??[]){
   if(q===p)continue;const dx=q.x-p.x,dz=q.z-p.z,f=dx*s+dz*c,l=abs(dx*c-dz*s),dy=q.y-p.y
   if(f>.35&&f<1.35&&l<.75&&dy<.1&&dy>-.75){front+=1-l*.8;if(p.sheet==='seated'&&dy<-.1)hidden=true}else if(abs(f)<=.35&&l<.95&&abs(dy)<.2)beside+=1
  }
  p.behind=hidden;p.packed=min(1,.52*min(1,front)+.24*min(2,beside))
 }
}
