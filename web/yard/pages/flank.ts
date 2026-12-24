// Your flat hand on her flank, eight months on. You lay it there, you keep
// still, and after a while something in there kicks against it. The skin really
// comes out under the hand and pushes it away, and she looks round to see what
// the two of you are doing.
import * as T from 'three'
import {V,clip,mix} from '../../mesh'
import {ease,grown,type Loose,type Temper} from '../loose'
import type {Horse} from '../../../content/wardrobe'
import type {Build} from '../../horse/build'
import type {Lens,Stage} from '../barn/stage'
import {grip} from '../barn/grip'
import {ticking,type Hand} from '../barn/input'
import {settle} from '../barn/settle'
import {thing} from '../barn/things'
import {touch,type Hit} from '../barn/touch'

export type FlankSay='warm'|'moved'|'turns'|'kick'|'again'
const {exp,sin,cos,PI,max,min,hypot}=Math
// Where it lives, in metres of the standing body, and how still is still.
const there={x:[-.62,.10],y:[.78,1.24]} as const,feel={still:.055,push:.013,kick:.034,wide:.082,turn:.15}
// Broad and deep by now. The legs stay those of a grown horse.
const heavy={...grown,trunk:[1,1.045,1.15] as [number,number,number]}
// One push from inside at a point of the coat: how far, and how wide.
type Push={value:T.Vector4}
function pushed(l:Loose,wide:T.IUniform<number>):Push{
 const at={value:new T.Vector4(0,0,0,0)},m=l.material,before=m.onBeforeCompile.bind(m),key=m.customProgramCacheKey.bind(m)
 m.onBeforeCompile=(s,q)=>{
  before(s,q);Object.assign(s.uniforms,{push_:at,wide_:wide})
  s.vertexShader='uniform vec4 push_;uniform float wide_;\n'+s.vertexShader.replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
  vec3 pd_=position-push_.xyz;float ph_=push_.w*exp(-dot(pd_,pd_)/(wide_*wide_));
  objectNormal=normalize(objectNormal+2.*ph_/(wide_*wide_)*(pd_-objectNormal*dot(pd_,objectNormal)));`).replace('#include <begin_vertex>','#include <begin_vertex>\n transformed+=normal*ph_;')
 }
 m.customProgramCacheKey=()=>key()+'-pushed';m.needsUpdate=true;return at
}
export type Flank=ReturnType<typeof flank>
export function flank(set:Stage,light:T.Object3D,o:{mare:{look:Horse,who:Temper,body?:Readonly<Build>},kick:{first:number,next:number,hard:number},say?:(k:FlankSay)=>void,hears?:(k:'thump'|'blow')=>void}){
 const l=set.add(o.mare.look,o.mare.who,heavy,0,o.mare.body),wide={value:feel.wide},push=pushed(l,wide),body=touch(l,light,l.limber),hand=grip(set.world),calm=settle(4,9),ticks=ticking()
 const heading=-256*PI/180,root=new T.Matrix4().makeRotationY(heading),world=(x:number,y:number,z:number)=>V(x,y,z).applyMatrix4(root),lens:Lens={from:V(),to:V(),fov:36,open:.008,bright:1.22}
 const s={t:0,quiet:0,laid:0,kicks:0,since:9,turned:9,ends:0,press:0,speed:0,out:0,touched:false,told:new Set<FlankSay>()}
 const ray=new T.Raycaster(),spot=V(),normal=V(0,0,-1),shoulder=V(),elbow=V(),rest=V(-.30,.98,-.33),spare=V();let last:Hit|undefined,now:Hit|undefined,stamp=0,pose:ReturnType<Loose['pose']>|undefined
 hand.take('hand')
 // The hand of the barn is bent over a brush. What lies on her here is the open
 // one that also gives a carrot, turned over: fingers forward, palm to the coat.
 const open=hand.root.children[0];for(const g of open.children)g.visible=false
 open.add(thing('palm'));open.position.set(0,.021,-.012);open.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(V(0,0,1),V(0,-1,0),V(1,0,0)))
 const tell=(k:FlankSay)=>{if(!s.told.has(k)){s.told.add(k);o.say?.(k)}}
 // A foot from inside: there at once, held for a moment, gone more slowly. The
 // second one comes in two.
 const knock=(t:number,twice:boolean)=>{const one=(u:number)=>u<0?0:u<.055?ease(u/.055):exp(-(((u-.055)/.19)**1.5));return one(t)+(twice?.62*one(t-.33):0)}
 function view(w:number,h:number,still:boolean){
  const tall=clip((1.15-w/h)/.6),u=ease(s.ends/2.2),jolt=still?0:.010*knock(s.since-.02,s.kicks>1)*o.kick.hard
  lens.from.copy(world(mix(.40,.16,tall),1.40,-1.52-.42*tall)).lerp(world(mix(-.30,-.10,tall),1.62,mix(-2.55,-3.1,tall)),u);lens.to.copy(world(mix(-.24,-.27,tall),1.05,-.24)).lerp(world(mix(.52,.40,tall),1.30,-.10),u);lens.fov=mix(mix(36,48,tall),mix(44,60,tall),u)
  if(!still){lens.from.add(spare.set(.005*sin(s.t*.7),.005*sin(s.t*1.1+1)+jolt,.004*sin(s.t*.5+2)))}
 }
 function tick(dt:number,h:Hand,w:number,H:number,still:boolean){
  s.t+=dt;s.since+=dt;s.turned+=dt;stamp++;view(w,H,still)
  const c=set.camera;c.position.copy(lens.from);c.fov=lens.fov;c.aspect=w/H;c.lookAt(lens.to);c.updateProjectionMatrix();c.updateMatrixWorld()
  // Two kicks, and then she wants her hay.
  if(s.kicks>=2&&s.since>2.6)s.ends+=dt
  ray.setFromCamera(new T.Vector2(h.x,h.y),c);const free=s.kicks<2||s.since<2.2;now=h.on&&free?body.hit(ray.ray,stamp):undefined
  if(now&&now.region==='legs'&&now.rest.y<.7)now=undefined
  const lies=!!now&&h.down;s.press+=((lies?1:0)-s.press)*min(1,dt*11)
  if(now){
   if(!s.touched){s.touched=true;spot.copy(now.at)}
   const far=last?now.rest.distanceTo(last.rest):0;s.speed+=(far/dt-s.speed)*min(1,dt*10);spot.lerp(now.at,min(1,dt*16));normal.lerp(now.normal,min(1,dt*10)).normalize();if(lies)rest.lerp(now.rest,min(1,dt*(s.since<1||s.turned<2?0:20)))
  }else s.speed*=exp(-dt*8)
  last=now
  const here=lies&&now!.rest.x>there.x[0]&&now!.rest.x<there.x[1]&&now!.rest.y>there.y[0]&&now!.rest.y<there.y[1],keeps=here&&s.speed<feel.still
  if(here)s.laid+=dt
  if(keeps)s.quiet+=dt;else{if(s.quiet>1.6&&here&&s.speed>feel.still*2.2)tell('moved');s.quiet=max(0,s.quiet-dt*(here?3.5:2))}
  const waits=s.kicks?o.kick.next:o.kick.first
  if(s.laid>1.1)tell('warm')
  if(!s.kicks&&s.quiet>waits*.56&&s.turned>8){s.turned=0;o.hears?.('blow')}
  if(!s.kicks&&s.quiet>waits*.66)tell('turns')
  if(s.quiet>waits&&s.kicks<2){s.quiet=0;s.since=0;s.kicks++;o.hears?.('thump');tell(s.kicks>1?'again':'kick')}
  // First a back goes by, broad and slow, then a foot, small and quick.
  const roll=s.turned<2.6?sin(PI*s.turned/2.6)**2:0,hits=knock(s.since,s.kicks>1)*o.kick.hard*(s.kicks>1?1:.86);wide.value=roll>.02&&hits<.02?feel.turn:feel.wide;s.out=hits>.02?feel.kick*hits:feel.push*roll
  push.value.set(rest.x,rest.y,rest.z,s.out)
  const seen=(!!now||s.press>.05)&&s.ends<.4;hand.show(seen)
  if(seen){
   shoulder.set(.44,-.62,-.34).applyQuaternion(c.quaternion).add(lens.from);const at=spare.copy(spot).addScaledVector(normal,s.out*.95*s.press);elbow.set(.15,-.30,.17).applyQuaternion(c.quaternion).add(at).lerp(shoulder,.15)
   hand.lay(at,normal,elbow,shoulder,s.press,-.07-.06*hits)
  }
  // One ear is with you all the time. After the second kick the head comes round.
  const you=lens.from,round=ease((s.since-.5)/1.3)*(s.kicks>1?1:s.kicks?.35*exp(-max(0,s.since-2)):0)
  pose=l.pose(s.t,calm(dt,{place:V(),heading,look:you,heed:.12+.80*round,eye:you.clone(),watch:.4+.6*round,hark:[you,s.since<3?you:undefined],level:mix(-.30,.12,round)+.25*hits,doze:.28*(1-round)*(1-clip(hits)),chew:s.kicks>1?0:.55*(1-round),flare:.4*exp(-s.since),still:1}));void cos;void hypot
 }
 return {
  mare:l,get state(){return s},get lens(){return lens},get last(){return now},
  step(dt:number,h:Hand,w:number,H:number,still=false){ticks(dt,h,(d,at)=>tick(d,at,w,H,still));if(pose)set.ground(l,pose)},
  // Where a point of her standing body is in the picture, for the tests.
  where(x:number,y:number,z=-.3){body.hit(ray.ray,stamp);const q=body.carried(V(x,y,z)).applyMatrix4(root).project(set.camera);return [q.x,q.y] as const},
  get over(){return s.ends>2.4},
  draw(w:number,h:number,cut=false){set.draw(lens,w,h,cut)},
  dispose(){hand.dispose();set.remove(l)}
 }
}
