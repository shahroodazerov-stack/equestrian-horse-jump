// People with a job at the ring: the groom and the vet at the gate, two of the crew
// on low stools beside a fence, photographers on one knee, the course builder with
// folded arms. They are always figures, in the same draw as the nearest guests, and
// what they have with them is one mesh. A professional does not clap at everything:
// each trade answers the ride in its own way, all of it from the ride at one tick.
import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {wayIn,type Course} from '../../content/courses'
import {stops} from '../../content/circuit'
import {floorAt,floorOf,inside,roomAt} from '../../content/small'
import {cast,type Person} from '../crowd'
import {peopleAtHome} from '../home/people'
import {entryOf} from '../arena/entry'
import type {Bearing,Nature} from './crowd-acting'
import {sitsUp,stakeOf,type Mood} from './crowd-mood'
import type {Guest} from './crowd-parties'
import {staysHere} from '../venue/one-ring'
import {feels,type Star} from './cast'
import {atGate,ownersPlace} from './cast-gate'
import {crewPosts,starsAt,uniform} from './crowd-lane'
import type {Left} from './crowd-ways'

const {abs,atan2,cos,floor,hypot,max,min,round,sin,PI}=Math
const clip=(x:number)=>x<=0?0:x>=1?1:x,ease=(x:number)=>{const k=clip(x);return k*k*(3-2*k)},swell=(t:number,end:number,rise:number,fall:number)=>t<=0||t>=end?0:ease(t/rise)*ease((end-t)/fall)
export type Job='trainer'|'groom'|'vet'|'builder'|'crew'|'hand'|'press'|'kneels'|'steward'|'lane'|'waits'|Star
type Disc={x:number,z:number,r:number}
// Ground where somebody may stay during a ride: off the way of the horses, off the
// take-off and the landing of every fence, clear of what stands in the ring.
export function freeGround(c:Course,things:readonly Disc[]=[]){
 const line=(x:number,z:number,a:readonly number[],b:readonly number[])=>{const dx=b[0]-a[0],dz=-b[1]+a[1],t=clip(((x-a[0])*dx+(z+a[1])*dz)/(dx*dx+dz*dz||1));return hypot(x-a[0]-t*dx,z+a[1]-t*dz)}
 const f=floorOf(c),route=[...wayIn(c),...c.route]
 return (x:number,z:number,room=.45)=>{
  if(abs(x)>f.half-.4||z>f.south-.6||z<.6-f.north||f.outline&&roomAt(f,x,z)<1.4)return -1
  let way=99;for(let i=1;i<route.length;i++)way=min(way,line(x,z,route[i-1],route[i]))
  for(const g of c.g){
   const dx=x-g.p[0],dv=-z-g.p[1],along=dx*g.d[0]+dv*g.d[1],across=abs(dx*g.d[1]-dv*g.d[0])
   if(across<g.w/2+1.35&&along>-12&&along<(g.l??0)+12)return -1
  }
  for(const o of things)if(hypot(o.x-x,o.z-z)<o.r+room)return -1
  return way
 }
}
const worker=(x:number,z:number,yaw:number,job:Job,figure:string,who:number,phase:number,more:Partial<Guest>={}):Guest=>({x,y:0,z,yaw,size:1,phase,shade:1,stand:true,who,follow:1.15,sheet:'standing',cloth:0xcfccc3,mirror:false,tilt:0,packed:0,sky:1,job,figure,...more})
export function atWork(c:Course|undefined,things:readonly Disc[]=[]):Guest[]{
 if(c?.home)return peopleAtHome(c)
 if(!c||c.mode!==0&&c.mode!==3||!c.g.length||!c.route.length)return []
 const out:Guest[]=[],free=freeGround(c,things),f=floorOf(c),gate=entryOf(c),taken=(x:number,z:number,far:number)=>out.some(o=>hypot(o.x-x,o.z-z)<far)
 // At the gate: a groom, the vet, and whoever of the story has come along.
 for(const p of atGate(c,things)){
  if(p.job==='groom')out.push(worker(p.x,p.z,p.yaw,'groom','job0',cast.crew[0],2.4,{follow:1.3,has:p.has}))
  else if(p.job==='vet')out.push(worker(p.x,p.z,p.yaw,'vet','job2',cast.steward[1],4.1,{cloth:0x274a3c,has:p.has}))
  else out.push(worker(p.x,p.z,p.yaw,p.job,p.job,0,p.job==='tomek'?.37:.61,{follow:1.35}))
 }
 // Beside a fence, outside the wing. `u` runs along the fence, `v` with the horse.
 const jumps=c.g.map((g,i)=>({g,i})).filter(q=>q.g.k),at=(g:(typeof c.g)[number],u:number,v:number)=>[g.p[0]+u*g.d[1]+v*g.d[0],-(g.p[1]-u*g.d[0]+v*g.d[1])]
 let best=-1,crew:{g:(typeof c.g)[number],u:number,i:number}|undefined
 // In the narrow ring of Monaco only the place right beside a wing is out of the way.
 for(const reach of [[2.7,3.3],[2.0,1.6]])if(!crew)for(const {g,i} of jumps)for(const u of [-1,1])for(const far of reach){
  const spots=[at(g,u*(g.w/2+far),-.75),at(g,u*(g.w/2+far),.75),at(g,u*(g.w/2+far+.9),0)],room=min(...spots.map(([x,z])=>free(x,z,.5)));if(room<3.4)continue
  const score=min(room,7)-.05*hypot(g.p[0]-gate,-g.p[1]-30)-.2*far;if(score>best){best=score;crew={g,u:u*(g.w/2+far),i}}
 }
 if(crew)for(const k of [0,1]){const [x,z]=at(crew.g,crew.u,k?.62:-.62),inward=atan2(-Math.sign(crew.u)*crew.g.d[1],-Math.sign(crew.u)*crew.g.d[0]);out.push(worker(x,z,inward+(k?.22:-.22),'crew','standing'+cast.crew[k],cast.crew[k],1.3+2.2*k,{...uniform(c.circuit?.site,k),size:k?1.02:.97,rail:k===0?atan2(crew.g.d[0],-crew.g.d[1]):undefined}))}
 // Two photographers at the corner of the fences every picture desk wants.
 const site=c.circuit?.site,busy=site===undefined?[]:crewPosts(site,starsAt(c,things as Disc[]),floorOf(c),c),beside=(x:number,z:number,far:number)=>taken(x,z,far)||busy.some(p=>hypot(p.x-x,p.z+p.step/2-z)<min(far,5.5))
 const wanted=[...jumps].filter(q=>q.i!==crew?.i).sort((a,b)=>(b.i===c.g.length-2?9:b.g.l+b.g.h)-(a.i===c.g.length-2?9:a.g.l+a.g.h));let sent=0
 for(const {g} of wanted){
  if(sent>=2)break
  let top=-1,spot:number[]|undefined
  for(const u of [-1,1])for(const wide of [2.6,3.4,4.4])for(const v of [4.2,3,1.6,-2]){const [x,z]=at(g,u*(g.w/2+wide),g.l+v),room=free(x,z,.55);if(room<3.6||beside(x,z,12))continue;const score=min(room,6)-wide*.3+.3*v;if(score>top){top=score;spot=[x,z,atan2(g.p[0]-x,-g.p[1]-z)]}}
  if(spot){out.push(worker(spot[0],spot[1],spot[2],'kneels','standing'+cast.lens[sent],cast.lens[sent],3.7+sent*1.9,{follow:1.2,...(site!==undefined&&stops[site]?.hall?{cloth:sent?0x23262b:0x17181a}:{cloth:sent?0x24303f:0x1f2125})}));sent++}
 }
 // The course builder where most of the course can be seen, on open ground.
 // A real hall is full of fences: there it is the best of what is left.
 let view=-1,place:number[]|undefined;const slim=f.half<25
 for(const least of [4.6,3.2,3.05]){if(place)break;const last=least<3.1,e=last?1:slim?2:8,o=last?3:13;for(let x=e-f.half;x<=f.half-e;x+=least>4?3:last?1:1.5)for(let z=o-f.north;z<=f.south-o;z+=least>4?3:1.5){const room=free(x,z,.9);/* In a narrow ring nobody stands in the middle during a round: with the wheel he waits at the boards. */if(room<(f.tight?last?least:2.4:least)||f.tight&&inside(f,x,z)>2.6||beside(x,z,least>4?9:6))continue;const score=min(room,7)-.05*hypot(x,z)-.03*abs(z-18);if(score>view){view=score;place=[x,z]}}}
 if(place)out.push(worker(place[0],place[1],atan2(-place[0],-place[1]+4),'builder','job1',cast.official[0],5.2,{cloth:0x4a4f38}))
 // At a Grand Prix the crew stands ready at more than one fence, in twos and threes, and nearly every picture on
 // television has some of them in it: one looks along the fence, one has the hands behind the back, two talk.
 const troops=site===undefined?0:round(.4+2.2*stakeOf(c)),stood:number[][]=crew?[at(crew.g,crew.u,0)]:[]
 // Every place beside a fence that has room for them is looked at once. The best of those left takes the next troop.
 // How three people wait: two with their heads together and one a few steps off, one alone at the wing, or strung out along the poles.
 // Along the fence outwards, with the horse, and how far each is turned from the fence towards where the horse goes.
 const waits=[[[0,-.5,.75],[.30,.16,-.95],[1.95,1.45,.12]],[[-.30,-1.05,-.22],[1.0,.95,-1.25],[1.62,.46,.35]],[[.05,-1.35,.30],[.55,-.15,-.15],[.15,1.95,-.72]],[[.1,.05,.95],[.72,.42,-.50],[2.55,-.85,.35]]] as const
 type Troop={at:number[][],in:number,score:number,how:number,turn:number}
 const open:Troop[]=[]
 if(troops)for(const {g,i} of jumps)for(const u of [-1,1])for(const far of [2.5,3.2,4]){
  const w=u*(g.w/2+far),how=(i*3+(site??0)+(u>0?1:0))%4,spots=waits[how].map(([a,v])=>at(g,w+u*a,v)),mid=spots[0]
  if(spots.some(([x,z])=>beside(x,z,4.5)))continue
  const room=min(...spots.map(([x,z])=>free(x,z,.45)));if(room>=3.3)open.push({at:spots,in:atan2(-u*g.d[1],-u*g.d[0]),score:min(room,6)-.3*far-.02*hypot(mid[0],mid[1]),how,turn:-u})
 }
 for(let n=0;n<troops;n++){
  const troop=open.reduce<Troop|undefined>((best,q)=>q.score>(best?.score??-1)&&!stood.some(o=>hypot(o[0]-q.at[0][0],o[1]-q.at[0][1])<17)?q:best,undefined)
  if(!troop)break
  stood.push(troop.at[0]);const many=(n+(site??0))%3===1?2:3
  for(const [k,[x,z]] of troop.at.slice(0,many).entries())out.push(worker(x,z,troop.in+troop.turn*waits[troop.how][k][2],'hand','standing'+cast.crew[k%2],cast.crew[k%2],.9+1.7*k+2.3*n,{...uniform(site,k+2*n+1),size:[1.01,.96,1.04][(k+n)%3]}))
 }
 return out
}
// Philippa has come to see her horse. She stands at the rail by herself, and whoever stood close to her
// has gone on: nobody is nearer than a metre and a half.
export function atTheOwnersRail(c:Course|undefined,list:Guest[],things:readonly Disc[]=[]):{her:Guest,list:Guest[]}|undefined{
 if(!c||!feels('philippa')||c.mode!==0&&c.mode!==3||!c.g.length||staysHere(c))return
 const at=ownersPlace(c,things);if(!at)return
 return {her:worker(at.x,at.z,at.yaw,'philippa','philippa',0,.83,{follow:1.1}),list:list.filter(q=>q.y>1||hypot(q.x-at.x,q.z-at.z)>1.5)}
}
// Whoever already works on the grass, set there by the venue: they get bones too.
export function promoted(p:Person,f=floorAt()):Partial<Guest>|undefined{
 const who=p.who??-1;if(!p.stand||p.y>.4||inside(f,p.x,p.z)<1)return
 // Whoever takes pictures at a ring wears dark things: a bright shirt would stand in everybody else's.
 if(cast.lens.includes(who))return {job:floor(p.phase*7+p.x)%3===0?'press':'kneels',figure:'standing'+who,follow:1.2,cloth:[0x1b1c1f,0x2b323a,0x24303f,0x3b3f36,0x4a4b46][Math.abs(floor(p.phase*5+p.x*3))%5]}
 if(cast.crew.includes(who))return {job:'hand',figure:'standing'+who,follow:1}
 return
}

type Names=Record<string,number>
export function trade(poses:string[]){
 const N:Names={};poses.forEach((p,i)=>N[p]=i)
 const over=(o:Bearing,pose:number|undefined,w:number)=>{if(w<=.001||pose===undefined||o.count>=10)return;for(let i=0;i<o.count;i++)o.weight[i]*=1-w;o.pose[o.count]=pose;o.weight[o.count++]=min(1,w)}
 const claps=(o:Bearing,n:Nature,now:number,w:number)=>{if(w<=.001)return;const f=now*(2.5+1.1*n.h[2])+n.guest.phase,x=f-floor(f),close=x<.30?1-ease((x+.32)/.40):ease((x-.30)/.22)*(1-ease((x-.68)/.40));over(o,N.sclapA,w);over(o,N.sclapB,w*close)}
 return (n:Nature,now:number,m:Mood,o:Bearing)=>{
  const g=n.guest,job=g.job as Job,h=n.h,far=(e:{x:number,z:number})=>hypot(e.x-g.x,e.z-g.z),late=.10+.25*h[0]
  o.count=1;o.pose[0]=job==='crew'||g.has==='case'?N.stool:job==='kneels'?N.kneel:job==='lane'&&g.figure?.startsWith('rail')?N.stand:N.watch;o.weight[0]=1;o.lean=o.twist=o.lift=o.bounce=o.look=o.yaw=o.pitch=o.cheer=o.dismay=o.tied=o.held=o.forth=0
  o.sway=.010*sin(now*(.29+.2*h[1])+g.phase*5)
  const fell=m.fall.power>0?m.fall.age-late:-1,sits=m.fall.age-sitsUp-.2-.4*h[3],lies=fell>0?ease(fell/.35)*(1-ease(sits/1.2)):0,rail=m.groan.power>0?m.groan.age-late-.15:-1,over_=max(m.roar,m.polite)
  if(job==='press'||job==='kneels'){
   o.tied=1;o.sway*=.5;o.lean=-.02*m.breath
   // Between two fences the lens comes down for a look at the last picture, or for a new card.
   const span=19+7*(g.phase%1),t=(now/span+g.phase*3.1)%1*span,w=job==='press'?(1-ease(m.hush*2))*swell(t,4.6,.6,.6):0;if(w>0&&!(m.fall.power>0)){over(o,N.sphone,w);o.tied=1-w;o.look=.9*w;o.pitch=-.40*w}
   return o
  }
  // Between two jumps people shift their weight. In the approach nobody does.
  const u=now/(13+8*h[4])+h[5]*9,k=floor(u),turn=(q:number)=>{const x=sin(q*12.9898+g.phase*78.233)*43758.5453;return x-floor(x)},f=ease((u-k)*(13+8*h[4])/1.4),alt=job==='crew'?0:.0+(turn(k-1)<.42?1-f:0)+(turn(k)<.42?f:0)
  if(job==='groom')over(o,N.watched,min(1,alt+.9*ease((m.hush-.55)/.3)))
  else if(job==='builder')over(o,N.watched,alt*.95);else if(job==='vet'&&g.has!=='case'||job==='trainer')over(o,N.sfold,alt);else if(job==='hand')over(o,N.sfold,alt)
  if(job==='groom'){
   // Rides every stride along, and holds the breath with the horse in the air.
   o.lean=-.045*m.hush-.05*m.breath;o.lift=.7*m.breath
   if(rail>0){const w=swell(rail,1.7,.16,.6);over(o,N.shead,w);o.dismay=.9*swell(rail,2.6,.14,1.1);o.lift-=.9*swell(rail-.3,2,.4,.9)}
   const t=since(m.gasp,late);if(t>0){o.dismay=max(o.dismay,.6*swell(t,1.1,.1,.6));o.lean-=.08*swell(t,.9,.12,.5)}
   if(m.roar>0){const t=m.roar-.1,joy=swell(t,11,.16,2.5);o.cheer=joy;o.dismay*=1-joy;o.lift=0;over(o,N.raise_,swell(t,1.7,.24,.45));claps(o,n,now,swell(t-1.35,8,.35,.9));o.bounce=.075*abs(sin(t*6.1))*swell(t,2.6,.2,.8)}
   if(m.polite>0){const t=m.polite-.5;claps(o,n,now,swell(t,3.4,.4,.7));o.cheer=.35*swell(t,4,.5,1)}
  }else if(job==='builder'){
   if(rail>0)over(o,N.watched,swell(rail,3.2,.6,.9))
   if(over_>0){const t=over_-1;claps(o,n,now,swell(t,m.roar>0?4.2:2.4,.5,.8));o.cheer=.3*swell(t,4,.6,1)}
  }else if(job==='crew'||job==='hand'){
   // A rail is down: up from the stool, ready to go, and down again when the horse comes on.
   const close=rail>0&&far(m.groan)<48,t=rail-.2*h[6],busy=close?ease(t/.85)*(1-ease((t-2.0)/1.05)):0,end=over_>0?ease((over_-.9-.4*h[6])/.9):0,up=max(busy,fell>0?ease((fell-.1)/.75):0,end)
   if(job==='crew'){over(o,N.stand,up*up*(3-2*up));o.lean-=.45*up*(1-up)*2}
   // At their own fence they go down in the knees as the horse comes, look for the rail while it is in the air,
   // and straighten up when nothing has fallen.
   const beside=ease((19-far({x:m.eyes[0],z:m.eyes[1]}))/7),held=max(min(1,1.5*m.breath),m.landed>=0?1-ease((m.landed-.35-.4*h[6])/.8):0),set=job==='hand'?beside*ease(held)*(1-end):0
   over(o,N.ready,max((job==='crew'?ease(up*2-1):1)*max(busy*.85,lies),.78*set));o.pitch-=.24*set*(1-busy);o.lean-=.05*set
   if(rail>0)o.dismay=.25*swell(rail,1.6,.2,.8)
  }
  else if(job==='lane'){
   // Two who talk in the middle of the way, until they see who comes.
   const w=1-(g.sees??0),mine=floor(now/3.1)%2===(h[2]<.5?0:1)?ease(sin(now/3.1%1*PI)*1.6):0
   over(o,N.sfold,h[2]<.5?.0:w);over(o,N.stalk,w*mine*(.65+.30*sin(now*2.2+g.phase)));o.look=w;o.yaw=0;o.pitch=-.03+.03*sin(now*2.3+g.phase*9)*mine;o.cheer=w*(.15+.2*mine)+.35*(1-w)
   o.lift=.6*swell(1-w,1.01,.5,.4)
   // He is in, and they wish him well.
   if(g.glad)claps(o,n,now,.9*g.glad)
  }
  if(g.bends)over(o,N.lift??N.ready,g.bends)
  // From her case the vet steps forward when she gets up.
  if(g.has==='case')o.forth=.36*lies
  if(lies>0||fell>0){
   // They all know what a fall looks like. They start, and stop when the rider sits up.
   if(job==='groom'){over(o,N.smouth,swell(fell,sitsUp+1.0,.16,.8));o.lean-=.16*lies;o.lift+=1.2*swell(fell,1.4,.1,.9);over(o,N.shead,.0);o.dismay=max(o.dismay,lies);claps(o,n,now,0)}
   else if(job!=='crew'&&job!=='hand'&&job!=='waits')over(o,N.ready,lies)
   if(job!=='groom')o.dismay=max(o.dismay,.45*lies)
   o.lean-=.05*lies;o.lift-=.9*swell(sits,1.6,.3,.9)
  }
  return o
 }
}
const since=(e:{age:number},late:number)=>e.age<0?-1:e.age-late

// What they have brought. Boxes, sticks and wheels with a colour at each corner.
export function kit(jobs:Guest[],c:Course|undefined,left:Left[]=[]){
 const parts:T.BufferGeometry[]=[],stop=stops[c?.circuit?.site??0],frame=new T.Matrix4(),tone=new T.Color(),Y=new T.Vector3(0,1,0)
 const add=(g:T.BufferGeometry,colour:number)=>{tone.setHex(colour);const n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set([tone.r,tone.g,tone.b],i*3);g.deleteAttribute('uv');g.setAttribute('color',new T.BufferAttribute(a,3));g.applyMatrix4(frame);parts.push(g)}
 // Forward, up and to the left of whoever stands there.
 const box=(colour:number,x:number,y:number,z:number,w:number,h:number,d:number,turn=0)=>{const g=new T.BoxGeometry(w,h,d);if(turn)g.rotateY(turn);g.translate(z,y,x);add(g,colour)}
 const rod=(colour:number,a:[number,number,number],b:[number,number,number],r:number,r2=r,n=7)=>{const A=new T.Vector3(a[2],a[1],a[0]),B=new T.Vector3(b[2],b[1],b[0]),d=B.clone().sub(A),g=new T.CylinderGeometry(r2,r,d.length(),n);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(Y,d.normalize()));g.translate((A.x+B.x)/2,(A.y+B.y)/2,(A.z+B.z)/2);add(g,colour)}
 for(const p of jobs){
  frame.makeRotationY(p.yaw).setPosition(p.x,p.y,p.z)
  if(p.job==='crew'&&p.has!=='seat'){
   for(const z of [-.17,.17]){rod(0x9aa0a4,[-.17,0,z],[.15,.37,z],.011,.011,5);rod(0x9aa0a4,[.17,0,z],[-.15,.37,z],.011,.011,5)}
   box(stop.trim,0,.375,0,.34,.022,.38)
   if(p.rail!==undefined){
    // A spare rail behind them, on two blocks.
    frame.makeRotationY(p.rail).setPosition(p.x-1.0*sin(p.yaw)+.6*sin(p.rail),0,p.z-1.0*cos(p.yaw)+.6*cos(p.rail))
    for(let i=0;i<7;i++)rod(i%2?0xf1efe6:stop.trim,[-1.75+i*.5,.15,0],[-1.25+i*.5,.15,0],.050,.050,9)
    for(const x of [-1.1,1.1])box(0x8a6f4c,x,.05,0,.10,.10,.34)
   }
  }
  if(p.job==='builder'){
   // The wheel that measures every distance, with the handle in the hand that hangs beside it.
   const g=new T.TorusGeometry(.150,.013,6,20);g.rotateY(PI/2);g.translate(-.31,.163,.33);add(g,0x1b1c1e);const hub=new T.CylinderGeometry(.028,.028,.05,8);hub.rotateZ(PI/2);hub.translate(-.31,.163,.33);add(hub,0xd9a520)
   for(let i=0;i<5;i++){const a=i/5*2*PI;rod(0xd9a520,[.33,.163,-.31],[.33+.145*cos(a),.163+.145*sin(a),-.31],.006,.006,4)}
   rod(0xd9a520,[.33,.163,-.275],[-.07,1.02,-.275],.011,.011,6);rod(0x1b1c1e,[-.05,.98,-.275],[-.135,1.10,-.275],.017,.017,6);box(0x26282b,.21,.42,-.275,.07,.06,.05);rod(0x8f9498,[.13,.58,-.275],[-.15,0,-.32],.006,.006,4)
  }
  if(p.has==='case'){box(0x1f4a3a,-.02,.19,0,.30,.38,.50);box(0x15332a,-.02,.388,0,.31,.022,.51);box(0xe8e6df,.136,.21,-.12,.012,.13,.13);for(const z of [-.14,.14])box(0x9aa0a4,.134,.335,z,.014,.05,.035)}
  else if(p.job==='vet'){box(0x1f4a3a,.10,.17,-.42,.26,.28,.44,.15);box(0x15332a,.10,.32,-.42,.20,.03,.40,.15);box(0xe8e6df,.236,.19,-.44,.012,.12,.12,.15);rod(0x14171a,[.10,.33,-.54],[.10,.40,-.50],.010,.010,5);rod(0x14171a,[.10,.40,-.50],[.10,.40,-.34],.010,.010,5);rod(0x14171a,[.10,.40,-.34],[.10,.33,-.30],.010,.010,5)}
  if(p.job==='groom'){
   // A bucket with a sponge and the box with the brushes.
   const pail=new T.LatheGeometry([[0,.004],[.112,.004],[.142,.262],[.150,.264],[.150,.274],[.136,.274],[.118,.150]].map(([r,y])=>new T.Vector2(r,y)),18);pail.translate(.46,0,.02);add(pail,0x23415f)
   const water=new T.CircleGeometry(.127,16);water.rotateX(-PI/2);water.translate(.46,.196,.02);add(water,0x6f7f84);const bail=new T.TorusGeometry(.148,.0045,5,16,PI);bail.rotateX(.95);bail.translate(.46,.262,.02);add(bail,0x9aa0a4);box(0xd8a63a,.05,.205,.44,.10,.05,.07,.4);box(0x6f2a28,-.30,.10,.50,.20,.17,.34,.1);rod(0x23262a,[-.30,.19,.40],[-.30,.27,.44],.008,.008,4);rod(0x23262a,[-.30,.27,.44],[-.30,.27,.56],.008,.008,4);rod(0x23262a,[-.30,.27,.56],[-.30,.19,.60],.008,.008,4)
  }
  if(p.has==='cooler'){
   // Folded over the rail beside him: wool, with the cord along its edge.
   const g=new T.BufferGeometry(),at:number[]=[],to:number[]=[],folds=[[.13,.47],[.118,.80],[.075,1.09],[0,1.158],[-.075,1.10],[-.13,.84],[-.15,.60]],n=9
   for(const [o,up] of folds)for(let i=0;i<n;i++){const u=i/(n-1)-.5;at.push(u*.56,up-.02*Math.cos(u*9),o+.012*sin(i*2.4+up*5))}
   for(let j=0;j<folds.length-1;j++)for(let i=0;i<n-1;i++){const a=j*n+i;to.push(a,a+1,a+n,a+1,a+n+1,a+n)}
   g.setAttribute('position',new T.Float32BufferAttribute(at,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(at.length/3*2),2));g.setIndex(to);g.computeVertexNormals()
   const back=g.clone(),order=back.index!;for(let k=0;k<order.count;k+=3){const a=order.getX(k);order.setX(k,order.getX(k+1));order.setX(k+1,a)}back.computeVertexNormals()
   const gate=entryOf(c!);frame.makeRotationY(PI/2).setPosition(gate+Math.sign(p.x-gate)*2.82,0,p.z+.62);for(const q of [g,back])add(q,0x7a2f35)
  }
  if(p.job==='kneels'){box(0x17181b,-.34,.13,-.36,.26,.24,.36,.3);box(0x2d3036,-.34,.255,-.36,.22,.02,.32,.3)}
 }
 // On the seats: a jacket thrown down with one sleeve over the edge, a bag, a start list.
 for(const o of left){
  frame.makeRotationY(o.yaw).setPosition(o.x,o.y+.445,o.z)
  if(o.what===2){box(o.colour,.03,.010,.02,.150,.010,.215,.5);box(0x35557a,.045,.0165,.0,.05,.004,.12,.5);continue}
  if(o.what===1){box(o.colour,-.02,.11,0,.13,.22,.29,.25);for(const z of [-.07,.07])rod(o.colour,[-.02,.21,z],[-.02,.33,z*.5],.008,.008,4);rod(o.colour,[-.02,.33,-.036],[-.02,.33,.036],.008,.008,4);continue}
  const n=7,m=6,at:number[]=[],to:number[]=[]
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){const u=i/(n-1)*2-1,v=j/(m-1)*2-1,rim=max(0,1-Math.max(abs(u),abs(v))**4),fold=.030*sin(u*5+o.seed*3+v*2)+.022*sin(v*7+o.seed*5);at.push(u*.215*(1-.12*v*sin(o.seed)),max(.004,rim*(.085+fold)),.02+v*.185*(1+.10*sin(u*3+o.seed)))}
  for(let i=0;i<n-1;i++)for(let j=0;j<m-1;j++){const a=i*m+j;to.push(a,a+1,a+m,a+1,a+m+1,a+m)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(at,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(at.length/3*2),2));g.setIndex(to);g.computeVertexNormals();add(g,o.colour)
  const side=sin(o.seed*7)>0?.13:-.13;rod(o.colour,[.17,.035,side],[.235,-.02,side*1.05],.040,.034,6);rod(o.colour,[.235,-.02,side*1.05],[.245,-.21,side*1.15],.036,.030,6)
 }
 if(!parts.length)return
 const g=mergeGeometries(parts)!;for(const p of parts)p.dispose()
 const mesh=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.6}));mesh.name='What they work with';mesh.castShadow=mesh.receiveShadow=true;return mesh
}
