// Clipping. The blades go where the hand goes. Against the hair the winter coat comes
// off in a broad band and falls, with the hair nothing happens. He leans into it where it
// itches, he twitches where he is ticklish, and one that is afraid of the noise wants to
// have a sniff at the thing before it touches him.
import * as T from 'three'
import {V,clip,mix,rand} from '../../mesh'
import {coat as coatOf} from '../../../content/coats'
import {ease,type Loose,type Wish} from '../loose'
import type {Manner} from '../hands'
import type {Lens,Stage} from './stage'
import {toLine} from '../../horse/shorn'
import {clippers,fallen} from './clippers'
import {blade,fleece} from './shear'
import {settle} from './settle'
import {touch,type Hit} from './touch'
import {eye,nearness,steady} from './eye'
import {ticking,type Hand} from './input'

export const feel={
 bright:1.16,arm:1.30,
 against:.30,                 // the hair must be met at least this squarely for all of it to come off
 light:.36,                   // slower than this over a ticklish place is gentle, in metres a second
 hasty:1.25,                  // faster than this the comb rides up and leaves lines
 sniff:2.0,                   // seconds with the nose at the thing until he knows it
 offer:.55                    // so much of one side, and the groom offers to do the rest
}
export type ClipSay='against'|'tickle'|'itch'|'afraid'|'knows'|'offer'
export type Clipping=ReturnType<typeof clipping>
export function clipping(set:Stage,l:Loose,light:T.Object3D,m:Manner,o:{style:number,afraid?:boolean,seed?:number,heading?:number,place?:T.Vector3,coat?:string,say?:(k:ClipSay)=>void,hears?:(k:'blow'|'stamp'|'sniff')=>void}){
 const heading=o.heading??-256*Math.PI/180,place=o.place??V(),side=-1,wool=fleece(l,o.style),body=touch(l,light,l.limber),tone=new T.Color().setRGB(...coatOf(o.coat??'bay').coat as [number,number,number]),tool=clippers(set.world,set.camera,l,tone,set.low),head=eye(o.seed??1),hair=fallen(set.world,tone,set.low?350:1000,V(0,.006,side*.42).applyAxisAngle(V(0,1,0),heading).add(place)),r=rand((o.seed??1)*31+5),said=new Set<ClipSay>(),tell=(k:ClipSay)=>{if(!said.has(k)){said.add(k);o.say?.(k)}}
 const s={time:0,along:o.afraid?1.02:.26,bent:.10,goal:undefined as undefined|[number,number],press:0,speed:0,load:0,skate:0,itch:0,there:0,sore:0,cross:0,calm:0,stamp:0,fear:o.afraid?1:0,sniff:0,near:0,near2:0,itched:false,all:0,wrong:0,hard:0,soft:0,done:0,clock:0,over:0,region:''}
 const calm=settle(9),ticks=ticking(),ray=new T.Raycaster(),normal=V(0,0,-1),spot=V(),want=V(),run=V(0,1,0),aim=V(),beside=new T.Ray(),way=V(),face=V(),nose=V(),root=new T.Matrix4(),spare=V();let last:Hit|undefined,now:Hit|undefined,pose:ReturnType<Loose['pose']>|undefined,stamp=0,lens:Lens={from:V(),to:V(),fov:42,open:.012,bright:feel.bright}
 // The points of this side that the line asks for.
 const mine:T.Vector3[]=[];let style=o.style
 const ask=()=>{mine.length=0;for(const list of Object.values(body.samples))for(const p of list!)if(p.z*side>.07&&p.x<1.08&&toLine(style,p.x,p.y)>.012)mine.push(p)};ask()
 const world=(x:number,y:number,z:number)=>V(x,y,z).applyMatrix4(root)
 function view():Lens{
  const a=s.along,front=ease((a-.35)/.4),b=ease(s.bent),e=ease(s.over/2.4)
  const from=V(a-mix(.30,.14,b),mix(mix(1.50,1.62,front),1.04,b),side*(.24+feel.arm+.10*b)),to=V(a+mix(mix(-.02,.06,front),0,b),mix(mix(1.25,1.46,front),.62,b),side*.12)
  // When it is done one steps back and has a look at all of him, and at the floor.
  from.lerp(V(-.55,1.42,side*3.25),e);to.lerp(V(.12,1.02,0),e)
  return {from:from.applyMatrix4(root),to:to.applyMatrix4(root),fov:mix(44,43,e),open:mix(.010,.006,e),bright:feel.bright}
 }
 const inside=V(),back=new T.Matrix4(),keep=(p:T.Vector3)=>{inside.copy(p).applyMatrix4(back.copy(root).invert());if(inside.z*side<.62&&inside.x>-1.2&&inside.x<.95){inside.z=side*.62;p.copy(inside).applyMatrix4(root)}}
 function tick(dt:number,h:Hand,width:number,height:number,still:boolean){
  s.time+=dt;stamp++;if(s.over)s.over+=dt;root.makeRotationY(heading).setPosition(place)
  if(s.goal){s.along+=(s.goal[0]-s.along)*Math.min(1,dt*2.4);s.bent+=(s.goal[1]-s.bent)*Math.min(1,dt*2.4);if(Math.abs(s.goal[0]-s.along)+Math.abs(s.goal[1]-s.bent)<.03)s.goal=undefined}
  lens=head.see(dt,view(),{hand:s.near2>.05?spot:undefined,mind:s.near2,still});head.close(dt,lens,{hand:s.near2>.03?spot:undefined,by:s.over||s.fear>.1?0:s.near2*mix(.75,1,s.press),...nearness(.74,46,width/height),still,keep});const c=set.camera;c.position.copy(lens.from);c.fov=lens.fov;c.aspect=width/height;c.lookAt(lens.to);if(lens.roll)c.rotateZ(lens.roll);c.updateProjectionMatrix();c.updateMatrixWorld()
  ray.setFromCamera(new T.Vector2(h.x,h.y),c);now=h.on&&!s.over?body.hit(ray.ray,stamp):undefined;s.region=now?.region??'';s.near2+=((now?1:0)-s.near2)*Math.min(1,dt*3)
  if(h.on&&!s.over){
   if(Math.abs(h.x)>.74){s.goal=undefined;s.along=clip(s.along+side*Math.sign(h.x)*dt*.95*(Math.abs(h.x)-.74)/.26,-.80,s.fear>0?1.1:.90)}
   if(Math.abs(h.y)>.72){s.goal=undefined;s.bent=clip(s.bent-Math.sign(h.y)*dt*1.3*(Math.abs(h.y)-.72)/.28)}
  }
  s.press+=((h.down&&now&&s.fear<.5?1:0)-s.press)*Math.min(1,dt*14);let itching=false,ticklish=false,skates=false,fell=0
  if(now){
   spot.copy(now.at);normal.lerp(now.normal,Math.min(1,dt*13)).normalize()
   // The hand is behind the blades: it follows the way they go.
   want.set(-.35,1,-.1).applyQuaternion(c.quaternion);if(s.speed>.05&&way.lengthSq()>.5)want.multiplyScalar(.6).add(way);run.lerp(want.normalize(),Math.min(1,dt*4)).normalize()
   if(last&&h.down&&s.fear<.5&&last.rest.distanceTo(now.rest)<.35){
    way.subVectors(now.at,last.at);const far=way.length(),v=far/dt;s.speed+=(v-s.speed)*Math.min(1,dt*9)
    if(far>.0006){
     const lay=way.normalize().dot(now.lay),bite=clip((-lay+.10)/(feel.against+.10))*(v>feel.hasty?.86:1),steps=Math.max(1,Math.ceil(far/.05))
     for(let i=1;i<=steps;i++)fell+=wool.pass(last.rest.clone().lerp(now.rest,(i-1)/steps),last.rest.clone().lerp(now.rest,i/steps),bite)
     s.all+=far;skates=bite<.2&&wool.cut(now.rest)<.5;if(lay>.35&&wool.cut(now.rest)<.5){s.wrong+=far;if(s.wrong>.5)tell('against')}
     if(now.region===m.tickle){ticklish=v>feel.light;if(ticklish)s.hard+=far;else s.soft+=far}
     if(now.region===m.itch&&v>.05)itching=true
     if(fell>0)hair.drop(spot,normal,way.clone().multiplyScalar(Math.min(1,v)),fell)
    }
   }else s.speed*=Math.exp(-dt*6)
  }else s.speed*=Math.exp(-dt*6)
  last=h.down&&s.fear<.5?now:undefined;hair.step(dt,place.y+.006)
  s.skate+=((skates?1:0)-s.skate)*Math.min(1,dt*(skates?16:7))
  // The motor feels the hair before the hand does.
  const want_=clip(fell/dt/(2*blade*.55));s.load+=(want_-s.load)*Math.min(1,dt*(want_>s.load?16:7))
  // --- what he makes of it
  s.there=itching?.7:Math.max(0,s.there-dt);s.itch=clip(s.itch+(s.there>0?dt/2.4:-dt/4.5));if(s.itch>.9&&!s.itched){s.itched=true;tell('itch');o.hears?.('blow')}
  if(ticklish){if(s.sore<.35&&now)wool.twitch.value.set(now.rest.x,now.rest.y,now.rest.z,1);s.sore=Math.min(1,s.sore+dt*(.9+1.2*m.lively));tell('tickle')}else s.sore=Math.max(0,s.sore-dt*.55)
  wool.twitch.value.w=Math.max(0,wool.twitch.value.w-dt*1.5);wool.clock.value=s.time
  s.calm=clip(s.calm+(s.press>.5&&!ticklish?dt*(.04+.08*m.ease):-dt*.02));if(s.sore>.7&&s.stamp<=0){s.stamp=1;o.hears?.('stamp')}s.stamp=Math.max(0,s.stamp-dt/.75)
  // Afraid: the head goes up while the thing is anywhere else, and comes down to it when it waits before his nose.
  if(s.fear>0){
   const p=now?.at??ray.ray.at(1.35,spare),d=pose?p.distanceTo(nose):9,close=h.on&&d<.42;s.near+=((close?1:0)-s.near)*Math.min(1,dt*2.2);if(close&&s.near>.5){const was=s.sniff;s.sniff+=dt;if(Math.floor(was/.9)!==Math.floor(s.sniff/.9))o.hears?.('sniff')}
   if(s.sniff>feel.sniff){s.fear=Math.max(0,s.fear-dt*1.2);if(s.fear===0){tell('knows');o.hears?.('blow');s.goal=[.34,.10]}}
   else if(now&&h.down&&!close){s.sore=Math.min(1,s.sore+dt*1.5);tell('afraid')}
  }
  s.clock-=dt;if(s.clock<=0){s.clock=.25;s.done=share();if(s.done>feel.offer&&!s.over)tell('offer')}
  const shows=(!!now||s.press>.05)&&!s.over;tool.show(shows);if(shows)tool.lay(spot,normal,run,s.press,s.load*1.2,s.time,s.skate,dt,now);else tool.hand.rest(dt)
  tool.hand.second(shows?spot:undefined,p=>body.hit(beside.set(lens.from,aim.subVectors(p,lens.from).normalize()),stamp),{dt,carry:p=>body.carried(p).applyMatrix4(l.root.matrix)})
  pose=l.pose(s.time,calm(dt,wish(h)));face.set(1.20,1.80,0).applyMatrix4(pose.face).applyMatrix4(pose.root);nose.set(1.40,1.50,0).applyMatrix4(pose.face).applyMatrix4(pose.root)
  if(s.over){lens.focus=lens.from.distanceTo(world(.2,1.2,-.2))}else if(now)lens.focus=mix(lens.from.distanceTo(lens.to),lens.from.distanceTo(spot),.8)
 }
 function wish(h:Hand):Wish{
  const lick=ease(s.itch*1.1),scared=ease(s.fear),meets=scared*ease(s.near),e=ease(s.over/1.6)
  return {place,heading,hark:[lens.from,undefined],look:s.fear>0&&now?spot.clone():lens.from.clone(),heed:clip(.5*ease(s.sore*1.4)+.8*scared+.5*e),
   level:mix(-.12,-.48,s.calm)+.75*s.sore+.62*scared*(1-meets)+.35*e,doze:.45*ease((s.calm-.35)/.6)*(1-s.sore)*(1-lick)*(1-e),pin:.8*ease((s.sore-.3)/.5)*(1-meets),
   ...(meets>.05&&h.on?{reach:ray.ray.at(1.35,V()),near:.93*meets}:{}),stretch:lick*.8,lip:lick,lean:side*(.75*lick+.2*s.calm-.5*s.sore-.5*scared*(1-meets)),flare:.4*s.sore+.7*scared+.2*lick,blow:.5*scared,
   stamp:[0,s.stamp>0?Math.sin(Math.PI*s.stamp):0]}
 }
 function share(){let n=0;for(const p of mine)n+=+(wool.cut(p)>.6);return mine.length?n/mine.length:0}
 // Whoever goes far over the chalk has made another cut than he chose, and that is what the horse wears.
 function made(){
  const cut=wool,all=Object.values(body.samples).flatMap(q=>q!).filter(p=>p.z*side>.07&&p.y>.9&&p.x<1.08);let best=style,most=-1
  for(const k of [1,2,3]){const n=all.filter(p=>(cut.cut(p)>.6)===(toLine(k,p.x,p.y)>0)).length/Math.max(1,all.length)+(k===style?.12:0);if(n>most){most=n;best=k}}
  return best
 }
 void r
 return {
  wool,tool,hair,get state(){return {...s,hair:hair.count}},get lens(){return lens},get live(){return s},get face(){return face},
  get style(){return style},
  // Another line, as long as nothing has been cut that this one would leave.
  choose(k:number){style=k;wool.style=k;ask();s.done=share()},
  stand(along:number,bent:number){s.along=along;s.bent=bent;s.goal=undefined},go(along:number,bent:number){s.goal=[along,bent]},
  step(dt:number,h:Hand,w:number,H:number,still?:boolean){ticks(dt,h,(d,at)=>tick(d,at,w,H,still??steady()));if(pose)set.ground(l,pose)},
  draw(w:number,h:number,cut=false){wool.send();set.draw(lens,w,h,cut)},
  share,
  get begun(){return s.all>.1&&hair.count>5},
  // The groom does what is left, and the other side. What fell lies on the floor.
  finish(){if(s.over)return;const had=share();style=made();wool.finish(style);wool.winter.value.y=0;hair.strew(world(-.05,0,side*.30),.55,Math.round((set.low?150:430)*(1-had*.55)));s.over=1e-3},
  get made(){return made()},
  // How well it went: how much you did, how even it is, how gentle over the ticklish place.
  how(){const d=share(),even=mine.length?mine.reduce((n,p)=>n+wool.even(p),0)/mine.length:0,soft=s.hard+s.soft?s.soft/(s.hard+s.soft):1;return clip(.35+.35*Math.min(1,d/feel.offer)+.15*Math.min(1,even*2)+.15*soft-.1*Math.min(1,s.wrong/3),.1,1)},
  dispose(){tool.dispose();hair.dispose();wool.dispose()}
 }
}
