// Feeding. Hay from the pile, oats and balancer by the scoop, all of it into
// the manger while a hungry horse has ideas of its own. Then it eats, and one
// may stand there and listen.
import * as T from 'three'
import {V,clip,mix,rand} from '../../mesh'
import {ease,type Loose,type Wish} from '../loose'
import type {Fed,Manner} from '../hands'
import type {Lens,Stage} from './stage'
import {ticking,type Hand} from './input'
import {arm as armOf,chestAt,shoulderAt} from './arm'
import {eye,steady} from './eye'
import {motes} from './motes'
import {settle} from './settle'
import {feelers} from './feelers'
import {licked,thing,type Thing} from './things'
import {act,beats,sizes,type Act,type Sweet} from './treat'
import {mouth as lipsOf} from '../../horse/mouth'

const {PI,sin,cos,min,max,exp,sqrt}=Math
export type Load='hay'|'oats'|'balancer'
// Everything in the frame of the horse, in metres. The nose is at +X.
const place={
 manger:[1.54,0,0],bench:[2.17,0,.70],turn:-.74,        // the bench stands across the way you look
 oats:[2.21,.52,.735],pellets:[2.46,.52,.965],hay:[1.94,.51,.485],
 beside:[2.045,1.375,-.72],face:[1.69,1.185,-.325],        // where one stands to give it something, and looks
 palm:[1.73,1.105,-.345],                              // and where the open hand is then
 floor:.655,rim:.86                                     // inside of the trough
} as {manger:number[],bench:number[],turn:number,oats:number[],pellets:number[],hay:number[],beside:[number,number,number],face:[number,number,number],palm:[number,number,number],floor:number,rim:number}
const feel={
 most:[4,5,3],                                          // scoops of each that fit into one feed
 near:.15,                                              // so close to a bucket the hand takes from it
 leave:2.0,                                             // seconds without a scoop until the horse has its manger
 bite:[5.2,2.9],                                        // seconds with the head down and with it up
 long:34                                                // seconds until everything is eaten
}
export type FeedSay='pour'|'push'|'wait'|'eat'|'treat'|'done'
export type Feed=ReturnType<typeof feed>
// His lips come apart, with teeth and tongue behind them, once for each horse. The lists that
// say which bone moves which point are shared with others, so he gets one of his own.
function parted(l:Loose){
 if(l.horse.userData.parted)return
 l.horse.userData.parted=true;const old=l.horse.geometry,g=new T.BufferGeometry();for(const [k,a] of Object.entries(old.attributes))g.setAttribute(k,k==='skinWeight'?a.clone() as T.BufferAttribute:a)
 g.setIndex(old.index);g.boundingSphere=old.boundingSphere;g.boundingBox=old.boundingBox;g.userData={...old.userData};l.horse.geometry=g;const m=lipsOf(l.horse,!!g.attributes.rest);if(m)l.horse.parent!.add(m)
 const hairs=feelers(l.horse,/grey|cream|palomino/.test(l.look.coat));if(hairs)l.horse.parent!.add(hairs)
}
// Where the front of the mouth is on the standing head, and which way it looks.
const front={at:V(1.399,1.429,0),out:V(.727,-.687,0)}
export function feed(set:Stage,l:Loose,m:Manner,{heading=set.heading,at=V(),seed=1,say=()=>{}}:{heading?:number,at?:T.Vector3,seed?:number,say?:(what:FeedSay)=>void}={}){
 const root=new T.Matrix4().makeRotationY(heading).setPosition(at),group=new T.Group(),r=rand(seed*71+3),air=motes(set.world,set.sun)
 group.matrixAutoUpdate=false;group.matrix.copy(root);group.matrixWorldNeedsUpdate=true;set.world.add(group)
 const put=(name:Thing,p:readonly number[],turn=0,scale:number|[number,number,number]=1)=>{const g=thing(name);g.position.set(p[0],p[1],p[2]);g.rotation.y=turn;if(typeof scale==='number')g.scale.setScalar(scale);else g.scale.set(...scale);group.add(g);return g}
 put('manger',place.manger,PI/2);put('bench',place.bench,place.turn)
 put('bucket',place.oats,.4);put('bucket',place.pellets,2.1,.76)
 const oats=put('oats',[place.oats[0],place.oats[1]+.185,place.oats[2]]),pellets=put('pellets',[place.pellets[0],place.pellets[1]+.135,place.pellets[2]])
 put('hay',place.hay,place.turn,[.42,.95,.72]);put('hay',[1.80,0,1.25],.4,1.1)
 // What lies in the trough. It rises with every scoop and sinks as it is eaten.
 const bed=put('hay',[place.manger[0],place.floor,0],PI/2,[1.02,.2,.96]),spread=[put('oats',[place.manger[0],place.floor,-.06],.6,[1.1,1,2.4]),put('pellets',[place.manger[0],place.floor,.10],.2,[1.3,1,2.0])]
 const fist=new T.Object3D(),scoop=thing('scoop'),palm=new T.Group(),lock=thing('hay'),full=thing('oats'),dose=thing('pellets'),sweets:Record<Sweet,T.Group>={carrot:thing('carrot'),apple:thing('apple'),peppermint:thing('peppermint')},arm=armOf(set.world,1,{few:set.low}),head=eye(seed)
 for(const g of [fist,scoop,palm])g.matrixAutoUpdate=false
 lock.scale.set(.42,.62,.60);lock.position.set(.02,-.03,0);full.scale.set(.52,.8,.34);full.position.set(.095,-.030,0);dose.scale.set(.74,.8,.46);dose.position.set(.095,-.028,0);scoop.add(full,dose)
 set.world.add(scoop,lock);for(const g of Object.values(sweets)){g.matrixAutoUpdate=false;g.visible=false;set.world.add(g)}
 if(!set.low)parted(l)
 // Hay between the lips while it looks up. It gets shorter from chew to chew.
 const wisp=thing('wisp'),mouth=new T.Group();mouth.position.set(1.372,1.462,0);mouth.add(wisp);l.head.add(mouth)
 // Falling oats.
 const many=170,grain=new T.InstancedMesh(new T.OctahedronGeometry(1,0),new T.MeshStandardMaterial({color:new T.Color(.55,.39,.18),roughness:.5}),many),drops=Array.from({length:many},()=>({p:V(0,-9,0),v:V(),spin:0,land:0}));grain.frustumCulled=false;grain.castShadow=true;set.world.add(grain);let next=0
 const s={time:0,phase:'fill' as 'fill'|'eat'|'done',near:0,back:0,idle:0,eat:0,pour:0,carry:undefined as Load|'treat'|undefined,treat:0,close:0,since:9,given:'',waited:true,asked:false,poured:0,level:0,over:0,bite:0,show:0,out:0,last:undefined as Load|'treat'|undefined}
 const ration:[number,number,number]=[0,0,0],shown=[0,0,0],told=new Set<FeedSay>(),tell=(k:FeedSay)=>{if(!told.has(k)){told.add(k);say(k)}}
 const calm=settle(),ticks=ticking(),held=V();let tells:Act|undefined,lens:Lens={from:V(),to:V(),fov:36,open:.012},pose:ReturnType<Loose['pose']>|undefined,treat='',sweet:Sweet='carrot'
 // The palm gives way under his lips and comes back, a little late, like a hand on a tired arm.
 const give={at:V(),v:V(),goal:V()},station=V(...place.palm).applyMatrix4(root),P={f:V(1,0,0),up:V(0,1,0),z:V(0,0,1),at:V()},n1=V(),n2=V(),qa=new T.Quaternion(),qb=new T.Quaternion(),qc=new T.Quaternion(),q2=V(),one=V(1,1,1)
 const busy=()=>s.carry==='treat'||s.bite>0
 const world=(x:number,y:number,z:number)=>V(x,y,z).applyMatrix4(root),hand=V(),aim=V(),ray=new T.Raycaster(),q=V(),basis=new T.Matrix4(),turn=new T.Quaternion(),Z=V(0,0,1)
 const trough=world(place.manger[0],.98,0),spots:Record<Load,T.Vector3>={oats:world(place.oats[0],.79,place.oats[2]),balancer:world(place.pellets[0],.74,place.pellets[2]),hay:world(place.hay[0],.72,place.hay[2])}
 function view():Lens{
  // Close by while there is work to do. Then two steps back, out of its way.
  const u=ease(s.over),to=V(1.50,.96,.20).lerp(V(1.18,1.02,0),u),a=mix(38,50,u)*PI/180,far=mix(1.40,2.5,u),rise=mix(24,9,u)*PI/180
  // With a treat one steps up to its head, and stays a moment while it chews.
  const v=ease(s.close),from=V(to.x+far*cos(a)*cos(rise),to.y+far*sin(rise),to.z-far*sin(a)*cos(rise)).lerp(V(...place.beside),v);to.lerp(V(...place.face),v)
  // When he has it his head goes up, and one looks up with it.
  if(tells){to.y+=.150*tells.up;to.x-=.05*tells.up;from.y+=.045*tells.up}
  return {from:from.applyMatrix4(root),to:to.applyMatrix4(root),fov:mix(mix(61,37,u),mix(38,31,ease(s.bite/2.2)*(1-(tells?.up??0))),v),open:mix(mix(.008,.014,u),.0085,v),bright:mix(1.18,1.22,v)}
 }
 function tick(dt:number,h:Hand,width:number,height:number,still:boolean){
  s.time+=dt;s.since=busy()?0:s.since+dt;s.close=clip(s.close+(busy()||s.since<.3?dt/1.3:-dt/1.6));lens=head.see(dt,view(),{...(s.phase==='fill'||s.carry||busy()?{hand}:{}),mind:busy()?.95:.6*(1-s.over),still})
  const c=set.camera;c.position.copy(lens.from);c.fov=lens.fov;c.aspect=width/height;c.lookAt(lens.to);if(lens.roll)c.rotateZ(lens.roll);c.updateProjectionMatrix();c.updateMatrixWorld()
  ray.setFromCamera(new T.Vector2(h.x,h.y),c)
  // The hand runs over the things, a little above whatever is there.
  const o=ray.ray.origin,d=ray.ray.direction;let y=.80;for(let k=0;k<4;k++){aim.copy(o).addScaledVector(d,(y-o.y)/min(-.05,d.y));y=s.carry?1.0:.90;for(const [k_,p] of Object.entries(spots)){const e=exp(-(((aim.x-p.x)**2+(aim.z-p.z)**2)/.045));y=mix(y,p.y+(k_==='hay'?.12:.02),e)}y=mix(y,1.03,exp(-(((aim.x-trough.x)**2+(aim.z-trough.z)**2)/.09)))}
  aim.y=y
  // A treat is held out where he can reach it well and where one sees it well. The pointer
  // moves the hand about that place, and he comes after it.
  if(busy()){const n=q.subVectors(station,o).dot(d);aim.copy(o).addScaledVector(d,n).sub(station).clampLength(0,.5);aim.multiplyScalar(mix(.34,.12,clip(s.bite*2))).clampLength(0,.07).add(station)}
  hand.lerp(aim,min(1,dt*(hand.lengthSq()?busy()?7:13:1e3)))
  const off=(p:T.Vector3)=>ray.ray.distanceToPoint(p)
  if(s.phase==='fill'){
   s.idle+=dt
   if(h.on&&h.down&&!s.carry&&s.carry!=='treat')for(const k of ['oats','balancer','hay'] as const)if(off(spots[k])<feel.near&&ration[k==='hay'?0:k==='oats'?1:2]<feel.most[k==='hay'?0:k==='oats'?1:2]){s.carry=k;s.idle=0;tell('pour')}
   // Let go over the trough and it is in. Let go elsewhere and it goes back.
   if(s.carry&&s.carry!=='treat'&&!h.down&&s.pour===0){if(off(trough)<.34){s.pour=1e-3;if(!s.poured){s.waited=s.near<.35}s.poured++}else s.carry=undefined}
   if(s.pour>0){
    s.pour+=dt/.85;s.idle=0
    if(s.carry!=='hay'&&s.pour>.25&&s.pour<.9)for(let k=0;k<3;k++)drop()
    if(s.pour>=1){const k=s.carry==='hay'?0:s.carry==='oats'?1:2;ration[k]++;s.carry=undefined;s.pour=0}
   }
   // Hungry, it comes while you are still measuring. A hand at its nose, and
   // it steps back and waits.
   const nose=pose?l.lips.clone().applyMatrix4(pose.face).applyMatrix4(pose.root):trough
   if(h.down&&!s.carry&&hand.distanceTo(nose)<.42){s.back=1;tell('wait')}
   s.back=max(0,s.back-dt/5.5);const push=clip((m.greed-.25)*1.35)*(s.poured||s.carry?1:.45)*(s.back>0?0:1);s.near+=clip(push-s.near,-dt*1.1,dt*.38);if(s.near>.6)tell('push')
   if(s.poured&&!s.carry&&!h.down&&s.idle>feel.leave){s.phase='eat';tell('eat')}
  }else if(s.phase==='eat'){s.eat+=dt;if(s.eat>feel.long){s.phase='done';tell('done')}}
  s.over+=((s.phase==='fill'?0:1)-s.over)*min(1,dt*1.3)
  // From a flat hand he takes a treat, with the lips alone (treat.ts).
  if(busy()){
   s.idle=0;const b=beats(sweet,m.greed),spot=q.copy(hand).addScaledVector(P.up,act(0,sweet,m.greed).near),nose=pose?n1.copy(l.lips).applyMatrix4(pose.face).applyMatrix4(pose.root):trough
   // Something to eat is worth coming for. The hand has to be out there first.
   if(s.show>.6||s.bite>0)s.treat=clip(s.treat+dt/mix(1.7,1.25,m.greed))
   if(s.bite>0||(s.treat>.985&&nose.distanceTo(spot)<.03))s.bite+=dt
   if(s.carry==='treat'&&s.bite>=b.had){s.given=treat;s.carry=undefined;tell('treat')}
   if(s.bite>=b.over)s.bite=0
  }else s.treat=max(0,s.treat-dt/1.3)
  tells=s.bite>0?act(s.bite,sweet,m.greed,seed):undefined
  // The hand under him: down by a finger's breadth where he leans on it, and a little along with him.
  give.goal.set(tells?.over[0]??0,0,tells?.over[1]??0).multiplyScalar(.35);give.goal.y=tells?-.003-.012*tells.press+.004*tells.inside*(1-tells.inside)*4:0
  for(let k=0;k<3;k++){const h=dt/3;give.v.addScaledVector(n1.subVectors(give.goal,give.at),190*h).multiplyScalar(exp(-17*h));give.at.addScaledVector(give.v,h)}
  const left=1-ease(s.eat/feel.long)*.96;for(let k=0;k<3;k++)shown[k]+=(ration[k]*left-shown[k])*min(1,dt*3.5)
  for(const p of drops)if(p.p.y>-5){p.v.y-=9.8*dt;p.p.addScaledVector(p.v,dt);p.spin+=dt*14;if(p.p.y<p.land)p.p.y=-9}
  air.step(dt,s.time);open_(c)
  // The hand comes in from below and goes out there again, and it takes hold only once it is there.
  if(s.carry)s.last=s.carry;const up=busy()?!tells||tells.hand>0:!!s.carry||s.pour>0;s.show=clip(s.show+(up?dt/(busy()?.75:.30):-dt/.42));if(s.show===0)s.last=undefined
  pose=l.pose(s.time,calm(dt,wish()));lipsOn()
 }
 // The frame of the open palm: the fingers across under his mouth, the flat of it a little to the eye.
 function open_(c:T.PerspectiveCamera){
  const cam=(x:number,y:number,z:number)=>n1.set(x,y,z).applyQuaternion(c.quaternion);P.f.copy(cam(-.88,0,-.46)).setY(.05-.10*(tells?.press??0)*.4).normalize();P.up.set(0,1,0).addScaledVector(cam(0,0,1),.30);P.up.addScaledVector(P.f,-P.up.dot(P.f)).normalize();P.z.crossVectors(P.f,P.up)
  P.at.copy(hand).addScaledVector(P.f,give.at.x).addScaledVector(P.up,give.at.y).addScaledVector(P.z,give.at.z)
 }
 // What his lips do, and the palm that they lie on, for the skin of his face (horse/face-skin.ts).
 function lipsOn(){
  const o=l.film?.lips;if(!o||!pose)return
  const k=s.treat>0?1:0,a=tells;o.now.set(...(a?.lip??[0,0,0,-.8*(s.phase==='eat'?meal().chew*(1-meal().down*.6):0)]));for(const j of [0,2])o.lies[j].w=0
  if(!k||(a&&a.hand<.98))return
  // Another build has his lips elsewhere, and the shader knows only the standing one.
  const jaw=l.skeleton.getBoneByName('Jaw')!,by=n2.set(1.405,1.455,0).sub(l.lips)
  for(const [j,b] of [[0,pose.face],[2,jaw.matrix]] as const){const m=basis.multiplyMatrices(pose.root,b).invert(),n=n1.copy(P.up).transformDirection(m);o.lies[j].set(n.x,n.y,n.z,1);n1.copy(P.at).addScaledVector(P.f,-.012).applyMatrix4(m).add(by);o.lies[j+1].set(n1.x,n1.y,n1.z,j?.060:.080)}
 }
 function drop(){const p=drops[next++%many];p.p.copy(hand).add(V((r()-.5)*.05,.0+.02*r(),(r()-.5)*.05)).addScaledVector(q.subVectors(trough,hand).setY(0).normalize(),.10);p.v.set((r()-.5)*.35,-.1,(r()-.5)*.35);p.land=place.floor+.06+.03*shown[1]}
 // Down for some mouthfuls, up again to chew and to see who is about.
 function meal(){const [low,up]=feel.bite,all=low+up,t=s.eat-1.6,n=Math.floor(t/all),u=t-n*all;return t<0?{down:1,chew:0,smell:1,up:0}:{down:1-ease((u-low)/.95)*(1-ease((u-all+.95)/.95)),chew:u<low?ease(u/.5):1,smell:0,up:clip((u-low)/up)}}
 let wants=act(0,'carrot')
 function wish():Wish{
  const t=s.time,here=world(place.manger[0]-.05+.035*sin(t*.83),place.floor+.15+.045*shown[0]+.012*sin(t*2.1),.10*sin(t*.47)+.05*sin(t*1.13)),eye=lens.from
  const base:Wish={place:at,heading,look:s.phase==='fill'?hand.clone():eye,hark:[eye,undefined]}
  if(busy()||s.treat>0){
   if(busy()){
    const a=tells??act(0,sweet,m.greed,seed);held.copy(P.at).addScaledVector(P.up,a.near).addScaledVector(P.f,a.over[0]).addScaledVector(P.z,a.over[1])
    // Up again to chew, and he looks at who has given it to him.
    held.lerp(world(place.palm[0]-.10,place.palm[1]+.20,place.palm[2]+.10),a.up);wants=a
   }
   const a=wants;return {...base,look:held.clone(),heed:.8*ease(s.treat*2),eye:n2.copy(lens.from).lerp(P.at,(1-a.up)*.5).clone(),watch:.7,reach:held.clone(),near:ease(s.treat),chew:a.chew,open:a.open,flare:max(.3,a.flare),blow:a.blow,level:.1,hark:[eye,a.up>.3?undefined:eye]}
  }
  if(s.phase==='fill')return {...base,heed:.62*(1-.55*s.near),reach:here.setY(here.y+.10),near:ease(s.near),level:mix(-.1,.5,s.back>0?1:0),flare:.5*s.near}
  const e=meal(),done=s.phase==='done'?ease((s.eat-feel.long)/1.5):0
  // Up it comes only so far that it can see who is there, and chews.
  const low=here.setY(here.y+.10*e.smell).lerp(world(1.60,1.23+.012*sin(t*8.5),-.20),1-e.down)
  return {...base,reach:low,near:1-done,chew:max(e.chew*(1-.35*e.up),0),lip:.35*e.down*(1-e.smell)*(.5+.5*sin(t*5.1)),flare:.8*e.smell,heed:.70*(1-e.down)*done,level:-.15,doze:.12*e.down}
 }
 // The thing on the palm: sorted over it by the lips, and then from the palm into the mouth.
 function offered(from:T.Vector3){
  const a=tells??act(0,sweet,m.greed,seed),g=sweets[sweet],{half,high}=sizes[sweet],there=s.carry==='treat'&&a.inside<.97;for(const [k,o] of Object.entries(sweets))o.visible=there&&k===sweet
  const wet=busy()?a.wet:0;licked.value=clip(1.6*wet);arm.hand.wet(wet)
  if(!pose)return
  const look=basis.multiplyMatrices(pose.root,pose.face),lip=n1.copy(l.lips).applyMatrix4(look),low=V(0,-.012,0).add(lip);arm.hand.under(0,s.treat>.3?low:undefined,.056)
  if(!there){arm.hand.under(1);return}
  const out=front.out.clone().transformDirection(look),by=V().subVectors(l.lips,V(1.405,1.455,0)),mouth=front.at.clone().add(by).applyMatrix4(look).addScaledVector(P.z,.012*a.lip[0]*(1-a.inside))
  // Round on the palm until its thin end lies before his mouth.
  const flat=out.clone().addScaledVector(P.up,-out.dot(P.up)).normalize(),turn=Math.atan2(-flat.dot(P.z),flat.dot(P.f)),yaw=mix(sweet==='carrot'?.32:.5,turn,sweet==='carrot'?.86*a.turn:.4*a.turn)
  qa.setFromRotationMatrix(palm.matrix).multiply(qc.setFromAxisAngle(V(0,1,0),yaw)).multiply(qc.setFromAxisAngle(V(1,0,0),sweet==='carrot'?a.roll:0));if(sweet==='apple')qa.multiply(qc.setFromAxisAngle(V(0,0,1),1.28-.45*a.roll))
  const rests=P.at.clone().add(from).addScaledVector(P.up,high).addScaledVector(P.z,a.shove).addScaledVector(P.f,-.004).addScaledVector(flat,.45*half*a.turn)
  qb.setFromRotationMatrix(basis.makeBasis(out,n2.crossVectors(P.z,out).normalize(),V().crossVectors(out,n2)));const w=ease(a.inside/.42);mouth.addScaledVector(out,half-(2*half+.030)*a.inside)
  g.matrix.compose(rests.lerp(mouth,w),qa.slerp(qb,sweet==='peppermint'?0:w),one);g.matrixWorldNeedsUpdate=true;arm.hand.under(1,w<.5?rests:undefined,high*.9)
 }
 // Hand, scoop and what is in it, as the pointer has them now.
 function hold(){
  // An empty hand stays with the player and does not hang over the trough.
  const c=set.camera,cam=(x:number,y:number,z:number)=>V(x,y,z).applyQuaternion(c.quaternion),open=busy()||s.last==='treat',on=s.show>.01,carry=open?undefined:s.carry??s.last,has=!!s.carry&&s.show>.8,k_=1-ease(s.show)*(open?tells?.hand??1:1)
  // From below on the right, where the elbow is.
  const from=cam(.17*k_,-.50*k_,.13*k_)
  arm.show(on);scoop.visible=on&&(carry==='oats'||carry==='balancer');full.visible=carry==='oats'&&has&&s.pour<.8;dose.visible=carry==='balancer'&&has&&s.pour<.8;lock.visible=carry==='hay'&&has&&s.pour<.55
  if(on){
   const m=open?palm.matrix:fist.matrix,at=q2.copy(open?P.at:hand).add(from)
   // The arm comes in from the right and the hand lies across the picture, so
   // that it covers neither the horse nor itself.
   if(open)m.makeBasis(P.f,P.up,P.z).setPosition(at)
   else{
    const scoops=carry==='oats'||carry==='balancer',tip=ease((s.pour-.08)/.35)*(1-ease((s.pour-.8)/.2)),let_=carry==='hay'?s.carry?ease(s.pour/.4):1:0
    if(scoops){
     // The palm looks up round the handle, the scoop to the trough. The whole
     // hand rolls over to empty it.
     const thumb=q.subVectors(trough,hand).setY(0).normalize().multiplyScalar(.55).add(cam(0,0,-1).setY(0).normalize()).setY(mix(.08,-.40,tip)).normalize().clone(),f=cam(-1,0,-.1).setY(-.10);f.addScaledVector(thumb,-f.dot(thumb)).normalize()
     const up=V(0,1,0).addScaledVector(thumb,-thumb.y).normalize();if(tip>0){up.applyAxisAngle(thumb,1.9*tip);f.applyAxisAngle(thumb,1.15*tip)}
     basis.makeBasis(f,thumb,Z.crossVectors(f,thumb));m.copy(basis).setPosition(at)
     basis.makeBasis(thumb,up,q.crossVectors(thumb,up));scoop.matrix.copy(basis).setPosition(V(.024,.060,-.050).applyMatrix4(m));scoop.matrixWorldNeedsUpdate=true
    }else{
     // Palm down over the hay, a little wrist in it, and open to let it fall.
     const f=cam(-.80,0,-.62).setY(mix(-.18,.04,let_)).normalize(),up=V(0,1,0).addScaledVector(cam(.15,0,1),.42);up.addScaledVector(f,-up.dot(f)).normalize()
     basis.makeBasis(f,Z.crossVectors(up,f),up);m.copy(basis).setPosition(at)
    }
    lock.position.copy(at).add(V(0,-.115-.35*ease(s.pour/.55),0)).addScaledVector(cam(-1,0,-.6),.055);lock.rotation.y=heading+.5
   }
   m.elements[15]=1
   // The same hand does three things: it lies open, it closes round the handle, it grips a flake of hay.
   const f=V().setFromMatrixColumn(m,0),y=V().setFromMatrixColumn(m,1),z=V().setFromMatrixColumn(m,2),scoops=carry==='oats'||carry==='balancer',let_=carry==='hay'?s.carry?max(ease(s.pour/.4),1-ease((s.show-.75)/.25)):1:0
   const p=(open?V(0,0,0):scoops?V(.007,-.015,-.027):V(-.035,0,-.006)).applyMatrix4(m)
   arm.lay({at:p,to:f,out:open?y.negate():z,shoulder:shoulderAt(c,1,p),body:chestAt(c,1),shapes:open?{offer:1}:scoops?{wrap:{by:1,round:.0125}}:carry==='hay'?{wrap:{by:1-let_,round:.045},rest:let_}:{rest:1},press:open?.25*(tells?.press??0):scoops?.7:carry==='hay'?.6*(1-let_):0,seconds:s.time})
   if(open)offered(from)
  }
  // The trough.
  bed.visible=shown[0]>.04;bed.scale.set(1.02,.16+.21*sqrt(max(0,shown[0])),.96)
  const top=place.floor+(bed.visible?.20*bed.scale.y*.86:0)
  for(const [k,g] of spread.entries()){const v=shown[k+1];g.visible=v>.04;g.position.y=top+.004+.012*v-(k?.004:0);const w=clip(.35+.30*v,.2,1.25);g.scale.set(1.0*w,1.2,2.5*w)}
  const e=s.phase==='fill'?{up:0,down:1}:meal();mouth.visible=s.phase!=='fill'&&s.treat===0&&e.up>0&&ration[0]>0&&s.eat<feel.long;const k=1-.8*ease(e.up*1.1);mouth.scale.set(1,1,max(.05,k));mouth.rotation.set(.10*sin(s.time*8.4),0,.05*sin(s.time*8.4+1))
  const mm=new T.Matrix4();drops.forEach((p,i)=>{turn.setFromAxisAngle(q.set(.6,.3,.74),p.spin+i);mm.compose(p.p,turn,V(.0052,.0018,.0018));grain.setMatrixAt(i,mm)});grain.instanceMatrix.needsUpdate=true
 }
 return {
  // A thing from the pocket on the open hand, or away with it.
  offer(id?:string){if(s.bite>0&&s.carry!=='treat'&&id){s.bite=0;s.show=0}treat=id??'';if(id)sweet=(id in sizes?id:'carrot') as Sweet;if(!id&&s.carry==='treat')s.bite=0;s.carry=id?'treat':s.carry==='treat'?undefined:s.carry},
  get state(){return {...s,chew:s.phase==='eat'?meal().chew:0,ration:[...ration],treat:s.carry==='treat'?treat:s.given,lips:tells}},
  spots:{...spots,manger:trough},
  // Where a point of the barn is in the picture now.
  screen(p:T.Vector3){const v=p.clone().project(set.camera);return [v.x,v.y] as const},
  nose:()=>pose?l.lips.clone().applyMatrix4(pose.face).applyMatrix4(pose.root):trough.clone(),
  step(dt:number,h:Hand,width:number,height:number,still?:boolean){ticks(dt,h,(d,at)=>tick(d,at,width,height,still??steady()));hold();if(pose)set.ground(l,pose)},
  draw(width:number,height:number,cut=false){set.draw(lens,width,height,cut)},
  get lens(){return lens},
  get begun(){return ration.some(n=>n>0)||!!s.given},
  deed():Fed{return {did:'feed',ration:[...ration],...(s.given?{treat:s.given}:{}),waited:s.waited,seconds:Math.round(s.time)}},
  dispose(){for(const j of [0,2])if(l.film?.lips)l.film.lips.lies[j].w=0;l.film?.lips?.now.set(0,0,0,0);set.world.remove(group,scoop,lock,grain,...Object.values(sweets));l.head.remove(mouth);air.dispose();arm.dispose();grain.geometry.dispose();(grain.material as T.Material).dispose()}
 }
}
