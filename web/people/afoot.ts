// A rider who has got down. The horse stands, the reins lie over its neck, the irons are run
// up, and beside its left shoulder stands whoever has just ridden it: the weight on one leg, a
// hand on the neck, and a face that answers.
//
//   afoot(actor,'hurt',seconds,{you:camera.position})      before each actor.pose(...) or view.draw(...)
//   afoot(actor,'joy',seconds,{down:true})                 begins in the saddle: DOWN seconds to get down (afoot-down.ts), then the loop
//   afoot(actor)                                           back into the saddle
//
// It is one body for all six riders, only their lengths differ. Everything is a function of
// `seconds` and comes round after LOOP seconds without a seam: no chance, no memory. What
// happens when stands in the scores below, one for each of the six looks of the career.
//
// The frame is that of the horse: X where it looks, Y up, Z to its right. The person has a
// frame of the same kind, turned to the left by `turn`.
import {Matrix4,Quaternion,Vector3} from 'three'
import {clip,mix} from '../mesh'
import {bell,blank as easy,type Mood,type Way} from '../horse/reactions'
import {idle} from '../horse/life'
import {bent,framed,spineOf,type Body,type Frame,type Seated} from './ride-fall'
import {DOWN,getsDown} from './afoot-down'
export {DOWN}
import {blank,type Face} from './ride-face'

export const LOOP=24
export const looks=['rest','warm','cold','worry','hurt','joy'] as const
export type Look=typeof looks[number]
export type Said={from:number,seconds:number} // when the sentence begins and how long it takes to say
export type Stands={look:Look,t:number,you?:Vector3,says?:Said,free?:boolean,before?:Way['follow'],seat?:Seated} // free: no hand on the horse, for a picture of the person alone; seat: how he sat before he got down

const {sin,cos,exp,PI}=Math,tau=2*PI
const smooth=(t:number)=>{const x=clip(t);return x*x*(3-2*x)}
const V=(x=0,y=0,z=0)=>new Vector3(x,y,z),about=(a:Vector3,by:number)=>new Quaternion().setFromAxisAngle(a,by),X=V(1),Y=V(0,1),Z=V(0,0,1)

// ---- The scores --------------------------------------------------------------------------
// What the eyes are on. The head follows them, and the shoulders follow the head.
type Goal='horse'|'you'|'board'|'down'|'off'|'nose'|'glove'
// Where a hand is. near is the right one, on the side of the horse, far the other.
type Near='neck'|'stroke'|'pat'|'scratch'|'hang'|'glove'
type Far='hang'|'hip'|'glove'|'nose'|'reins'
type Score={
 eyes:readonly (readonly [number,Goal])[],near:readonly (readonly [number,Near])[],far:readonly (readonly [number,Far])[]
 weight:readonly (readonly [number,number])[] // 1 all of it on the leg beside the horse, -1 on the other
 breath?:readonly number[],nods?:readonly number[],shakes?:readonly number[] // when she blows out air, nods, shakes her head
 slump:number // how far the chest hangs forward
}
const scores:Record<Look,Score>={
 rest:{slump:.05,eyes:[[0,'horse'],[3.4,'you'],[8.6,'horse'],[12.8,'glove'],[15.6,'you'],[19.4,'board'],[21.8,'horse']],near:[[0,'neck'],[8.9,'scratch'],[12.2,'glove'],[16.2,'neck']],far:[[0,'hang'],[12.3,'glove'],[16,'hang']],weight:[[0,-1],[11.6,.7],[17.2,-1]],breath:[20.6]},
 warm:{slump:.02,eyes:[[0,'horse'],[2.6,'you'],[8.2,'nose'],[12.6,'you'],[18.2,'horse'],[21,'you']],near:[[0,'stroke'],[3,'neck'],[18.4,'stroke'],[22.6,'neck']],far:[[0,'hang'],[8.5,'nose'],[12.3,'hang']],weight:[[0,-1],[8.4,.6],[12.8,-1]],nods:[4.4]},
 cold:{slump:-.02,eyes:[[0,'off'],[4.2,'glove'],[8.4,'you'],[11.6,'off'],[15.4,'board'],[19.2,'you'],[21.4,'off']],near:[[0,'hang'],[3.8,'glove'],[8.2,'hang']],far:[[0,'hip'],[3.9,'glove'],[8.4,'hip']],weight:[[0,-1],[13.4,.8],[21.8,-1]]},
 worry:{slump:.09,eyes:[[0,'down'],[3.8,'horse'],[7,'you'],[11.4,'nose'],[15.8,'horse'],[18.2,'you'],[22,'down']],near:[[0,'stroke'],[5,'neck']],far:[[0,'hang'],[11.6,'nose'],[15.6,'hang']],weight:[[0,-1],[11.2,.7],[16.4,-1]],breath:[6]},
 hurt:{slump:.13,eyes:[[0,'down'],[4.6,'board'],[7.6,'down'],[9.6,'horse'],[13.2,'you'],[18.6,'down'],[21,'horse']],near:[[0,'neck'],[9.8,'stroke'],[13.6,'neck']],far:[[0,'hang']],weight:[[0,-1],[15,-.4],[20,-1]],breath:[2.2,17.6],shakes:[7.7]},
 joy:{slump:-.05,eyes:[[0,'you'],[4.4,'horse'],[8,'board'],[11.6,'you'],[17.4,'nose'],[21.6,'you']],near:[[0,'neck'],[4.5,'pat'],[7.6,'neck']],far:[[0,'hang'],[17.6,'nose'],[21.3,'hang']],weight:[[0,-1],[17.2,.6],[21.8,-1]],nods:[9.4,12.6],breath:[8.2]}
}
const alone={near:[[0,'hang']],far:[[0,'hang']]} as const,scoreOf=(look:Look,free?:boolean):Score=>free?{...scores[look],...alone}:scores[look]
// Two entries of a list, how far the second has come, for how long it is on, and when the first one began. Before the first one
// the last one still holds.
function on<K>(list:readonly (readonly [number,K])[],t:number,takes:number):readonly [K,K,number,number,number]{
 let i=list.length-1;while(i>0&&list[i][0]>t)i--
 const now=list[i],before=list[(i+list.length-1)%list.length],since=now[0]>t?t+LOOP-now[0]:t-now[0]
 return [before[1],now[1],list.length<2?1:smooth(since/takes),since,since+(now[0]-before[0]+LOOP)%LOOP]
}
// How far one of them is on, 0 to 1.
const share=<K>(list:readonly (readonly [number,K])[],t:number,takes:number,...of:K[])=>{const [a,b,w]=on(list,t,takes);return +of.includes(a)*(1-w)+ +of.includes(b)*w}
const often=(times:readonly number[]|undefined,t:number,f:(age:number)=>number)=>(times??[]).reduce((s,at)=>s+f(((t-at)%LOOP+LOOP)%LOOP),0)
// A wave that fits n times into the loop.
const round=(t:number,n:number,late=0)=>sin(tau*n*t/LOOP+late)

// ---- The horse ----------------------------------------------------------------------------
// It stands beside its rider and knows where he is: one ear is always with him. When a hand comes
// to its nose it brings the head round, and when it is scratched it makes a long lip.
export function mindOf({look,t,free}:Stands,clock:number,seed:number):Mood{
 const own=idle(clock,seed,.45),q=((t%LOOP)+LOOP)%LOOP,score=scoreOf(look,free),m:Mood={...easy(),...own,ears:[...own.ears],curl:[...own.curl],rest:[...own.rest]}
 const nose=share(score.far,q,1.1,'nose'),nice=share(score.near,q,.9,'scratch','stroke'),pat=share(score.near,q,.5,'pat')
 m.neck+=-.13-.30*nose-.05*nice;m.head+=.02+.10*nose;m.bend+=.10+.26*nose+.05*nice;m.face+=.05+.12*nose;m.lid+=.10+.25*nice+.12*nose
 m.ears[0]=mix(m.ears[0]*.4-.34+.16*round(q,3,seed),.25,.7*nose);m.ears[1]=mix(m.ears[1]*.7+.12,.35,.7*nose)
 // They have both worked. It blows, and slower towards the end of a sentence than at its start.
 m.heave=Math.max(m.heave,.55);m.nostril+=.28;m.twitch+=.25*pat*Math.abs(sin(tau*2.1*q))
 return m
}
// The horse feels him go, and is itself again before it is with him.
const blend=(a:Readonly<Mood>,b:Mood,k:number):Mood=>{const out:Record<string,unknown>={...b};for(const [n,v] of Object.entries(b)){const w=(a as unknown as Record<string,unknown>)[n];if(typeof v==='number'&&typeof w==='number')out[n]=mix(w,v,k);else if(Array.isArray(v)&&Array.isArray(w))out[n]=v.map((q,i)=>typeof q==='number'?mix(w[i]??q,q,k):q)}return out as unknown as Mood}
// Puts the rider on the ground, or without a look back into the saddle.
type Limb={arm:{position:Vector3},sleeve:{position:Vector3},wrist:Vector3,hand:{quaternion:Quaternion},shin:{position:Vector3},shoe:{position:Vector3,quaternion:Quaternion}}
type Sits={root:{userData:Record<string,unknown>},way:Way,torso?:{position:Vector3,quaternion:Quaternion},back?:{thoracic:Matrix4},face?:{position:Vector3,quaternion:Quaternion},limbs?:readonly Limb[]}
// The seat that was drawn last, joint for joint.
const seatOf=({torso,back,face,limbs}:Sits):Seated|undefined=>torso&&back&&face&&limbs?{hip:torso.position.clone(),turn:torso.quaternion.clone(),chest:new Quaternion().setFromRotationMatrix(back.thoracic),face:face.quaternion.clone(),head:face.position.clone(),
 shoulders:limbs.map(l=>l.arm.position.clone()),elbows:limbs.map(l=>l.sleeve.position.clone()),wrists:limbs.map(l=>l.wrist.clone()),hands:limbs.map(l=>l.hand.quaternion.clone()),knees:limbs.map(l=>l.shin.position.clone()),ankles:limbs.map(l=>l.shoe.position.clone()),feet:limbs.map(l=>l.shoe.quaternion.clone())}:undefined
export function afoot(actor:Sits,look?:Look,seconds=0,{you,says,free,down}:{you?:Vector3,says?:Said,free?:boolean,down?:boolean}={}){
 const {root:{userData},way}=actor,had=userData.afoot as Stands|undefined
 if(!look){if(had){way.follow=had.before;delete userData.afoot}return}
 const now:Stands=had??{look,t:seconds,before:way.follow,seat:down?seatOf(actor):undefined}
 if(!had)way.follow=(s,revision,clock)=>{now.before?.(s,revision,clock);const own=mindOf(now.seat?{...now,t:Math.max(0,now.t-DOWN)}:now,clock??0,way.seed??0),k=now.seat?smooth((now.t-1.2)/1.4):1;way.mood=k<1?blend(way.mood,own,k):own}
 userData.afoot=Object.assign(now,{look,t:seconds,you,says,free})
}

// ---- The body -----------------------------------------------------------------------------
// Where they stand, in metres in the frame of the horse at rest, and how far they are turned away from it.
export const SPOT={x:.86,z:-.62,turn:.62}
// How high the ankle is above the sand.
const SOLE=.082
type Held={at:Vector3,q:Quaternion,flat:number,closed:number,pole:Vector3}
// From one direction towards another, all the way at the same pace.
const turned=(p:Vector3,q:Vector3,k:number)=>{const a=Math.acos(clip(p.dot(q),-1,1)),d=sin(a);return d<1e-4?p.clone():p.clone().multiplyScalar(sin((1-k)*a)/d).addScaledVector(q,sin(k*a)/d)}
// Fingers along x, and the back of the right hand or the palm of the left one along z.
const grip=(x:Vector3,z:Vector3)=>{const a=x.clone().normalize(),c=z.clone().addScaledVector(a,-a.dot(z)).normalize();return framed(a,V().crossVectors(c,a),c)}
export type Beside={
 neckM:Matrix4,headM:Matrix4,you:Vector3
 side:(x:number,y:number)=>number // how thick the neck is there, from its middle
 wrist:(q:Quaternion,j:number)=>Vector3 // from where the rein lies in a hand to its wrist
}
export type Standing=Body&{face_:Face,gaze:number,raise:number,close:number,flat:number[],closed:number[],sway:number}
export function standsAt(b:Frame,s:Stands,h:Beside,who:number):Standing{
 if(!s.seat)return standing(b,s,h,who)
 const end=standing(b,{...s,t:Math.max(0,s.t-DOWN),says:s.says&&{...s.says,from:s.says.from-DOWN}},h,who);return s.t<DOWN?getsDown(b,s.seat,end,Math.max(0,s.t),SOLE):end}
function standing(b:Frame,{look,t:at_,says,free}:Stands,h:Beside,who:number):Standing{
 const t=((at_%LOOP)+LOOP)%LOOP,score=scoreOf(look,free),mood=score.slump
 const breath=round(t,look==='hurt'||look==='joy'?8:7),sigh=often(score.breath,t,a=>bell(a-.35,.35,.35,1.1)),inhale=often(score.breath,t,a=>bell(a,.30,.05,.4))
 const eyeOf=apply(V(1.24,1.86,-.10),h.headM),noseAt=apply(V(1.42,1.60,-.02),h.headM)
 // ---- Where to look, before the trunk is there: from about where the eyes will be.
 const tall=SOLE+b.thigh+b.shin+b.face.y,from=V(SPOT.x+.06,tall-.02,SPOT.z)
 const goal=(g:Goal)=>g==='horse'?eyeOf:g==='nose'?noseAt:g==='you'?h.you:g==='board'?V(7,5.2,-15):g==='down'?V(1.55,.15,-1.15):g==='glove'?V(1.08,.98,-.80):V(9,1.3,-3)
 const aimed=(g:Goal)=>{const d=goal(g).clone().sub(from);return [Math.atan2(-d.z,d.x),Math.atan2(d.y,Math.hypot(d.x,d.z))] as const}
 const toward=(takes:number)=>{const [a,c,w]=on(score.eyes,t,takes),p=aimed(a),q=aimed(c);return [mix(p[0],q[0],w),mix(p[1],q[1],w)] as const}
 const eyes=toward(.16),head=toward(.62),slow=toward(1.25)
 const open=(yaw:number,most:number)=>most*Math.tanh((yaw-SPOT.turn)/most)
 // ---- Hips over the leg that carries, knee and shoulder give way to the other side.
 const [wa,wb,ww]=on(score.weight,t,1.5),w=mix(wa,wb,ww)+.05*round(t,2)+.03*round(t,5,1),turn=SPOT.turn+.34*open(slow[0],1.1),me=about(Y,turn)
 const out=(v:Vector3)=>v.applyQuaternion(me).add(V(SPOT.x,0,SPOT.z)),base=about(Y,SPOT.turn),planted=(x:number,z:number)=>V(x,SOLE,z).applyQuaternion(base).add(V(SPOT.x,0,SPOT.z))
 // The feet stay where they are for the whole time.
 const ankles=[planted(-.035,-b.hip-.004),planted(.045,b.hip+.050)],toes=[.16,.42]
 const tip=-.115*w,hip=out(V(.012+.010*round(t,3),0,.062*w+.004*round(t,5))),leg=b.thigh+b.shin
 const pelvis=me.clone().multiply(about(X,tip)).multiply(about(Z,.03-.25*mood))
 const joints=[-1,1].map(s=>V(0,0,b.hip*s).applyQuaternion(pelvis))
 // As high as the straighter of the two legs lets them be.
 const high=joints.map((j,i)=>{const d=V().copy(hip).add(j).sub(ankles[i]);return SOLE+Math.sqrt(Math.max(.1,(.983*leg)**2-d.x*d.x-d.z*d.z))-j.y}),soft=.006
 hip.y=-soft*Math.log(exp(-high[0]/soft)+exp(-high[1]/soft))
 // ---- Trunk: it turns after the head, tips against the hips and breathes.
 const reach=share(score.far,t,.9,'nose'),busy=share(score.near,t,.8,'glove'),lean=mood+.16*reach+.10*busy+.05*sigh-.05*inhale-.012*breath
 const chest=about(Z,-lean).multiply(about(X,-1.45*tip+.035*share(score.near,t,.8,'neck','stroke','pat','scratch'))).multiply(about(Y,.36*open(slow[0],1.0)+.22*reach))
 const ribs=pelvis.clone().multiply(chest),{thoracic}=spineOf(chest),place=(v:Vector3)=>v.clone().applyMatrix4(thoracic).applyQuaternion(pelvis).add(hip)
 // ---- Head. It is never held quite still.
 const nod=often(score.nods,t,a=>.13*sin(tau*a/.62)*bell(a,.10,1.05,.25)),no=often(score.shakes,t,a=>.17*sin(tau*a/.80)*bell(a,.2,1.3,.4))
 const talk=says?clip(Math.min((at_-says.from)/.15,(says.from+says.seconds-at_)/.2)):0,voice=at_*tau
 const own=Math.atan2(-V(1).applyQuaternion(ribs).z,V(1).applyQuaternion(ribs).x),yaw=own+1.12*Math.tanh((mix(head[0],own,.10)-own)/1.12)+no+.018*round(t,5,2)+talk*.030*sin(1.1*voice),pitch=.46*Math.tanh(.74*head[1]/.46)-.30*Math.max(0,mood)-.10*sigh+nod+.012*round(t,7,1)+talk*.028*sin(1.7*voice)
 const face=about(Y,yaw).multiply(about(Z,pitch)).multiply(about(X,.035*w+.05*(look==='warm'||look==='worry'?share(score.eyes,t,.7,'you'):0)+.012*round(t,3,2)))
 const nape=place(b.nape),neck=ribs.clone().slerp(face,.5),top=b.face.clone().sub(b.nape).applyQuaternion(neck).add(nape)
 const body:Body={hip,turn:pelvis,chest,face,head:top,shoulders:[],elbows:[],wrists:[],hands:[],hips:[],knees:[],ankles:[],feet:[]}
 // ---- Hands ----------------------------------------------------------------------------
 const [,shoulderY,wide]=b.shoulder.toArray(),local=(x:number,y:number,z:number)=>out(V(x,y,z)),dir=(x:number,y:number,z:number)=>V(x,y,z).applyQuaternion(me),level=hip.y
 // A flat hand on the neck: the fingers up along it and the palm on the hair.
 const onNeck=(x:number,y:number,up:number,off=0):Held=>{
  const n=V(0,.16,-1).transformDirection(h.neckM),q=grip(V(cos(up),sin(up),.10).transformDirection(h.neckM),n)
  return {at:apply(V(x,y,-h.side(x,y)-.016-off),h.neckM),q,flat:.86,closed:0,pole:dir(-.62,-.85,.30)}
 }
 const hangs=(j:number):Held=>{const s=j?1:-1,swing=.012*round(t,3,j*2)+.010*breath;return {at:place(V(b.shoulder.x,shoulderY,wide*s)).add(dir(.075+swing,-(b.upper+b.fore)*.965-.055,s*(.045+.004*breath))),q:grip(dir(.26,-1,.04*-s),dir(.30*s,-.02,1)),flat:.10,closed:.12,pole:dir(-1,.05,s*.38)}}
 const tug=often([(score.near.find(n=>n[1]==='glove')?.[0]??0)+1.0],t,a=>bell(a,.18,.05,.30)+bell(a-.7,.18,.05,.30)+.8*bell(a-1.45,.18,.12,.35))
 const gloved=():Held=>({at:local(.250,level+.175+.004*breath,.055),q:grip(dir(.52,.10,-.85),dir(.12,1,.05)),flat:.55,closed:.1,pole:dir(-.62,-.85,.36)})
 const nearly=(k:Near,since:number):Held=>{
  if(k==='hang')return hangs(1)
  if(k==='glove')return gloved()
  if(k==='stroke'){const p=.5-.5*cos(tau*since/2.4);return onNeck(mix(.76,.86,p),mix(1.42,1.56,p),mix(1.40,1.20,p))}
  if(k==='pat'){const beat=Math.abs(sin(PI*since*2.1));return onNeck(.80,1.49,1.25,.055*beat)}
  if(k==='scratch'){const p=onNeck(.73+.014*sin(tau*2.6*since),1.55+.018*cos(tau*2.6*since),1.35,.012);return {...p,flat:.45}}
  return onNeck(.80,1.47,1.32)
 }
 const farther=(k:Far):Held=>{
  if(k==='hip')return {at:local(.055,level+.085,-b.hip-.105),q:grip(dir(.80,-.52,.42),dir(-.25,.25,1)),flat:.35,closed:.25,pole:dir(-.60,.05,-1)}
  if(k==='glove'){const r=gloved(),x=V(1).applyQuaternion(r.q);return {at:r.at.addScaledVector(x,-.062-.022*tug).add(dir(-.030,.038,-.030)),q:grip(dir(.50,-.30,.82),dir(-.05,-1,-.35)),flat:0,closed:.62,pole:dir(-.35,-.72,-.70)}}
  if(k==='nose'){
   const rub=.045*round(t,16),n=V(.935,.355,-.30).transformDirection(h.headM)
   return {at:apply(V(1.405-.35*rub+.030,1.665+.93*rub,-.055),h.headM).addScaledVector(n,.018),q:grip(V(-.20,.62,.75).transformDirection(h.headM),n.negate()),flat:.9,closed:0,pole:dir(-.22,-1,-.12)}
  }
  return hangs(0)
 }
 // A hand goes from one place to another in a bow in front of its shoulder, never through it.
 // To the nose the left one goes low, in front of the belt, with the elbow at the ribs, and up only at the end.
 const bow=(p:Vector3,q:Vector3,k:number,low:boolean)=>{
  const l=mix(p.length(),q.length(),k)*(1-(low?.27:0)*4*k*(1-k));p.normalize();q.normalize();const far=.5-.5*p.dot(q),m=p.clone().add(q).addScaledVector(low?dir(.62,-1.05,-.12):dir(1,-.10,0),low?1.15:2.2*far*far).normalize()
  return turned(turned(p,m,k),turned(m,q,k),k).setLength(l)}
 const flat:number[]=[],closed:number[]=[]
 for(const j of [0,1]){
  const s=j?1:-1,shrug=.010*breath-.012*sigh+.014*inhale-.020*Math.max(0,mood)
  const [a,c,k,since,longer]=j?on<Near|Far>(score.near,t,1.15):on<Near|Far>(score.far,t,1.15),make=(n:Near|Far,q:number)=>j?nearly(n as Near,q):farther(n as Far),p=k<1?make(a,longer):undefined,q=make(c,since),low=!j&&(a==='nose'||c==='nose')&&k<1,shoulder=place(V(b.shoulder.x+.02*(j?0:reach),shoulderY+shrug,wide*s)),held=p?{at:bow(p.at.sub(shoulder),q.at.sub(shoulder),k,low).add(shoulder),q:p.q.slerp(q.q,k),flat:mix(p.flat,q.flat,k),closed:mix(p.closed,q.closed,k),pole:p.pole.lerp(q.pole,k).lerp(dir(-.80,-1,-.62),low?3.2*k*(1-k):0)}:q
  const wrist=h.wrist(held.q,j).add(held.at)
  const elbow=bent(shoulder,wrist,b.upper,b.fore,held.pole,0)
  body.shoulders.push(shoulder);body.elbows.push(elbow);body.wrists.push(wrist);body.hands.push(held.q);flat.push(held.flat);closed.push(held.closed)
  // ---- Legs. The one that rests has a soft knee that falls a little inwards.
  const joint=joints[j].clone().add(hip),ankle=ankles[j].clone(),toe=SPOT.turn-s*toes[j]
  body.hips.push(joint);body.knees.push(bent(joint,ankle,b.thigh,b.shin,V(cos(toe),0,-sin(toe)),0));body.ankles.push(ankle);body.feet.push(about(Y,toe))
 }
 // ---- Face -------------------------------------------------------------------------------
 const seen=share(score.eyes,t,.7,'you'),dear=share(score.eyes,t,.7,'horse','nose'),f=mien(look,t,seen,dear,sigh,who)
 if(talk){
  // Syllables, four and a half a second, no two alike. The lips close between the words.
  const beat=Math.abs(sin(2.25*voice)),word=.55+.45*sin(1.31*voice)*sin(.83*voice+1)
  f.jaw+=talk*.17*beat*word;f.blow+=talk*.20*Math.max(0,sin(1.13*voice+2))*beat;f.press*=1-.8*talk;f.grin+=talk*.12*beat*(1-f.grin)
  f.browOut+=.14*talk*Math.max(0,sin(.55*voice))
 }
 // The eyes rest a little beside where the head points, and are there before it.
 const gaze=-clip(eyes[0]-yaw+no*.9,-.6,.6)+.012*round(t,11)*round(t,7),raise=clip(eyes[1]-pitch,-.42,.34)
 // A blink with each great turn of the eyes, and some between them.
 const blinkAt=[...score.eyes.map(e=>e[0]+.03),1.9,6.4,10.3,14.1,17.0,20.2],lid=often(blinkAt,t,a=>a<.20?sin(PI*a/.20)**.7:0)
 return Object.assign(body,{face_:f,gaze,raise,close:clip(Math.max(lid,f.close+.75*Math.max(0,-raise))),flat,closed,sway:.035*round(t,3)})
}
// What the face says. `seen` is how much it looks at us, `dear` how much at the horse.
function mien(look:Look,t:number,seen:number,dear:number,sigh:number,who:number):Face{
 const f=blank(),stir=(n:number,late=0)=>round(t,n,late+who),both=(k:'browDown'|'cheek'|'smile'|'nose',l:number,r=l)=>{f[(k+'L') as 'cheekL']+=l;f[(k+'R') as 'cheekR']+=r}
 both('browDown',.03+.02*stir(3),.03+.02*stir(5));f.press+=.05+.03*stir(4)
 if(look==='rest'){both('smile',.07+.10*dear,.05+.08*dear);both('cheek',.06+.12*dear);f.browOut+=.06*seen}
 if(look==='warm'){const w=.55+.45*Math.max(seen,.7*dear)+.05*stir(5);both('cheek',.62*w,.58*w);both('smile',.52*w,.46*w);f.grin+=.42*w*seen;f.browOut+=.10*seen;f.press=0}
 if(look==='joy'){const w=.80+.20*seen+.05*stir(7);both('cheek',.88*w,.84*w);both('smile',.66*w,.62*w);f.grin+=.85*w;f.jaw+=.05+.10*seen*Math.max(0,stir(9));f.browOut+=.14;f.press=0}
 if(look==='cold'){both('browDown',.40+.12*seen,.34+.12*seen);f.press+=.30;f.close+=.13;f.down+=.20;both('nose',.14,.08)}
 if(look==='worry'){f.browIn+=.86+.08*stir(3);both('browDown',.14,.20);f.press+=.14*(1-seen);f.down+=.26;f.jaw+=.05*seen;f.wide+=.16*seen}
 if(look==='hurt'){f.browIn+=.78+.16*seen;both('browDown',.12,.18);f.press+=.30+.10*seen;f.down+=.50;both('cheek',.16);f.close+=.10}
 f.jaw+=.12*sigh;f.blow+=.55*sigh;f.press*=1-sigh;f.close+=.12*sigh
 return f
}
const apply=(p:Vector3,m:Matrix4)=>p.clone().applyMatrix4(m)
