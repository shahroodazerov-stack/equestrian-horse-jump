// The last round at night. The barn is dark, you have a torch, and in the box
// there is a horse that has not decided yet what it thinks of that. One that
// does not know you stands at the back and watches. One that knows you goes on
// dozing. And one that trusts you lies in the straw and stays there, which it
// would do for nobody else. What it does follows from three things: how fast
// you come, where the light falls, and what there has been between you.
import * as T from 'three'
import {V,clip,mix,rand} from '../../mesh'
import {ease,type Loose,type Temper,type Wish} from '../loose'
import {coat as coatOf} from '../../../content/coats'
import type {Horse} from '../../../content/wardrobe'
import type {Build} from '../../horse/build'
import type {Daylight} from '../../stable-set'
import {breath} from './breath'
import {box,type Box} from './door'
import {eye as eyeOf,nearness} from './eye'
import {grip} from './grip'
import {led,shownOf,type Habits} from '../habits'
import {trodden} from '../homecoming/trodden'
import {oneSided} from '../homecoming/one-sided'
import {bearingToe} from '../../hoof'
import type {Hand} from './input'
import {asleep,clear,down,flat as prone,lie,square,wakes,type Rise} from './lying'
import {settle} from './settle'
import type {Lens,Stage} from './stage'
import {doorway,indoors,scanned,thing} from './things'
import {touch} from './touch'

export type Finds='watches'|'dozes'|'lies'|'sleeps'
export type RestSay='far'|'stays'|'light'|'fast'|'up'|'hand'
const {PI,sin,cos,exp,min,max,hypot}=Math,power=24,moon=1.25,bounce=.75
const dark:Daylight={tone:[.020,.022,.032],pane:[.006,.009,.022],around:[.060,.070,.112],sun:[0,0,0],from:[0,1],lamp:.10}
// Where it is in the box: metres to the right of the door and behind it, and
// how it is turned. Lying it has its head towards you and its feet on your side.
export const spots={lies:{x:-.18,z:-2.20,turn:1.08},dozes:{x:.10,z:-2.02,turn:1.12},watches:{x:-.10,z:-2.42,turn:.78},sleeps:{x:-.18,z:-2.30,turn:1.12}} as const
export const feel={
 far:4.4,                     // seconds of walking from the door to its side
 hurry:[.55,1.25],            // how fast one goes at first, and after three seconds without a stop
 eyes:.20                     // the light this near to its eye, as a part of the picture, is in its eye
}
// Getting up, seconds since it decided to: the forelegs go out in front, one after
// the other, the chest comes up, and then the hindquarters push.
export function rising(t:number):Rise{
 if(t<=0)return down
 // A heave comes out of the muscles: it needs a moment before it has him.
 const e=(from:number,long:number)=>ease((t-from)/long),heave=(from:number,long:number)=>{const u=clip((t-from)/long),x=(u-.10*(1-exp(-u/.10)))/(.90+.10*exp(-10));return 1-(1-x)**2.4}
 return {fore:[e(.42,.72),e(.05,.72)],hind:[e(1.15,.40),e(1.05,.40)],front:.60*heave(.90,.75)+.40*e(1.75,.70),rear:heave(1.57,.85),roll:1-e(.25,1.0),ahead:.16*e(1.0,.8)*(1-e(2.35,.85))}
}
// Six hundred kilos do not get up without the neck. It goes down and out before the chest comes up, is thrown up
// with it, and goes down and forward once more so that the quarters have less to lift. Pitch and nod.
export function hauls(t:number):[number,number]{
 const hill=(from:number,top:number,to:number)=>ease((t-from)/(top-from))*(1-ease((t-top)/(to-top)))
 return [-.24*hill(.35,.86,1.22)+.20*hill(.88,1.32,1.75)-.40*hill(1.35,1.86,2.60)+.07*hill(2.2,2.75,3.3),.12*hill(.35,.86,1.22)-.10*hill(.88,1.32,1.75)+.26*hill(1.35,1.86,2.60)]
}
export type Rest=ReturnType<typeof rest>
export function rest(set:Stage,light:T.Object3D,o:{look:Horse,who:Temper,body?:Readonly<Build>,trust:number,finds:Finds,few?:boolean,still?:boolean,habit?:Partial<Habits>,say?:(k:RestSay)=>void,hears?:(k:'thump'|'blow'|'shake')=>void}){
 const b:Box=box(set),few=!!o.few,l=set.add(o.look,o.who,undefined,0,o.body),spot=spots[o.finds],sleeps=o.finds==='sleeps',lies=o.finds==='lies'||sleeps,at=b.at(spot.x,0,spot.z),heading=b.heading+spot.turn
 const own=shownOf(o.habit);trodden(b.root);if(own?.falls)oneSided(l,own.falls)
 doorway.value.set(0,0,0,99);indoors(l.root);set.shine(dark);set.sun.visible=false;set.world.userData.dark=.05;set.hangLamp(b.at(.9,2.3,1.9))
 // The torch is in your right hand, well below the eye. So it draws the shape of
 // things and not their picture. What it hits gives some of it back.
 const warm=new T.Color(1,.80,.55),torch=new T.SpotLight(warm,power,9,1.02,1,1.25),back=new T.HemisphereLight(new T.Color(.62,.42,.26),new T.Color(1,.70,.40),0),aisle=new T.PointLight(new T.Color(.60,.72,1),moon,6,1.5)
 const shape=beam();torch.map=shape;torch.castShadow=true;torch.shadow.mapSize.setScalar(few?512:1536);torch.shadow.camera.near=.2;torch.shadow.camera.far=6;torch.shadow.bias=-.0012;torch.shadow.normalBias=.018;torch.shadow.radius=few?2:4
 aisle.position.copy(b.at(1.2,2.95,-2.5));set.world.add(torch,torch.target,back,aisle)
 // The door is open behind you and the torch is in front of it.
 for(const q of b.root.children)q.traverse(m=>{m.castShadow=false})
 l.material.specularIntensity*=.6;dull(l.mane,.10)
 const bed=bedding(o.finds,few);b.root.add(bed.root)
 const steam=breath(set.world,140),body=touch(l,light,l.limber),hand=grip(set.world,set.camera,l,{few,cloth:'quilt'}),head=eyeOf(7),calm=settle(3.4,9),lens:Lens={from:V(),to:V(),fov:46,open:.010,bright:1.35};hand.take('hand');hand.show(false)
 const open_=1.35*metered(o.look)
 const s={t:0,came:0,pace:0,run:0,nerve:0,rise:-1,stood:lies?0:1,hand:0,laid:0,glare:0,breath:.4,shook:9,off:0,out:1,gone:false,chews:0,told:false,woke:sleeps?0:1}
 const said=new Set<RestSay>(),tell=(k:RestSay)=>{if(!said.has(k)){said.add(k);o.say?.(k)}}
 const face=V(),eye=V(),nose=V(),out=V(),ray=new T.Raycaster(),aim=V(),neck=V(),normal=V(0,1,0),spare=V();let pose:ReturnType<Loose['pose']>|undefined,stamp=0,now={x:.1,y:lies?-.55:-.30}
 function view(w:number,h:number,still:boolean){
  const tall=clip((1.2-w/h)/.6),u=ease(s.came),n=still?0:s.t,sits=lies?ease((s.came-.62)/.38):0
  const door=b.at(mix(-.36,-.22,tall),1.55,mix(.16,.34,tall)),side=lies?b.at(mix(-.36,-.30,tall),mix(1.42,.93,sits),mix(-.62,-.50,tall)):b.at(mix(-.66,-.40,tall),1.56,mix(-.30,-.10,tall))
  lens.from.copy(door).lerp(side,u);lens.to.copy(lies?b.at(mix(.05,.36,tall),mix(.60,.60,tall),-1.70):b.at(.10,o.finds==='watches'?1.50:1.25,-1.80))
  if(pose&&u>0){spare.copy(face).lerp(lies?b.at(.0,.62,-1.55):b.at(.0,1.30,-1.6),mix(lies?.42:.34,.16,tall));lens.to.lerp(spare,u*.8);if(lies)lens.to.y+=.05*u}
  if(s.stood>0&&lies)lens.to.y+=.80*ease(s.stood)
  lens.fov=mix(mix(43,64,tall),mix(lies?49:46,66,tall),u)+(lies?11*ease(s.stood):5)
  void n
  lens.focus=pose?lens.from.distanceTo(face)+.10:undefined;lens.bright=open_;lens.open=mix(.010,.0055,s.hand)
 }
 function tick(dt:number,h:Hand,w:number,H:number,still:boolean){
  s.t+=dt;s.shook+=dt;stamp++;s.out=clip(s.out+(s.gone?-dt/.14:dt/.3));aisle.intensity=moon*(1+.9*(1-s.out))
  // Whoever goes on without a stop goes faster and faster.
  const goes=h.down&&s.out>.5&&s.came<1;s.run=goes?s.run+dt:max(0,s.run-dt*2.5);const want=goes?mix(feel.hurry[0],feel.hurry[1],ease(s.run/3)):0;s.pace+=(want-s.pace)*min(1,dt*5);s.off+=s.pace*dt;s.came=clip(s.came+s.pace*dt/feel.far*1.4)
  view(w,H,still);head.see(dt,lens,{...(s.hand>.02?{hand:neck}:{}),mind:s.hand*.92,still});head.close(dt,lens,{hand:s.hand>.02?neck:undefined,by:.85*ease(s.hand),...nearness(.74,46,w/H),turns:.35,still});const c=set.camera;c.position.copy(lens.from);c.fov=lens.fov;c.aspect=w/H;c.lookAt(lens.to);if(lens.roll)c.rotateZ(lens.roll);c.updateProjectionMatrix();c.updateMatrixWorld()
  // The torch goes where the hand points, and a hand is never quite still.
  const at_=h.on?h:{x:.1,y:lies?-.55:-.30};now.x+=(clip(at_.x,-.95,.95)-now.x)*min(1,dt*7);now.y+=(clip(at_.y,-.95,.95)-now.y)*min(1,dt*7)
  ray.setFromCamera(new T.Vector2(now.x+(still?0:.010*sin(s.t*1.3)),now.y+(still?0:.012*sin(s.t*1.7+1))),c);const d=ray.ray.direction,floor=d.y<-.02?(.12-lens.from.y)/d.y:9,far=min(floor,2.6);aim.copy(lens.from).addScaledVector(d,far)
  torch.position.set(.30,mix(-.36,-.24,ease(s.came)),-.10).applyQuaternion(c.quaternion).add(lens.from);torch.target.position.copy(aim);torch.intensity=power*s.out;back.intensity=bounce*s.out*clip(2.4/far)*(d.y<-.1?1:.7)
  // The door swings to behind you.
  b.open(-.9*ease(s.came*7))
  // --- what it thinks of it
  const seen=eye.clone().project(c),near=hypot((seen.x-now.x)*w/H,seen.y-now.y),dazzles=s.out*clip((feel.eyes*2-near)/(feel.eyes*1.4))*(o.finds==='watches'?.6:1);s.glare+=(dazzles-s.glare)*min(1,dt*4)
  const trust=clip(o.trust/100),shy=mix(1.5,.32,trust),fast=clip((s.pace-.62)/.5);s.nerve=clip(s.nerve+dt*(shy*(2.0*fast*(.35+.65*s.came)+1.5*max(0,s.glare-.25))-(goes?.10:.26)),0,1.05)
  if(s.glare>.5&&s.nerve>.3)tell('light');else if(fast>.4&&s.nerve>.3)tell('fast')
  if(lies&&s.nerve>=1&&s.woke>=1&&s.rise<0){s.rise=0;tell('up');o.hears?.('blow')}
  if(s.rise>=0){const was=s.rise;s.rise+=dt;if(was<1.62&&s.rise>=1.62)o.hears?.('thump');s.stood=ease((s.rise-1.0)/1.6);if(was<3.4&&s.rise>=3.4){s.shook=0;o.hears?.('shake')}}
  // --- the horse. Flat on its side it hears you late, and then it lifts its head and turns on its chest.
  if(s.woke<1&&(s.woke>0||s.came>.50||s.nerve>.30||s.t>1e3))s.woke=clip(s.woke+dt/2.6)
  const under=1-ease(s.woke),dreams=clip((sin(s.t*.9-1)-.55)*3)*under
  const you=lens.from,wary=o.finds==='watches'?1:ease(max(s.nerve,s.rise>=0?.8:0)*1.2),shake=s.shook<1.3?sin(PI*s.shook/1.3):0,wag=shake*sin(s.shook*40),up=s.stood,quiet=(1-wary)*(1-s.hand*.3)
  const breathes=.5+.5*sin(s.t*2*PI/mix(5.2,2.6,wary)),chew=lies||o.finds==='dozes'?.8*quiet*ease((sin(s.t*.31+1)-.1)/.4):0
  const [pull,nods]=hauls(s.rise)
  const wish:Wish={place:at,heading,eye:you.clone(),watch:.7,look:s.glare>.4&&up<.5&&s.nerve>.35?b.at(1.9,.7,-1.4):you.clone(),still:1,
   ...(!lies?{}:s.rise<3.2?{body:s.woke<1?clear(wakes(asleep(s.t,dreams),lie(down),ease(s.woke))):lie(rising(s.rise))}:square(at,heading)),
   heed:lies?mix(.92,.97,wary)*(1-under):o.finds==='dozes'?mix(.28+.4*s.came,.9,wary):.95,level:lies?mix(mix(mix(-.30,-.46,s.hand),.35,max(wary,0)),-.10,under):o.finds==='dozes'?mix(-.62,.25,wary):.62,
   shut:under,doze:lies?mix(mix(.22,.42,s.hand)*quiet,1,under):o.finds==='dozes'?.62*(1-wary)*(1-.4*s.came):0,lip:lies?.12*quiet:o.finds==='dozes'?.42*(1-wary):0,chew,flare:.15+.5*wary,blow:.5*wary,
   hark:[you.clone(),wary>.3||sin(s.t*.43)>-.3?you.clone():undefined],bend:[(lies?-.10*(1-up)*(1-.8*wary):0)*(1-under)-.02*sin(s.t*.9)+.10*shake+pull+under*prone.neck[0],.10*wag+under*prone.neck[1],.42*wag+under*prone.neck[2],(lies?.36*(1-up)*(1-wary):0)*(1-under)+nods+under*prone.neck[3]]}
  pose=l.pose(s.t,calm(dt,own&&(!lies||s.rise>=3.2)?led(wish,own,{t:s.t,seed:o.who.seed,going:0,you}):wish));face.set(1.20,1.80,0).applyMatrix4(pose.face).applyMatrix4(pose.root);eye.set(1.18,1.86,.0).applyMatrix4(pose.face).applyMatrix4(pose.root)
  bed.press(1-up,lies?ease((s.rise-1.2)/1.6):1)
  s.chews=chew;
  // Warm air in the light.
  const every=mix(4.4,2.2,wary),was=s.breath;s.breath+=dt/every;const phase=s.breath%1;if(Math.floor(was*every*24)!==Math.floor(s.breath*every*24)&&phase<.36)for(const q of [-.055,.055]){nose.set(1.385,1.475,q).applyMatrix4(pose.face).applyMatrix4(pose.root);out.set(.62,-.78,q*4).transformDirection(pose.face).transformDirection(pose.root);steam.puff(nose,out,.40*sin(PI*phase/.36),0)}
  steam.lit(s.out*(.12+.75*clip(1-nose.distanceTo(aim)/1.4)));steam.step(dt);void breathes
  // --- the hand on the neck, for whoever got there
  const can=lies&&s.came>=1&&s.woke>=1&&s.rise<0;s.hand=clip(s.hand+(can&&h.down?dt/.9:-dt/1.2));if(s.came>=1)tell(lies&&s.rise<0?'stays':'far')
  if(s.hand>.02){
   body.hit(ray.ray,stamp);neck.copy(body.carried(V(.72,1.52,.10))).applyMatrix4(pose.root);spare.copy(neck).sub(lens.from).normalize();const hit=body.hit(new T.Ray(lens.from.clone(),spare),stamp);if(hit){neck.copy(hit.at);normal.lerp(hit.normal,.3).normalize()}
   const u=ease(s.hand),stroke=.05*sin(s.t*1.5)*ease(s.laid/1.5);s.laid+=dt*Number(s.hand>.9);if(s.laid>.4){s.told=true;tell('hand')}
   const p=neck.clone().add(b.out.clone().multiplyScalar(.30*(1-u))).add(V(0,-.25*(1-u)+stroke,0));hand.show(true);hand.lay(p,normal,u,{dt,hit:hit&&u>.9?hit:undefined})
  }else{hand.show(false);hand.rest(dt);s.laid=0}
 }
 return {
  box:b,horse:l,torch,back,aisle,get state(){return s},get lens(){return lens},get pose(){return pose},bed,
  step(dt:number,h:Hand,w:number,H:number,still=false){for(let left=min(dt,.25);left>1e-5;left-=1/30)tick(min(left,1/30),h,w,H,still||!!o.still);if(pose)set.ground(l,pose)},
  // To a place on the way, for pictures.
  to(came:number){s.came=came},
  // The switch. After that the moon is all there is.
  off(){s.gone=true},
  get up(){return s.rise>=0},
  draw(w:number,h:number,cut=false){set.draw(lens,w,h,cut)},
  where(p:T.Vector3){const q=p.clone().project(set.camera);return [q.x,q.y] as const},face,eye,
  dispose(){hand.dispose();steam.dispose();bed.dispose();set.world.remove(torch,torch.target,back,aisle);torch.dispose();shape.dispose();back.dispose();aisle.dispose();set.sun.visible=true;delete set.world.userData.dark;set.remove(l);b.dispose()}
 }
}
// The lens opens as far as the coat needs: a black horse by torch light is a hole
// in the picture, and a grey one burns out.
export const metered=(h:Horse)=>{const c=coatOf(h.coat).coat,v=.2126*c[0]+.7152*c[1]+.0722*c[2];return clip(1.38*(.024/max(.004,v))**.34,.60,1.75)}
// What a torch throws: a hot middle, a softer ring round it, and a wide weak light
// out to an edge. That weak light is why one sees the rest of the horse.
function beam(n=128){
 const p=new Uint8Array(4*n*n);for(let i=0;i<n*n;i++){const r=hypot((i%n+.5)/n-.5,(Math.floor(i/n)+.5)/n-.5)*2,v=.58*exp(-((r/.17)**2))+.30*exp(-((r/.36)**2))+.028*exp(-(((r-.40)/.05)**2))+.105*(1-ease(clip((r-.55)/.40)));p.set([255*min(1,v),255*min(1,v*(1-.05*r)),255*min(1,v*(1-.16*r)),255],4*i)}
 const t=new T.DataTexture(p,n,n);t.magFilter=t.minFilter=T.LinearFilter;t.needsUpdate=true;return t
}
// A lamp a step away from the eye makes black hair grey. Hair here shines less.
export function dull(root:T.Object3D,k:number){
 const seen=new Set<T.Material>();root.traverse(o=>{if(o instanceof T.Mesh)for(const m of [o.material].flat() as T.Material[])seen.add(m)})
 for(const m of seen){
  const before=m.onBeforeCompile.bind(m),key=m.customProgramCacheKey.bind(m)
  m.onBeforeCompile=(s,r)=>{before(s,r);s.fragmentShader=s.fragmentShader.replace('vec3 totalDiffuse =',`reflectedLight.directSpecular*=${k.toFixed(2)};\nvec3 totalDiffuse =`)};m.customProgramCacheKey=()=>key()+'-dull';m.needsUpdate=true
 }
}
// Deep straw. It is banked up along the walls, and where a horse has lain down
// it gives way under the weight and stands up round it.
export function bedding(finds:Finds,few:boolean){
 const root=new T.Group(),spot=spots[finds],a=spot.turn-PI/2,ca=cos(a),sa=sin(a),lies=finds==='lies'||finds==='sleeps',r=rand(311)
 const grid=few?[56,48]:[132,112],g=new T.PlaneGeometry(4.02,3.42,grid[0],grid[1]).rotateX(-PI/2).translate(0,0,-1.76),p=g.attributes.position as T.BufferAttribute,n=p.count,uv=g.attributes.uv as T.BufferAttribute,flat=new Float32Array(n),pressed=new Float32Array(n),tone=new Float32Array(3*n)
 const h=(x:number,y:number)=>{const v=sin(x*127.1+y*311.7)*43758.5453;return v-Math.floor(v)},noise=(x:number,y:number)=>{const i=Math.floor(x),j=Math.floor(y),u=ease(x-i),v=ease(y-j);return mix(mix(h(i,j),h(i+1,j),u),mix(h(i,j+1),h(i+1,j+1),u),v)}
 // How far a point is from the body and the legs that lie there.
 const seg=(x:number,z:number,x0:number,z0:number,x1:number,z1:number,r0:number,r1:number)=>{const dx=x1-x0,dz=z1-z0,u=clip(((x-x0)*dx+(z-z0)*dz)/(dx*dx+dz*dz));return hypot(x-x0-u*dx,z-z0-u*dz)-mix(r0,r1,u)}
 const away=(x:number,z:number)=>{const dx=x-spot.x,dz=z-spot.z,u=dx*ca-dz*sa,v=dx*sa+dz*ca;if(finds==='sleeps')return min(seg(u,v,-.62,-.14,.40,-.08,.40,.36),seg(u,v,.55,-.05,1.35,.10,.16,.12),seg(u,v,-.62,.25,-.50,.82,.12,.06),seg(u,v,.55,.25,.98,.80,.12,.06));return min(seg(u,v,-.62,-.10,.42,.0,.36,.27),seg(u,v,.42,.22,.86,.26,.12,.07),seg(u,v,.40,-.23,.84,-.28,.12,.07),seg(u,v,-.78,.40,-.24,.45,.10,.08))}
 const high=(x:number,z:number)=>{const wall=min(2.0-Math.abs(x),z+3.44);return .060+.15*exp(-wall/.20)+.050*noise(x*3.1+7,z*3.1)+.030*noise(x*8.3,z*8.3+3)+.014*noise(x*19,z*19)}
 const press=(x:number,z:number)=>{if(!lies)return 0;const d=away(x,z),u=(x-spot.x)*ca-(z-spot.z)*sa,low=mix(1,.30,ease((u-.30)/.25));return d<0?-.075*ease(-d/.10)+.030:.080*low*exp(-(((d-.055)/.085)**2))*(.55+.75*noise(x*6+2,z*6))+.030*exp(-Math.abs(d)/.10)}
 for(let i=0;i<n;i++){
  const x=p.getX(i)+.008*(r()-.5),z=p.getZ(i)+.008*(r()-.5);p.setX(i,x);p.setZ(i,z);uv.setXY(i,x/1.05,z/1.05);flat[i]=high(x,z);pressed[i]=press(x,z);const d=lies?away(x,z):9,v=mix(.60,.86,noise(x*4,z*4+9))*mix(.42,1,ease(clip((d+.03)/.17)));tone.set([v,v*.985,v*.95],3*i)
 }
 g.setAttribute('color',new T.BufferAttribute(tone,3))
 const m=new T.MeshStandardMaterial({map:scanned('straw'),normalMap:scanned('straw-n'),normalScale:new T.Vector2(1.5,1.5),vertexColors:true,roughness:.80}),floor=new T.Mesh(g,m);floor.receiveShadow=true;floor.castShadow=true;floor.name='bed';root.add(floor)
 // Where he stands he has trodden it down, a hand's width round each hoof. Before, all four stood in it to the pastern.
 const hooves=[0,1,2,3].map(i=>{const u=(i%2?.699:-.710)+bearingToe-.05,v=(i<2?-1:1)*(i%2?.155:.148);return [spot.x+u*ca+v*sa,spot.z-u*sa+v*ca]}),tread=(x:number,z:number)=>{let d=9;for(const [a_,c_] of hooves)d=min(d,hypot(x-a_,z-c_));return 1-ease((d-.10)/.15)},stood=new Float32Array(n);for(let i=0;i<n;i++)stood[i]=tread(p.getX(i),p.getZ(i))
 let last=-1,trod=-1;const y=(x:number,z:number,k:number,f:number)=>{const h_=high(x,z)+k*press(x,z);return mix(h_,min(h_,.024),f*tread(x,z))}
 // Single stalks on top, thick at its side. They cross the hooves and the edge
 // of the coat, so that it lies in the bed and not on it.
 const count=few?1800:8600,straw=stalks(count),o=new T.Object3D(),c=new T.Color(),put:[number,number,number,number,number,number,number][]=[]
 for(let i=0;i<count;i++){
  let x=0,z=0;for(let k=0;k<40;k++){x=-1.96+3.92*r();z=-.12-3.24*r();if(!lies)break;const d=away(x,z);if(d<-.03)continue;if(r()<.16+exp(-(((d-.05)/.12)**2)))break}
  put.push([x,z,.07+.21*r()**1.4,2*PI*r(),(r()-.5)*(lies&&away(x,z)<.16?1.0:.55),r(),r()])
  const v=.42+.50*r();straw.setColorAt(i,c.setRGB(.86*v,.68*v*(1-.07*r()),.40*v*(1-.22*r())))
 }
 function press_(k:number,f:number){
  if(Math.abs(k-last)<.004&&Math.abs(f-trod)<.004)return;last=k;trod=f
  for(let i=0;i<n;i++){const h_=flat[i]+k*pressed[i];p.setY(i,mix(h_,min(h_,.022),f*stood[i]))}p.needsUpdate=true;g.computeVertexNormals()
  put.forEach(([x,z,l,turn,tip,q,e],i)=>{o.position.set(x,y(x,z,k,f)+.006+.022*q+Math.abs(sin(tip))*l*.35,z);o.rotation.set((e-.5)*.7,turn,tip,'YZX');o.scale.set(l,.15+.15*q,.15+.15*q);o.updateMatrix();straw.setMatrixAt(i,o.matrix)});straw.instanceMatrix.needsUpdate=true
 }
 press_(lies?1:0,lies?0:1);root.add(straw);root.traverse(q=>{q.frustumCulled=false});indoors(root)
 return {root,press:press_,dispose(){root.removeFromParent();g.dispose();m.dispose();straw.geometry.dispose();(straw.material as T.Material).dispose();straw.dispose()}}
}
function stalks(count:number){
 const g=new T.BufferGeometry(),n=2,p:number[]=[],q:number[]=[],f:number[]=[]
 for(let i=0;i<=n;i++){const u=i/n-.5,y=.10*(.25-u*u);for(let j=0;j<3;j++){const a=j*2*PI/3+PI/2;p.push(u,y+.010*sin(a),.010*cos(a));q.push(0,.75+.5*sin(a),.6*cos(a))}}
 for(let i=0;i<n;i++)for(let j=0;j<3;j++){const a=3*i+j,b=3*i+(j+1)%3;f.push(a,b,a+3,b,b+3,a+3)}
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(q,3));g.setIndex(f)
 const m=new T.InstancedMesh(g,new T.MeshStandardMaterial({color:0xffffff,roughness:.62}),count);m.castShadow=true;m.receiveShadow=true;m.name='stalks';return m
}
