// What was chosen in the evening, as one sees it: the ice goes on the legs, the
// horse is walked under the lamps, or the lamp goes out. Two or three cuts, not
// five seconds in all, and the clock runs while it happens. The page asks for a
// lens and a wish at each moment, so all of it can be cut short at any time.
import * as T from 'three'
import {V,clip,mix} from '../../mesh'
import {ease,grown,shaping,type Loose,type Wish} from '../loose'
import type {Horse} from '../../../content/wardrobe'
import type {Daylight} from '../../stable-set'
import type {Lens,Stage} from '../barn/stage'
import type {Box} from '../barn/door'
import {breath} from '../barn/breath'
import {gait,track,walk} from '../barn/gait'
import {cuffAt,cuffTo,sleeve} from '../barn/grip'
import {lantern} from '../barn/hour'
import {iceBoots} from '../barn/iceboots'
import {hasLeader,leader} from '../barn/leader'
import {pose as lying} from '../barn/newborn'
import {lay} from '../barn/rope'
import {lane,showlane} from '../barn/showlane'
import {chin,indoors,thing} from '../barn/things'
import type {Care} from '../evening'

const {PI,sin,cos,max,min,exp,sqrt}=Math
export type Taking='likes'|'minds'|'takes'
// Seconds of each, and where the second picture begins.
export const film:Record<Care,{long:number,cut:number}>={ice:{long:4.6,cut:1.9},walk:{long:5,cut:9},peace:{long:5,cut:1.9}}
const dark:Daylight={tone:[.030,.032,.046],pane:[.0005,.0006,.0009],around:[.105,.115,.165],sun:[0,0,0],from:[0,1],lamp:.10}
const under:Daylight={tone:[0,0,0],pane:[0,0,0],around:[.085,.092,.130],sun:[0,0,0],from:[0,1],lamp:.62}
export type Deed=ReturnType<typeof deed>
export function deed(set:Stage,b:Box,l:Loose,o:{spot:T.SpotLight,aisle:T.PointLight,lamp:ReturnType<typeof lantern>,night:Daylight,meter:{power:number,lens:number},stand:{at:T.Vector3,heading:number},other?:Horse,few?:boolean}){
 const boots=iceBoots(l),lens:Lens={from:V(),to:V(),fov:40,open:.010,bright:1.2*o.meter.lens},s={t:0,on:false,care:'peace' as Care,how:'takes' as Taking,scene:-1,foot:0,breath:0}
 const shape=shaping(grown),rest=lying({front:0,rear:0,roll:.22,x:0,z:0,yaw:0,legs:[0,1,2,3].map(()=>({down:0,x:0,z:0,up:0})) as never},shape)
 // --- The way under the lamps ---
 // It starts in the dark between two lamps and goes straight along the row.
 const out_=showlane(set,{other:o.other,few:o.few}),way=track([[-30,.05],[-8,.03],[0,0],[9,-.04],[30,-.05]]),start=30+lane.first-lane.gap*1.63
 const steam=breath(set.world),rope=lay(set.world),snap=thing('snap'),collar=thing('collar'),fist=thing('hand'),arm=sleeve();snap.matrixAutoUpdate=fist.matrixAutoUpdate=false;set.world.add(snap,fist,arm.mesh);arm.mesh.castShadow=false;fist.traverse(q=>{q.castShadow=false});rope.mesh.visible=snap.visible=fist.visible=arm.mesh.visible=false
 // Tomek, if he has come. Without him an arm reaches into the picture.
 const tomek=!o.few&&hasLeader()?leader(set.world,set.low):undefined;tomek?.show(false)
 collar.traverse(m=>{if(m instanceof T.Mesh)m.geometry=l.bent(m.geometry,true)});collar.visible=false;l.head.add(collar);indoors(collar)
 let last:ReturnType<Loose['pose']>|undefined;const nose=V(),ring=V(),out=V(),lag=V(),basis=new T.Matrix4(),hidden:T.Object3D[]=[],colour=o.spot.color.clone(),power=o.spot.intensity,faint=o.aisle.intensity,wide=o.spot.angle,places=[o.spot.position,o.spot.target.position,o.aisle.position].map(p=>[p,p.clone()] as const)
 // Everything back to the box with its one lamp.
 function home(){
  o.spot.color.copy(colour);o.spot.intensity=power;o.spot.angle=wide;o.aisle.intensity=faint;for(const [p,q] of places)p.copy(q)
  set.shine(o.night);set.hangLamp(places[0][1].clone().setY(2.32));o.lamp.burn(.7);boots.show(false);rope.mesh.visible=snap.visible=collar.visible=fist.visible=arm.mesh.visible=false;tomek?.show(false);steam.clear();steam.lit(1);out_.show(false);for(const q of hidden.splice(0))q.visible=true
 }
 function scene(n:number){
  if(s.scene===n)return;s.scene=n;home();const care=s.care
  boots.show(care==='ice');const walks=care==='walk';if(care==='ice'&&n===1)b.open(0)
  if(walks){
   // Nothing of the stable is out here. The photograph of the barn least of all.
   const stays=new Set<T.Object3D>([l.root,out_.root,rope.mesh,snap,fist,arm.mesh,steam.points,...(tomek?[tomek.mesh]:[])]);for(const q of set.world.children)if(!stays.has(q)&&q.visible&&!(q instanceof T.Light)&&!(q instanceof T.LightProbe)){q.visible=false;hidden.push(q)}
   out_.show(true);rope.mesh.visible=snap.visible=collar.visible=true;fist.visible=arm.mesh.visible=!tomek;tomek?.show(true)
   set.shine(under);o.spot.color.setRGB(1,.84,.64);o.spot.angle=lane.cone
  }
  if(care==='peace'&&n===1){
   // The lamp of the aisle comes over the door, cold and weak.
   set.shine(dark);o.lamp.burn(.0);o.spot.intensity=power*.17;o.spot.color.setRGB(.55,.68,1);o.spot.position.copy(b.at(-.55,2.35,-.25));o.spot.target.position.copy(b.at(.0,.2,-1.7));o.aisle.intensity=faint*.35
  }
 }
 const at=V(),shot=(p:T.Vector3,q:T.Vector3,fov:number,bright=1.2)=>{lens.from.copy(p);lens.to.copy(q);lens.fov=fov;lens.bright=bright*o.meter.lens;lens.focus=undefined}
 // At its near shoulder, half a step behind its head, and in step with its forelegs.
 // The hand stays below the chin and gives with every nod.
 const ground=V(),wants=V()
 function walks(root:T.Matrix4,dt:number){
  const e=root.elements,x=e[12],z=e[14],run=x+30,minds=s.how==='minds',likes=s.how==='likes'
  ground.set(x+(minds?1.18:likes?.62:.80),0,z-.66);wants.set(x+1.28,mix(1.06,ring.y-.30,.5),z-.30);lag.lerp(wants,lag.lengthSq()?min(1,dt*14):1)
  tomek!.face(likes?.8:.25,s.t);tomek!.step(ground,2*PI*run/gait.stride+.6,lag,minds?.75:.30+.12*sin(s.t*.9),lens.from.distanceTo(ground))
  const hand=tomek!.hand,pull=out.subVectors(hand,ring).normalize().multiplyScalar(.5).add(V(0,-.8,0)).normalize();snap.matrix.compose(V().copy(ring).addScaledVector(pull,.014),new T.Quaternion().setFromUnitVectors(V(0,-1,0),pull),V(1,1,1));snap.matrixWorldNeedsUpdate=true
  const end=V().copy(ring).addScaledVector(pull,.10);rope.set(end,hand.clone().add(V(.01,.045,.01)),hand.clone().add(V(-.01,-.045,0)),end.distanceTo(hand)*1.10,V(-.05,0,.02*sin(s.t*3.6)))
 }
 function steams(dt:number,pose:ReturnType<Loose['pose']>){
   // Out through the nose every other step, and it stands in the cold air for a moment.
   const every=s.care==='walk'?1.35:3.1,before=s.breath;s.breath+=dt/every;const phase=s.breath%1
   if(Math.floor(before*every*30)!==Math.floor(s.breath*every*30)&&phase<.42)for(const z of [-.055,.055]){nose.set(1.385,1.475,z).applyMatrix4(pose.face).applyMatrix4(pose.root);out.set(.62,-.78,z*4).transformDirection(pose.face).transformDirection(pose.root);steam.puff(nose,out,sin(PI*phase/.42)*(s.care==='walk'?1:.45),s.care==='walk'?1.05:0)}
   steam.step(dt)
 }
 return {
  get state(){return s},lens,boots,way,start,home(){s.on=false;home();b.open(1.25)},
  begin(care:Care,how:Taking){Object.assign(s,{on:true,t:0,care,how,scene:-1})},
  // To the end, for whoever has seen enough.
  skip(){s.t=max(s.t,film[s.care].long)},
  get over(){return s.on&&s.t>=film[s.care].long},
  // How much of the time it takes has gone by, for the clock.
  get gone(){const {long,cut}=film[s.care];return ease((s.t-(s.care==='walk'?.6:cut*.55))/(long*.62))},
  tick(dt:number,w:number,h:number,still:boolean):Wish{
   s.t+=dt;const t=s.t,{cut}=film[s.care],n=t<cut?0:1,tall=clip((1.2-w/h)/.6),minds=s.how==='minds',likes=s.how==='likes';scene(still?1:n)
   if(s.care==='ice'){
    const k=still?1:n?ease((t-cut)/2.6):ease(t/1.9)
    if(!n&&!still)shot(b.at(mix(.62,.50,k),mix(.40,.46,k),mix(-.62,-.54,k)),b.at(-.02,.40,-1.62),mix(40,52,tall))
    else shot(b.at(mix(.66,.56,k),mix(1.12,1.16,k),mix(.02,-.08,k)),b.at(mix(.06,.12,tall),mix(.74,.66,tall),-1.70),mix(66,82,tall))
    const e=ease((t-.3)/2.4),beat=t%1.5
    return {place:o.stand.at,heading:o.stand.heading,look:b.at(.9,.3,-.8),heed:.35*(1-e)+(minds?.45:0),level:minds?.25:mix(-.1,likes?-.75:-.42,e),doze:minds?0:(likes?.85:.4)*e,lip:likes?.45*e:0,chew:minds?0:.25*e,pin:minds?.35:0,hark:[undefined,lens.from],still:1,...(minds&&beat<.6?{stamp:[1,.9*sin(PI*beat/.6)] as [number,number]}:{})}
   }
   if(s.care==='walk'){
    // The lens goes ahead of it on the off side and lets it come nearer. Whoever
    // leads it walks at its near shoulder, out of the picture but for the arm.
    const pace=minds?1.04:likes?1.30:1.18,run=start+pace*(still?3.6:t),a=way.at(run),k=still?.75:ease(t/film.walk.long),off_=tomek?1.25:0,ahead=mix(mix(4.2,3.05,k),mix(5.0,3.7,k),tall)+off_,side=mix(mix(1.25,1.02,k),mix(.62,.48,k),tall)+.18*off_
    shot(V(a.x+ahead,mix(1.34,1.46,k)+(still?0:.010*sin(t*7.2)),a.z+side).add(at.set(0,0,still?0:.012*sin(t*3.6))),V(a.x+mix(.55,.95,k),mix(mix(1.12,1.34,k),mix(1.05,1.22,k),tall),a.z-(tomek?.16:0)),mix(tomek?34:40,tomek?50:56,tall),1.30)
    // The one real lamp is the nearest to it. Halfway to the next it changes over, where neither reaches.
    const head=a.x+.75,{k:no,at:hangs,left}=out_.near(head),strong=power*lane.power
    o.spot.position.copy(hangs);o.spot.position.y-=.03;o.spot.target.position.copy(hangs).setY(0);o.spot.intensity=strong*mix(.25,1,left);out_.shines(left>.02?no:-99,strong)
    // The lamp it has left draws a line along its neck and its back, and shines on whoever looks over the door there.
    set.hangLamp(at.set(lane.first-1.9*lane.gap,2.62,.55));o.aisle.position.set(a.x+2.6,2.1,a.z+1.9);o.aisle.intensity=faint*mix(.26,.36,left)
    out_.step(t,min(dt,.1),V(a.x+.9,1.5,a.z));steam.lit(mix(.35,1.1,left))
    const g=walk(way,run,1),nod=likes?-.34:minds?.42:-.16,off=way.at(run-8)
    return {place:g.place,heading:g.heading,feet:g.feet,sway:g.sway,look:minds?off:way.at(run+9).setY(1.1).add(V(0,0,-.6)),heed:minds?.55:.2,level:nod,hark:minds?[off,off]:[way.at(run+6),undefined],flare:minds?.5:.2,blow:.35,chew:likes?.3:0}
   }
   const k=still?1:n?ease((t-cut)/3):ease(t/1.7)
   if(!n&&!still){
    // The light goes down, and the lower door swings to.
    const down=1-ease((t-.35)/.8);o.lamp.burn(.7*down);o.spot.intensity=power*(.05+.95*down);b.open(1.25*(1-ease((t-.5)/1.15)))
    set.shine({...o.night,lamp:.9*down,tone:o.night.tone.map((x,i)=>mix(dark.tone[i],x,down)) as never,around:o.night.around.map((x,i)=>mix(dark.around[i],x,down)) as never})
    shot(b.at(mix(-.30,-.42,k),1.56,mix(1.75,2.15,k)),b.at(.12,1.18,-1.0),mix(44,58,tall))
    return {place:o.stand.at,heading:o.stand.heading,look:minds?lens.from.clone():b.at(1.4,.6,-1.8),heed:minds?.8:.3,level:minds?.35:-.15,hark:[lens.from,lens.from],still:1}
   }
   b.open(0)
   if(minds){
    shot(b.at(mix(-.95,-.85,k),1.62,mix(1.75,1.65,k)),b.at(.10,1.34,-.2),mix(42,56,tall),1.75);const beat=t%.72
    return {place:b.at(.02,0,-.97),heading:b.heading+.02,look:b.at(-2.6,1.4,3),heed:.7,level:.45,flare:.6,hark:[b.at(-3,1,3),b.at(-3,1,3)],still:1,stamp:[3,max(0,sin(PI*beat/.72))]}
   }
   shot(b.at(mix(-.62,-.55,k),mix(1.52,1.46,k),mix(-.10,-.16,k)),b.at(mix(.02,.12,tall),.52,-1.75),mix(58,76,tall),1.75)
   if(likes){
    // Down in the straw, legs under it, and the nose sinks.
    const e=ease((t-cut-.4)/2.2),p=o.stand.at;return {place:p,heading:o.stand.heading,body:rest,look:b.at(1.6,.2,-.9),heed:.25*(1-e),level:mix(-.35,-.80,e),doze:mix(.35,.95,e),chew:.3*(1-e),lip:.3*e,hark:[undefined,e<.4?lens.from:undefined]}
   }
   const bite=(t-cut)%2.4,up=ease((bite-1.6)/.4)*(1-ease((bite-2.2)/.2)),hay=V(1.42,.16,.10).applyAxisAngle(V(0,1,0),o.stand.heading).add(o.stand.at)
   return {place:o.stand.at,heading:o.stand.heading,reach:hay.setY(.16+.10*up+.012*sin(t*9)),near:.97,chew:.9,lip:.4*(1-up),heed:.1,level:-.5,hark:[undefined,lens.from],still:1}
  },
  // After the horse has been posed: what hangs on it and what comes out of it.
  after(dt:number,pose:ReturnType<Loose['pose']>){
   last=pose;if(!s.on)return
   if(s.care==='walk'){
    ring.copy(chin).applyMatrix4(pose.face).applyMatrix4(pose.root);out_.ground(l,pose.root)
    if(tomek){walks(pose.root,dt);steams(dt,pose);return}
    // The right hand a little below the chin, on the near side. It gives with every nod.
    const a=pose.root.elements,x=a[12],z=a[14],hand=V(x+1.50+.02*sin(s.t*3.8),mix(1.10,ring.y-.22,.55),z-.42);lag.lerp(hand,lag.lengthSq()?.35:1)
    const toRing=out.subVectors(ring,lag).normalize(),fingers=V(-.62,-.02,.72).normalize(),thumb=V(0,.80,0).addScaledVector(toRing,.6);thumb.addScaledVector(fingers,-thumb.dot(fingers)).normalize()
    basis.makeBasis(fingers,thumb,V().crossVectors(fingers,thumb));fist.matrix.copy(basis).setPosition(lag);fist.matrixWorldNeedsUpdate=true;const at_=(x:number,y:number,z:number)=>V(x,y,z).applyMatrix4(fist.matrix)
    arm.reach(at_(...cuffAt),V(x+1.80,1.06,z-.74),V(x+2.02,1.42,z-.98),V(...cuffTo).transformDirection(fist.matrix))
    const pull=out.subVectors(lag,ring).normalize().multiplyScalar(.45).add(V(0,-.8,0)).normalize();snap.matrix.compose(V().copy(ring).addScaledVector(pull,.014),new T.Quaternion().setFromUnitVectors(V(0,-1,0),pull),V(1,1,1));snap.matrixWorldNeedsUpdate=true
    const end=V().copy(ring).addScaledVector(pull,.10);rope.set(end,at_(.004,.056,-.006),at_(.004,-.030,-.006),end.distanceTo(lag)*1.08,V(.03,0,.02*sin(s.t*3.6)))
   }
   steams(dt,pose)
  },
  dispose(){tomek?.dispose();boots.dispose();steam.dispose();rope.dispose();set.world.remove(snap,fist,arm.mesh);arm.mesh.geometry.dispose();l.head.remove(collar);home();out_.dispose();void last;void sqrt;void min}
 }
}
