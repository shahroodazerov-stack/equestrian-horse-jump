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
import {thing,type Thing} from './things'

const {PI,sin,cos,min,max,exp,sqrt}=Math
export type Load='hay'|'oats'|'balancer'
// Everything in the frame of the horse, in metres. The nose is at +X.
const place={
 manger:[1.54,0,0],bench:[2.17,0,.70],turn:-.74,        // the bench stands across the way you look
 oats:[2.21,.52,.735],pellets:[2.46,.52,.965],hay:[1.94,.51,.485],
 beside:[2.26,1.60,-.88],face:[1.58,1.35,-.12],         // where one stands to give it something, and looks
 floor:.655,rim:.86                                     // inside of the trough
} as {manger:number[],bench:number[],turn:number,oats:number[],pellets:number[],hay:number[],beside:[number,number,number],face:[number,number,number],floor:number,rim:number}
const feel={
 most:[4,5,3],                                          // scoops of each that fit into one feed
 near:.15,                                              // so close to a bucket the hand takes from it
 leave:2.0,                                             // seconds without a scoop until the horse has its manger
 bite:[5.2,2.9],                                        // seconds with the head down and with it up
 long:34                                                // seconds until everything is eaten
}
export type FeedSay='pour'|'push'|'wait'|'eat'|'treat'|'done'
export type Feed=ReturnType<typeof feed>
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
 const fist=new T.Object3D(),scoop=thing('scoop'),palm=new T.Group(),lock=thing('hay'),full=thing('oats'),dose=thing('pellets'),sweets={carrot:thing('carrot'),apple:thing('apple'),peppermint:thing('peppermint')},arm=armOf(set.world,1,{few:set.low}),head=eye(seed)
 for(const g of [fist,scoop,palm])g.matrixAutoUpdate=false
 lock.scale.set(.42,.62,.60);lock.position.set(.02,-.03,0);full.scale.set(.52,.8,.34);full.position.set(.095,-.030,0);dose.scale.set(.74,.8,.46);dose.position.set(.095,-.028,0);scoop.add(full,dose)
 set.world.add(scoop,palm,lock);for(const g of Object.values(sweets)){g.position.set(.022,.010,0);palm.add(g)}
 // Hay between the lips while it looks up. It gets shorter from chew to chew.
 const wisp=thing('wisp'),mouth=new T.Group();mouth.position.set(1.372,1.462,0);mouth.add(wisp);l.head.add(mouth)
 // Falling oats.
 const many=170,grain=new T.InstancedMesh(new T.OctahedronGeometry(1,0),new T.MeshStandardMaterial({color:new T.Color(.55,.39,.18),roughness:.5}),many),drops=Array.from({length:many},()=>({p:V(0,-9,0),v:V(),spin:0,land:0}));grain.frustumCulled=false;grain.castShadow=true;set.world.add(grain);let next=0
 const s={time:0,phase:'fill' as 'fill'|'eat'|'done',near:0,back:0,idle:0,eat:0,pour:0,carry:undefined as Load|'treat'|undefined,treat:0,close:0,since:9,given:'',waited:true,asked:false,poured:0,level:0,over:0}
 const ration:[number,number,number]=[0,0,0],shown=[0,0,0],told=new Set<FeedSay>(),tell=(k:FeedSay)=>{if(!told.has(k)){told.add(k);say(k)}}
 const calm=settle(),ticks=ticking(),held=V();let lens:Lens={from:V(),to:V(),fov:36,open:.012},pose:ReturnType<Loose['pose']>|undefined,treat=''
 const world=(x:number,y:number,z:number)=>V(x,y,z).applyMatrix4(root),hand=V(),aim=V(),ray=new T.Raycaster(),q=V(),basis=new T.Matrix4(),turn=new T.Quaternion(),Z=V(0,0,1)
 const trough=world(place.manger[0],.98,0),spots:Record<Load,T.Vector3>={oats:world(place.oats[0],.79,place.oats[2]),balancer:world(place.pellets[0],.74,place.pellets[2]),hay:world(place.hay[0],.72,place.hay[2])}
 function view():Lens{
  // Close by while there is work to do. Then two steps back, out of its way.
  const u=ease(s.over),to=V(1.50,.96,.20).lerp(V(1.18,1.02,0),u),a=mix(38,50,u)*PI/180,far=mix(1.40,2.5,u),rise=mix(24,9,u)*PI/180
  // With a treat one steps up to its head, and stays a moment while it chews.
  const v=ease(s.close),from=V(to.x+far*cos(a)*cos(rise),to.y+far*sin(rise),to.z-far*sin(a)*cos(rise)).lerp(V(...place.beside),v);to.lerp(V(...place.face),v)
  return {from:from.applyMatrix4(root),to:to.applyMatrix4(root),fov:mix(mix(61,37,u),50,v),open:mix(.008,.014,max(u,v)),bright:1.18}
 }
 function tick(dt:number,h:Hand,width:number,height:number,still:boolean){
  s.time+=dt;s.since=s.carry==='treat'?0:s.since+dt;s.close=clip(s.close+(s.carry==='treat'||s.treat>0||s.since<1.6?dt/1.3:-dt/1.6));lens=head.see(dt,view(),{...(s.phase==='fill'||s.carry?{hand}:{}),mind:.6*(1-s.over),still})
  const c=set.camera;c.position.copy(lens.from);c.fov=lens.fov;c.aspect=width/height;c.lookAt(lens.to);if(lens.roll)c.rotateZ(lens.roll);c.updateProjectionMatrix();c.updateMatrixWorld()
  ray.setFromCamera(new T.Vector2(h.x,h.y),c)
  // The hand runs over the things, a little above whatever is there.
  const o=ray.ray.origin,d=ray.ray.direction;let y=.80;for(let k=0;k<4;k++){aim.copy(o).addScaledVector(d,(y-o.y)/min(-.05,d.y));y=s.carry?1.0:.90;for(const [k_,p] of Object.entries(spots)){const e=exp(-(((aim.x-p.x)**2+(aim.z-p.z)**2)/.045));y=mix(y,p.y+(k_==='hay'?.12:.02),e)}y=mix(y,1.03,exp(-(((aim.x-trough.x)**2+(aim.z-trough.z)**2)/.09)))}
  aim.y=y
  // A treat is held up to the nose, wherever that is.
  if(s.carry==='treat'&&pose){const n=q.copy(l.lips).applyMatrix4(pose.face).applyMatrix4(pose.root);aim.copy(o).addScaledVector(d,clip(n.sub(o).dot(d)-.05,.5,2.6))}
  hand.lerp(aim,min(1,dt*(hand.lengthSq()?13:1e3)))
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
  // From a flat hand it takes a treat, with the lips alone.
  if(s.carry==='treat'){
   const nose=pose?l.lips.clone().applyMatrix4(pose.face).applyMatrix4(pose.root):trough;s.treat=clip(s.treat+(hand.distanceTo(nose)<.55?dt/1.9:-dt/.8));if(s.treat>=1&&hand.distanceTo(nose)<.10){s.given=treat;s.carry=undefined;tell('treat')}
  }else s.treat=max(0,s.treat-dt/1.2)
  const left=1-ease(s.eat/feel.long)*.96;for(let k=0;k<3;k++)shown[k]+=(ration[k]*left-shown[k])*min(1,dt*3.5)
  for(const p of drops)if(p.p.y>-5){p.v.y-=9.8*dt;p.p.addScaledVector(p.v,dt);p.spin+=dt*14;if(p.p.y<p.land)p.p.y=-9}
  air.step(dt,s.time);if(s.carry==='treat')held.copy(hand);pose=l.pose(s.time,calm(dt,wish()))
 }
 function drop(){const p=drops[next++%many];p.p.copy(hand).add(V((r()-.5)*.05,.0+.02*r(),(r()-.5)*.05)).addScaledVector(q.subVectors(trough,hand).setY(0).normalize(),.10);p.v.set((r()-.5)*.35,-.1,(r()-.5)*.35);p.land=place.floor+.06+.03*shown[1]}
 // Down for some mouthfuls, up again to chew and to see who is about.
 function meal(){const [low,up]=feel.bite,all=low+up,t=s.eat-1.6,n=Math.floor(t/all),u=t-n*all;return t<0?{down:1,chew:0,smell:1,up:0}:{down:1-ease((u-low)/.95)*(1-ease((u-all+.95)/.95)),chew:u<low?ease(u/.5):1,smell:0,up:clip((u-low)/up)}}
 function wish():Wish{
  const t=s.time,here=world(place.manger[0]-.05+.035*sin(t*.83),place.floor+.15+.045*shown[0]+.012*sin(t*2.1),.10*sin(t*.47)+.05*sin(t*1.13)),eye=lens.from
  const base:Wish={place:at,heading,look:s.phase==='fill'?hand.clone():eye,hark:[eye,undefined]}
  if(s.carry==='treat'||s.treat>0)return {...base,look:held.clone(),heed:.8,reach:held.clone().add(V(0,.035,0)),near:ease(s.treat),lip:ease((s.treat-.6)/.4),chew:0,flare:.4,level:.1}
  if(s.phase==='fill')return {...base,heed:.62*(1-.55*s.near),reach:here.setY(here.y+.10),near:ease(s.near),level:mix(-.1,.5,s.back>0?1:0),flare:.5*s.near}
  const e=meal(),done=s.phase==='done'?ease((s.eat-feel.long)/1.5):0
  // Up it comes only so far that it can see who is there, and chews.
  const low=here.setY(here.y+.10*e.smell).lerp(world(1.60,1.23+.012*sin(t*8.5),-.20),1-e.down)
  return {...base,reach:low,near:1-done,chew:max(e.chew*(1-.35*e.up),0),lip:.35*e.down*(1-e.smell)*(.5+.5*sin(t*5.1)),flare:.8*e.smell,heed:.70*(1-e.down)*done,level:-.15,doze:.12*e.down}
 }
 // Hand, scoop and what is in it, as the pointer has them now.
 function hold(){
  const c=set.camera,cam=(x:number,y:number,z:number)=>V(x,y,z).applyQuaternion(c.quaternion),open=s.carry==='treat'||s.treat>0,on=open||!!s.carry||s.pour>0   // an empty hand stays with the player and does not hang over the trough
  palm.visible=open;for(const [k,g] of Object.entries(sweets))g.visible=s.carry==='treat'&&s.treat<.985&&k===treat;arm.show(on);scoop.visible=on&&(s.carry==='oats'||s.carry==='balancer');full.visible=s.carry==='oats'&&s.pour<.8;dose.visible=s.carry==='balancer'&&s.pour<.8;lock.visible=s.carry==='hay'&&s.pour<.55
  if(on){
   const m=open?palm.matrix:fist.matrix
   // The arm comes in from the right and the hand lies across the picture, so
   // that it covers neither the horse nor itself.
   if(open){const f=cam(-.86,0,-.50).setY(.10).normalize(),up=V(0,1,0).addScaledVector(cam(0,0,1),.46);up.addScaledVector(f,-up.dot(f)).normalize();basis.makeBasis(f,up,Z.crossVectors(f,up));m.copy(basis).setPosition(hand.clone().addScaledVector(f,-.05))}
   else{
    const scoops=s.carry==='oats'||s.carry==='balancer',tip=ease((s.pour-.08)/.35)*(1-ease((s.pour-.8)/.2)),let_=s.carry==='hay'?ease(s.pour/.4):0
    if(scoops){
     // The palm looks up round the handle, the scoop to the trough. The whole
     // hand rolls over to empty it.
     const thumb=q.subVectors(trough,hand).setY(0).normalize().multiplyScalar(.55).add(cam(0,0,-1).setY(0).normalize()).setY(mix(.08,-.40,tip)).normalize().clone(),f=cam(-1,0,-.1).setY(-.10);f.addScaledVector(thumb,-f.dot(thumb)).normalize()
     const up=V(0,1,0).addScaledVector(thumb,-thumb.y).normalize();if(tip>0){up.applyAxisAngle(thumb,1.9*tip);f.applyAxisAngle(thumb,1.15*tip)}
     basis.makeBasis(f,thumb,Z.crossVectors(f,thumb));m.copy(basis).setPosition(hand)
     basis.makeBasis(thumb,up,q.crossVectors(thumb,up));scoop.matrix.copy(basis).setPosition(V(.024,.060,-.050).applyMatrix4(m));scoop.matrixWorldNeedsUpdate=true
    }else{
     // Palm down over the hay, a little wrist in it, and open to let it fall.
     const f=cam(-.80,0,-.62).setY(mix(-.18,.04,let_)).normalize(),up=V(0,1,0).addScaledVector(cam(.15,0,1),.42);up.addScaledVector(f,-up.dot(f)).normalize()
     basis.makeBasis(f,Z.crossVectors(up,f),up);m.copy(basis).setPosition(hand)
    }
    lock.position.copy(hand).add(V(0,-.115-.35*ease(s.pour/.55),0)).addScaledVector(cam(-1,0,-.6),.055);lock.rotation.y=heading+.5
   }
   m.elements[15]=1;if(open)palm.matrixWorldNeedsUpdate=true
   // The same hand does three things: it lies open, it closes round the handle, it grips a flake of hay.
   const f=V().setFromMatrixColumn(m,0),y=V().setFromMatrixColumn(m,1),z=V().setFromMatrixColumn(m,2),scoops=s.carry==='oats'||s.carry==='balancer',let_=s.carry==='hay'?ease(s.pour/.4):0
   const p=(open?V(-.010,.003,0):scoops?V(.007,-.015,-.027):V(-.035,0,-.006)).applyMatrix4(m)
   arm.lay({at:p,to:f,out:open?y.negate():z,shoulder:shoulderAt(c,1,p),body:chestAt(c,1),shapes:open?{offer:1}:scoops?{wrap:{by:1,round:.0125}}:s.carry==='hay'?{wrap:{by:1-let_,round:.045},rest:let_}:{rest:1},press:scoops?.7:s.carry==='hay'?.6*(1-let_):0,seconds:s.time})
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
  offer(id?:string){treat=id??'';s.carry=id?'treat':undefined},
  get state(){return {...s,chew:s.phase==='eat'?meal().chew:0,ration:[...ration],treat:s.carry==='treat'?treat:s.given}},
  spots:{...spots,manger:trough},
  // Where a point of the barn is in the picture now.
  screen(p:T.Vector3){const v=p.clone().project(set.camera);return [v.x,v.y] as const},
  nose:()=>pose?l.lips.clone().applyMatrix4(pose.face).applyMatrix4(pose.root):trough.clone(),
  step(dt:number,h:Hand,width:number,height:number,still?:boolean){ticks(dt,h,(d,at)=>tick(d,at,width,height,still??steady()));hold();if(pose)set.ground(l,pose)},
  draw(width:number,height:number,cut=false){set.draw(lens,width,height,cut)},
  get lens(){return lens},
  get begun(){return ration.some(n=>n>0)||!!s.given},
  deed():Fed{return {did:'feed',ration:[...ration],...(s.given?{treat:s.given}:{}),waited:s.waited,seconds:Math.round(s.time)}},
  dispose(){set.world.remove(group,scoop,palm,lock,grain);l.head.remove(mouth);air.dispose();arm.dispose();grain.geometry.dispose();(grain.material as T.Material).dispose()}
 }
}
