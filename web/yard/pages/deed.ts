// What was chosen in the evening, as one sees it: the ice goes on the legs, the
// horse is walked under the lamps, or the lamp goes out. Two or three cuts, not
// five seconds in all, and the clock runs while it happens. The page asks for a
// lens and a wish at each moment, so all of it can be cut short at any time.
import * as T from 'three'
import {V,clip,mix,rand} from '../../mesh'
import {ease,grown,shaping,type Loose,type Wish} from '../loose'
import type {Daylight} from '../../stable-set'
import type {Lens,Stage} from '../barn/stage'
import type {Box} from '../barn/door'
import {track,walk} from '../barn/gait'
import {lantern} from '../barn/hour'
import {iceBoots} from '../barn/iceboots'
import {pose as lying} from '../barn/newborn'
import {lay} from '../barn/rope'
import {chin,indoors,thing} from '../barn/things'
import type {Care} from '../evening'

const {PI,sin,cos,max,min,exp,sqrt}=Math
export type Taking='likes'|'minds'|'takes'
// Seconds of each, and where the second picture begins.
export const film:Record<Care,{long:number,cut:number}>={ice:{long:4.6,cut:1.9},walk:{long:5,cut:9},peace:{long:5,cut:1.9}}
const dark:Daylight={tone:[.030,.032,.046],pane:[.0005,.0006,.0009],around:[.105,.115,.165],sun:[0,0,0],from:[0,1],lamp:.10}
const under:Daylight={tone:[.10,.092,.10],pane:[.0005,.0006,.0009],around:[.30,.28,.30],sun:[0,0,0],from:[0,1],lamp:.9}
export type Deed=ReturnType<typeof deed>
export function deed(set:Stage,b:Box,l:Loose,o:{spot:T.SpotLight,aisle:T.PointLight,lamp:ReturnType<typeof lantern>,night:Daylight,meter:{power:number,lens:number},stand:{at:T.Vector3,heading:number},few?:boolean}){
 const boots=iceBoots(l),lens:Lens={from:V(),to:V(),fov:40,open:.010,bright:1.2*o.meter.lens},s={t:0,on:false,care:'peace' as Care,how:'takes' as Taking,scene:-1,foot:0,breath:0}
 const shape=shaping(grown),rest=lying({front:0,rear:0,roll:.30,x:0,z:0,yaw:0,legs:[0,1,2,3].map(()=>({down:0,x:0,z:0,up:0})) as never},shape)
 // --- The way under the lamps ---
 const {axis,wall}=set.out,u=V(cos(axis),0,sin(axis)),v=V(-sin(axis),0,cos(axis)),door=u.clone().multiplyScalar(wall).addScaledVector(v,1.95),from=(a:number,c:number)=>door.clone().addScaledVector(u,a).addScaledVector(v,c),flat=(p:T.Vector3)=>[p.x,p.z] as [number,number]
 // Straight down the aisle to the wide door, a little across it, as one walks a horse that is tired.
 const way=track([flat(from(-13,1.0)),flat(from(-9.5,.80)),flat(from(-6,.50)),flat(from(-3,.40)),flat(from(2.5,.35))]),start=3.6
 const lamps=[start-.3,start+3.4,start+7.4].map(x=>way.at(x)),hung=lamps.map(p=>{const q=lantern();q.root.position.copy(p).setY(2.95);q.root.visible=false;q.root.traverse(m=>{m.castShadow=false});set.world.add(q.root);return q})
 const steam=breath(set.world),rope=lay(set.world),snap=thing('snap'),collar=thing('collar');snap.matrixAutoUpdate=false;set.world.add(snap);rope.mesh.visible=snap.visible=false
 collar.traverse(m=>{if(m instanceof T.Mesh)m.geometry=l.bent(m.geometry,true)});collar.visible=false;l.head.add(collar);indoors(collar)
 let last:ReturnType<Loose['pose']>|undefined;const nose=V(),ring=V(),out=V(),lag=V(),colour=o.spot.color.clone(),power=o.spot.intensity,faint=o.aisle.intensity,wide=o.spot.angle,places=[o.spot.position,o.spot.target.position,o.aisle.position].map(p=>[p,p.clone()] as const)
 // Everything back to the box with its one lamp.
 function home(){
  o.spot.color.copy(colour);o.spot.intensity=power;o.spot.angle=wide;o.aisle.intensity=faint;for(const [p,q] of places)p.copy(q)
  set.shine(o.night);set.hangLamp(places[0][1].clone().setY(2.32));o.lamp.burn(.7);boots.show(false);rope.mesh.visible=snap.visible=collar.visible=false;steam.clear();for(const q of hung)q.root.visible=false
 }
 function scene(n:number){
  if(s.scene===n)return;s.scene=n;home();const care=s.care
  boots.show(care==='ice');const walks=care==='walk';if(care==='ice'&&n===1)b.open(0)
  for(const q of hung){q.root.visible=walks;q.burn(.75)}
  rope.mesh.visible=snap.visible=collar.visible=walks
  if(walks){
   set.shine(under);set.hangLamp(lamps[1].clone().setY(2.8));o.spot.position.copy(lamps[1]).setY(2.92);o.spot.target.position.copy(lamps[1]).lerp(lamps[0],.25);o.spot.intensity=power*1.7;o.spot.angle=1.2;o.aisle.position.copy(lamps[2]).setY(2.5);o.aisle.intensity=faint*2.2
  }
  if(care==='peace'&&n===1){
   // The lamp of the aisle comes over the door, cold and weak.
   set.shine(dark);o.lamp.burn(.0);o.spot.intensity=power*.30;o.spot.color.setRGB(.62,.72,1);o.spot.position.copy(b.at(-.55,2.35,-.25));o.spot.target.position.copy(b.at(.0,.2,-1.7));o.aisle.intensity=faint*.35
  }
 }
 const at=V(),shot=(p:T.Vector3,q:T.Vector3,fov:number,bright=1.2)=>{lens.from.copy(p);lens.to.copy(q);lens.fov=fov;lens.bright=bright*o.meter.lens;lens.focus=undefined}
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
    else shot(b.at(mix(1.22,1.10,k),mix(1.02,1.08,k),mix(-.30,-.38,k)),b.at(mix(-.22,-.18,tall),mix(.70,.62,tall),-1.72),mix(64,80,tall))
    const e=ease((t-.3)/2.4),beat=t%1.5
    return {place:o.stand.at,heading:o.stand.heading,look:b.at(.9,.3,-.8),heed:.35*(1-e)+(minds?.45:0),level:minds?.25:mix(-.1,likes?-.75:-.42,e),doze:minds?0:(likes?.85:.4)*e,lip:likes?.45*e:0,chew:minds?0:.25*e,pin:minds?.35:0,hark:[undefined,lens.from],still:1,...(minds&&beat<.6?{stamp:[1,.9*sin(PI*beat/.6)] as [number,number]}:{})}
   }
   if(s.care==='walk'){
    // You go ahead of its shoulder on the near side and look back at it.
    const pace=minds?.96:likes?1.30:1.14,run=start+pace*(still?3.4:t),a=way.at(run),f=way.heading(run+1.2),ahead=mix(2.75,3.2,tall),q=way.at(run+ahead),side=mix(1.05,.55,tall)
    shot(V(q.x-side*sin(f),1.60+(still?0:.014*sin(t*7.6)),q.z-side*cos(f)).add(at.set(.010*sin(t*3.8),0,0)),V(a.x,1.30,a.z).add(at.set(cos(f)*.55,0,-sin(f)*.55)),mix(46,58,tall),1.16)
    const g=walk(way,run,1),nod=likes?-.34:minds?.42:-.16,off=way.at(run-8)
    return {place:g.place,heading:g.heading,feet:g.feet,sway:g.sway,look:minds?off:way.at(run+9).setY(1.1),heed:minds?.55:.2,level:nod,hark:minds?[off,off]:[lens.from,undefined],flare:minds?.5:.2,blow:.35,chew:likes?.3:0}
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
    ring.copy(chin).applyMatrix4(pose.face).applyMatrix4(pose.root);const c=lens.from,f=way.heading(start+s.t),hand=V(c.x-.36*cos(f)-.02*sin(f),1.02+.02*sin(s.t*3.8),c.z+.36*sin(f)-.02*cos(f)).addScaledVector(V(sin(f),0,cos(f)),.10)
    const pull=out.subVectors(hand,ring).normalize().multiplyScalar(.35).add(V(0,-.8,0)).normalize();snap.matrix.compose(V().copy(ring).addScaledVector(pull,.014),new T.Quaternion().setFromUnitVectors(V(0,-1,0),pull),V(1,1,1));snap.matrixWorldNeedsUpdate=true
    lag.lerp(hand,.2);rope.set(V().copy(ring).addScaledVector(pull,.10),hand,V().copy(hand).add(V(0,-.09,0)),ring.distanceTo(hand)*1.10,V())
   }
   // Out through the nose every other step, and it stands in the cold air for a moment.
   const every=s.care==='walk'?1.35:3.1,before=s.breath;s.breath+=dt/every;const phase=s.breath%1
   if(Math.floor(before*every*30)!==Math.floor(s.breath*every*30)&&phase<.42)for(const z of [-.055,.055]){nose.set(1.385,1.475,z).applyMatrix4(pose.face).applyMatrix4(pose.root);out.set(.62,-.78,z*4).transformDirection(pose.face).transformDirection(pose.root);steam.puff(nose,out,sin(PI*phase/.42)*(s.care==='walk'?1:.45))}
   steam.step(dt)
  },
  dispose(){boots.dispose();steam.dispose();rope.dispose();set.world.remove(snap);l.head.remove(collar);for(const q of hung){set.world.remove(q.root);q.dispose()}home();void last;void sqrt;void min}
 }
}
// Breath in cold air: soft grey that leaves the nostrils fast, slows down,
// spreads and is gone within a second and a half.
function breath(world:T.Object3D,count=260){
 const pos=new Float32Array(3*count),info=new Float32Array(2*count),speed=new Float32Array(3*count),age=new Float32Array(count).fill(9),force=new Float32Array(count),r=rand(417),g=new T.BufferGeometry();let next=0
 g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('info',new T.BufferAttribute(info,2));g.boundingSphere=new T.Sphere(V(),60)
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{light:{value:new T.Color(.40,.37,.34)}},
  vertexShader:'attribute vec2 info;varying float a_;void main(){vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;a_=info.x;gl_PointSize=min(220.,info.y*projectionMatrix[1][1]*540./-p.z);}',
  fragmentShader:'varying float a_;uniform vec3 light;void main(){float d=length(gl_PointCoord-.5)*2.;float k=a_*pow(max(0.,1.-d*d),2.);if(k<.002)discard;gl_FragColor=vec4(light,k);}'})
 const points=new T.Points(g,m);points.frustumCulled=false;points.name='Breath';world.add(points)
 return {
  puff(at:T.Vector3,out:T.Vector3,much:number){for(let n=0;n<4;n++){const i=next=(next+1)%count,fast=.55+.55*r();pos.set([at.x,at.y,at.z],3*i);speed.set([out.x*fast+.22*(r()-.5),out.y*fast+.22*(r()-.5),out.z*fast+.22*(r()-.5)],3*i);age[i]=0;force[i]=much*(.6+.4*r())}},
  clear(){age.fill(9);info.fill(0);g.attributes.info.needsUpdate=true},
  step(dt:number){
   for(let i=0;i<count;i++){
    age[i]+=dt;const u=age[i]/1.6;if(u>=1){info[2*i]=0;continue}
    const drag=exp(-dt*3.4);for(let k=0;k<3;k++){speed[3*i+k]*=drag;pos[3*i+k]+=speed[3*i+k]*dt}
    speed[3*i+1]+=dt*.16;info[2*i]=.026*force[i]*(1-u)**1.6*min(1,u*14);info[2*i+1]=.022+.20*sqrt(u)*(.6+.8*((i*.618)%1))
   }
   g.attributes.position.needsUpdate=g.attributes.info.needsUpdate=true
  },
  dispose(){world.remove(points);g.dispose();m.dispose()}
 }
}
