// The field behind the yard, with the ones who are out in it. What a page needs
// to know about it stands here first, so that the page and the field can be
// built at the same time.
import * as T from 'three'
import {plainTail,shadier,small,sooner,tidy,unseen,warms} from '../homecoming/coarse'
import {V,clip,mix,rand,withDetail} from '../../mesh'
import {subject} from '../../broadcast'
import {thrifty} from '../../lite'
import {coat} from '../../../content/coats'
import type {Horse} from '../../../content/wardrobe'
import type {Build as Frame} from '../../horse/build'
import {ease,loose,type Build,type Loose,type Temper} from '../loose'
import {animal,type Sheep} from './herd'
import type {Hour} from './hour'
import {lyingCoat} from '../homecoming/lying-coat'
import {field,meadow} from './meadow-set'
import type {Models} from './stage'
import {openHand} from './palm'
import {loadThings} from './things'
import {powder} from './powder'
import {breath} from './breath'
import {drips} from './drips'
import {woolIn,woolly} from '../homecoming/woolly-tail'
import {soakWith} from '../../light/soak'
import type {Weather} from '../../light/conditions'

// `build` is the shape of its age, `body` the shape it was born to have. A foal
// under seven months stays with its mother, `dam` is her id.
export type Grazer={id:number,look:Horse,who:Temper,build?:Readonly<Build>,body?:Readonly<Frame>,dam?:number,trust:number,old?:boolean}
export type OutSay='free'|'bucks'|'rolls'|'grazes'|'comes'|'stays'|'plays'|'drinks'|'greets'
export type Out={
 look:(id:number)=>void                          // you walk over to that one, the picture follows
 call:()=>void                                   // hold out a hand. It comes, or it lifts its head and goes on eating
 state:{at:number|undefined,near:number,phase:string}      // `near` is 1 where you could touch it and 0 from ten metres on
 tick:(dt:number,width:number,height:number,calm:boolean)=>void
 draw:(width:number,height:number)=>void
 ready:()=>Promise<void>
 dispose:()=>void
}
export type OutWish={herd:Grazer[],first?:number,free?:number,hour:Hour,week:number,seed:number,still?:boolean,say?:(k:OutSay,id:number)=>void,hears?:(k:'hoof'|'blow'|'tear'|'nicker',loud:number,pan:number)=>void}
export type OutOf=(r:T.WebGLRenderer,models:Models,idle:Float32Array,quality:{low:boolean,rich:boolean,software:boolean},wish:OutWish)=>Promise<Out>

const {PI,sin,cos,atan2,min,abs,exp}=Math
const wrap=(a:number)=>atan2(sin(a),cos(a))
const eyes={high:1.58,near:4.9,far:9.5,hand:1.12,fov:[33,46]}     // where you look from, in metres, and through what, wide and upright
// Is the hair of his tail black? Then it mirrors more than it has colour.
const inky=(id:string)=>{const c=new T.Color(coat(id).hair.mane);return c.r*.3+c.g*.6+c.b*.1<.03}
export const out:OutOf=async(r,models,_idle,quality,wish)=>{
 const {low}=quality,place=await meadow(r,quality,wish.hour,wish.week,wish.seed),{world,camera,outside:o}=place,q=rand(311+wish.seed%977),still=!!wish.still
 const sunAt=atan2(o.sun.z,o.sun.x),open=4.98
 // One looks across the light and a little into it: that is where the manes
 // glow. With a high sun nothing glows, and the near side of him was only dark: then one stands with the light over
 // one's shoulder. Of the two ways to do that, take the one with the open land in it.
 // In the evening the light comes from the side and a little from behind you: against it he was one brown shape, and the
 // wood behind him as well. After sunset it is the pale sky one looks into.
 const away=o.kind==='dusk'?1.05:o.low?1.95:2.20,view=abs(wrap(sunAt+away-open))<abs(wrap(sunAt-away-open))+.6?sunAt+away:sunAt-away,ahead=V(cos(view),0,sin(view)),across=V(-ahead.z,0,ahead.x)
 const herd:Sheep[]=[],palm=still?undefined:await loadThings().then(()=>openHand(world)),box={x0:field.x0,x1:field.x1,z0:field.z0,z1:field.z1}
 // The arm that is held out costs twice what it shows, once more for a shade that falls where nobody looks.
 for(const o of world.getObjectsByProperty('name','Sleeve'))o.castShadow=false
 // Rain on a coat is what the ride has: points, streaks, drops where it cannot run on. The tail asks for it by itself.
 const rains=o.wet>.3?new T.Vector4(clip(.42+.45*o.wet),o.wet,0,2):undefined,soaks=(sec:number)=>{if(!rains)return;rains.z=sec;soakWith({wet:rains.x,rain:rains.y,gust:2} as Weather,sec)}
 const at_=V(),coats:ReturnType<typeof lyingCoat>[]=[],drops:ReturnType<typeof drips>[]=[]
 const pan=(at:T.Vector3)=>{const d=at.clone().sub(camera.position);return {far:d.length(),side:clip(d.normalize().dot(V(1,0,0).applyQuaternion(camera.quaternion))*.9,-1,1)}}
 const hears=(k:'hoof'|'blow'|'tear'|'nicker',loud:number,at:T.Vector3)=>{if(!wish.hears)return;const {far,side}=pan(at),l=loud/(1+(far/(k==='tear'?2.6:7))**2);if(l>.012)wish.hears(k,l,side)}
 // Earth in summer is brown, and against the sun it is gold. After rain nothing flies.
 const rig=o.sky.rig,air=(world.fog as T.FogExp2).color.clone().multiply(new T.Color(.66,.56,.42)),haze=o.wet>.25||o.cold>.6?undefined:powder(world,air,o.sun,V(...rig.tint).multiply(V(.19,.150,.100)).multiplyScalar(rig.sun),place.ground,low,false)
 const around={...(haze?{dust:haze.throw}:{}),ground:place.ground,near:place.near,box,trough:place.trough,wind:PI-1.35+PI,gate:field.gate,still,wet:o.wet,cold:o.cold,others:()=>herd,say:(k:OutSay,id:number)=>wish.say?.(k,id),hears,
  // Under the feet of the one you look at the grass goes down.
  print:(at:T.Vector3,yaw:number,speed:number,limb:number)=>{place.hoofs.push({x:at.x,v:-at.z,dir:yaw,tick:clock*120,limb,speed});if(place.hoofs.length>160)place.hoofs.splice(0,80)}}
 let clock=0
 // In the cold one sees them breathe: a soft cloud from the nostrils every few seconds, more after a gallop, white where the sun is on it.
 const cloud=o.cold>.5&&!still?breath(world,low?120:320):undefined,out_=V(),breathes=new Map<number,number>();if(cloud)(cloud.points.material as T.ShaderMaterial).uniforms.light.value.copy((world.fog as T.FogExp2).color).multiplyScalar(1.05).addScalar(.12)
 function mist_(a:Sheep,dt:number){
  const p=a.pose;if(!cloud||!p||a.face.distanceTo(camera.position)>14)return
  const fast=clip((a.run.state.speed-1)/4),every=mix(3.7,1.3,fast),was=breathes.get(a.g.id)??a.g.id*1.3,now=was+dt/every;breathes.set(a.g.id,now);const u=now%1;if(u>.30)return
  // Out of the mouth and down in front of him, wherever his head is.
  out_.set(.92,-.38,0).transformDirection(p.face).transformDirection(p.root);cloud.puff(at_.copy(a.nose).addScaledVector(out_,.03),out_,(.75+.7*fast)*Math.sin(Math.PI*u/.30)*(a.k<.9?.7:1),0)
 }
 // Where each of them is when you come: the first a few steps away, the others
 // behind it, further and further, and a foal beside its dam.
 const grownUps=wish.herd.filter(g=>g.dam===undefined||!wish.herd.some(m=>m.id===g.dam)),foals=wish.herd.filter(g=>!grownUps.includes(g)),spots=new Map<number,{x:number,z:number,heading:number}>()
 const first=wish.first??wish.herd[0]?.id,lead=wish.herd.find(g=>g.id===first),head=lead&&foals.includes(lead)?lead.dam:first
 ;[...grownUps].sort((a,b)=>Number(b.id===head)-Number(a.id===head)).forEach((g,i)=>{
  const deep=[0,7.5,13,18,25][i%5]+Math.floor(i/5)*5,side=[0,-3.4,4.6,-8.5,2.5][i%5]*(1+.2*q()),p=V(-2,0,-5).addScaledVector(ahead,deep).addScaledVector(across,side);p.set(clip(p.x,box.x0+4,box.x1-4),0,clip(p.z,box.z0+4,box.z1-4))
  // Side on to you, one this way and one that.
  spots.set(g.id,{x:p.x,z:p.z,heading:atan2(-across.z,across.x)+(i%2?PI:0)+(q()-.5)*.7+(i%2?.34:-.34)})
 })
 for(const g of foals){const m=spots.get(g.dam!)!,h=m.heading;spots.set(g.id,{x:m.x-.5*cos(h)+1.4*sin(h),z:m.z+.5*sin(h)+1.4*cos(h),heading:h+.2})}
 for(const g of [...grownUps,...foals]){
  const free=g.id===wish.free&&!still,foal=foals.includes(g),young=foal||!!g.build&&g.build.leg<.95
  // Out here nobody is plaited, and nobody wears anything.
  const look={...g.look,mane:foal?'pulled':'long',bonnet:'none',marks:'none',...(young?{tail:'natural',clip:'none'}:{})} as Horse,light=low||herd.length>3
  const h=withDetail(light,()=>loose(light&&models.light?models.light:models.full,{look,who:g.who,low:light,build:g.build,body:g.body}));
  if(foal){Object.assign(h.material,{specularIntensity:.28,anisotropy:.12,roughness:.60})}
  // Also a foal whose dam stands elsewhere is a foal.
  const wool=g.build&&!g.old?woolIn(g.build.trunk[1]):0;woolly(h,wool)
  // Whoever stands more than three and a half metres off through this lens needs only every fifth triangle: what is
  // left out moves his outline by less than a point of the picture. Nobody but the one at your hand is nearer.
  let beast:Sheep|undefined;const far=()=>min(at_.setFromMatrixPosition(h.root.matrixWorld).distanceTo(camera.position),beast?beast.face.distanceTo(camera.position):99)*2.4/camera.projectionMatrix.elements[5]
  thrifty(h.root,()=>far()>2.5);sooner(h.root,far=>mix(1,1.85,clip((far-1.3)/1.1)),far=>mix(1,1.32,clip((far-1.3)/1.1)));plainTail(h.root,()=>far()>2.5);unseen(h.root);shadier(h.root);small(h.root,()=>far()>7);const coat_=lyingCoat(h,rains);coat_.box(true,foal||wool>.6?1:.62);coats.push(coat_);tidy(h.root,inky(look.coat));if(o.kind==='evening'||o.kind==='dusk'||o.kind==='dawn')warms(h.root,h.mane,look.coat);if(rains)drops.push(drips(h))
  // The shade of a mane falls on his own neck, and from ten metres on nobody sees it there.
  h.mane.traverse(o=>{const own=o.onBeforeShadow,after=o.onAfterShadow;if(!(o instanceof T.Mesh)||!o.castShadow)return;const g=o.geometry as T.BufferGeometry;let count=0;o.onBeforeShadow=function(...a){own.apply(this,a);count=g.drawRange.count;if(far()>6.5)g.drawRange.count=0};o.onAfterShadow=function(...a){g.drawRange.count=count;after.apply(this,a)}})
  subject(h.root);world.add(h.root)
  const at=free?{x:field.gate-.6,z:field.z1-3.4,heading:PI/2+.12}:spots.get(g.id)!;beast=animal(g,h,{...at,doing:free?'free':foal?'graze':'graze'},around);herd.push(beast)
 }
 let at=herd.find(a=>a.g.id===(wish.free??first))??herd[0],cut=true,came=9,asked=-1,answer=false,shine=1      // a face against the light is dark until the eye is used to it
 const lens={from:V(),to:V(),fov:eyes.fov[0],focus:5,close:0},goal={from:V(),to:V()},hold=V(),stand=V()
 // Nobody is out: the same spot, and only grass. The still picture is taken here.
 function empty(a:number,upright:number){const far=(eyes.near+.9*upright)*mix(1.45,1,clip(a/1.5));goal.to.set(-2,1,-5);goal.from.copy(goal.to).addScaledVector(ahead,-far).addScaledVector(across,-.35*far*.5);goal.from.y=place.ground(goal.from.x,goal.from.z)+eyes.high}
 // Where you stand to look at one of them.
 function aim(w:number,h:number){
  const a=w/h,upright=clip((1.15-a)/.6);lens.fov=mix(eyes.fov[0],eyes.fov[1],upright);if(!at){empty(a,upright);return}
  const p=at.here,v=at.run.state.speed,size=mix(.62,1,clip((at.k-.8)/.2)),far=(mix(eyes.near,eyes.far,ease((v-1.2)/3.4))*mix(.86,1,size)+.9*upright)*mix(1.45,1,clip(a/1.5))
  // Not from outside the fence, and not through another horse.
  goal.from.copy(p).addScaledVector(ahead,-far).addScaledVector(across,-.35*far*.5);goal.from.x=clip(goal.from.x,box.x0+.7,box.x1-.7);goal.from.z=clip(goal.from.z,box.z0+.7,box.z1-.8)
  for(const o of herd){if(o===at)continue;const d=goal.from.distanceTo(o.here.setY(goal.from.y));if(d<2.4)goal.from.addScaledVector(across,2.4-d)}
  goal.from.y=place.ground(goal.from.x,goal.from.z)+eyes.high*mix(.80,1,size)
  // The horse stands a little beside the middle, with room where it looks.
  const c=cos(at.run.state.heading),s=-sin(at.run.state.heading),side=c*across.x+s*across.z,low_=(at.s.doing==='graze'?.16:0)+(a>1.1?.34*size*clip((570-h)/150):0);// In a flat window the words take the lower third, so he stands above them.
  goal.to.copy(p).add(V(0,mix(.98,1.16-low_,size)*at.k*(1-.42*at.s.down),0)).addScaledVector(across,.55*side).addScaledVector(across,-.10*far*(1-upright)*.5)
 }
 function follow(dt:number,w:number,h:number,calm:boolean){
  aim(w,h);const reach=asked>=0&&answer&&at?ease((asked-.2)/1.2):0
  if(reach>0&&at){
   // It is you it comes to. You stand still and only turn your head.
   goal.from.copy(stand);goal.to.copy(at.face).lerp(hold,.60).lerp(at.here.add(V(0,1.15,0)),clip((at.face.distanceTo(stand)-1.8)/3))
  }
  if(cut||calm&&came<.05){lens.from.copy(goal.from);lens.to.copy(goal.to)}
  else{const k=1-exp(-dt*(came<3?1.7:2.2)),e=1-exp(-dt*(came<3?2.3:4.2));lens.from.lerp(goal.from,k);lens.to.lerp(goal.to,e)}
  const c=camera;c.position.copy(lens.from);const moving=goal.from.distanceTo(lens.from)
  if(!calm){c.position.add(V(.007*sin(clock*.71),.006*sin(clock*1.13+1)+.020*sin(clock*7.2)*clip(moving/2),.007*sin(clock*.57+2)))}
  shine=1+.65*reach*clip((3.2-(at?.face.distanceTo(stand)??9))/1.8);c.fov=lens.fov+13*reach;c.aspect=w/h;c.lookAt(lens.to);c.updateMatrixWorld();palm?.hold(hold,asked<0?0:clip((asked-.1)/.7)*(answer&&at?1-ease((at.s.doing==='hand'?at.s.t-at.s.long+.8:0)/.8):1-ease((asked-2.6)/.7)),c)
  // Whoever stands before you is sharp from the lips to the eye.
  lens.focus=at?mix(camera.position.distanceTo(at.face),camera.position.distanceTo(at.here.setY(1.2)),.35*(1-reach)):8;lens.close=reach*clip((4-lens.focus)/2)
 }
 const step=(dt:number)=>{clock+=dt;for(const a of herd){a.watch(camera.position);a.tick(dt);mist_(a,dt)}haze?.step(dt);cloud?.step(dt);soaks(clock);herd.forEach((a,i)=>drops[i]?.step(clock,a.here.y))}
 // Nobody begins with the first bite. A few seconds have passed already.
 for(let i=0;i<(wish.free!==undefined?2:40);i++)step(1/15)
 // Now and then one of them is lying down when you come, a foal more often than not.
 if(wish.free===undefined&&!still)for(const a of herd)if(q()<(a.foal?.55:.16)&&a.lay())break
 return {
  look(id){const next=herd.find(a=>a.g.id===id);if(next&&next!==at){at=next;came=0;asked=-1;answer=false}},
  call(){
   if(!at||still)return;asked=0;stand.copy(lens.from);const p=at.here,d=V(p.x-stand.x,0,p.z-stand.z).normalize();hold.copy(stand).addScaledVector(d,.88).setY(place.ground(stand.x,stand.z)+eyes.hand)
   // It stops where its lips just reach the hand.
   answer=at.call(stand,hold,V(stand.x,0,stand.z).addScaledVector(d,.88+1.78*at.k))
  },
  get state(){const far=at?at.face.distanceTo(camera.position):99;return {at:at?.g.id,near:clip(1-(far-1.3)/8.7),phase:at?.s.doing??''}},
  tick(dt,w,h,calm){
   const d=min(dt,.25);came+=d;if(asked>=0){asked+=d;if(at&&!['come','hand'].includes(at.s.doing)&&asked>(answer?1:3.4)){asked=-1;answer=false}}
   for(let left=d;left>1e-5;left-=1/60)step(min(left,1/60))
   follow(d,w,h,calm||still);place.step(clock,at?.here??V(),at?.run.state.speed??0)
  },
  draw(w,h){
   void w;void h;place.draw({focus:lens.focus,exposure:shine,aperture:low?0:mix(.012+.010*clip((8-lens.focus)/4),.005,lens.close),...(at?{pair:at.horse.root}:{}),...(cut?{cut:true}:{})});cut=false
  },
  ready:()=>place.ready(),
  dispose(){haze?.dispose();cloud?.dispose();if(rains)soakWith({wet:0,rain:0,gust:0} as Weather,0);palm?.dispose();for(const c of coats)c.dispose();for(const d of drops)d.dispose();for(const a of herd.splice(0)){world.remove(a.horse.root);a.horse.dispose()}place.dispose()},
  // For the camera of the picture tool.
  ...({probe:{herd,place,lens,camera,get clock(){return clock}}} as object)
 }
}
