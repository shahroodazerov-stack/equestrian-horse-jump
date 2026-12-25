// Grooming. The brush goes where the hand goes. With the hair the dust comes
// out and the coat lights up behind it, against it the horse says so. It leans
// where it itches and it says no where it is ticklish. Then a hand down each
// leg, and four feet to pick out.
import * as T from 'three'
import {V,clip,mix,rand} from '../../mesh'
import {ease,type Loose,type Wish} from '../loose'
import type {Groomed,Manner,Region} from '../hands'
import type {Lens,Stage} from './stage'
import {dusty} from './coat'
import {eye,nearness,steady} from './eye'
import {bed,grip,roundLeg,type Tool} from './grip'
import {motes} from './motes'
import {settle} from './settle'
import {touch,type Hit} from './touch'
import {shod} from '../hoofs'
import {ticking,type Hand} from './input'

const regions:readonly Region[]=['face','poll','neck','withers','shoulder','back','belly','croup','legs']
const feel={
 bright:1.16,                 // the lens opened for the darker side of the barn
 arm:.86,wide:57,             // how far your eye is from him, in metres, and the lens that goes with it
 near:{eye:.66,fov:50,leg:.45,low:38}, // so near the eye comes to the hand that works
 brush:{dandy:.128,body:.136,hand:.05,pick:.02,clip:0} as Record<Tool,number>,
 firm:{dandy:1,body:.72,hand:.12,pick:0,clip:0} as Record<Tool,number>,
 light:.42,                   // slower than this over a ticklish place is gentle, in metres a second
 itch:2.6,cool:4.5,stays:.7,   // seconds at the place it likes until the lip goes long, to forget it, and between two strokes
  bite:.0100,                  // metres of stroke that take a fifth of the dust
 clean:.20,                   // less dust than this is clean
 lift:1.1,pick:1.15           // seconds to lift a foot, metres of picking until it is clean
}
export type Groom=ReturnType<typeof groom>
export type GroomSay='itch'|'tickle'|'against'|'leg'|'foot'|'clean'
export function groom(set:Stage,l:Loose,light:T.Object3D,m:Manner,{soil=.8,seed=1,shine=.2,heading=-256*Math.PI/180,place=V(),side=-1,say=()=>{}}:{soil?:number,seed?:number,shine?:number,heading?:number,place?:T.Vector3,side?:1|-1,say?:(what:GroomSay,at?:Region|number)=>void}={}){
 const coat=dusty(l,soil,seed,shine),body=touch(l,light,l.limber),hand=grip(set.world,set.camera,l,{few:set.low}),head=eye(seed),air=motes(set.world,set.sun),unshoe=shod(l.feet),r=rand(seed*31+5)
 const count={with:0,all:0,soft:0,hard:0},feet:[number,number,number,number]=[0,0,0,0],felt=[1,1,1,1],told=new Set<string>()
 const s={itch:0,there:0,cross:0,sore:0,calm:0,twitch:0,stamp:0,lifted:0,holding:-1,turn:0,itched:false,time:0,along:.80,bent:0,goal:-1,low:0,press:0,speed:0}
 const calm=settle(9),ticks=ticking();let last:Hit|undefined,now:Hit|undefined,lens:Lens={from:V(),to:V(),fov:40,open:.012},pose:ReturnType<Loose['pose']>|undefined,stamp=0,tool:Tool='dandy',flank=side
 const ray=new T.Raycaster(),beside=new T.Ray(),aim=V(),face=V(),normal=V(0,0,-1),spot=V(),way=V(),lift=V(),up=V(0,.8,0),root=new T.Matrix4(),sole=new T.Matrix4(),tell=(k:GroomSay,at?:Region|number)=>{const key=k+(at??'');if(!told.has(key)){told.add(key);say(k,at)}}
 const world=(x:number,y:number,z:number)=>V(x,y,z).applyMatrix4(root)
 function view(){
  // At arm's length, a little behind the shoulder, so that its face is in sight.
  const a=s.along,front=ease((a-.35)/.4)
  if(s.holding>=0&&s.lifted>.02){
   const fore=s.holding%2===1,z=(s.holding<2?-1:1),u=ease(s.lifted),far=V(fore?.02:-1.32,1.02,z*.62),at=V(fore?.33:-.93,.47,z*.16),home=V(a-.24,1.60,flank*(.24+feel.arm)),to=V(a+.05,1.42,flank*.12)
   return {from:world(...home.lerp(far,u).toArray()),to:world(...to.lerp(at,u).toArray()),fov:mix(feel.wide,44,u),open:.010,bright:feel.bright}
  }
  const b=ease(s.bent),w=b*s.low
  return {from:world(a-mix(.24,.12,b),mix(mix(1.54,1.62,front),1.10-.20*s.low,b),flank*(.24+feel.arm+.12*b-.20*w)),to:world(a+mix(mix(.0,.06,front),0,b),mix(mix(1.26,1.47,front),.46-.26*s.low,b),flank*.12),fov:mix(feel.wide,54,b),open:.010,bright:feel.bright}
 }
 // One does not put one's head into him: so far from the middle of him it stays.
 const inside=V(),back=new T.Matrix4(),keep=(p:T.Vector3)=>{inside.copy(p).applyMatrix4(back.copy(root).invert());const least=mix(.60,.44,ease(s.low));if(inside.z*flank<least&&inside.x>-1.2&&inside.x<.85){inside.z=flank*least;p.copy(inside).applyMatrix4(root)}}
 // Everything that happens in one sixtieth of a second.
 function tick(dt:number,h:Hand,width:number,height:number,still:boolean){
  s.time+=dt;stamp++
  root.makeRotationY(heading).setPosition(place);lens=head.see(dt,view(),{hand:s.turn>.05?spot:undefined,mind:s.turn*(s.holding>=0?.6:1),still,...(pose?{face:face.set(1.18,1.84,0).applyMatrix4(pose.face).applyMatrix4(pose.root),turns:clip(s.sore+.7*s.cross+.6*s.itch)*(1-ease(s.bent))}:{})})
  head.close(dt,lens,{hand:s.turn>.03?spot:undefined,by:s.holding>=0?0:s.turn*mix(.80,1,s.press),...nearness(mix(feel.near.eye,feel.near.leg,s.low),mix(feel.near.fov,feel.near.low,s.low),width/height),quick:s.low,turns:mix(.20,.92,s.low*ease(s.bent)),still,keep})
  const c=set.camera;c.position.copy(lens.from);c.fov=lens.fov;c.aspect=width/height;c.lookAt(lens.to);if(lens.roll)c.rotateZ(lens.roll);c.updateProjectionMatrix();c.updateMatrixWorld()
  ray.setFromCamera(new T.Vector2(h.x,h.y),c);now=h.on?body.hit(ray.ray,stamp):undefined
  if(now&&(tool==='dandy'||tool==='body'||tool==='hand')&&now.region!=='legs')now=bed(now,p=>body.hit(beside.set(lens.from,aim.subVectors(p,lens.from).normalize()),stamp),c,...(tool==='hand'?[.040,.055] as const:[]))
  // The edge of the picture leads along the horse.
  if(h.on&&Math.abs(h.x)>.78&&s.holding<0)s.along=clip(s.along+flank*Math.sign(h.x)*dt*.9*(Math.abs(h.x)-.78)/.22,-.75,.86)
  // Down at the lower edge one bends the knees, at the upper edge one stands up.
  if(h.on&&Math.abs(h.y)>.74&&s.holding<0)s.bent=clip(s.bent-Math.sign(h.y)*dt*1.3*(Math.abs(h.y)-.74)/.26)
  if(s.goal>=0){s.bent+=Math.sign(s.goal-s.bent)*Math.min(Math.abs(s.goal-s.bent),dt*1.3);if(s.bent===s.goal)s.goal=-1}
  // Whoever goes down a leg with his hand goes down with it.
  if(h.down&&s.goal<0&&s.holding<0&&last&&last.region==='legs'&&last.rest.y<.66&&s.bent<.9)s.bent=clip(s.bent+dt*.75*clip((.78-last.rest.y)/.3))
  // The eyes go down the leg with the hand.
  s.low+=((now?.region==='legs'?clip((.70-now.rest.y)/.5):0)-s.low)*Math.min(1,dt*1.8)
  s.press+=((h.down&&now?1:0)-s.press)*Math.min(1,dt*14)
  let itching=false,ticklish=false
  if(now){
   spot.copy(now.at);normal.lerp(now.normal,Math.min(1,dt*13)).normalize()
   if(last&&h.down&&last.rest.distanceTo(now.rest)<.35){
    way.subVectors(now.at,last.at);const far=way.length(),v=far/dt;if(far>1e-4)now.along=way.dot(now.lay)/far;s.speed+=(v-s.speed)*Math.min(1,dt*9)
    if(tool==='pick'){if(s.holding>=0&&s.lifted>.9&&now.leg===s.holding&&now.rest.y<.2)scrape(far)}
    else if(tool==='hand'&&now.region==='legs'){
     const k=now.leg;if(way.y<0&&felt[k]>now.rest.y)felt[k]=now.rest.y;if(felt[k]<.22)tell('leg',k)
    }else if(far>.0006){
     const lay=way.normalize().dot(now.lay),steps=Math.max(1,Math.ceil(far/.02));let out=0
     // As much comes off a metre at any frame rate, and less under a hasty hand.
     for(let i=1;i<=steps;i++)out+=coat.stroke(last.rest.clone().lerp(now.rest,i/steps),feel.brush[tool],feel.firm[tool]*Math.min(1,v/.12,2.2/v)*far/steps/feel.bite,lay)
     count.all+=far;if(lay>-.1)count.with+=far
     if(now.region===m.tickle){ticklish=v>feel.light||lay<-.3;if(ticklish)count.hard+=far;else count.soft+=far}
     else if(lay<-.35)s.cross=Math.min(1,s.cross+dt*1.1*(.5+m.lively))
     if(out>.15&&r()<.75)air.puff(spot,normal,way.multiplyScalar(Math.min(1.2,v)),out*1.6)
     if(now.region===m.itch&&v>.05)itching=true
    }
   }else s.speed*=Math.exp(-dt*6)
  }else s.speed*=Math.exp(-dt*6)
  last=h.down?now:undefined
  // What the horse makes of it.
  s.there=itching?feel.stays:Math.max(0,s.there-dt);s.itch=clip(s.itch+(s.there>0?dt/feel.itch:-dt/feel.cool));if(s.itch>.93&&!s.itched){s.itched=true;tell('itch',m.itch)}
  if(ticklish){if(s.sore<.35)coat.twitch.value.set(now!.rest.x,now!.rest.y,now!.rest.z,1);s.sore=Math.min(1,s.sore+dt*(.9+1.3*m.lively));tell('tickle',m.tickle)}else s.sore=Math.max(0,s.sore-dt*.55)
  if(s.cross>.6)tell('against');s.cross=Math.max(0,s.cross-dt*.35)
  coat.twitch.value.w=Math.max(0,coat.twitch.value.w-dt*1.5)*(ticklish?1.02:1);coat.clock.value=s.time
  const pleased=h.down&&tool!=='pick'&&!ticklish&&s.cross<.2&&s.speed>.04;s.calm=clip(s.calm+(pleased?dt*(.05+.10*m.ease):-dt*.03))
  if(s.sore>.7&&s.stamp<=0)s.stamp=1;s.stamp=Math.max(0,s.stamp-dt/.75)
  if(tool==='pick'&&now?.leg!==undefined&&now.leg>=0&&h.down&&s.holding<0){
   // Only the feet on this side. For the others one goes round.
   const k=now.leg%2+(flank<0?0:2);if(feet[k]<1)s.holding=k
  }
  if(s.holding>=0)s.along+=((s.holding%2?.62:-.62)-s.along)*Math.min(1,dt*3)
  s.lifted=clip(s.lifted+(s.holding>=0&&feet[s.holding]<1?dt/feel.lift:-dt/.8));if(s.holding>=0&&s.lifted===0)s.holding=-1
  s.turn+=((now?1:0)-s.turn)*Math.min(1,dt*3)
  air.step(dt,s.time)
  const seen=!!now||s.press>.05;hand.show(seen);if(seen){
   hand.lay(spot,tool==='pick'?lift.copy(lens.from).sub(spot).normalize().multiplyScalar(.5).addScaledVector(normal,.3).add(up).normalize():normal,s.press,{dt,hit:now,around:tool==='hand'?roundLeg(now,s.press):0})
  }else hand.rest(dt)
  pose=l.pose(s.time,calm(dt,wish()))
  // The other hand carries the foot.
  if(s.holding>=0&&s.lifted>.25){sole.multiplyMatrices(root,pose.soles[s.holding]);hand.hold(sole)}
  else{hand.hold();hand.second(seen&&s.holding<0?spot:undefined,p=>body.hit(beside.set(lens.from,aim.subVectors(p,lens.from).normalize()),stamp),{dt,carry:p=>body.carried(p).applyMatrix4(l.root.matrix)})}
 }
 function scrape(far:number){
  const k=s.holding;feet[k]=Math.min(1,feet[k]+far/feel.pick);if(r()<.5)air.puff(spot,V(0,-1,0),V(0,-.6,0),1.1)
  if(feet[k]>=1)tell('foot',k)
 }
 function wish():Wish{
  const me=lens.from,hind=flank<0?0:2,lick=ease(s.itch*1.15)
  return {place,heading,
   // One ear stays with the hand. The eye follows when something is wrong.
   hark:flank<0?[lens.from,undefined]:[undefined,lens.from],look:me,heed:clip(.55*ease(s.sore*1.4)+.30*ease(s.cross*1.5)),
   level:mix(-.10,-.55,s.calm)+.75*s.sore+.35*s.cross,doze:.55*ease((s.calm-.35)/.6)*(1-s.sore)*(1-lick),pin:.85*ease((s.sore-.25)/.5),
   stretch:lick,lip:lick,lean:flank*(.55*lick+.25*s.calm-.5*s.sore),flare:.4*s.sore+.3*lick,
   stamp:[hind,s.stamp>0?Math.sin(Math.PI*s.stamp):0],held:s.holding>=0?[s.holding,ease(s.lifted)]:undefined
  }
 }
 function share(){const out:Partial<Record<Region,number>>={};for(const k of regions){const p=body.samples[k];if(p?.length)out[k]=p.filter(q=>coat.dust(q)<feel.clean).length/p.length}return out}
 return {
  coat,hand,take(t:Tool){s.goal=t==='pick'?1:-1;tool=t;hand.take(t);if(t!=='pick'&&s.holding>=0){feet[s.holding]=Math.min(feet[s.holding],.999);s.holding=s.lifted>0?s.holding:-1}},
  // Round to the other side, the way one goes: past the head.
  cross(){flank=flank<0?1:-1},
  get state(){return {...s,tool,region:now?.region,feet:[...feet]}},
  step(dt:number,h:Hand,width:number,height:number,still?:boolean){ticks(dt,h,(d,at)=>tick(d,at,width,height,still??steady()));if(pose)set.ground(l,pose)},
  draw(width:number,height:number,cut=false){set.draw(lens,width,height,cut)},
  get lens(){return lens},get last(){return now},
  // Where a point of the standing body is in the picture now.
  screen(p:T.Vector3){const q=body.carried(p).applyMatrix4(root).project(set.camera);return [q.x,q.y] as const},
  share,
  // Has anything been done at all?
  get begun(){return count.all>.05||feet.some(f=>f>0)||felt.some(y=>y<.6)},
  deed():Groomed{
   return {did:'groom',clean:share(),lay:count.all?count.with/count.all:1,gentle:count.soft+count.hard?count.soft/(count.soft+count.hard):1,itched:s.itched,feet:feet.map(f=>f>=1) as Groomed['feet'],felt:felt.filter(y=>y<.22).length>=2,seconds:Math.round(s.time)}
  },
  dispose(){hand.dispose();air.dispose();coat.dispose();unshoe()}
 }
}
