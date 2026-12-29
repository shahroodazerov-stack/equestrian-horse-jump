// The two who belong to the rider, where the horse goes in and where it comes out. While it is ridden they stand at
// the gate and at the rail (cast.ts). Before that and after it they have something to do, and for it they need
// their own feet and hands (cast-rig.ts). The copy at the gate is not drawn meanwhile.
//
//   In   Tomek runs down the lane at the horse's head with a hand at the rein. He lets go before the gate, slows
//        down, the knee of the rider comes by and gets a clap from him, and he goes to his place.
//        Hanneke stands across from him and says her last word looking up. On the long way in, where both faces are seen from in front,
//        she goes along at his other knee with a hand on the neck while she says it, because whoever is heard has to be seen. Then she
//        falls back, and the lens that follows him passes her as she looks after them.
//   Out  When the horse has come back to a walk Tomek is there with the rug over his arm: he comes from the side, where nobody
//        rides, goes along at the shoulder, pats the neck, and then he looks up to see what sort of a face that is.
//
// All of it is a function of the ride at its tick. The way of the horse is known beforehand: down the
// lane it goes at an even trot, and after the finish on the path of show/way-out.ts at the pace of its plan.
import * as T from 'three'
import type {Course} from '../../content/courses'
import {entryOf} from '../arena/entry'
import {floorOf} from '../../content/small'
import {free} from '../show/ground'
import {wayGone} from '../show/way-out'
import {onVenue} from '../venue/parts'
import {elsewhere,feels,type Star} from './cast'
import {loadCast,packOf} from './cast-body'
import {awaited} from '../view/awaited'
import {Cold,Hurt,Joy,Warm,Worry,talks} from './cast-say'
import {openAt} from '../light/nooks'
import {atWork} from './crowd-jobs'
import {clip,ease,footAt,mix,near,path,rig,steps,strides,swell,toward,tread,type Doing,type Hold,type Path,type Person,type Place,type Rig,type Steps,type Turn} from './cast-rig'

// How much of the light the roof of the lane keeps from somebody who stands there.
export const roofed=(x:number,z:number)=>.6*ease((abs(z)-60)/6)*(1-ease((openAt(x,2,z)-.03)/.89))
const {PI,sin,cos,max,min,hypot,abs}=Math,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
export const people:Record<'tomek'|'hanneke',Person>={
 tomek:{who:'tomek',ball:.142,wide:.085,apart:.115,beat:.43,slack:.012},
 hanneke:{who:'hanneke',ball:.128,wide:.072,apart:.10,beat:.61,slack:.004}}
// The last word of the trainer, for whoever has a voice for it (show/entrance.ts): the second at which it begins, counted from the
// first picture of the way in, and how long it takes. She stands where the pair is by then. Without one
// her lips move as he goes by at the gate.
export const word:{at?:number,long?:number}={}

// ---- The way in ------------------------------------------------------------------------------
// In the frame of the lane: X into the ring from its end, Z to the right of whoever rides in. `from` is where the
// horse is at second 0, `pace` how fast it trots, `side` 1 if Tomek has his place on the right. `along` is for how many seconds
// Hanneke goes with them.
export type In={from:number,pace:number,side:number,place:Place,says?:number,along?:number}
const beside=.64,ahead_=1.16,knee=.46,lets=-3.5,gives=.50 // and half a metre more room when the horse has gone by, because it may turn to his side
export function wayIn({from,pace,side,place,says,along}:In){
 const go=(lets-ahead_-from)/pace,slow=.95,stop=go+slow,still=lets+pace*slow/2
 const after=path([{at:stop,go:stop+.22,x:still,z:side*(beside+gives),turn:side*.95},{at:stop+.22+hypot(place.x-still,place.z-side*(beside+gives))/1.32,x:place.x,z:place.z,turn:place.turn}])
 const tomek:Path=t=>{
  if(t<go)return {x:from+pace*t+ahead_,z:side*beside,turn:side*.05}
  if(t<stop){const u=t-go;return {x:lets+pace*u-pace*u*u/2/slow,z:side*(beside+gives*ease((u-.40)/.55)),turn:side*mix(.05,.95,ease(u/slow))}}
  return after(t)}
 // She stands before the gate, or further back if her word is due while the pair is still there.
 const falls=1.15,x=along!==undefined?from+pace*(along+falls/2)+knee:says===undefined?-4.4:clip(from+pace*says,from+3,-4.4),by=(x-from)/pace,here={x,z:-side*1.55}
 const stands=path([{at:-20,go:by-.75,...here,turn:toward(-3.6,-here.z)},{at:by+.65,...here,turn:toward(4.5,-here.z*.8)}]),looks=toward(3.2,side*1.2)
 const hanneke:Path=along===undefined?stands:t=>{const u=clip((t-along)/falls),w=ease((u-.15)/.85);return {x:t<along?from+pace*t+knee:from+pace*(along+falls*(u-u*u/2))+knee,z:-side*mix(.80,1.42,w),turn:mix(side*.05,side*-.22,ease(u/.4))*(1-ease((u-.55)/.45))+looks*ease((t-along-falls*.62)/.7)}}
 return {go,stop,by,tomek,hanneke,clap:go+.66,
  tomeks:strides(tomek,-1.2,stop+6,t=>mix(.335,.50,ease((t-go-.1)/slow)),t=>mix(.40,.62,ease((t-go)/slow)),people.tomek.wide,side>0?1:0),
  hannekes:along===undefined?steps(hanneke,-1,by+6,.55,people.hanneke.wide):strides(hanneke,-1.2,along+falls+6,t=>mix(.315,.52,ease((t-along-.1)/falls)),t=>mix(.41,.62,ease((t-along)/falls)),people.hanneke.wide,side>0?0:1),falls}
}
// ---- The way out -----------------------------------------------------------------------------
// Metres gone after so many whole seconds: canter, trot from 2.1, walk from 4.9 (show/way-out.ts). It was measured
// on the riding of today. On older ones he is slower, and every horse has a stride of its own: `much` times that.
const gone=[0,6.1,12.1,17.6,21.8,25.5,28.4],walk=1.9
export const goneBy=(t:number,much=1)=>{const i=min(5,Math.floor(max(0,t)));return much*(t>=6?gone[6]+walk*(t-6):mix(gone[i],gone[i+1],max(0,t)-i))}
// How far along a path somebody is, and how far beside it.
export function gotTo(way:readonly (readonly [number,number])[],x:number,y:number):[number,number]{
 let best:[number,number]=[0,99],d=0
 for(let i=1;i<way.length;i++){
  const a=way[i-1],u=way[i][0]-a[0],v=way[i][1]-a[1],l=hypot(u,v)||1,k=clip(((x-a[0])*u+(y-a[1])*v)/l/l),off=hypot(a[0]+k*u-x,a[1]+k*v-y)
  if(off<best[1])best=[d+k*l,off];d+=l
 }
 return best
}
export const meets=6.1
// On while the pair goes another way than the one he set out for (web/interface/cooldown.ts): then he does not come.
export const parted={on:false}
// The horse is where it is, and from there it goes on for a while as planned: along the path while it canters and trots, then
// straight on at a walk. `side` is 1 if Tomek comes to its right, `from` the angle at which he comes, and `much` how fast it goes.
// `wide` is a horse that took a wider bend than was drawn for it, as before the end of a ring. It comes back to its path in
// a quick swing, and that swing says nothing about where it will look in a second.
export type Goes={way:readonly (readonly [number,number])[],side:number,from:number,much?:number,wide?:boolean}
export function wayOf({way,side,from,much=1,wide=false}:Goes){
 const long=[0];for(let i=1;i<way.length;i++)long[i]=long[i-1]+hypot(way[i][0]-way[i-1][0],way[i][1]-way[i-1][1])
 // On the path after so many metres, in x and z of the world.
 const on=(d:number):Place=>{let i=1;while(i<way.length-1&&long[i]<d)i++;const a=way[i-1],b=way[i],k=(d-long[i-1])/((long[i]-long[i-1])||1),q=way[min(way.length-1,i+1)],p=way[max(0,i-2)];return {x:mix(a[0],b[0],k),z:-mix(a[1],b[1],k),turn:toward(q[0]-p[0],-(q[1]-p[1]))}}
 const walks=5.2,off=(p:Place,x:number,z:number):Place=>({x:p.x+cos(p.turn)*x+sin(p.turn)*z,z:p.z-sin(p.turn)*x+cos(p.turn)*z,turn:p.turn}),planned=(t:number)=>on(goneBy(t,much))
 // Where it will be at second `t`, seen from second `now` at which it is `here`.
 let spin=0
 const horse=(t:number,now:number,here:Place):Place=>{
  let p=here
  // It is never quite on its path and never looks quite along it. For the next step it goes where it looks, and after that it
  // comes back to the path. So who comes from ahead does not follow every step it makes to the side.
  if(t>now){
   const a=planned(min(now,walks)),b=planned(min(t,walks)),x=here.x-a.x,z=here.z-a.z,less=Math.exp((now-t)/(wide?.8:1.5)),turn=b.turn+near(here.turn-a.turn)*Math.exp((now-t)/.6)
   const far=off(b,x*cos(a.turn)-z*sin(a.turn),less*(x*sin(a.turn)+z*cos(a.turn))),d=goneBy(min(t,walks),much)-goneBy(min(now,walks),much),soon=here.turn+spin*min(t-now,wide?.3:.9),there=off({...here,turn:(here.turn+soon)/2},d,0),w=ease((t-now-.25)/1.2)
   p={x:mix(there.x,far.x,w),z:mix(there.z,far.z,w),turn:soon+near(turn-soon)*w}}
  const d=goneBy(max(t,walks),much)-goneBy(max(now,walks),much);return off(p,t<now?goneBy(t,much)-goneBy(now,much):d,0)}
 // He comes from ahead and from the side, and turns in beside it.
 const tomek=(now:number,here:Place):Path=>{
  const m=horse(meets,now,here),there=off(m,.76,side*.80),a=(now<meets?m.turn:here.turn)-side*from,start=(t:number)=>({x:there.x+cos(a)*1.55*(meets-t),z:there.z-sin(a)*1.55*(meets-t)})
  return t=>{const w=ease((t-meets+.95)/2.6),p=start(min(t,meets+.3)),q=off(horse(max(t,meets-1.2),now,here),.76,side*.80);return {x:mix(p.x,q.x,w),z:mix(p.z,q.z,w),turn:q.turn+near(a+PI-q.turn)*(1-ease((t-meets+.55)/1.0))}}}
 // A foot is set down where he will be over it. While it is in the air it still goes after the horse, and then it stays.
 const feet:Steps=[[],[]],pace=.42,first=1.6,over={x:0,z:0};let k=0,last_=0,was_:Place|undefined
 const walk_=(now:number,here:Place)=>{
  if(was_&&now>last_)spin+=(clip(near(here.turn-was_.turn)/(now-last_),-.6,.6)-spin)*(1-Math.exp((last_-now)/.25));was_=here
  const p=tomek(now,here),lands=(j:number,on:number,last?:Steps[0][0])=>{const q=p(on+pace*.62),s=j?1:-1,toe=q.turn-s*.09,wide=people.tomek.wide!;return {x:q.x+s*wide*sin(q.turn),z:q.z+s*wide*cos(q.turn),turn:last?last.turn+near(toe-last.turn):toe}}
  for(;;k++){const j=k%2,on=first+k*pace,last=feet[j].at(-1);if(on-2*pace*.38>now)break
   if(last)last.off=on-2*pace*.38;feet[j].push({...lands(j,on,last),on,off:1e9})}
  for(const j of [0,1]){const f=feet[j],a=f.at(-1);if(a&&a.on>now)Object.assign(a,lands(j,a.on,f.at(-2)))}
  // The horse is a bit slower or quicker than he thought when he set them down. He stays over his feet and not over the plan,
  // but he does not jerk with every step.
  const [a,b]=feet.map(f=>footAt(f,now)),me=p(now),much=1-Math.exp(-clip(now-last_,0,.2)/.35);last_=now
  over.x+=much*((a.x+b.x)/2-me.x-over.x);over.z+=much*((a.z+b.z)/2-me.z-over.z)
  // Beside the horse, and not half under its neck.
  const u=me.x+over.x-here.x,v=me.z+over.z-here.z,c=cos(here.turn),d=sin(here.turn),ahead=u*c-v*d,right=(u*d+v*c)*side,out=max(0,.70-right)*side*ease((ahead+1.8)/.5)*ease((2.4-ahead)/.5),x=over.x+out*d,z=over.z+out*c
  return (t:number)=>{const q=p(t);return {x:q.x+x,z:q.z+z,turn:q.turn}}}
 return {horse,tomek,feet,planned,go:walk_}
}

// How much of the time he hides the horse from a lens, from the quarters to the head: 0 never, 1 always.
export function covers(q:ReturnType<typeof wayOf>,lens:readonly number[],now:number,here:Place){
 const him=q.tomek(now,here),to=(x:number,z:number)=>toward(x-lens[0],z-lens[2]);let n=0,out=0
 for(let t=3.3;t<8.4;t+=.1){const p=him(t),h=q.horse(t,now,here),far=hypot(p.x-lens[0],p.z-lens[2]);n++
  if(far<hypot(h.x-lens[0],h.z-lens[2])&&[-.9,-.4,0,.4,.8,1.2,1.6].some(d=>abs(near(to(h.x+cos(h.turn)*d,h.z-sin(h.turn)*d)-to(p.x,p.z)))<.3/far))out++}
 return out/n
}
// ---- Them ----------------------------------------------------------------------------------
export function team(world:T.Object3D,course:Course,low:boolean){
 const gate=entryOf(course),lane:Place={x:gate,z:60,turn:PI/2},whole:Place={x:0,z:0,turn:0},figures=new Map<Star,{me:Rig,shade:ReturnType<typeof tread>}>();let gone=false
 const get=(who:'tomek'|'hanneke')=>{let f=figures.get(who);if(!f){f={me:rig(world,people[who],low),shade:tread(world)};figures.set(who,f)}return f}
 const rest=()=>{for(const [who,f] of figures){f.me.show(false);f.shade.show(false);elsewhere.delete(who)}if(cloth)cloth.mesh.visible=false}
 const draw=(who:'tomek'|'hanneke',t:number,d:Doing,place:Place,eye:T.Vector3|undefined,shade=1)=>{const {me,shade:s}=get(who),p=d.path(t);me.pose(t,d,place,eye?hypot(eye.x-place.x-cos(place.turn)*p.x-sin(place.turn)*p.z,eye.z-place.z+sin(place.turn)*p.x-cos(place.turn)*p.z):4,shade,roofed(place.x+cos(place.turn)*p.x+sin(place.turn)*p.z,place.z-sin(place.turn)*p.x+cos(place.turn)*p.z));me.show(true);s.show(true);s.set(me.feet,place,people[who].ball);elsewhere.add(who);return me}
 let cloth:ReturnType<typeof rugOver>|undefined,polls:T.Object3D[]|undefined
 const M=new T.Matrix4(),W=new T.Matrix4()
 // A place on the resting head of the horse nearest to (x, z), as it is now, in the frame of `place`.
 const head=(x:number,z:number,p:T.Vector3,place:Place)=>{
  if(!polls){polls=[];world.traverse(o=>{if(o.name==='Poll')polls!.push(o)})}
  let best:T.Object3D|undefined,d=9;for(const o of polls){const e=o.matrixWorld.elements;o.updateWorldMatrix(true,false);const q=hypot(e[12]+cos(0)*0-x,e[14]-z);if(q<d){d=q;best=o}}
  if(best&&d<4)p.applyMatrix4(best.matrixWorld);return p.applyMatrix4(M.copy(W.makeRotationY(place.turn).setPosition(place.x,0,place.z)).invert())}
 let clock=0,seen:Place|undefined,plan:{of:number,at:In,way:ReturnType<typeof wayIn>,off?:number}|undefined,out:{of:number,way?:ReturnType<typeof wayOf>,from:[number,number,number],side:number}|undefined,was=0,done=0
 // The horse as a frame of its own, so that a place on it is a place on it.
 const onHorse=(s:Float32Array,x:number,y:number,z:number,place:Place)=>{const a=s[3],w=V(s[1]+sin(a)*x+cos(a)*z,y,-s[2]-cos(a)*x+sin(a)*z);return w.applyMatrix4(M.copy(W.makeRotationY(place.turn).setPosition(place.x,0,place.z)).invert())}
 const jog=(j:number,f:Path)=>(t:number,me:Rig):Hold=>{const w=clip(hypot(f(t+.1).x-f(t-.1).x,f(t+.1).z-f(t-.1).z)/.2/3.2),q=me.feet,s=j?1:-1,c=q.length?clip(((q[j?0:1].x-q[j?1:0].x)*cos(me.root.turn)-(q[j?0:1].z-q[j?1:0].z)*sin(me.root.turn))/1.0,-1,1):0;return {at:me.chest(.10+.20*c,1.02+.10*max(0,c),s*.235),to:V(.92,.30+.35*c,-s*.22),palm:V(0,0,-s),reach:.08,curl:mix(.35,.62,w),thumb:.7,out:V(-1,-.35,s*.30)}}
 // `t` is the second of the plan and `real` the one of the pictures, for a voice.
 function comes(t:number,real:number,s:Float32Array,eye?:T.Vector3){
  const {at,way:q}=plan!,mood=feels('tomek')??'rest',h=s[2]+60,inner=at.side>0?0:1,face=()=>onHorse(s,0,2.42,0,lane),eyeOf=()=>onHorse(s,1.25,1.85,.0,lane),/* Down the lane to where he will stand, and past the lens. */way=()=>V(h+9,1.0,at.side*3.0)
  if(feels('tomek')&&packOf('tomek')){
   const rein=(_t:number,me:Rig):Hold=>({at:me.own(head(s[1],-s[2],V(1.350,1.452,at.side*.100),lane)),to:me.inward(V(.55,.45,-at.side*.55)),palm:me.inward(V(.25,-.35,-at.side)),reach:.085,off:.022,curl:.82,thumb:.9,out:V(-.5,-1,at.side*.10)})
   const knee=(_t:number,me:Rig):Hold=>({at:me.own(onHorse(s,.20,1.13,at.side*.37,lane)),to:me.inward(V(.35,.85,-at.side*.10)),palm:me.inward(V(0,-.12,-at.side)),reach:.10,off:.018,curl:.20,thumb:.3,out:V(-.4,-1,at.side*.2)})
   const hands:Turn[]=[[-20,1,rein],[q.go-.02,.44,knee],[q.clap+.05,.40,()=>undefined]],other:Turn[]=[[-20,1,jog(1-inner,q.tomek)],[q.go+.45,.7,()=>undefined]],passed=ease((t-q.go)/.5),after=swell(t-q.clap+.1,4,.3,1)
   draw('tomek',t,{path:q.tomek,steps:q.tomeks,left:inner?other:hands,right:inner?hands:other,arms:.9,lean:mix(.10,.0,passed),looks:[[-20,.5,way],[-1,.4,eyeOf],[1.1,.4,way],[q.go-.55,.35,face],[q.stop+.7,.5,()=>onHorse(s,-.4,1.9,0,lane)]],
    face:f=>{f[Warm]=mix(.25,.85,after);f[Joy]=.45*after;f[Worry]=mood==='worry'?.7*(1-.6*after):.25*(1-after);talks(f,t,q.go-.45,.8,1)}},lane,eye)
  }
  if(feels('hanneke')&&packOf('hanneke')){
   const long=word.long??1.25,said=word.at??q.by-long-.15,behind=(j:number)=>(_t:number,me:Rig):Hold=>({at:me.chest(-.185,.93+.02*j,j?.02:-.02),to:V(-.1,-.35,j?-1:1),palm:V(-1,.15,0),reach:.08,curl:.5,thumb:.4,out:V(-1,-.4,j?.6:-.6)}),mood=feels('hanneke')
   // Going along: the hand that is nearer lies on the neck before the saddle, the other swings.
   const goes=at.along,off=ease((t-(goes??-9)+.15)/.5),near_=inner?0:1,mane_=(_t:number,me:Rig):Hold=>({at:me.own(onHorse(s,.56,1.47,-at.side*.165,lane)),to:me.inward(V(.70,.62,at.side*.10)),palm:me.inward(V(0,-.10,at.side)),reach:.10,off:.018,curl:.16,thumb:.3,out:V(-.4,-1,-at.side*.35)})
   const hand=(j:number):Turn[]=>goes===undefined?[[-20,1,behind(j)]]:j===near_?[[-20,1,mane_],[goes-.10,.55,()=>undefined],[goes+1.5,.8,behind(j)]]:[[-20,1,jog(j,q.hanneke)],[goes+.45,.7,()=>undefined],[goes+1.6,.8,behind(j)]]
   draw('hanneke',t,{path:q.hanneke,steps:q.hannekes,left:hand(0),right:hand(1),sway:.4,chin:.03,arms:.85,lean:goes===undefined?undefined:mix(.09,0,off),looks:goes===undefined?[[-20,.5,()=>onHorse(s,.3,.6,0,lane)],[said-.35+t-real,.35,face],[q.by+.55,.4,()=>onHorse(s,-.7,1.0,0,lane)]]:[[-20,.5,()=>V(h+7,1.4,0)],[-.6,.4,face]],nod:-.16*swell(real-said-long-.05,.62,.22,.3),
    face:f=>{f[Cold]=mood==='cold'?.7:.12;f[Warm]=(mood==='warm'||mood==='joy'?.55:.18)+.3*swell(real-said-long,2.5,.4,.8);f[Worry]=mood==='worry'?.5:0;talks(f,real,said,long,4)}},lane,eye)
  }
 }
 function meet(t:number,s:Float32Array,faults:number,eye?:T.Vector3){
  const q=out!.way!,side=out!.side,turn=PI/2-s[3],goes=q.go(t,{x:s[1],z:-s[2],turn}),inner=side>0?0:1,face=()=>onHorse(s,0,2.42,0,whole),eyeOf=()=>onHorse(s,1.25,1.80,side*.1,whole),neck=(t:number)=>onHorse(s,.80+.02*sin(t*3),1.50+.02*cos(t*3),side*.175,whole)
  const pats=(t:number,me:Rig):Hold=>{const u=t-meets-.15,beat=u<1.35?abs(sin(PI*u*2.1)):0;return {at:me.own(neck(t).add(V(sin(turn),0,cos(turn)).multiplyScalar(side*.075*beat))),to:me.inward(V(cos(turn)*.5,.85,-sin(turn)*.5)),palm:me.inward(V(-sin(turn)*side,0,-cos(turn)*side)),reach:.10,off:.016,curl:.10,thumb:.3,out:V(-.4,-1,side*.2)}}
  // Bent, with the rug over it.
  const carries=(_t:number,me:Rig):Hold=>({at:me.chest(.33,1.10,(inner?-1:1)*.13),to:V(.75,.04,(inner?1:-1)*.62),palm:V(-.3,.55,(inner?1:-1)*.75),reach:.08,curl:.55,thumb:.6,out:V(-.35,-1,(inner?-1:1)*.35)})
  const hands:Turn[]=[[-20,1,()=>undefined],[meets-.55,.70,pats],[meets+2.5,.6,()=>undefined]],other:Turn[]=[[-20,1,carries]],glad=ease((t-meets-1.45)/.5),good=faults===0,bad=faults>8
  seen=goes(t);const me=draw('tomek',t,{path:goes,steps:q.feet,left:inner?other:hands,right:inner?hands:other,lean:.02,looks:[[-20,.5,eyeOf],[meets+.05,.35,neck],[meets+1.40,.40,face]],
   face:f=>{f[Warm]=good?.7:.45+.35*glad;f[Joy]=good?.35+.6*glad:.0;f[Worry]=good?0:(bad?.75:.45)*(1-.45*glad);f[Hurt]=bad?.4*glad:0;talks(f,t,meets+1.85,.75,2)}},whole,eye)
  cloth??=rugOver(world);cloth.mesh.visible=true;const j=inner?0:1;cloth.over(me.elbows[j],me.wrists[j])
 }
 return {
  update(s:Float32Array,eye?:T.Vector3){
   const tick=s[0],gap=tick-was;was=tick
   // ---- In the lane, on the way in. A ride that is scored begins inside the ring.
   const inside=s[2]+60
   if(s[29]!==1&&inside<-5&&abs(s[1]-gate)<2.6&&abs(near(s[3]))<.5||plan&&s[29]!==1&&gap>=0&&gap<240&&tick-plan.of<1320&&s[2]<-40){
    if(!plan||gap<0||gap>240){
     const at=atWork(course).find(g=>g.job==='tomek'),x=at?at.x-gate:3.4,pace=clip(s[4],2.4,4.2);if(inside>-5||pace<2.5){plan=undefined;return rest()}
     const it:In={from:inside,pace,side:x>0?1:-1,place:{x:60-(at?.z??60.62),z:x,turn:near((at?.yaw??PI)-PI)},says:word.at===undefined?undefined:word.at+.75*(word.long??1.25),along:word.at===0&&inside<-26?clip((word.long??1.25)-2.0,2.5,3.7):undefined};plan={of:tick,at:it,way:wayIn(it)}
    }
    // No horse trots as evenly as the plan. Until he lets go he is where its head is, and from
    // there on the clock runs.
    const {at,way:q}=plan,real=(tick-plan.of)/120,along=(inside-at.from)/at.pace;if(plan.off===undefined&&along>=q.go)plan.off=q.go-real
    const t=plan.off===undefined?along:real+plan.off
    clock=t;seen=plan.way.tomek(t);seen={x:gate+seen.z,z:60-seen.x,turn:seen.turn+PI/2};return comes(t,real,s,eye)
   }
   plan=undefined
   // ---- After the finish. The clock of the horse runs on from it.
   if(s[29]===1&&course.circuit){
    if(gap>=0&&gap<60&&(done||!out)){if(!out)out={of:tick,from:[s[1],s[2],s[3]],side:1}}else if(gap!==0)out=undefined
    done=1
    if(out){
     const t=(tick-out.of)/120
     if(!out.way&&t>=2.95&&t<3.6){
      const w=wayGone(course,...out.from),[metres,beside]=gotTo(w.path,s[1],s[2]),much=clip(metres/goneBy(t),.7,1.2),now:Place={x:s[1],z:-s[2],turn:PI/2-s[3]}
      const wide=beside>2.6
      if(beside<3.6){
       // Never between the lens and the horse, so mostly from the far side: there one sees his face when he looks up. Then from as
       // far round as there is ground. Where he would stand in the picture everywhere he stays at the gate.
       const lens=w.shot?.at,ring=floorOf(course);let best:[number,number]|undefined,least=.15
       for(const from of [1.0,.75,1.3,.5,.3,.12])for(const side of [1,-1]){const q=wayOf({way:w.path,side,from,much,wide}),p=q.tomek(t,now);let r=9;for(let u=2.9;u<meets+2.4;u+=.4){const {x,z}=p(u);r=min(r,free(course,x,-z),58.6-z,ring.north-.4+z,ring.half-.2-abs(x))}
        const hides=lens?covers(q,lens,t,now):0;if(r>.45&&hides<least){least=hides;best=[side,from]}}
       if(best){out.side=best[0];out.way=wayOf({way:w.path,side:best[0],from:best[1],much,wide})}
      }
     }
     if(!parted.on&&out.way&&t>=2.95&&t<9.4&&feels('tomek')&&packOf('tomek')&&s[4]<4.6)return meet(t,s,s[27],eye)
    }
   }else{out=undefined;done=0}
   rest()
  },
  get now(){return {plan,out,seen,clock}},figures,
  // Whoever is here today is made while the ring is, or the first picture of the ride would wait for his clothes and his hair.
  async enter(){for(const who of ['tomek','hanneke'] as const){if(gone)return;if(!feels(who)||!packOf(who)||figures.has(who))continue;const f=get(who);f.me.show(false);f.shade.show(false);await new Promise(go=>setTimeout(go))}},
  dispose(){gone=true;rest();for(const f of figures.values()){f.me.drop();f.shade.drop()}figures.clear();cloth?.drop()}
 }
}
// The rug, folded lengthwise and laid over a forearm: two halves that hang, and a fold on top.
function rugOver(world:T.Object3D){
 const n=14,m=10,wide=.30,P=new Float32Array((n+1)*(m+1)*3),C=new Float32Array(P.length),I:number[]=[],deep=new T.Color(0x14412f),edge=new T.Color(0xb8963f)
 for(let i=0;i<=n;i++)for(let k=0;k<=m;k++){const o=i*(m+1)+k,c=k===0||k===m||i===0||i===n?edge:deep,w=.8+.2*sin(k*2.1+i*.3);C.set([c.r*w,c.g*w,c.b*w],3*o);if(i<n&&k<m)I.push(o,o+m+1,o+1,o+1,o+m+1,o+m+2)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('color',new T.BufferAttribute(C,3));g.setIndex(I);const mat=new T.MeshPhysicalMaterial({vertexColors:true,side:T.DoubleSide,roughness:.94,sheen:.8,sheenRoughness:.5,sheenColor:new T.Color(.12,.20,.15)}),mesh=new T.Mesh(g,mat);mesh.castShadow=mesh.receiveShadow=true;mesh.frustumCulled=false;world.add(mesh)
 const a=V(),x=V(),z=V(),mid=V()
 return {mesh,
  // Elbow and wrist in the world.
  over(elbow:T.Vector3,wrist:T.Vector3){
   x.subVectors(wrist,elbow).setY(0).normalize();z.set(-x.z,0,x.x);mid.lerpVectors(elbow,wrist,.60);const slope=(wrist.y-elbow.y)/max(.05,hypot(wrist.x-elbow.x,wrist.z-elbow.z))
   for(let i=0;i<=n;i++)for(let k=0;k<=m;k++){
    // Across the arm: a half circle of the sleeve, then straight down, a little apart, one half longer.
    const u=(i/n*2-1),along=(k/m-.5)*wide*(1+.10*abs(u)),r=.070,arc=r*PI/2,far=abs(u)*(u<0?.46:.40),q=min(1,far/arc),down=max(0,far-arc),s=u<0?-1:1,fold=.012*sin(k*1.9+s)*clip(down/.2)
    a.copy(mid).addScaledVector(x,along).addScaledVector(z,s*(r*sin(q*PI/2)+.02*clip(down/.3)+fold));a.y+=along*slope*(1-clip(down/.12))+r*cos(q*PI/2)-down+.006*sin(k*2.3);P.set([a.x,a.y,a.z],3*(i*(m+1)+k))
   }
   g.attributes.position.needsUpdate=true;g.computeVertexNormals()
  },
  drop(){world.remove(mesh);g.dispose();mat.dispose()}}
}
onVenue('the team in the lane',({scene,course,low})=>{
 if(!course.circuit||course.land)return
 const t=team(scene,course,low);let eye:T.Vector3|undefined;if(typeof document!=='undefined')awaited(loadCast().then(()=>t.enter()))
 return {update(s){eye??=undefined;t.update(s,eye)},dispose:t.dispose}
})
