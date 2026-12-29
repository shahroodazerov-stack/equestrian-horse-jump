// The public of a cross-country course. Nobody has a seat: people come in twos
// and in families, stand behind the rope where a fence can be seen, bring a dog,
// a rug, a chair, a shooting stick, and stroll on to the next one. They follow
// from the fences and the track alone, so every course has them.
import type {Course,Gate} from '../../content/courses'
import {riverOf} from '../../content/country'
import {fordsOf,wayIn} from '../../content/courses'
import {ropeOffset} from '../banks'
import {heightOn} from '../wild-relief'
import {rand} from '../mesh'
import {step} from '../show/plan'
import {beside,friends,pullUp} from '../show/finish/pull-up'
import type {Person} from '../crowd'
import type {Guest} from './crowd-parties'
import {stature} from './crowd-bodies'
import {dry,firm,type Solid} from './crowd-ground'
import {flagged,others as larger} from './crowd-rest'
import {colourFor,coolness,dressOf,guestList,pale,railKit,seatedKit,standingKit,wool,warmth} from './crowd-wardrobe'
import {twoSteps} from './crowd-walk'

const {sin,cos,atan2,hypot,floor,min,max,abs,round,PI,sqrt}=Math
export type Thing={kind:'chair'|'stick'|'bale'|'rug'|'dog'|'sits'|'terrier'|'pram'|'board',x:number,y:number,z:number,yaw:number,colour:number,size:number,
 // Where the hand is that holds the lead.
 hand?:[number,number,number]}
export type Field={people:Guest[],things:Thing[],walkers:Guest[]}

// The fences everybody wants to have seen: the water, the last one, and what the course is known
// for, which its own line in content/country.ts names.
const known:Record<string,number[]>={autumn:[13],alps:[14],jungle:[13],shore:[8],blossom:[4],lavender:[13],heather:[13],bluegrass:[14]}
// Everybody wants to see him go. From the box to the third fence they stand as deep as at the water, and
// that is what a rider remembers of a great event: a lane of people, and then the park.
export const opening=3
// After that one fence is full and the next nearly empty: people stand where they see two at once, near the way in,
// or where somebody has just fallen, and never the same number everywhere.
const drawOf=(q:number)=>q<.30?30+60*q:q<.60?72+110*(q-.30):138+80*(q-.60)
export const fences=(c:Course)=>c.g.filter(g=>g.k&&!g.alt&&g.num>0)
export function famous(c:Course,g:Gate){return fordsOf(c).includes(g.num)||g.num===fences(c).at(-1)!.num||!!known[c.land??'']?.includes(g.num)}
// Metres before the fence (z) and to the side of it (x), as seen from the track.
export const across=(g:Gate,x:number,v:number):[number,number]=>{const a=x-g.p[0],b=v-g.p[1];return [a*g.d[1]-b*g.d[0],-(a*g.d[0]+b*g.d[1])]}
// Where a horse takes off, lands or runs out. The rope says how wide that is.
export const kept={before:30,behind:24}
export function onTheLine(c:Course,x:number,v:number){return c.g.some(g=>{const [a,z]=across(g,x,v);return z<kept.before&&z>-kept.behind&&abs(a)<(g.k?ropeOffset(c,g)+.3:6.5)})}
// Distance to the track. The points lie closer together than people stand.
export function track(c:Course){
 const cells=new Map<string,number[]>(),S=12,key=(x:number,v:number)=>floor(x/S)+','+floor(v/S);const route=[...c.route,...wayIn(c)];route.forEach((p,i)=>{const k=key(p[0],p[1]),l=cells.get(k);if(l)l.push(i);else cells.set(k,[i])})
 return (x:number,v:number)=>{let d=99;for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)for(const i of cells.get(key(x+a*S,v+b*S))??[])d=min(d,hypot(route[i][0]-x,route[i][1]-v));return d}
}
// Where somebody may stand as far as the horses are concerned.
export const offTheTrack=(c:Course)=>{const near=track(c);return (x:number,z:number)=>near(x,-z)>=6&&!onTheLine(c,x,-z)}
// Nobody leans on a rope, and suits and robes stay in town.
// Folding chairs come in the colours of the shop.
const canvas=[0x27432f,0x26324a,0x9a2f2b,0x3a3c3f,0x23579b,0x1f7f86,0x9a2f2b,0x2c2e33,0x5a3f86,0xb9b4a6]
const strollers=new Set([6,7,8,9,10,11,12,13,14,15,16,17,18,19,20]),kids={rail:[19],seated:[8,9,26]},couples=[24,25,26,27,30]
type Spot={x:number,v:number,yaw:number}

export function fieldPeople(c:Course,others:readonly Person[]=[],low=false,solid?:Solid):Field{
 const people:Guest[]=[],things:Thing[]=[],walkers:Guest[]=[],near=track(c),dress=dressOf(c),cool=coolness(c),cells=new Map<string,{x:number,z:number,r:number,who:number}[]>(),cell=(x:number,z:number)=>floor(x/2)+','+floor(z/2)
 const claim=(x:number,z:number,r:number,who=-1)=>{const k=cell(x,z),l=cells.get(k);if(l)l.push({x,z,r,who});else cells.set(k,[{x,z,r,who}])}
 const about=(x:number,z:number,reach:number)=>{const out:{x:number,z:number,r:number,who:number}[]=[],n=Math.ceil(reach/2);for(let a=-n;a<=n;a++)for(let b=-n;b<=n;b++)out.push(...cells.get(cell(x+2*a,z+2*b))??[]);return out}
 for(const p of others)claim(p.x,p.z,p.stand?.45:1.5)
 // Tents of the officials (dressing.ts) and the tops of the banks keep their room.
 const ground=(x:number,v:number)=>heightOn(c,x,v)
 const free=(x:number,v:number,r=.3)=>{
  if(near(x,v)<6.2||onTheLine(c,x,v)||!firm(c,x,v)||solid?.(x,-v,r))return false
  return about(x,-v,2).every(o=>hypot(o.x-x,o.z+v)>o.r+r-.12)
 }
 const weigh=(kit:string[],may:(i:number)=>boolean)=>guestList(kit,c).map((w,i)=>may(i)&&!kit[i].match(/[GK]/)?w*(kit[i].includes('F')?0:1):0)
 const shore=!!riverOf(c)?.l.strand
 const lists={rail:weigh(railKit,i=>strollers.has(i)),standing:weigh(standingKit,i=>i<14),seated:weigh(seatedKit,i=>i<flagged||i>=larger)},kitOf={rail:railKit,standing:standingKit,seated:seatedKit}
 const draw=(w:number[],r:number)=>{let s=0;for(const v of w)s+=v;r*=s;for(let i=0;i<w.length;i++){r-=w[i];if(r<=0)return i}return 0}
 const add=(at:Spot,sheet:'rail'|'standing'|'seated',r:()=>number,more:Partial<Guest>={}):Guest=>{
  const base={rail:0,standing:100,seated:200}[sheet];let who=more.who??draw(lists[sheet],r())
  // Nobody stands near their double.
  if(more.who===undefined){const here=new Set(about(at.x,-at.v,5).map(o=>o.who));for(let i=0;i<12&&here.has(base+who);i++)who=draw(lists[sheet],r())}
  const kit=kitOf[sheet][who]??'';let cloth=colourFor(dress,cool,r(),r());if(pale(cloth)&&(warmth[sheet].includes(who)&&cool>1||r()<(cool>1.5?.5:.15)))cloth=wool(r())
  const child=kit.includes('K'),g:Guest={x:at.x,y:ground(at.x,at.v),z:-at.v,yaw:at.yaw,phase:r()*6.283,shade:1,stand:sheet!=='seated',sheet,cloth,mirror:r()<.5,tilt:(r()-.5)*.09,
   // Broad and slight, tall and short: more of it than among those who sit in rows.
   size:stature(r())*(child?.80+.24*r():1),packed:0,sky:1,...more,who}
  people.push(g);claim(at.x,-at.v,sheet==='seated'?.42:.30,base+who);return g
 }
 const put=(kind:Thing['kind'],x:number,v:number,yaw:number,colour:number,size=1,hand?:[number,number,number])=>{if(firm(c,x,v))things.push({kind,x,y:ground(x,v),z:-v,yaw,colour,size,hand})}
 // No more than a camera could count, wherever it looks.
 let prams=0
 // A company around one place. `see` is where they look, `back` the way out from the rope.
 const company=(x:number,v:number,see:(x:number,v:number)=>number,back:[number,number],r:()=>number,{row=0,strolls=false,front=false}={}):number=>{
  const u=r(),before=people.length,along:[number,number]=[-back[1],back[0]],yaw=see(x,v)
  const at=(a:number,b:number):[number,number]=>[x+along[0]*a+back[0]*b,v+along[1]*a+back[1]*b]
  const person=(a:number,b:number,turn=0,more:Partial<Guest>={},sheet?:'rail'|'standing')=>{const [px,pv]=at(a,b);if(!free(px,pv))return;return add({x:px,v:pv,yaw:see(px,pv)+turn+(r()-.5)*.34},sheet??(r()<.62?'rail':'standing'),r,more)}
  const dog=(p:Guest|undefined)=>{
   if(!p)return;const q=r(),kind=q<.42?'dog':q<.72?'sits':'terrier',s=r()<.5?-1:1,a=p.yaw+s*(1.0+.5*r()),d=.62+.3*r(),dx=p.x+sin(a)*d,dv=-(p.z+cos(a)*d);if(!free(dx,dv,.2))return
   claim(dx,-dv,.35);const coats=kind==='terrier'?[0xb9ad98,0x6d4a2c,0x2a2320]:[0x16130f,0xa98452,0x3b2416,0x8c4f26,0x2a2622]
   put(kind,dx,dv,p.yaw+(r()-.5)*1.5,coats[floor(r()*coats.length)],.9+.2*r(),[p.x+sin(p.yaw-s*-1.35)*.30*p.size,p.y+.86*p.size,p.z+cos(p.yaw-s*-1.35)*.30*p.size])
  }
  const sit=(a:number,b:number,on:'chair'|'stick'|'bale',more:Partial<Guest>={})=>{const [px,pv]=at(a,b);if(!free(px,pv,.4))return;const p=add({x:px,v:pv,yaw:see(px,pv)+(r()-.5)*.2},'seated',r,more);p.shade=1;if(on!=='bale')put(on,px,pv,p.yaw,on==='chair'?canvas[floor(canvas.length*r())]:0x5a3b22);return p}
  if(front&&!row&&u<.36){
   // Right behind the rope sit those who came early and carried a chair across the park, two to four side by side.
   // Whoever stands behind them sees over their heads.
   const n=2+floor(2.7*r()),wide=.78;for(let i=0;i<n;i++){const a=(i-(n-1)/2)*wide+.08*(r()-.5);if(r()<.86)sit(a,.05+.16*r(),'chair');else person(a,.1,0,{who:kids.rail[0]},'rail')}
   if(r()<.20)dog(person((n+1)/2*wide,.15))
   return people.length-before
  }
  if(row>=2&&u<(row>2?.62:.22)){
   // On the grass behind: a rug, a basket, two low chairs, somebody on their feet beside it.
   const [rx,rv]=at(0,.6);if(free(rx,rv,.9)){put('rug',rx,rv,yaw+(r()-.5)*.6,[0x4a2a22,0x2a3440,0x34402f,0x6b5d43][floor(4*r())]);claim(rx,-rv,.95);const n=r();sit(-1.35,.5,'chair');if(n<.7)sit(1.4,.7,'chair');person(.2,-1.05,(r()-.5)*.8);if(n<.55)person(.75,-.95,.2,{who:kids.rail[0]},'rail');const [px,pv]=at(-2.4,1.1);if(r()<.17&&free(px,pv,.4)&&prams++<18){put('pram',px,pv,yaw+PI/2+(r()-.5)*.8,0);claim(px,-pv,.6)}}
  }else if(!row&&u<.028){
   // A bale of straw that somebody has left at the rope.
   const [bx,bv]=at(0,.28);if(free(bx,bv,.7)){put('bale',bx,bv,yaw,0xb59a5a);sit(-.33,.22,'bale');sit(.34,.22,'bale')}
  }else if(u<.065&&row<2){sit(0,.1,'stick');if(r()<.6)person(.72,.1)}
  else if(u<.115){
   // A child sits on the shoulders and sees better than anybody.
   const p=person(0,0,0,{who:[12,17,10][floor(3*r())],size:1.02+.05*r()},'rail');if(p){const k=add({x:p.x-sin(p.yaw)*.03,v:-(p.z-cos(p.yaw)*.03),yaw:p.yaw},'seated',r,{who:kids.seated[cool>1.7&&r()<.5?2:floor(2*r())],size:.60+.05*r()});k.y=p.y+1.50*p.size-.47*k.size;k.phase=p.phase;k.follow=0;person(.62,.05,-.2)}
  }else if(u<.24)person(0,0)
  else if(u<.33){const q=couples[floor(r()*couples.length)];person(0,0,(r()-.5)*.3,{who:q,size:1},'rail')}
  else if(u<.62){
   // Two who came together. Half of them turn a little to each other.
   const t=r()<.5?.35+.4*r():0,a=person(-.31,0,t);person(.32,.06*r(),-t);if(r()<(strolls?.34:.12))dog(a)
  }else if(u<.80){
   // A family: the children in front, one in a pushchair now and then.
   const a=person(-.36,.22),b=person(.40,.25,-.2);person(.02,-.10,0,{who:kids.rail[0]},'rail');if(r()<.08){const [px,pv]=at(1.35,.3);if(free(px,pv,.4)&&prams++<18){put('pram',px,pv,yaw+PI/2+(r()-.5)*.9,0);claim(px,-pv,.6)}}else if(r()<(strolls?.4:.16))dog(b??a)
  }else{
   // Friends in a loose ring, who watch when there is something to watch.
   const n=3+floor(2.6*r()),turn=r()*6.28,wide=.36+.07*n;for(let i=0;i<n;i++){const a=turn+i/n*2*PI+.4*r();person(wide*cos(a)*1.15,.25+wide*sin(a)*.7,r()<.4?(r()-.5)*2.2:0)}
  }
  return people.length-before
 }
 for(const g of fences(c)){
  const rope=ropeOffset(c,g),river=fordsOf(c).includes(g.num),r=rand(g.num*7717+g.part*389+31),loved=famous(c,g)||!!c.land&&g.num<=opening,want=(famous(c,g)?225+50*r():loved?205+45*r():c.land?drawOf((g.num*.618034+c.g.length*.37)%1):100+34*r())*(g.part?.45:1)*(low?.42:1),wings=c.land&&!river,plan:{side:number,z:number,out:number,row:number,score:number}[]=[]
  // Most of them stand where he takes off and where he lands, one side is always fuller than the other.
  const better=r()<.5?-1:1
  // At those everybody wants to have seen they stand in twice as many rows.
  for(const side of [-1,1])for(let row=0;row<(loved?7:4);row++)for(const way of [1,-1]){
   const from=way>0?wings?4.6:1.2:wings?-6.2:-1.6,end=way>0?26:-23
   for(let z=from+way*r()*1.6;way>0?z<end:z>end;z+=way*((loved?1.05+1.4*r()*r():1.25+1.6*r()*r())+row*(loved?.35:.5)))plan.push({side,z,row,out:rope+.62+row*.86+.34*r()+(row===3&&!loved?1.3:0),score:(loved?row*.34:row<3?row*.62:1.1)+abs(z-(way>0?8:-9))/7.5+(side===better?0:.55)+1.5*r()})
  }
  plan.sort((a,b)=>a.score-b.score);let count=0
  // On a beach they stand where the sand stays dry, all rows together and as far away as that asks for.
  const back=(side:number,z:number)=>{if(!shore)return 0;for(let k=0;k<20;k+=.5){const a=side*(rope+.62+k);if(dry(c,g.p[0]+a*g.d[1]-z*g.d[0],g.p[1]-a*g.d[0]-z*g.d[1]))return k}return 0}
  for(const p of plan){
   if(count>=want)break
   p.out+=back(p.side,p.z)
   const x=g.p[0]+p.side*p.out*g.d[1]-p.z*g.d[0],v=g.p[1]-p.side*p.out*g.d[0]-p.z*g.d[1]
   // At a tent of the officials there is no view.
   if((c.land?[17,24,-24,-30]:[-11]).some(z=>abs(p.z-z)<3.6)&&p.out>8.4&&(c.land?river||g.num===2:true))continue
   // Everybody looks at the fence, and those beside it along the way he comes.
   const see=(px:number,pv:number)=>{const [a,z]=across(g,px,pv),ahead=z>0?z*.42:z*.55,tx=g.p[0]-ahead*g.d[0],tv=g.p[1]-ahead*g.d[1];return atan2(tx-px,-(tv-pv))+(a>0?.12:-.12)*(z>0?1:-1)}
   count+=company(x,v,see,[p.side*g.d[1],-p.side*g.d[0]],r,{row:p.row,front:loved})
  }
  // Without a landscape nobody has put a judge there yet: a chair, a list on a board, and a steward with a whistle.
  if(!c.land&&!g.part)for(const z of [7.5,10.5,-8.5]){
   const side=g.num%2?1:-1,x=g.p[0]+side*(rope+1.6)*g.d[1]-z*g.d[0],v=g.p[1]-side*(rope+1.6)*g.d[0]-z*g.d[1],yaw=atan2(g.p[0]-x,-(g.p[1]-v));if(!free(x,v,.1))continue
   add({x,v,yaw},'seated',r,{who:[10,14,18,19][g.num%4]});put('chair',x,v,yaw,0x26324a);put('board',x,v,yaw,0);const a=yaw+1.5;if(free(x+sin(a)*.95,v-cos(a)*.95))add({x:x+sin(a)*.95,v:v-cos(a)*.95,yaw},'standing',r,{who:24+g.num%3,cloth:0xcfccc3});break
  }
 }
 // The start: on both sides of the box, and along the way from there to where the public of the first fence begins.
 if(c.land&&fences(c)[0]){
  const r=rand(4409),R=c.route,first=fences(c)[0],[sx,sv]=c.spawn,fx=sin(c.yaw),fv=cos(c.yaw),plan:{x:number,v:number,back:[number,number],row:number,score:number}[]=[]
  let i=0;for(let k=1,d=1e9;k<R.length;k++){const q=hypot(R[k][0]-sx,R[k][1]-sv);if(q<d){d=q;i=k}}
  for(const side of [-1,1])for(let row=0;row<4;row++)for(let b=-5.5+1.5*r();b<9;b+=1.25+1.3*r()*r()+row*.4){const a=side*(6.95+row*.86+.3*r());plan.push({x:sx+fx*b+fv*a,v:sv+fv*b-fx*a,back:[side*fv,-side*fx],row,score:row*.5+abs(b-3)/9+r()})}
  for(let gone=9,next=9;i<R.length-6&&hypot(R[i][0]-first.p[0],R[i][1]-first.p[1])>27&&gone<120;i++){
   gone+=hypot(R[i+1][0]-R[i][0],R[i+1][1]-R[i][1]);if(gone<next)continue
   next=gone+1.4+1.2*r();const dx=R[i+5][0]-R[i][0],dv=R[i+5][1]-R[i][1],l=hypot(dx,dv)||1
   for(const side of [-1,1])for(let row=0;row<3;row++){const out=6.7+row*.88+.4*r();if(r()<.86-.16*row)plan.push({x:R[i][0]+side*out*dv/l,v:R[i][1]-side*out*dx/l,back:[side*dv/l,-side*dx/l],row,score:row*.7+gone/38+.9*r()})}
  }
  plan.sort((a,b)=>a.score-b.score);let count=0
  for(const p of plan){
   if(count>=(low?70:230))break
   // Whoever stands beside the box looks into it, and the others look back along the way.
   count+=company(p.x,p.v,(px,pv)=>atan2(sx+2*fx-px,-(sv+2*fv-pv)),p.back,r,{row:p.row&&1,front:true})
  }
 }
 // And behind the finish, on both sides of the way on which he comes back to a walk: whoever has
 // seen the last fence and wants to clap for him, and those to whom he belongs.
 const end=c.g.at(-1);if(c.land&&end&&!end.k){
  const height=(x:number,v:number)=>ground(x,v),way=pullUp(c,end.p[0],end.p[1],atan2(end.d[0],end.d[1]),{height,near}),r=rand(6607),plan:{i:number,side:number,row:number,score:number}[]=[]
  for(const side of [-1,1])for(let row=0;row<3;row++)for(let m=5+3*r();m<34;m+=1.5+1.7*r()*r()+row*.6)plan.push({i:round(m/step),side,row,score:row*.6+abs(m-16)/14+1.3*r()})
  plan.sort((a,b)=>a.score-b.score);let count=0
  for(const p of plan){
   if(count>=(low?14:38))break
   const [x0,v0]=way[p.i],[x1,v1]=way[p.i+2],l=hypot(x1-x0,v1-v0)||1,a:[number,number]=[p.side*(v1-v0)/l,-p.side*(x1-x0)/l],out=6.7+p.row*.9+.4*r(),x=x0+a[0]*out,v=v0+a[1]*out
   if(way.some(q=>hypot(q[0]-x,q[1]-v)<6.4))continue
   // They look towards the line, from which he comes.
   count+=company(x,v,(px,pv)=>atan2(end.p[0]+.35*(x0-end.p[0])-px,-(end.p[1]+.35*(v0-end.p[1])-pv)),a,r,{row:p.row&&1})
  }
  // Two of his own stand further on. Once he is past them they come in from the side and go along
  // with him, to where he falls into a walk.
  const from=round(friends.from/step),to=min(way.length-3,round(friends.to/step))
  // On the side from which the way bends away, so that he does not ride onto them.
  const bend=(way[to][0]-way[from][0])*(way[from+4][1]-way[from][1])-(way[to][1]-way[from][1])*(way[from+4][0]-way[from][0]),side=(bend>0?[-1,1]:[1,-1]).find(q=>[from,to].every(i=>free(...beside(way,i,q,friends.out),.5)))
  if(!low&&side)for(const j of [0,1]){
   const at=(k:number)=>beside(way,from-2*j+(to-from)*k,side,friends.out+.5*j-(friends.out-friends.near-.3*j)*k),long=hypot(at(1)[0]-at(0)[0],at(1)[1]-at(0)[1]),pace=2.25,[x,v]=at(0)
   const g:Guest={x,y:0,z:-v,yaw:0,phase:1.1+2.3*j,shade:1,stand:true,who:draw(lists.rail,.2+.5*j),sheet:'rail',cloth:colourFor(dress,cool,.3+.4*j,r()),mirror:!!j,tilt:0,size:1+.04*j,packed:0,sky:1,job:'walks',step:0,going:0}
   g.walk=(now,home=Infinity)=>{
    // Off slowly, and the last step is a short one.
    const t=max(0,now-home-3.1-.35*j),end_=long/pace+.7,gone=t<.7?pace*t*t/1.4:t<end_-.7?pace*(t-.35):min(long,long-pace*max(0,end_-t)**2/1.4),k=min(1,gone/long),[x,v]=at(k),[ax,av]=at(max(0,k-.04)),[bx,bv]=at(min(1,k+.04))
    g.x=x;g.z=-v;g.y=ground(x,v);g.going=max(0,min(1,t/.5,(end_-t)/.5));g.brisk=true;g.step=gone/(twoSteps(g.phase,true)*g.size)*2*PI+g.phase
    // Standing they look at him: back along the way, and at the end across to his shoulder.
    const waits=atan2(way[from-24][0]-x,-(way[from-24][1]-v)),goes=atan2(bx-ax,-(bv-av)),done=atan2(way[to][0]-x,-(way[to][1]-v)),turn=(a:number,b:number,q:number)=>{const e=max(0,min(1,q));return a+atan2(sin(b-a),cos(b-a))*e*e*(3-2*e)}
    g.yaw=turn(turn(waits,goes,t/.6),done,(t-end_+.4)/.7)
   };g.walk(0);walkers.push(g)
  }
 }
 // Some walk on to the next fence, along the rope or against the stream. They set out so that
 // the horse overtakes them on their way: place and step follow from the time alone.
 const r=rand(90001),R=c.route;let gone=0,next=14
 if(!low){
  const far=new Float64Array(R.length);for(let i=1;i<R.length;i++)far[i]=far[i-1]+hypot(R[i][0]-R[i-1][0],R[i][1]-R[i-1][1])
  const pace=far[R.length-1]/c.limit,list=fences(c),idx=(g:Gate)=>{let b=0,d=1e9;for(let i=0;i<R.length;i++){const q=hypot(R[i][0]-g.p[0],R[i][1]-g.p[1]);if(q<d){d=q;b=i}}return b}
  for(let k=0;k+1<list.length;k++)for(let party=0;party<2;party++){
   const i0=idx(list[k]),i1=idx(list[k+1]);if(far[i1]-far[i0]<75||r()<.12)continue
   const side=party?-1:1,out=7.5+1.1*r();let run:number[][]=[],best:number[][]=[]
   for(let i=i0+3,last=-9;i<i1-3;i++){
    if(far[i]-last<.9)continue;last=far[i];const dx=R[i+3][0]-R[i-3][0],dv=R[i+3][1]-R[i-3][1],l=hypot(dx,dv)||1,x=R[i][0]+side*out*dv/l,v=R[i][1]-side*out*dx/l
    // The corner of a fence's place fits between two steps, so the way between them is looked at too.
    const ox=.45*dv/l,ov=-.45*dx/l,p=run.at(-1),clear=!p||[.25,.5,.75].every(f=>[-1.1,0,1.1].every(o=>!onTheLine(c,x+(p[0]-x)*f+o*ox,v+(p[1]-v)*f+o*ov)))
    if(clear&&free(x,v,.75)&&free(x+ox,v+ov)&&free(x-ox,v-ov)){run.push([x,v,far[i]]);if(run.length>best.length){best=run}}else run=[]
   }
   if(best.length<34)continue
   // As far as they get in a minute and a half.
   const most=Math.min(best.length,95),from=floor((best.length-most)*r()),line=best.slice(from,from+most);if(r()<.28)line.reverse()
   const S=[0];for(let i=1;i<line.length;i++)S.push(S[i-1]+hypot(line[i][0]-line[i-1][0],line[i][1]-line[i-1][1]))
   for(const [x,v] of line)claim(x,-v,.62)
   const L=S.at(-1)!,speed=1.05+.28*r(),meets=(line[0][2]+line.at(-1)![2])/2/pace+4*(r()-.5),n=r()<.2?1:r()<.72?2:3,soft=.8
   for(let j=0;j<n;j++){
    const lag=j===2?.95:.12*j,off=n===1?0:j===2?.1:j?.36:-.36,who=draw(lists.rail,r()),g:Guest={x:line[0][0],y:0,z:-line[0][1],yaw:0,phase:r()*6.283,shade:1,stand:true,who,sheet:'rail',cloth:colourFor(dress,cool,.2+.8*r(),r()),mirror:r()<.5,tilt:0,size:.93+.13*r(),packed:0,sky:1,job:'walks',step:0,going:0}
    g.walk=now=>{
     const q=(now-meets)*speed+L/2-lag,u=q<-soft?0:q<soft?(q+soft)**2/(4*soft):q>L+soft?L:q>L-soft?L-(L+soft-q)**2/(4*soft):q,w=max(0,min(1,q<L/2?(q+soft)/(2*soft):(L+soft-q)/(2*soft)))
     let i=Math.min(line.length-2,max(0,floor(u/L*(line.length-1))));while(i>0&&S[i]>u)i--;while(i<line.length-2&&S[i+1]<u)i++
     const f=(u-S[i])/(S[i+1]-S[i]||1),a=line[max(0,i-2)],b=line[Math.min(line.length-1,i+3)],dx=b[0]-a[0],dv=b[1]-a[1],l=hypot(dx,dv)||1,x=line[i][0]+(line[i+1][0]-line[i][0])*f+off*dv/l,v=line[i][1]+(line[i+1][1]-line[i][1])*f-off*dx/l
     g.x=x;g.z=-v;g.y=ground(x,v);const on=atan2(dx,-dv),way=line[0][2]<line.at(-1)![2]?-1:1,look=way*side*1.35*(1-w)*(1-w);g.yaw=on-look;g.going=w;g.step=u/(twoSteps(g.phase)*g.size)*2*PI+g.phase
    };g.walk(0);walkers.push(g)
   }
  }
 }
 // On the way from one to the next: thin, on either side, and with more dogs.
 // Up to the third fence they stand closer: whoever has seen the first runs to the second.
 const third=fences(c).find(g=>g.num===opening);let lane=0;if(third)for(let i=0,d=1e9;i<R.length;i++){const q=hypot(R[i][0]-third.p[0],R[i][1]-third.p[1]);if(q<d){d=q;lane=i}}
 for(let i=6;i<R.length-6;i++){
  gone+=hypot(R[i][0]-R[i-1][0],R[i][1]-R[i-1][1]);if(gone<next)continue
  gone=0;next=c.land&&i<lane?(low?12:3.5)+6*r():(low?26:8)+14*r()
  const dx=R[i+5][0]-R[i-5][0],dv=R[i+5][1]-R[i-5][1],l=hypot(dx,dv)||1,side=r()<.5?-1:1,back:[number,number]=[side*dv/l,-side*dx/l],out=7.1+2.6*r()*r(),x=R[i][0]+back[0]*out,v=R[i][1]+back[1]*out
  if(c.g.some(g=>hypot(g.p[0]-x,g.p[1]-v)<27))continue
  const strolls=r()<.2,on=atan2(dx,-dv)+(r()<.7?0:PI)
  // Half of them are on their way, the others have stopped because he comes.
  company(x,v,(px,pv)=>strolls?on:atan2(-back[0],back[1])-side*.45*(r()<.5?1:.4),back,r,{strolls:true})
 }
 return {people,things,walkers}
}
