// The people of the prize-giving, in the frame of the horse whose rider is honoured: a lady of
// the committee, the president of the show and a young steward with the tray. They have
// walked up when his picture begins. The lens stands at the horse's left, so she and the steward come from the
// other side and look towards it over the horse's nose, and only the president stands on the near side, at the knee.
// She takes the rosette off the tray, reaches across the forehead, where the
// horse knows about her before she is there, pins it to the end of the browband and tugs at it. The president
// gives his hand up to the rider: palm in palm, two shakes. Then they stand clear and clap.
//
//   const g=givers(scene,{actor,rosette,low,times:{you,next,end}})     once the pair and its rosette are there
//   g.pose(seconds,place,eye,rider)      before each picture; g.reach says where his hand is; g.drop() at the end
//
// Nobody moves at the same time as another, nobody goes behind a horse, and all of it is
// a function of the seconds. The bodies come from public/crowd/givers.bin, only when a ceremony is ahead.
import * as T from 'three'
import type {Mood,Way} from '../horse/reactions'
import {load,packOf} from './cast-body'
import {fetchLocks,locks} from './cast-locks'
import {ahead,clap,clip,ease,mix,path,rig,steps,swell,toward,tread,type Doing,type Hold,type Look,type Path,type Person,type Place,type Rig,type Turn} from './cast-rig'
import {Joy,Warm,Worry,talks} from './cast-say'
import {lapping,lifts,type Name} from '../show/honour/cuts'
import {lasts,moment,shakes} from './ride-moments'
import type {Sees} from './ride-pose'

const {PI,sin,cos,exp,max,min,abs}=Math,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
const crew=['madame','president','steward'] as const
let coming:Promise<void>|undefined,failed=false
// They come with the first ceremony. `giversPending` is true while a picture should still wait for them.
export const fetchGivers=()=>coming??=Promise.all([load('./crowd/givers.bin'),fetchLocks()]).then(()=>undefined).catch(e=>{failed=true;console.warn('Nobody hands over the prize: '+(e as Error).message)})
export const giversReady=()=>crew.every(w=>packOf(w))
let asked=0
export const giversPending=()=>{if(giversReady()||failed)return false;void fetchGivers();asked||=performance.now();return performance.now()-asked<6000}

const EDGE=.046                                   // she holds the rosette by its edge, so far from the middle of it
const HEEL=.185                                    // how much steeper her foot stands, tools/assets/people/givers.py
const people:Record<typeof crew[number],Person>={
 madame:{who:'madame',heel:HEEL,ball:.126,wide:.066,apart:.085,beat:.31,slack:.004},
 president:{who:'president',ball:.142,wide:.105,belly:.055,apart:.135,beat:.77,slack:.006},
 steward:{who:'steward',ball:.146,wide:.085,apart:.10,beat:.12,slack:.003,tuck:.26}}
// A pin goes in under the thumb: on to the strap, it doesn't take, a little off again with a turn of the wrist, and in. Metres that the hand is
// off the strap, how far it is turned, and how much of the rosette is hers still.
const fastens=(u:number)=>({off:.030*(1-ease(u/.24))+.017*swell(u-.40,.44,.18,.22),turn:.30*swell(u-.34,.52,.20,.26)-.16*swell(u-.80,.26,.12,.12),hers:1-ease((u-.70)/.22)})
// Seconds of the ceremony: when the picture of the rider begins, when the next one begins, when it is over.
export type Times={you:number,next:number,end:number}
// The middle of his palm in the world, how far it is up, and how much of a handshake it is. `place` is where the palms meet and `along` the way
// the fingers of the rider point there.
export type Reach={at:T.Vector3,up:number,held:number,place:T.Vector3,along:T.Vector3}
export type Givers=ReturnType<typeof givers>
// Everything that happens has its second here, so that whoever films it can ask.
export function score({you,next}:Times){
 const long=min(5.2,next-you),pin=you+.16*long+.10,free=pin+1.10,hold=max(pin+1.15,you+.47*long),up=hold-.55,down=hold+1.55,back=max(free+.80,next-.65)
 return {take:you-1.15,go:you-.87,pin,free,back,step:pin-.55,up,hold,down,away:down+.05,clap:max(back+2.2,down+1.6),word:max(back+3.6,down+3.0)}
}
// Where they stand: she and the tray on the far side of the horse, he at the knee of the rider.
const spots={tray:[1.02,1.30],waits:[1.60,.80],pins:[1.42,.44],clear:[1.02,1.62],aside:[.95,2.32],his:[-.04,-1.60],hand:[.38,-.94],off:[-.06,-1.70]} as const
// Where palm meets palm, and the way the fingers of the rider point there. He and the rider both have it from here.
export const meets={at:[.32,1.695,-.460],along:[.08,-.50,-.86]} as const
export function givers(world:T.Object3D,{actor,rosette,low=false,times,place:rank=1}:{actor:{horse:T.SkinnedMesh,way:Way},rosette?:T.Object3D,low?:boolean,times:Times,place?:number}){
 const s=score(times),[lady,his,boy]=crew.map(w=>rig(world,people[w],low)),shadows=[lady,his,boy].map(()=>tread(world)),tray=traySet(rank),poll=actor.horse.skeleton.getBoneByName('Poll')!
 // From near by every one of their hairs is there: cast-locks.ts.
 const hair=low?[]:[lady,his,boy].flatMap((p,i)=>locks(world,crew[i],p.body,p.stage)??[])
 world.add(tray.root)
 // They stand beside the horse and have the light of the place as it does (web/light/bounce.ts).
 for(const o of [lady.mesh,his.mesh,boy.mesh,tray.root])o.userData.beside=true
 const at=(k:keyof typeof spots,turn:number)=>({x:spots[k][0],z:spots[k][1],turn}),faces=(k:keyof typeof spots,x:number,z:number)=>toward(x-spots[k][0],z-spots[k][1])
 // They come across the grass from two sides, and not in one line. Where another horse stands at that side they come from ahead,
 // and don't go back so far.
 const near=rank===2||rank>3,come=(k:keyof typeof spots,lag:number,d:number,side:number):{x:number,z:number,turn:number}=>{const a=side<0?[.50,-.87]:near?[.99,.10]:[.62,.78];return {x:spots[k][0]+a[0]*d+lag,z:spots[k][1]+a[1]*d,turn:toward(-a[0]*d-lag,-a[1]*d)}}
 const last=near?{x:1.50,z:.98}:{x:spots.clear[0],z:spots.clear[1]},aside=near?{x:1.02,z:1.55}:{x:spots.aside[0],z:spots.aside[1]}
 const P:Record<string,Path>={
  madame:path([{at:s.take-.70-4.6,...come('waits',.30,5.7,1)},{at:s.take-.60,go:s.go,...at('waits',faces('waits',1.22,.94))},{at:s.pin-.32,go:s.back,...at('pins',toward(-.10,-.99)),soft:.36},{at:s.back+1.9,...last,turn:toward(-.45-last.x*.4,-.20-last.z),back:true}]),
  president:path([{at:s.take+.10-4.4,...come('his',-.45,5.0,-1)},{at:s.take+.25,go:s.step,...at('his',faces('his',.35,.4))},{at:s.step+.95,go:s.away,...at('hand',toward(-.02,1)),soft:.36},{at:s.away+1.7,...at('off',faces('off',.75,.45)),back:true}]),
  steward:path([{at:s.take-1.05-4.6,...come('tray',.05,5.5,1)},{at:s.take-.85,go:s.back+.35,...at('tray',toward(.46,-.89)),soft:.7},{at:s.back+2.3,...aside,turn:toward(.25-aside.x,-.3-aside.z),back:true}])}
 const S=Object.fromEntries(Object.entries(P).map(([k,w])=>[k,steps(w,-1.4,times.end+2,k==='steward'?.55:k==='madame'?.47:.58,people[k as 'madame'].wide,k==='president'?1:0)]))
 // ---- What moves while they are there, in the frame of the horse.
 const pinned=rosette?.matrix.clone(),keep=rosette?{p:rosette.position.clone(),q:rosette.quaternion.clone()}:undefined,frame=new T.Matrix4(),back=new T.Matrix4(),bridle=new T.Matrix4(),head=new T.Matrix4()
 const seat=V(1.176,1.95,-.12),out=V(0,0,-1),upward=V(0,1,0),ahead_=V(1,0,0),cheek=V(1.20,1.74,.13),eyeOf=V(1.24,1.86,-.10),rider=V(-.02,2.42,0),lens=V(3,1.6,-3),nose=V(1.55,1.45,0),bridge=V(1.42,1.62,-.03)
 const reach:Reach={at:V(),up:0,held:0,place:V(),along:V()}
 const trayAt=(t:number)=>{const b=P.steward(t),sway=.006*sin(t*1.7),c=cos(b.turn),z=sin(b.turn),d=.395+.004*sin(t*.9);return {p:V(b.x+c*d,1.135+sway+.012*sin(t*5.7)*moving(P.steward,t),b.z-z*d),turn:b.turn}}
 const onTray=(t:number,x:number,y:number,z:number)=>{const q=trayAt(t),c=cos(q.turn),n=sin(q.turn);return V(q.p.x+c*x+n*z,q.p.y+y,q.p.z-n*x+c*z)}
 const own=(me:Rig,p:T.Vector3)=>me.own(p),dir=(me:Rig,x:number,y:number,z:number)=>me.inward(V(x,y,z))
 // ---- Her hands. She holds the rosette by its lower edge, the fingers behind it and the thumb in front.
 const carried=(_t:number,me:Rig):Hold=>({at:me.chest(.30,1.20,.10),to:V(.42,.80,-.38),palm:V(-.72,.52,.22),reach:.14,off:.030,curl:-.05,thumb:.75,pinch:1,out:V(-.45,-1,.42)})
 // Over the rim on the way in and up again before it goes to her: the hand never goes through the tray.
 const picks=(t:number,me:Rig):Hold=>over(0,t,me),lifts=(t:number,me:Rig):Hold=>over(.12,t,me),comes=(t:number,me:Rig):Hold=>({...over(.085,t,me),palm:V(-.35,1,.35)})
 const over=(up:number,t:number,me:Rig):Hold=>({at:own(me,onTray(t,.032,.058+up,.10)),to:dir(me,-.55,.10,-.75),palm:V(-.15,1,.05),reach:.14,off:.030,curl:-.05,thumb:.6,pinch:.7,out:V(-.4,-.8,.6)})
 // Across the forehead, from the front: the back of her hand to the horse, the fingers behind the rosette and the thumb on it.
 const beside=(up:number,off:number,ahead=0)=>seat.clone().addScaledVector(out,off).addScaledVector(upward,up).addScaledVector(ahead_,ahead)
 const pins=(t:number,me:Rig):Hold=>{const {off:push,turn}=fastens(t-s.pin),way=ahead_.clone().multiplyScalar(-.70).addScaledVector(upward,.55).addScaledVector(out,-.12).normalize().applyAxisAngle(out,turn);return {at:own(me,beside(0,.004+push).addScaledVector(way,-EDGE)),to:me.inward(way),palm:dir(me,out.x,out.y,out.z),reach:.14,off:.030,curl:-.05,thumb:.75,pinch:1,out:dir(me,1,-.9,-.1)}}
 // Then she takes the ribbon between two fingers and sees that it holds.
 const tugs=(t:number,me:Rig):Hold=>({at:own(me,beside(-.150-.012*swell(t-s.free-.14,.34,.08,.2),.020)),to:dir(me,-.80*ahead_.x+.10*upward.x,-.80*ahead_.y+.10,-.80*ahead_.z-.12*out.z),palm:dir(me,out.x-.2,out.y+.35,out.z),reach:.135,off:.028,curl:.12,thumb:.7,pinch:.9,out:dir(me,1,-.7,.3)})
 const steadies=(_t:number,me:Rig):Hold=>({at:own(me,cheek),to:dir(me,-.10,.90,-.10),palm:dir(me,-.15,.05,-1),reach:.12,off:.016,curl:.24,thumb:.25,out:dir(me,-.2,-1,.6)})
 const strokes=(t:number,me:Rig):Hold=>({...steadies(t,me),at:own(me,cheek.clone().add(V(.012*sin(t*5),.035*cos(t*5)-.02,0)))})
 // Done: the hand goes down the bridge of the nose, and there it stays while the horse blows.
 const opens=(t:number,me:Rig):Hold=>({at:own(me,bridge),to:dir(me,-.55,.62,-.50),palm:dir(me,-.80,-.45,.10),reach:.10,off:.016+.004*sin(t*7),curl:.26,thumb:.2,out:dir(me,.6,-1,.2)})
 // One hand round the other, before the buckle of her belt.
 const folds=(j:number)=>(t:number,me:Rig):Hold=>({at:me.chest(j?.236:.206,(j?1.094:1.082)+.004*sin(t*1.7),j?-.004:.010),to:V(.10,j?-.10:.10,j?-1:1),palm:V(-1,j?-.12:.12,0),reach:.095,off:.012,curl:j?.36:.28,thumb:j?.95:.85,open:.05,out:V(-.4,-1,j?.7:-.7)})
 const ladyRight:Turn[]=[[-9,1,folds(1)],[s.take-.66,.36,comes],[s.take-.32,.32,picks],[s.take+.03,.24,lifts],[s.take+.24,.44,carried],[s.pin-.62,.62,pins],[s.free-.02,.26,tugs],[s.free+.46,.44,opens],[s.free+1.45,.70,()=>undefined],[s.clap-.7,.6,(t,me)=>clap(t,2.55,1,me,1.40)],[s.clap+6.5,.8,folds(1)]]
 const ladyLeft:Turn[]=[[-9,1,folds(0)],[s.take-.30,.6,()=>undefined],[s.pin-.80,.62,steadies],[s.free+.25,.40,strokes],[s.back-.15,.75,()=>undefined],[s.clap-.7,.55,(t,me)=>clap(t,2.55,0,me,1.40)],[s.clap+6.5,.8,folds(0)]]
 const face=(me:Rig)=>()=>me.eye.clone().add(V(0,-.03,0)),far=()=>V(9,1.2,-4)
 const ladyLooks:Look[]=[[-9,.5,()=>rider],[s.take-1.5,.5,t=>onTray(t,0,.02,0)],[s.take+.12,.5,()=>eyeOf],[s.pin-.62,.35,()=>seat],[s.free+.36,.35,()=>nose],[s.free+1.02,.45,()=>rider],[s.back+1.5,.6,()=>nose],[s.back+2.3,.6,()=>rider],[s.word+.45,.6,face(boy)],[s.word+2.3,.7,()=>rider]]
 // ---- His. One hand up to the rider, open, and it waits there.
 // The place is one for both, and so are the two shakes: ride-moments.ts.
 const palms=V(...meets.at),along=V(...meets.along).normalize(),upright=V(0,1,0).addScaledVector(along,-along.y).normalize(),inner=V().crossVectors(along,upright)
 const offered=(t:number,me:Rig):Hold=>{const on=ease((t-s.hold+.22)/.22)*(1-ease((t-s.down)/.25)),k=1-on;return {at:own(me,V(palms.x+.02*k,palms.y+shakes(t-s.hold+.75)-.035*k,palms.z-.035*k)),to:dir(me,-along.x,-along.y+.10*k,-along.z),palm:dir(me,inner.x,inner.y+.18*k,inner.z),reach:.080,off:.021,curl:mix(.16,.74,on),thumb:mix(.10,.80,on),out:V(-.1,-1,.45)}}
 const lapel=(_t:number,me:Rig):Hold=>({at:me.chest(.245,1.13,-.035),to:V(.30,-.10,1),palm:V(-1,.05,.15),reach:.10,off:.014,curl:.34,thumb:.5,out:V(-.4,-1,-.75)})
 // Before the last button, one hand over the other. Behind the back the shoulders of the coat were pushed up to the ears.
 const waits=(j:number)=>(_t:number,me:Rig):Hold=>({at:me.chest(.262+.026*j,.925-.010*j,j?.022:-.022),to:V(.12,-.45,j?-1:1),palm:V(-1,.10,0),reach:.08,curl:.42,thumb:.35,out:V(-.3,-.6,j?1:-1)})
 const saying=(_t:number,me:Rig):Hold=>({at:me.chest(.34,1.17+.02*sin(_t*3.1),.17),to:V(.85,.30,-.25),palm:V(-.1,.75,-.65),reach:.10,curl:.24,thumb:.1,out:V(-.6,-1,.4)})
 const hisRight:Turn[]=[[-9,1,()=>undefined],[s.take-.2,.8,waits(1)],[s.up-.50,.95,offered],[s.down,.75,()=>undefined],[s.clap+.55,.6,(t,me)=>clap(t,1.9,1,me,1.36,1.15)],[s.word,.7,saying],[s.word+1.9,.7,(t,me)=>clap(t,1.9,1,me,1.36,1.15)],[s.word+7,.9,()=>undefined]]
 const hisLeft:Turn[]=[[-9,1,()=>undefined],[s.take-.1,.8,waits(0)],[s.step+.1,.8,lapel],[s.down+.2,.8,()=>undefined],[s.clap+.55,.6,(t,me)=>clap(t,1.9,0,me,1.36,1.15)],[s.word,.8,lapel],[s.word+1.9,.7,(t,me)=>clap(t,1.9,0,me,1.36,1.15)],[s.word+7,.9,()=>undefined]]
 // Up to the face of the rider, and in the second shake over to the lady: did you see that?
 const hisLooks:Look[]=[[-9,.5,()=>rider],[s.take,.5,()=>seat],[s.up-.55,.45,()=>rider],[s.hold+.62,.45,face(lady)],[s.hold+1.62,.45,()=>rider],[s.away+1.0,.6,()=>eyeOf],[s.away+1.9,.6,()=>rider],[s.word+1.9,.5,()=>nose],[s.word+3.0,.7,()=>rider]]
 // ---- The boy with the tray. He has been told four times not to drop anything.
 // The fingers lie flat under it, the thumb on the rim.
 const rim=(j:number)=>(t:number,me:Rig):Hold=>({at:own(me,onTray(t,-.030,-.009,(j?1:-1)*.212)),to:V(.80,-.05,(j?-1:1)*.52),palm:V(0,1,(j?-1:1)*.06),reach:.10,off:.012,curl:-.25,thumb:.9,pinch:.62,open:.25,out:V(-.6,-1,(j?1:-1)*.55)})
 // One of the two that still have to go has slipped. He carries the tray on one arm and puts it straight, and then he has a hand free.
 const under=(t:number,me:Rig):Hold=>({at:own(me,onTray(t,-.02,-.030,-.02)),to:V(.55,.05,.80),palm:V(0,1,0),reach:.05,off:.022,curl:-.16,thumb:.3,open:.6,out:V(-.4,-1,-.5)})
 const neatens=(t:number,me:Rig):Hold=>({at:own(me,onTray(t,.050+.010*sin(t*9),.030,-.12+.012*sin(t*6))),to:V(.80,-.35,-.45),palm:V(-.15,-1,-.1),reach:.15,off:.02,curl:.20,thumb:.6,pinch:.6,out:V(-.4,-.8,.8)})
 const taps=(t:number,me:Rig):Hold=>({at:own(me,onTray(t,-.050,.012+.020*max(0,sin(t*12.6)),.205)),to:V(.85,-.10,-.35),palm:V(0,-1,-.1),reach:.15,off:.012,curl:.12,thumb:.3,out:V(-.4,-1,.7)})
 const boyRight:Turn[]=[[-9,1,rim(1)],[s.free+.10,.55,neatens],[s.free+1.45,.6,rim(1)],[s.clap+.2,.5,taps],[s.clap+5,.6,rim(1)]],boyLeft:Turn[]=[[-9,1,rim(0)],[s.free-.35,.5,under]]
 const boyLooks:Look[]=[[-9,.5,()=>eyeOf],[s.take-1.0,.4,t=>onTray(t,0,0,0)],[s.take+.45,.5,()=>seat],[s.free+.06,.35,t=>onTray(t,.05,0,-.12)],[s.free+1.15,.5,()=>rider],[s.clap+1.4,.5,far],[s.clap+2.6,.6,face(lady)],[s.clap+4.2,.6,()=>rider]]
 // ---- The horse knows about it: the head comes down and round to her, one ear is with her, and it blinks when she is at the strap.
 const way=actor.way,before=way.follow;let now=0,plain:Readonly<Mood>=way.mood,made:Mood|undefined
 way.follow=(st,revision,clock)=>{
  // What the horse has from elsewhere stays as it is, and may even be locked: this is written on a copy.
  before?.(st,revision,clock);if(way.mood!==made)plain=way.mood;const m:Mood=made={...plain,ears:[...plain.ears]};way.mood=m;const w=ease((now-times.you+1.5)/1.1)*(1-ease((now-s.back-.2)/1.4)),touch=swell(now-s.pin+.05,1.1,.14,.5),blows=swell(now-s.free-.18,1.0,.28,.45),grand=ease((now-s.back-.2)/1.6)
  // It has worked: it breathes, and the nostrils are wide. Then the head goes up, because everybody claps.
  const spent=1-.5*ease((now-times.you)/12);m.heave=max(m.heave,.55*spent);m.nostril+=.30*spent;m.neck+=.10*grand;m.ears[0]=mix(m.ears[0],.95,grand);m.ears[1]=mix(m.ears[1],.80,grand);if(w<=0&&touch<=0)return
  // The head down and a little round to her, one ear with her. When the pin is in it blows at her sleeve.
  m.neck=mix(m.neck,-.20,w)-.05*blows;m.bend=mix(m.bend,-.05,w)-.10*blows;m.face-=.07*blows;m.head+=.03*w-.05*touch+.06*blows;m.lid+=.30*touch+.25*blows;m.puff=max(m.puff,swell(now-s.free-.42,.5,.1,.3));m.ears[1]=mix(m.ears[1],-.80+.45*touch,w);m.ears[0]=mix(m.ears[0],.30,w*.8);m.nostril+=.18*w+.35*blows
 }
 const doing=(t:number):[Rig,Doing][]=>{
  const wary=ease((t-s.go)/.5)*(1-ease((t-s.pin)/.4)),lent=swell(t-s.pin+.62,2.15,.55,.6),laughs=swell(t-s.free-.44,1.5,.30,.6),glad=ease((t-s.free+.1)/.7),told=swell(t-s.word-.75,2.3,.25,.9),given=swell(t-s.up+.5,s.down-s.up+1.0,.6,.7),say=swell(t-s.word-.1,1.75,.2,.3)
  return [
   [lady,{path:P.madame,steps:S.madame,right:ladyRight,left:ladyLeft,looks:ladyLooks,lean:.02+.10*lent-.035*wary-.05*laughs*(1-lent),twist:.60*lent,toes:.55*lent,side:.020*sin(t*.31+1),chin:.02,tilt:.05*glad*(1-lent),arms:.8,
    face:f=>{f[Warm]=max(.35*(1-wary),.95*glad*(1-told));f[Worry]=.42*wary;f[Joy]=max(.34*glad*(1-told),.95*told,.92*laughs);talks(f,t,s.free+1.10,.80,1)}}],
   [his,{path:P.president,steps:S.president,right:hisRight,left:hisLeft,looks:hisLooks,lean:-.035+.13*given,twist:.10*given,side:.026*sin(t*.23+2),chin:.03,arms:.75,nod:-.055*swell(t-s.hold,.5,.2,.25)-.04*swell(t-s.hold-.5,.45,.2,.2),
    face:f=>{f[Warm]=.55+.35*given;f[Joy]=max(.85*given,.35*say);talks(f,t,s.hold+.10,.60,2);talks(f,t,s.word+.15,1.5,3)}}],
   [boy,{path:P.steward,steps:S.steward,right:boyRight,left:boyLeft,looks:boyLooks,lean:-.025,side:.014*sin(t*.27+3),arms:0,sway:.5,
    face:f=>{f[Worry]=.55*(1-ease((t-s.take-.1)/.8));f[Warm]=.75*ease((t-s.free-.4)/.9);f[Joy]=.30*swell(t-s.clap-2.7,1.8,.4,.8)}}]
  ]
 }
 const M=new T.Matrix4(),turned=new T.Quaternion(),X=V(),U=V(),Z=V()
 const self={
  score:s,reach,people:[lady,his,boy] as const,shadows,tray:tray.root,
  // `t` the seconds of the ceremony, `h` where the horse stands and which way it looks (angle about Y), `eye` the lens and
  // `saddle` what they look up to: the face of the rider, in the world.
  pose(t:number,h:Place,eye:T.Vector3,saddle?:T.Vector3){
   now=t;frame.makeRotationY(h.turn).setPosition(h.x,0,h.z);back.copy(frame).invert()
   actor.horse.updateWorldMatrix(true,false);poll.updateWorldMatrix(true,false);head.copy(back).multiply(poll.matrixWorld)
   if(pinned&&keep){bridle.compose(keep.p,keep.q,V(1,1,1)).premultiply(head);bridle.extractBasis(X,U,Z);seat.setFromMatrixPosition(bridle);upward.copy(U).normalize();out.copy(Z).normalize();ahead_.crossVectors(upward,out).normalize();if(ahead_.x<0)ahead_.negate()}
   cheek.set(1.225,1.755,.112).applyMatrix4(head);eyeOf.set(1.24,1.90,-.10).applyMatrix4(head);nose.set(1.46,1.58,.03).applyMatrix4(head);bridge.set(1.440,1.615,-.035).applyMatrix4(head)
   // Bones of the horse rest in the frame of the horse: a place at rest goes with its bone.
   if(saddle)rider.copy(saddle).applyMatrix4(back);lens.copy(eye).applyMatrix4(back)
   for(const [i,[me,d]] of doing(t).entries()){const p=me.pose(t,d,h,eye.distanceTo(V(h.x,1.2,h.z)));shadows[i].set(p.feet,h,me.person.ball)}
   for(const l of hair)l.set(eye)
   const b=trayAt(t);tray.root.position.copy(b.p).applyMatrix4(frame);tray.root.rotation.set(.012*sin(t*1.1),h.turn+b.turn,.010*sin(t*1.4+1))
   // The rosette is on the tray, then in her fingers, then on the bridle.
   if(rosette&&keep){
    const lifted=t>=s.take+.02
    if(t>=s.pin+.92){
     // It holds. She tugs at the ribbon, it gives and swings out, and what the horse does with its head goes through it as well.
     const u=t-s.free-.14,tug=swell(u,.34,.08,.2),after=max(0,u-.30),swings=after>0?exp(-3.4*after)*sin(11*after):0
     rosette.position.copy(keep.p);rosette.quaternion.copy(keep.q).multiply(turned.setFromAxisAngle(X.set(1,0,0),.13*tug-.05*swings)).multiply(turned.setFromAxisAngle(X.set(0,0,1),.10*tug+.15*swings))
    }
    else{
     const q=trayAt(t),k=lifted?ease((t-s.take-.02)/.24):0
     M.makeRotationY(q.turn-PI/2).multiply(new T.Matrix4().makeRotationX(-.95)).setPosition(onTray(t,.045,.055,.10)).premultiply(back.copy(head).invert()).decompose(rosette.position,rosette.quaternion,Z)
     if(k){M.copy(lady.held(1,.14+EDGE,.030)).premultiply(back).decompose(X,turned,Z);rosette.position.lerp(X,k);rosette.quaternion.slerp(turned,k)}
     if(t>s.pin){const k=1-fastens(t-s.pin).hers;rosette.position.lerp(keep.p,k);rosette.quaternion.slerp(keep.q,k)}
    }
   }
   reach.at.copy(his.hands[1]).applyMatrix4(frame);reach.up=swell(t-s.up+.42,s.down-s.up+.95,.9,.6);reach.held=swell(t-s.hold,s.down-s.hold,.2,.2);reach.place.set(...meets.at).applyMatrix4(frame);reach.along.set(...meets.along).transformDirection(frame)
  },
  show(yes:boolean){for(const p of [lady,his,boy])p.show(yes);for(const q of shadows)q.show(yes);for(const l of hair)l.show(yes);tray.root.visible=yes},
  drop(){way.follow=before;if(way.mood===made)way.mood=plain;if(rosette&&keep){rosette.position.copy(keep.p);rosette.quaternion.copy(keep.q)}for(const p of [lady,his,boy])p.drop();for(const l of hair)l.drop();for(const q of shadows)q.drop();tray.drop()}
 }
 void abs;void clip;void ahead
 return self
}
// For the prize-giving as it is filmed (web/show/honour/stage.ts): the pair, its rosette, where it stands, the
// shots in their order and `all` the pairs that stand there. In the one picture without movement his hand is up to the rider.
type Pair={who:{place:number,you?:true},s:Float32Array,friend?:{actor:{root:T.Object3D}}}
export function attend(world:T.Object3D,o:{actor:{root:T.Object3D,horse:T.SkinnedMesh,way:Way,face:T.Object3D},ribbon?:{root:T.Object3D},place:number,s:Float32Array,cuts:readonly {shot:Name,long:number}[],all?:readonly Pair[],roar?:number}){
 if(!giversReady())return
 const from=(shot:string)=>{let at=0;for(const c of o.cuts){if(c.shot===shot)return at;at+=c.long}return at},you=from('you'),one=o.cuts.length===1,long=one?4.2:o.cuts.find(c=>c.shot==='you')?.long??4,h={x:o.s[1],z:-o.s[2],turn:PI/2-o.s[3]},face=V()
 const g=givers(world,{actor:o.actor,rosette:o.ribbon?.root,times:{you,next:you+long,end:o.cuts.reduce((t,c)=>t+c.long,0)},place:o.place})
 // All of them are glad, each by the place (`prize` in ride-moments.ts), until they canter off. This one gives his hand as well.
 let on=0;for(const c of o.cuts){if(lapping(c.shot))break;on+=c.long}
 const first=o.all?.find(p=>p.who.place===1),winner=first?.s.length?V(first.s[1],2.1,-first.s[2]):undefined,others=(o.all??[]).flatMap(p=>p.friend&&p.friend.actor.root!==o.actor.root?[{actor:p.friend.actor,place:p.who.place}]:[])
 // The others turn to the winner when the name is out and all of them have bowed, and once more when the cup goes up, never both in the same moment.
 const turns=(place:number)=>[o.roar!==undefined?o.roar+(place===2?1.05:.35):from('salute')+(place===2?1.7:.9),from('lift')+lifts+(place===2?.4:.9)]
 const glad=(at:number)=>{
  if(at>=min(on,lasts.prize)){moment(o.actor);for(const p of others)moment(p.actor);return}
  moment(o.actor,'prize',at,{to:g.reach.place,along:g.reach.along,at:winner,place:o.place,hand:g.score.hold,sees:turns(o.place),roar:o.roar,nth:1});for(const [i,p] of others.entries())moment(p.actor,'prize',at,{at:winner,place:p.place,hand:-9+1.3*i,sees:turns(p.place),roar:o.roar,nth:1})
 }
 // What the rider has eyes for: the rosette on its way to the bridle, then the face of the man whose hand it is. From one to the
 // other they go in a blink, and when he steps back they are free again.
 const sees={at:V(),much:0} satisfies Sees,watch=(at:number)=>{
  const s=g.score,his=at>s.up-.12,hers=o.ribbon?.root;sees.much=his?1-ease((at-s.down-.70)/.45):.9*ease((at-s.take+.1)/.5)
  if(his||!hers)sees.at.copy(g.people[1].eye).applyMatrix4(ground);else hers.getWorldPosition(sees.at)
  o.actor.root.userData.sees=sees
 },ground=new T.Matrix4().makeRotationY(h.turn).setPosition(h.x,0,h.z)
 // `here`: they still stand at this horse, and not where the cup is handed over (handing.ts).
 return {...g,drop(){moment(o.actor);o.actor.root.userData.sees=undefined;for(const p of others)moment(p.actor);g.drop()},pose:(at:number,eye:T.Vector3,here=true)=>{const t=one?g.score.hold+.5:at;watch(t);o.actor.face.updateWorldMatrix(true,false);if(here)g.pose(t,h,eye,face.setFromMatrixPosition(o.actor.face.matrixWorld));glad(t)}}
}
const moving=(w:Path,t:number)=>{const a=w(t-.1),b=w(t+.1);return clip(Math.hypot(a.x-b.x,a.z-b.z)/.2)}

// ---- The tray: silver, a cloth of dark velvet in it, two rosettes that have still to go, a sash folded in three.
function traySet(rank:number){
 const root=new T.Group(),own:{dispose():void}[]=[],add=(g:T.BufferGeometry,m:T.Material,x=0,y=0,z=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;root.add(o);own.push(g);return o}
 const metal=new T.MeshStandardMaterial({color:0xc9c6bd,metalness:.85,roughness:.30}),velvet=new T.MeshPhysicalMaterial({color:0x101a33,roughness:.96,sheen:1,sheenRoughness:.4,sheenColor:new T.Color(.10,.13,.24)}),satin=new T.MeshPhysicalMaterial({roughness:.42,sheen:.5,sheenRoughness:.4,sheenColor:new T.Color(.5,.5,.5),vertexColors:true,side:T.DoubleSide});own.push(metal,velvet,satin)
 // The sides rise and roll over: one outline, drawn round the corners.
 const round=(w:number,d:number,r:number,n=5)=>{const out:[number,number][]=[];for(let c=0;c<4;c++)for(let i=0;i<=n;i++){const a=(c+i/n)*PI/2,sx=[1,-1,-1,1][c],sz=[1,1,-1,-1][c];out.push([sx*(w/2-r)+r*cos(a),sz*(d/2-r)+r*sin(a)])}return out}
 const rows:[number,number][]=[[-.150,.0],[-.030,.0],[-.012,.004],[-.002,.017],[.004,.021],[.010,.019],[.009,.015],[.002,.013],[-.010,-.003],[-.150,-.004]],P:number[]=[],I:number[]=[],outline=rows.map(([g])=>round(.31+2*g,.45+2*g,max(.004,.045+g))),n=outline[0].length
 rows.forEach(([,y],k)=>outline[k].forEach(([x,z])=>P.push(x,y,z)));for(let k=0;k<rows.length-1;k++)for(let i=0;i<n;i++){const a=k*n+i,b=k*n+(i+1)%n;I.push(a,a+n,b,b,a+n,b+n)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();metal.side=T.DoubleSide;add(g,metal);{const o=round(.283,.423,.032),v=new T.BufferGeometry();v.setAttribute('position',new T.Float32BufferAttribute([0,.006,0,...o.flatMap(([x,z])=>[x,.006,z])],3));v.setIndex(o.flatMap((_,i)=>[0,1+(i+1)%o.length,1+i]));v.computeVertexNormals();add(v,velvet)}
 const tones=[0xa8231f,0x1d4f9a,0x2f7d46,0xc9992a],flat=(r:number,x:number,z:number,tone:number)=>{
  const p:number[]=[],c:number[]=[],ix:number[]=[],rows_:[number,number,number,T.Color][]=[[.016,.060,.0,new T.Color(tone)],[.014,.046,.005,new T.Color(0xf3efe6)],[.010,.032,.009,new T.Color(tone)]]
  for(const [r0,r1,y,col] of rows_){const m=88,b=p.length/3;for(let i=0;i<=m;i++)for(let k=0;k<2;k++){const f=i%4,a=(i+[-.1,.4,.2,-.5][f])/m*2*PI,q=(k?r1:r0)*r,up=[0,.0022,.0022,-.0008][f];p.push(cos(a)*q,y+up*(k?1:.4)+.001*(1-k),sin(a)*q);const w=(k?1.05:.62)*(f===0||f===3?.62:1);c.push(col.r*w,col.g*w,col.b*w);if(i<m&&!k){const o=b+2*i;ix.push(o,o+3,o+1,o,o+2,o+3)}}}
  const b=p.length/3,gold=new T.Color(0xd9a521);p.push(0,.0155,0);c.push(gold.r,gold.g,gold.b);for(let i=0;i<16;i++){const a=i/16*2*PI;p.push(cos(a)*.019*r,.010,sin(a)*.019*r);c.push(gold.r,gold.g,gold.b);ix.push(b,b+1+(i+1)%16,b+1+i)}
  // Two tails that lie on the velvet.
  for(const [turn,long,col] of [[.22,.16,new T.Color(tone)],[-.12,.145,new T.Color(0xf3efe6)]] as const){const o=p.length/3;for(let i=0;i<=5;i++)for(const k of [-1,0,1]){const u=.02+long*i/5,w=k*.014;p.push(-(u*cos(turn))+w*sin(turn),.0015+.0025*sin(i*1.3+turn*9)**2,u*sin(turn)+w*cos(turn));c.push(col.r*.85,col.g*.85,col.b*.85);if(i<5&&k<1){const v=o+3*i+k+1;ix.push(v,v+1,v+3,v+1,v+4,v+3)}}}
  const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(p,3));q.setAttribute('color',new T.Float32BufferAttribute(c,3));q.setIndex(ix);q.computeVertexNormals();add(q,satin,x,.0085,z)
 }
 const left=[1,2,3].filter(k=>k!==rank);flat(1,.055,-.005,tones[left[0]-1]);flat(1,.060,-.135,tones[left[1]-1])
 // The sash: broad silk with a stripe, folded over itself.
 {const p:number[]=[],c:number[]=[],ix:number[]=[],L=[new T.Color(0x14412f),new T.Color(0xd9d2be),new T.Color(0x8a1f24)];for(let f=0;f<3;f++)for(let i=0;i<=8;i++)for(let k=0;k<=6;k++){const u=i/8,v=k/6,e=abs(u-.5)*2,y=.0070+.0065*f+.0035*(1-e**6)+.0012*sin(v*9+f*2);p.push(-.125+.006*f+.085*v,y,-.17+.33*u+.004*sin(f*3));const col=L[v<.36||v>.64?0:v<.45||v>.55?1:2],w=.80+.20*sin(u*7+f);c.push(col.r*w,col.g*w,col.b*w);if(i<8&&k<6){const o=f*63+i*7+k;ix.push(o,o+7,o+1,o+1,o+7,o+8)}}
 const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(p,3));q.setAttribute('color',new T.Float32BufferAttribute(c,3));q.setIndex(ix);q.computeVertexNormals();add(q,satin)}
 return {root,drop(){root.removeFromParent();for(const o of own)o.dispose()}}
}
