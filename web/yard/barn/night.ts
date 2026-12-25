// A light in one box at night. You stand at the door with a hand on it, and in
// the straw there are two of them. There is next to nothing to do, and that is
// the point. Who comes too near has the mare in the way, and the foal lies
// still. Who keeps still sees it get up.
import * as T from 'three'
import {V,clip,mix,rand} from '../../mesh'
import {ease,idle,shaping,type Foot,type Loose,type Temper,type Wish} from '../loose'
import type {Horse} from '../../../content/wardrobe'
import type {Build} from '../../horse/build'
import type {Daylight} from '../../stable-set'
import {box,type Box} from './door'
import {eye,nearness} from './eye'
import {grip} from './grip'
import {lantern} from './hour'
import type {Hand} from './input'
import {moment,moments,newborn,nextRest,pose,type Goal} from './newborn'
import {settle} from './settle'
import type {Lens,Stage} from './stage'
import {doorway,indoors,thing} from './things'
import {touch,type Hit} from './touch'
import {lyingCoat} from '../homecoming/lying-coat'
import {trodden} from '../homecoming/trodden'
import {woolly} from '../homecoming/woolly-tail'

export type NightSay='near'|'lies'|'tries'|'falls'|'again'|'allows'|'rubs'|'dry'|'nearly'|'stands'|'walks'|'wrong'|'finds'|'drinks'
export type Who={look:Horse,who:Temper,body?:Readonly<Build>}
const {PI,sin,cos,exp,min,max,hypot,floor}=Math
// The mare along the back wall, the foal in front of her with its face to the
// door, and where it will stand when it drinks. Metres to the right of the door
// and behind it, in the box.
const mare={x:-.42,z:-2.44},bed={x:.34,z:-1.36,turn:PI+.34},milk={x:.44,z:.70,turn:PI-.44},udder=[-.40,.84,.29] as const
const feel={
 patience:[13,3.5],           // seconds of quiet until a mare that does not trust you and one that does lets you in
 lean:[.75,.55],              // seconds to lean in, and to stand back
 near:.30,                    // so far in, she minds
 rub:4.2,                     // metres of straw over the coat until it is dry
 wait:16                      // and no foal waits longer than that to try again
}
const dark:Daylight={tone:[.012,.013,.020],pane:[.004,.006,.014],around:[.052,.060,.094],sun:[0,0,0],from:[0,1],lamp:.24}
// One in five comes by daylight. Then the lamp is on all the same, because nobody has thought of it.
const day:Daylight={tone:[.30,.33,.38],pane:[.7,.76,.85],around:[.34,.38,.44],sun:[0,0,0],from:[0,1],lamp:.22}
export type Night=ReturnType<typeof night>
export function night(set:Stage,light:T.Object3D,o:{mare:Who,foal:Who,trust:number,wet?:number,day?:number,few?:boolean,still?:boolean,say?:(k:NightSay)=>void,hears?:(k:'thump'|'shake'|'nicker')=>void}){
 const b:Box=box(set),few=!!o.few,dam=set.add(o.mare.look,o.mare.who,undefined,0,o.mare.body),foal=set.add({...o.foal.look,mane:'pulled',tail:'natural',clip:'none',marks:'none',bonnet:'none'},o.foal.who,newborn),shape=shaping(newborn),k=shape.k
 // The first coat is wool. It has no shine to it, wet or dry, and under it are no veins yet.
 Object.assign(foal.material,{specularIntensity:.22,anisotropy:.12,roughness:.62})
 foal.material.normalScale.setScalar(.45)
 // Tonight the light is inside, and the yard is what is dark.
 doorway.value.set(0,0,0,99);indoors(dam.root);indoors(foal.root)
 const lamp=lantern(),hangs=b.at(-.30,2.40,-.62),spot=new T.SpotLight(new T.Color(1,.73,.46),42,8,.90,1,1.9)
 lamp.root.position.set(-.30,2.40,-.62);b.root.add(lamp.root);set.shine(o.day?day:dark);lamp.burn(.55);set.hangLamp(hangs.clone().setY(2.30));set.sun.visible=false
 spot.position.copy(hangs).y-=.03;spot.target.position.copy(b.at(.16,0,-1.50));spot.castShadow=true;spot.shadow.mapSize.setScalar(few?512:1536);spot.shadow.camera.near=.25;spot.shadow.camera.far=6;spot.shadow.bias=-.0012;spot.shadow.normalBias=.02;spot.shadow.radius=few?2:4
 set.world.add(spot,spot.target);lamp.root.traverse(q=>{q.castShadow=false})
 const damTurn=b.heading+PI/2,at=b.at(mare.x,0,mare.z),side=(x:number,y:number,z:number)=>b.at(mare.x+x,y,mare.z+z)
 const lair=b.at(bed.x,0,bed.z),lay=b.heading+PI/2+bed.turn
 // Where it drinks, seen from where it was born.
 const goal:Goal=(()=>{const dx=mare.x+milk.x-bed.x,dz=mare.z+milk.z-bed.z,c=cos(bed.turn),s=sin(bed.turn);return {x:(dx*c-dz*s)/k,z:(dx*s+dz*c)/k,yaw:milk.turn-bed.turn}})()
 const straw=litter(few?600:2600);b.root.add(straw)
 // The foal had no feet when it stood up at last, which is what the night is about.
 trodden(b.root)
 const hand=grip(set.world,set.camera,foal,{few}),head=eye(9),wisp=thing('wisp');hand.take('hand');wisp.scale.setScalar(1.25);wisp.position.set(0,-.012,.01);hand.root.add(wisp);wisp.visible=false
 const body=touch(foal,light,foal.limber),lens:Lens={from:V(),to:V(),fov:50,open:.006,bright:1.25}
 // It had a tail like its mother's, and in the light of the lamp it was as orange as leather. Its first coat is mouse-brown wool.
 woolly(foal,1,.26);const wool=lyingCoat(foal);wool.box(true,1)
 const damCalm=settle(3.2,8),foalCalm=settle(5.5,11),said=new Set<NightSay>(),say=(q:NightSay)=>{if(!said.has(q)){said.add(q);o.say?.(q)}}
 const s={t:0,clock:0,near:0,quiet:0,upset:0,allowed:o.trust>.93,rubbed:0,wet:1,held:0,lean:0,came:0,thump:9,nick:9,mind:0,steps:0,tall:0,aside:0}
 let stamp=0,last:Hit|undefined,now:Hit|undefined,damPose:ReturnType<Loose['pose']>|undefined,foalPose:ReturnType<Loose['pose']>|undefined,damNose=V(),face=V(),h_=0
 const ray=new T.Raycaster(),goes=V(),spare=V(),up=V(0,1,0),grips=V(),normal=V(0,1,0),yours=V(),yourNormal=V(0,1,0)
 const world=(p:T.Vector3)=>p.applyMatrix4(foalPose!.root),wave=(t:number,n:number)=>.5*sin(t*.61+n*5.1)+.31*sin(t*1.07+n*9.7)+.19*sin(t*1.93+n*2.3)
 function view(w:number,h:number,calm:boolean){
  const a=w/h,tall=clip((1.2-a)/.6),u=o.still||calm?1:ease(s.came/4.6),away=1-u,in_=ease(s.lean)
  const stands=ease(s.tall*1.15),walks=ease((s.t-moments.walks-1)/8)
  lens.from.copy(b.at(mix(-.52,-.16,tall)+.30*walks*(1-tall),1.60,mix(.16,.40,tall)));lens.to.copy(b.at(mix(.22,.13,tall)-.26*walks,mix(.37,.36,tall)+.20*stands+.05*walks,-1.55));lens.fov=mix(43,67,tall)+7*stands-3*walks+(calm?0:1.2*sin(s.clock*.05))
  if(in_>0){lens.from.lerp(b.at(-.24,1.46,-.22),in_*.62);lens.to.lerp(b.at(.20,.36,-1.42),in_*.4)}
  if(away>0){lens.from.lerp(b.at(-1.75,1.60,3.9),away);lens.to.lerp(b.at(.15,1.25,-.8),away);lens.fov=mix(lens.fov,41,away)}
  if(!calm){lens.from.y+=.016*sin(s.came*6.6)*away*u*4}
  lens.bright=mix(1.05,1.32,u)
  // Sharp is the one that everybody looks at.
  const c=lens.from;if(foalPose)lens.focus=c.distanceTo(face)+.10
 }
 // A step towards you, one foot after the other, the near ones first. Now she
 // stands beside it and her head is in the way.
 const step=b.at(-.10,0,.44).sub(b.at(0,0,0)),turns=[[.60,.40],[.42,.36],[.20,.38],[0,.36]] as const
 function stands(){
  const c=cos(damTurn),q=sin(damTurn),feet=idle(s.clock,o.mare.who).feet.map((f,i)=>{
   const u=clip((s.aside-turns[i][0])/turns[i][1]),e=ease(u);return {at:V(at.x+f.at.x*c+f.at.z*q+step.x*e,f.at.y+.075*sin(PI*u),at.z-f.at.x*q+f.at.z*c+step.z*e),flex:f.flex+.5*sin(PI*u),yaw:f.yaw+damTurn}
  }) as [Foot,Foot,Foot,Foot]
  return {feet,place:at.clone().addScaledVector(step,ease(s.aside))}
 }
 function dams(dt:number):Wish{
  const t=s.clock,you=lens.from,mind=ease(s.mind),m=moment(s.t,goal),back=spare.set(-.10,1.29,0).applyMatrix4(shape.trunk.clone().invert()).applyMatrix4(shape.trunk)
  // She licks along its back, then looks whether it is still there.
  const spotOn=world(V(mix(-.30,.16,.5+.5*wave(t*.9,3)),1.29,.02).applyMatrix4(new T.Matrix4().makeTranslation(0,0,0)).applyMatrix4(foalPose?foalPose.trunk:new T.Matrix4()));void back
  const drinks=ease((s.t-moments.finds)/2.5),up_=ease((s.t-moments.tries[4])/2)*(1-drinks),busy=t%11<7.4?1:0,licks=busy*(1-up_)*(1-mind)
  const block=b.at(.13,.70,-.98),reach=spotOn.add(b.at(.24*up_,.06*up_,-.10*up_).sub(b.at(0,0,0))).lerp(block,mind).add(V(0,.018*sin(t*5.2)*licks+.02,0))
  const doze=drinks*ease((s.t-moments.drinks-4)/5)
  return {...stands(),heading:damTurn,look:mind>.4?you.clone():face.clone(),heed:mix(.75-.35*doze,.9,mind),reach,near:max(.90*mind*(.55+.45*ease(s.lean)),.94*licks*(1-.35*drinks),.86*up_*(1-mind),.45*(1-busy)*(1-up_)*(1-mind)),
   lip:.55*licks+.5*exp(-s.nick*s.nick*1.4),chew:.35*licks,level:mix(-.12-.35*doze,.35,mind)+.15*up_,pin:(o.trust<.6?.95:.7)*mind,flare:.5*mind+.8*exp(-s.nick*s.nick*1.4)+.2*up_,blow:.5*mind,doze:.42*doze,hark:mind>.3?[you.clone(),you.clone()]:[face.clone(),s.t%9<4?you.clone():face.clone()],still:1}
 }
 function foals(dt:number):Wish{
  const m=moment(s.t,goal),body=pose(m,shape),t=s.clock,you=lens.from,late=moment(max(0,s.t-.15),goal),later=moment(max(0,s.t-.34),goal)
  // The head is heavy. It comes after the body, up and down.
  const fell=(m.front-late.front),whip=clip(-1.5*fell+1.1*(late.front-later.front),-.5,.5),lying=1-ease(m.front*2),stood=ease((s.t-moments.stands)/1.5),seeks=ease((s.t-moments.walks-2)/3)*(1-ease((s.t-moments.finds-.5)/2)),drinks=ease((s.t-moments.finds)/2.2)
  // It looks at her, at the lamp, at you, and at nothing.
  const n=floor((t+3)/3.1),pick=(n*7+3)%5,see=pick<1?damNose.clone():pick===2?b.at(-1.2,1.2,.2):pick===4?b.at(-1.7,.45,-.9):you.clone()
  if(s.t>moments.stands+.4&&s.t<moments.walks-.4)see.copy(you)
  else if(s.lean>.2&&s.mind<.3)see.copy(you)
  const milkAt=side(udder[0],udder[1],udder[2]),wrong=side(.18,.98,.34)
  // First it tries her elbow. Everybody does.
  const nose=wrong.lerp(milkAt,ease((s.t-moments.finds+3.2)/2.6));nose.add(V(.012*sin(t*4.1)*drinks,.05*sin(t*2.3)*seeks*(1-drinks)+.016*sin(t*4.1)*drinks,.03*sin(t*1.7)*seeks*(1-drinks)))
  const shaken=m.shake*sin(t*21)*(1-.2*sin(t*5)),chin=foalPose?V(.86,.05,-.10+.35*clip(m.roll,-1,1)).applyMatrix4(foalPose.root):undefined
  // From down there everybody is tall. The nose goes up to see them.
  const lift=ease((m.level+.35)/.6)*(1-stood)*(1-m.limp)*(1-.7*ease(m.front*1.6))
  const pump=drinks*(s.t>moments.drinks-1?1:.3)*(t%5.2<4?1:.25)
  return {place:lair,heading:lay,body,look:see,heed:(.60-.45*m.limp)*(1-.6*m.shake)*(1-ease(max(0,m.level-.6)*2))*(1-drinks),level:clip(m.level+.10*wave(t*1.6,4)*(1-drinks),-1,1),
   bend:[whip*.55+.30*lift+.10*max(0,m.level-.5)+.05*wave(t*2.2,2)*(.4+m.wobble)+.02*sin(t*9)*m.wobble,.06*wave(t*1.4,6)*(1+m.wobble)+.20*shaken,.55*shaken,lift*(.34+.10*wave(t*.8,9))],
   ...(chin?{reach:m.limp>.01?chin:nose,near:max(.92*ease(m.limp),.98*max(seeks*.82,drinks))}:{}),
   wag:[pump*.75*sin(t*13.5)+.10*wave(t*2,1)*stood,.25*pump+.12*stood,.62],flare:.35*(1-lying)+.3*m.wobble+.5*exp(-s.thump),blow:.7*m.wobble+.4*lying*exp(-s.thump*.3),lip:.65*seeks+.35*drinks,chew:.75*drinks,
   doze:.35*lying*(1-ease(s.t/3))+.30*drinks*ease((s.t-moments.drinks-3)/4),hark:t%7<3.4?[damNose.clone(),you.clone()]:[damNose.clone(),damNose.clone()],
   // Under the flank there is no room for ears. They lie back while it drinks.
   pin:.86*drinks}
 }
 // Everything that happens in a thirtieth of a second.
 function tick(dt:number,h:Hand,w:number,H:number,calm:boolean){
  s.clock+=dt;stamp++;s.came+=dt;s.thump+=dt;s.nick+=dt
  const here=s.came>4.2||calm||!!o.still,leans=h.down&&here
  s.lean=clip(s.lean+(leans?dt/feel.lean[0]:-dt/feel.lean[1]))
  const front=moment(s.t,goal).front;s.tall+=(front-s.tall)*(1-exp(-dt*(front>s.tall?2.1:.9)))
  const lying=front<.12&&s.t<moments.tries[4],close=s.lean>feel.near,minds=close&&!s.allowed
  s.quiet=close?0:s.quiet+dt;s.mind=clip(s.mind+(minds||s.upset>0?dt/.7:-dt/1.9));s.upset=minds?1.8:max(0,s.upset-dt);s.aside=clip(s.aside+(s.mind>.25&&s.t<moments.stands?dt/1.7:-dt/2.8));if(minds)say('near')
  // She has seen that you keep your hands to yourself.
  if(!s.allowed&&s.t>moments.thumps[0]+2.5&&s.quiet>mix(feel.patience[0],feel.patience[1],o.trust)){s.allowed=true;s.nick=0;o.hears?.('nicker');say('allows')}
  // Time goes on for it, except where it may lie: there it waits until it is quiet.
  const gate=nextRest(s.t),busy=(close||leans)&&s.allowed&&lying,before=s.t;let next=s.t+(here?dt:dt*.5)
  if(gate!==undefined&&next>gate&&s.t<=gate+1e-6&&(s.mind>.05||busy&&s.held<feel.wait&&s.rubbed<feel.rub)){next=gate;s.held+=dt}else if(gate!==undefined&&s.t<gate)s.held=0
  if(s.t>moments.stands+3&&next>moments.walks-.2&&s.t<moments.walks&&s.mind>.05)next=s.t
  s.t=next;const over=(x:number)=>before<x&&s.t>=x
  if(over(3))say('lies');if(over(moments.tries[0]))say('tries')
  moments.thumps.forEach((x,i)=>{if(over(x)){s.thump=0;o.hears?.('thump');if(i===1)say('falls');if(i===2)say('again');if(i===3)say('nearly')}})
  if(over(moments.stands+1))say('stands');if(over(moments.walks+1.2))say('walks');if(over(moments.finds-4.4))say('wrong');if(over(moments.finds+1.2))say('finds');if(over(moments.drinks+3))say('drinks')
  if(over(moments.stands+3.4)||over(1.6)||over(35)){s.nick=0;o.hears?.('nicker')}if(over(4.6)||over(36.9)||over(60.2))o.hears?.('shake')
  // The coat dries by itself, by her tongue, and faster by your straw.
  s.wet=clip(.80-.24*clip(s.t/moments.drinks)-.60*clip(s.rubbed/feel.rub),.03,1)
  view(w,H,calm);head.see(dt,lens,{still:calm});head.close(dt,lens,{hand:s.steps>.05&&yours.lengthSq()?yours:undefined,by:.8*ease(s.steps),...nearness(.70,46,w/H),turns:.35,still:calm});const c=set.camera;c.position.copy(lens.from);c.fov=lens.fov;c.aspect=w/H;c.lookAt(lens.to);if(lens.roll)c.rotateZ(lens.roll);c.updateProjectionMatrix();c.updateMatrixWorld()
  foal.film.water.set(s.wet,0)
  foalPose=foal.pose(s.clock,foalCalm(dt,foals(dt)));face.set(1.20,1.80,0).applyMatrix4(foalPose.face).applyMatrix4(foalPose.root)
  damPose=dam.pose(s.clock,damCalm(dt,dams(dt)));damNose.copy(dam.lips).applyMatrix4(damPose.face).applyMatrix4(damPose.root)
  // Your hand: on the door, or with a wisp of straw on the coat.
  now=undefined
  if(busy||s.lean>.05&&s.allowed&&lying){ray.setFromCamera(new T.Vector2(clip(h.x,-.98,.98),clip(h.y,-.98,.98)),c);now=body.hit(ray.ray,stamp)}
  const rubs=!!now&&s.allowed&&s.lean>.45&&lying;wisp.visible=rubs||s.steps>.3
  h_*=exp(-dt*4);if(rubs){
   if(last){const far=now!.at.distanceTo(last.at);if(far>.0008&&far<.3){s.rubbed+=min(far,dt*1.6);h_=min(1,h_+far*3);say('rubs');if(s.rubbed>feel.rub)say('dry')}}
   last=now;yours.copy(now!.at);yourNormal.lerp(now!.normal,min(1,dt*9)).normalize()
  }else last=undefined
  s.steps=clip(s.steps+(rubs?dt*5:-dt*3));goes.copy(b.at(mix(.02,.20,ease(clip(w/H-.6))),1.268+.002*sin(s.clock*1.5),-.010));const u=ease(s.steps),lift=.10*sin(PI*u)
  grips.copy(goes).lerp(yours,u).y+=lift;normal.copy(up).lerp(yourNormal,u).normalize()
  // Once it is up there is nothing left to do for a hand, and the fist on the door was a grey lump at the edge of the picture, out of focus.
  const seen=(calm||s.came>3.4||!!o.still)&&(s.t<moments.stands-2||u>.05)&&!(s.mind>.05&&s.lean>.3&&u<.05&&false);hand.show(seen);hand.shape(u>.5?{brush:{by:1,round:.045}}:{wrap:{by:.7,round:.05},rest:.3},'fist');if(seen)hand.lay(grips,normal,1,{dt,hit:rubs?now:undefined});else hand.rest(dt)
 }
 return {
  box:b,dam,foal,spot,get state(){return s},get lens(){return lens},get foalPose(){return foalPose},get damPose(){return damPose},get last(){return last},
  step(dt:number,h:Hand,w:number,H:number,calm=false){for(let left=min(dt,.25);left>1e-5;left-=1/30)tick(min(left,1/30),h,w,H,calm);if(foalPose)set.ground(foal,foalPose)},
  // To a moment of the night, for whoever has seen it before or does not want to wait.
  to(t:number){s.t=t;s.tall=moment(t,goal).front;s.came=9;s.thump=9;s.lean=s.mind=s.aside=0},
  wet:o.wet??0,get rubbing(){return !!last&&s.steps>.6&&h_>.12},
  get over(){return s.t>moments.drinks+6},
  // How well you behaved, from 0 to 1, and how much of it is dry.
  get kind(){return {quiet:s.allowed,dry:clip(s.rubbed/feel.rub)}},
  draw(w:number,h:number,cut=false){set.draw(lens,w,h,cut)},
  where(p:T.Vector3){const q=p.clone().project(set.camera);return [q.x,q.y] as const},
  dispose(){wool.dispose();hand.dispose();set.world.remove(spot,spot.target);spot.dispose();lamp.dispose();straw.geometry.dispose();(straw.material as T.Material).dispose();straw.dispose();set.remove(foal);set.remove(dam);b.dispose()}
 }
}
// Loose stalks over the bed, thick round the foal. They cross its legs, so that
// it lies in the straw and not on a floor.
function litter(count:number){
 const g=new T.BufferGeometry(),n=5,p:number[]=[],q:number[]=[],f:number[]=[]
 // A bent stalk with three sides.
 for(let i=0;i<=n;i++){const u=i/n-.5,y=.10*(.25-u*u);for(let j=0;j<3;j++){const a=j*2*PI/3+PI/2;p.push(u,y+.011*sin(a),.011*cos(a));q.push(0,.75+.5*sin(a),.6*cos(a))}}
 for(let i=0;i<n;i++)for(let j=0;j<3;j++){const a=3*i+j,b=3*i+(j+1)%3;f.push(a,b,a+3,b,b+3,a+3)}
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(q,3));g.setIndex(f)
 const m=new T.MeshStandardMaterial({color:0xffffff,roughness:.62}),mesh=new T.InstancedMesh(g,m,count),r=rand(77),o=new T.Object3D(),c=new T.Color()
 for(let i=0;i<count;i++){
  const near=r()<.62,a=2*PI*r(),d=.95*Math.pow(r(),.55),x=near?bed.x+.02+d*cos(a)*1.05:-1.95+3.9*r(),z=near?bed.z+d*sin(a)*.80:-.16-3.1*r()
  const wall=.13*exp(-min(2.02-Math.abs(x),z+3.42)/.22),l=.11+.24*r()
  o.position.set(clip(x,-1.95,1.95),.030+.6*wall+.7*(.052*r()+(near?.03*exp(-((d-.62)**2)/.05)*r():0)),clip(z,-3.3,-.10));o.rotation.set((r()-.5)*.7,2*PI*r(),(r()-.5)*(near?.50:.30),'YZX');o.scale.set(l,.30+.22*r(),.30+.22*r());o.scale.y*=l*1.1+.55;o.updateMatrix();mesh.setMatrixAt(i,o.matrix)
  const v=.62+.60*r();mesh.setColorAt(i,c.setRGB(.80*v,.63*v*(1-.07*r()),.37*v*(1-.22*r())))
 }
 mesh.castShadow=false;mesh.receiveShadow=true;mesh.frustumCulled=false;mesh.name='litter';void hypot;return mesh
}
