// The yard in three dimensions: one barn, one box, one horse at a time, and
// what is done with it. The page beside this file knows the player and the
// save. Here are only the horse, the hand and the camera.
import {buckled} from '../barn/halter'
import * as T from 'three'
import {V,clip,mix} from '../../mesh'
import {thrifty} from '../../lite'
import type {Horse} from '../../../content/wardrobe'
import type {Hung,Slate} from '../../../content/yard/box'
import type {Deed} from '../hands'
import {ease,type Loose} from '../loose'
import {box,type Box} from '../barn/door'
import type {Habits} from '../habits'
import {trodden} from '../homecoming/trodden'
import {cat,loadCat,type Cat} from '../barn/cat'
import {chain} from '../barn/chain'
import {haystacks} from '../barn/haystack'
import {daylight,lantern,outside,type Hour} from '../barn/hour'
import {workday,worklight} from '../barn/workday'
import {row,type Neighbour} from '../barn/row'
import {loadLeader,hasLeader} from '../barn/leader'
import {sweeper,sweeps,type Sweeper} from '../barn/sweeper'
import type {Ears} from '../barn/sound'
import {feed} from '../barn/feed'
import {groom} from '../barn/groom'
import {hang,type Hanging} from '../barn/hung'
import type {Hand} from '../barn/input'
import {faceLight,metered} from '../barn/key'
import {lead} from '../barn/lead'
import {meeting,type Meeting} from '../barn/meet'
import {helper,openHand} from '../barn/palm'
import {lipsOn,parted,under} from '../barn/lips'
import {swallow} from '../barn/wisp'
import {boots} from '../barn/boots'
import {ice,wrapped} from '../barn/ice'
import {ribbons,type Ribbons} from '../barn/ribbons'
import {wall,type Wall} from '../barn/wall'
import type {Back,Rosette} from '../won'
import {stage,type Lens,type Models} from '../barn/stage'
import {loadThings,restThings} from '../barn/things'
import {loadOwnHands} from '../../people/hand-own'
import {wear} from '../barn/arm'
import type {Mood} from './stalls'
import type {Build} from '../../horse/build'

export type Guest={look:Horse,mood:Mood,slate:Slate,away?:boolean,dirt:number,shine:number,weight:number,body?:Readonly<Build>,beside?:Neighbour[],hour?:Hour,week?:number,won?:Rosette[],fresh?:number,back?:Back,warm?:number,hot?:number,chain?:boolean,habit?:Partial<Habits>}
export type Aim=Hung|'won'
export type Way='in'|'left'|'right'|'back'
// Where one stands: at the box, or for a page with other words on it.
export type Frame=''|'week'|'stud'
// The first step into the barn. The still picture of a page that is not ready yet
// was taken from here (tools/shoot/yard-still.mjs), so none of this can move
// without taking it again. `dusk`: how dark it is for eyes that come from outside.
const first={wide:{from:[-2.12,1.60,5.25],to:[1.37,1.52,.15],fov:37.5},tall:{from:[-1.30,1.60,5.0],to:[.55,1.36,.2],fov:52},dusk:.62} as const
type Work={kind:Hung,scene:ReturnType<typeof groom>|ReturnType<typeof feed>|Awaited<ReturnType<typeof lead>>,over:number}
// From November to March one wears the jacket in the yard.
const cold_=(week=20)=>{const w=((week-1)%52+52)%52+1;return w>=45||w<=11}
const {PI}=Math,ends=1e3,lampAt=[.62,2.62,.95] as const
// For pictures: he is there whatever the hour and the machine.
let forced=false
export const wantMan=(yes=true)=>{forced=yes}
export type Yard=Awaited<ReturnType<typeof yard>>
export async function yard(r:T.WebGLRenderer,models:Models,idle:Float32Array,quality:{low:boolean,rich:boolean,software:boolean},size:()=>[number,number],hear?:Ears){
 // What is already there is used while the rest is on its way.
 const [set]=await Promise.all([stage(r,models,idle,quality),loadThings(),loadOwnHands()])
 let stall:Box|undefined,bolted:ReturnType<typeof chain>|undefined,things:Hanging|undefined,horse:Loose|undefined,meet:Meeting|undefined,work:Work|undefined,guest:Guest|undefined,narrow=false
 let asked:Frame='',held:Frame='',lean=0,clock=0,walked=0,way:Way='in',reads=0,reading=false,shown=0,cut=true,pointed:Aim|undefined,prizes:Ribbons|undefined,airing:ReturnType<typeof boots>|undefined,cold:ReturnType<typeof ice>|undefined,rack:Wall|undefined,close=0,closer=false,ranks:readonly Rosette[]=[],first_=0,unwrap:(()=>void)|undefined,helps=0,quiet=0
 const others=row(set),lamp=lantern(),hay=haystacks(set.low),face=faceLight(set);let sky:Hour={at:13,wet:0},puss:Cat|undefined,called=false,over=false,man:Sweeper|undefined,asked_=false
 // How strong the sun is on the floor: long in the morning and in the evening.
 const beams=(d:ReturnType<typeof daylight>)=>puss?.light(d.sun.map(v=>v*.9),(d.aisle?.[2]??0)*(.28+.65*clip(1.05-d.from[1])))
 const palm=openHand(set.world),aid=helper(set.world),was:{x:number,y:number,aim?:Aim}={x:0,y:0},ray=new T.Raycaster(),lens:Lens={from:V(),to:V(),fov:33,open:.016,bright:1.4},hand={x:0,y:0,on:false,down:false};let speed=0,sharp=3,coat_=''
 // What has been heard already, so that nothing sounds twice.
 const heard={bolt:0,blew:0,itched:false,sniff:0,given:'',munch:0,free:false,came:false,blows:0,asked:false,foot:false,calls:0}
 const shine=(h:Hour)=>{
  sky=h;const hour=daylight(h,guest?.week),brushed=work?.kind==='groom'||work?.kind==='feed',d=brushed?workday(hour,work?.kind==='groom'):hour;set.shine(d,!!stall&&!work);if(brushed)worklight(set,hour,work?.kind==='groom');lamp.burn(d.lamp);beams(d)
  // Who looks over the door stands in the light of the aisle. Work has its own.
  if(stall&&guest&&!work)face.on(stall,h,guest.week,guest.look.coat??'bright',horse);else face.off()
 }
 // The cat comes when everything else is there. A phone held upright does not see that far.
 function call(){
  called=true;void loadCat().then(async m=>{if(over)return;const c=puss=cat(set,m);if(stall)c.face(stall);beams(daylight(sky,guest?.week));await set.ready().catch(()=>{});if(!over)c.shown()}).catch(()=>{})
 }
 // Tomek sweeps across the way on some mornings. Not on weak devices, and never on a phone
 // held upright, which does not see that far.
 function sweep(){
  asked_=true;if(!guest||!forced&&(set.low||quality.software||!sweeps(sky.at,guest.week??0)))return
  void loadLeader().then(async()=>{if(over||!hasLeader())return;const m=sweeper(set,(guest?.week??0)+.5,(pan,k)=>hear?.broom(.8,pan,k));if(stall)m.face(stall);m.step(1e-3,lens.from);await set.ready().catch(()=>{});if(over){m.dispose();return}man=m;m.show(!work)}).catch(()=>{})
 }
 const leather=()=>guest?.look.leather==='black'?'black':'oak'
 // Where one stands in front of the box. Wide pictures have the head on the
 // left and the wall with everything on the right.
 function stand():Lens{
  const [w,h]=size(),a=w/h,b=stall!
  if(narrow){const fov=40,near=clip(.60/(Math.tan(fov*PI/360)*a),1.9,4.2);return {from:b.at(-.42,1.62,near+.55),to:b.at(.06,1.36,.2),fov,open:.011,bright:face.lens}}
  // The narrower the picture, the farther back.
  const wide=clip((a-1.25)/.75),far=mix(3.35,2.92,wide);return {from:b.at(-.92,1.73,far),to:b.at(.54,1.49,.15),fov:mix(35.6,30.6,wide),open:.013,bright:face.lens}
 }
 // The name stands over the horse, and no ear may come into the letters. Whoever
 // holds the camera sees how high the head goes and tilts up as far as that
 // needs. It stays there, so that the picture does not nod with the horse. The
 // page says where its letters end, as a part of its height.
 let room=.15,tilt:Record<Frame,number>={'':0,week:0,stud:0};const tip=V()
 function headroom(at:Lens,dt:number,k:Frame,room:number){
  const p=meet?.pose;if(!p)return
  const over=Math.atan((1-2*room-.03)*Math.tan(at.fov*PI/360)),ahead=V().subVectors(at.to,at.from).setY(0),far=ahead.length();ahead.divideScalar(far)
  let need=0
  for(const z of [-.095,.095]){tip.set(1.15,2.215,z).applyMatrix4(p.head).applyMatrix4(p.root).sub(at.from);need=Math.max(need,Math.tan(Math.atan2(tip.y,tip.dot(ahead))-over)*far-(at.to.y-at.from.y))}
  // The highest place counts, and one gets there before the first picture or gently.
  const had=tilt[k];tilt[k]=Math.max(had,cut?need:had+(Math.min(need,.30)-had)*Math.min(1,dt*3));at.to.y+=tilt[k]
 }
 // For the week the head stands in the middle and high, over the seven days. A
 // stallion fills the picture, and the left third is for what is said of him.
 function other(k:Frame):Lens{
  const b=stall!,[w,h]=size(),a=w/h,wide=clip((a-1.25)/.75)
  // Upright the number of the week stands beside the head, so the head goes to the left.
  if(narrow){const l=stand(),week=k==='week';return {...l,from:l.from.clone().add(b.at(0,0,.35).sub(b.at(0,0,0))),to:b.at(week?.36:.06,week?.99:.98,.2)}}
  // Neither the slate nor the halter may lie under the number at the top right.
  if(k==='week'){const x=mix(-.50,-.62,clip((a-1.8)/.4));return {from:b.at(x-.20,1.56,mix(3.75,3.3,wide)),to:b.at(x,1.25,.15),fov:mix(35,31,wide),open:.013,bright:face.lens}}
  return {from:b.at(-.06,1.55,mix(3.1,2.6,wide)),to:b.at(-.27,1.50,.2),fov:mix(34,28.5,wide),open:.012,bright:face.lens}
 }
 // Up to the rosettes: first to the newest on the post, as fast as one walks up to
 // something, and there the boards with all of them take over at the same distance.
 const goes=.80,comes=.75
 function approach(at:Lens,dt:number,calm:boolean){
  close=closer?calm?goes+comes:Math.min(goes+comes,close+dt):calm?0:close>goes?goes:Math.max(0,close-dt)
  if(close>=goes&&!rack&&closer){rack=wall(stall!,ranks as Rosette[],first_,set.low,narrow);thrifty(rack.root);cut=true;set.shine(daylight(sky,guest?.week));face.wall(stall!,rack.middle(),sky,guest?.week)}
  if(rack&&(close<goes||!closer)){rack.dispose();rack=undefined;cut=true;shine(sky)}
  if(rack){Object.assign(at,rack.lens((close-goes)/comes),{bright:face.lens});return}
  const p=prizes?.newest;if(!close||!p)return
  const u=close/goes,q=closer?u**1.7:ease(u),o=stall!.out;at.from.lerp(p.clone().addScaledVector(o,1.55),q);at.to.lerp(p,q);at.fov=mix(at.fov,narrow?34:26,q);at.focus=mix(at.focus??1,1.5,q)
 }
 // An arm is as long as an arm. Whoever holds out a hand, or puts something up on
 // the post, takes a step up to it, and what he looks at stays where it was in the
 // picture, so that nothing runs away from under the pointer.
 const probe=new T.PerspectiveCamera(),goal_=V(),seen_=V(),err=V(),arms=1.02;const up=V(0,1,0);let steps=0,rests=false,pinned=false,under_=0
 // The hand comes up when the step is almost done.
 const arrived=()=>clip((steps-.42)/.38)
 function nearer(at:Lens,dt:number,calm:boolean){
  const pins=helps>.02&&prizes?.middle,wants=pins||shown>.05;if(wants)goal_.lerp(pins?prizes!.middle!:meet?.nose??goal_,steps<.02?1:Math.min(1,dt*2.5));steps=calm?+!!wants:clip(steps+(pins?dt/.8:wants?dt/1.1:-dt/1.5));if(steps<=0)pinned=false;if(steps<=0||close>0)return
  // His nose is at the ribbon at once, so for that you stand on the side away from him.
  const q=ease(steps),far=at.from.distanceTo(goal_);under_+=((meet?.state.under??0)*(pins?0:1)-under_)*Math.min(1,dt*1.8);if(far<(pins||pinned?arms+.05:.79))return
  const [w,h]=size(),half=Math.tan(at.fov*PI/360),aims=()=>{probe.position.copy(at.from);probe.fov=at.fov;probe.aspect=w/h;probe.lookAt(at.to);probe.updateProjectionMatrix();probe.updateMatrixWorld();return seen_.copy(goal_).project(probe)}
  const was_=aims().clone();tip.subVectors(at.from,goal_);if(pins||pinned){pinned=true;tip.addScaledVector(err.subVectors(at.to,at.from).cross(up).normalize(),.95)}tip.setLength(pins||pinned?arms:mix(arms,.74,ease(under_))).add(goal_);tip.y=Math.max(tip.y,1.50);at.from.lerp(tip,q);const now_=at.from.distanceTo(goal_)
  at.fov=mix(Math.min(Math.max(at.fov,58),2*Math.atan(half*far/(now_*mix(1,1.26,q)))*180/PI),w<h?50:34,ease(under_)*q)
  for(let i=0;i<3;i++){const n=aims(),t=Math.tan(at.fov*PI/360),D=at.from.distanceTo(at.to);err.set(-(was_.x-n.x)*t*w/h*D,-(was_.y-n.y)*t*D,0).applyQuaternion(probe.quaternion);at.to.add(err)}
  // An eye that is near to two things sees both, so the lens closes.
  at.focus=mix(at.focus??far,now_,q);at.open=mix(at.open,pins||pinned?.0042:.0085,q)
 }
 function view(dt:number,calm:boolean){
  const at=stand();headroom(at,dt,'',room)
  const b=stall!,long={in:2.9,left:1.5,right:1.5,back:1.0}[way];walked=calm?long:Math.min(long,walked+dt)
  lean=calm?+!!asked:clip(lean+(asked?dt:-dt)/.55);if(asked)held=asked
  if(lean>0&&held){const o=other(held),q=ease(lean);headroom(o,dt,held,narrow?.11:.02);at.from.lerp(o.from,q);at.to.lerp(o.to,q);at.fov=mix(at.fov,o.fov,q)}
  // Out of the still picture one starts slowly, and not before the real one has
  // come through: two pictures that move against each other are a ghost.
  const u=Math.max(0,walked/long),k=way==='in'?1-(1-u**1.45)**2:1-(1-u)**2.6,left=1-k
  // The last steps up to the box. One slows down and does not stop dead.
  if(left>0){
   if(way==='in'){const f=narrow?first.tall:first.wide;at.from.lerp(b.at(f.from[0],f.from[1],f.from[2]),left);at.to.lerp(b.at(f.to[0],f.to[1],f.to[2]),left**1.5);at.fov=mix(at.fov,f.fov,left);at.from.y+=.018*Math.sin(walked*7.4)*left*(1-left)*4}
   const step=way==='in'?[0,0,0]:way==='back'?[.10,-.02,.55]:[way==='left'?-1.5:1.5,0,.35],p=b.at(step[0],step[1],step[2]).sub(b.at(0,0,0)).multiplyScalar(left);at.from.add(p)
   if(way==='left'||way==='right')at.to.add(p.multiplyScalar(.8))
  }
  // Half dark at first. The eye gets used to it.
  at.bright=(at.bright??1)*mix(way==='in'?first.dusk:.55,1,ease(u*1.15))
  // Nobody stands like a tripod, and a pointer at the edge turns the head.
  if(!calm){const n=clock,e=way==='in'?k:1;at.from.add(V(.006*Math.sin(n*.71),.005*Math.sin(n*1.13+1),.006*Math.sin(n*.57+2)).multiplyScalar(e));if(hand.on)at.to.add(b.at(.10*hand.x,.05*hand.y,0).sub(b.at(0,0,0)).multiplyScalar(e))}
  reads=calm?+reading:clip(reads+(reading?dt:-dt)/.85)
  if(reads>0&&things){const q=ease(reads),s=things.reading(size()[0]/size()[1]);at.from.lerp(s.from,q);at.to.lerp(s.to,q);at.fov=mix(at.fov,s.fov,q);at.open=mix(at.open,s.open,q);at.bright=mix(at.bright!,s.bright,q)}
  // Sharp is the face that comes towards you, and soon after the slate.
  const plain=at.from.distanceTo(at.to),face=meet&&guest?.mood.manner.door!=='turns'?at.from.distanceTo(meet.nose)+.12:plain;sharp=cut?face:mix(sharp,face,Math.min(1,dt*3));at.focus=mix(mix(plain,sharp,.8),plain,ease(reads))
  rests=calm;if(steps>0||shown>0||helps>0)nearer(at,dt,calm)
  if(close||closer)approach(at,dt,calm)
  Object.assign(lens,at)
 }
 function clear(){
  hay.show(false);others.root.removeFromParent();puss?.root.removeFromParent();man?.show(false);lamp.root.removeFromParent();others.show(false);work?.scene.dispose();work=undefined;meet=undefined;things?.dispose();things=undefined;rack?.dispose();rack=undefined;bolted?.dispose();bolted=undefined;close=0;closer=false;prizes?.dispose();airing?.dispose();cold?.dispose();prizes=airing=cold=undefined;swallow(horse);helps=0;steps=0;aid.hold(V(),0,set.camera);stall?.dispose();stall=undefined
 }
 function drop(){unwrap?.();unwrap=undefined;if(horse){set.remove(horse);horse=undefined}}
 const collar=()=>horse?.head.getObjectByName('collar')
 function stood(){
  const [w,h]=size();narrow=w<h*.95;stall=box(set);trodden(stall.root);if(horse)stall.shade(horse)
  stall.open(guest?.away?.85:0);things=hang(stall,narrow,leather());things.write(guest!.slate)
  // What it has won, and what it wore on the road.
  prizes=ribbons(stall,guest?.won??[],guest?.fresh??0,set.low);if(guest?.back&&!narrow)airing=boots(stall,guest.mood.seed);if(guest?.warm!==undefined)cold=ice(stall,narrow,guest.mood.seed);for(const m of [prizes.root,airing?.root,cold?.root])if(m)thrifty(m)
  // Whoever has opened his bolt has a chain on it.
  if(guest?.chain&&!guest.away)bolted=chain(stall.root)
  // The others across the way, and the lamp over the door.
  others.face(stall);others.show(true);puss?.face(stall);man?.face(stall);man?.show(true);lamp.root.position.set(...lampAt);stall.root.add(lamp.root);set.hangLamp(stall.at(lampAt[0],lampAt[1]-.02,lampAt[2]))
  if(horse){const c=collar();if(c)horse.head.remove(c)}
 }
 // Somebody steps up to a box: from the yard, from the next box, or after work.
 function show(g:Guest,from:Way){
  hear?.still();clear();{const c=cold_(g.week)?'quilt':'wool';if(c!==coat_){coat_=c;wear(c);palm.dress();aid.dress()}}const same=guest?.look===g.look&&!!horse;guest=g;if(!same)drop()
  if(!horse&&!g.away)horse=set.add(g.look,{seed:g.mood.seed,lively:g.mood.lively},undefined,0,g.body)
  if(horse)horse.sweat(g.hot??0);unwrap?.();unwrap=horse&&g.warm!==undefined?wrapped(horse,g.warm):undefined;
  if(!horse)set.bare();stood();shine(g.hour??sky);if(!same||from!=='back')others.sit(g.beside??[],!!g.fresh||!!g.away,!!g.away);way=from;tilt={'':0,week:0,stud:0};walked=from==='in'?-.6:0;Object.assign(heard,{bolt:0,blew:0,itched:false,sniff:0,given:'',munch:0,free:false,came:false,blows:0,asked:false,foot:false});reads=0;reading=false;cut=true;shown=0
  // The one you come back to knows already who it is.
  if(horse)meet=meeting(stall!,horse,g.mood.manner,{seed:g.mood.seed,lively:g.mood.lively},from==='back'?1.6:from==='in'?-.35:.1,g.back?.tired,g.habit)
  set.ready().catch(()=>{});view(0,false)
 }
 async function begin(kind:Hung,say:(key:string)=>void,treats=true){
  if(!horse||!guest)return
  void treats;hear?.still();set.shine(daylight(sky,guest.week));face.off();const g=guest,l=horse,m=g.mood.manner;clear();shown=0;palm.hold(V(),0,set.camera);if(!collar()){
   // Buckled for this head.
   buckled(l,leather())
  }
  const light=set.light??models.full
  if(kind==='groom'||kind==='feed'){set.world.add(hay.root);hay.show(true)}
  if(kind==='groom')work={kind,over:0,scene:groom(set,l,light,m,{open:metered(g.look.coat??'bright').lens,soil:clip(.10+g.dirt/52),shine:clip(g.shine/130),seed:g.mood.seed,say})}
  else if(kind==='feed')work={kind,over:0,scene:feed(set,l,m,{seed:g.mood.seed,say})}
  else{const scene=await lead(set,l,m,{field:1,say,habit:g.habit,seed:g.mood.seed});work={kind,over:0,scene};things=hang(scene.box,false,leather(),'lead');things.write(g.slate);prizes=ribbons(scene.box,g.won??[],g.fresh??0,set.low);thrifty(prizes.root)}
  // Outside it is day, whatever the hour was. Away from the door the light comes from the window.
  shine(kind==='lead'?outside(sky):sky)
  heard.bolt=0;cut=true;step(1/60,{x:.9,y:-.6,down:false,on:false},false)
 }
 // Whatever the hands and the horse do has its sound, taken from what they do.
 function listen(dt:number){
  if(!hear)return
  const out=work?.kind==='lead'&&!work.over?clip(((work.scene as Awaited<ReturnType<typeof lead>>).state.horse-3)/6):0,wind=(v:number)=>hear!.air(out>.5?'yard':'box',{...(out>.5?outside(sky):sky),week:guest?.week??24},v)
  const side=(p:T.Vector3)=>clip(p.clone().project(set.camera).x*.6,-1,1)
  if(work){
   if(work.over){hear.still();wind(.5);return}
   if(work.kind==='groom'){
    const s=(work.scene as ReturnType<typeof groom>).state,v=clip(s.speed/1.1),busy=s.press*Math.sqrt(v)*(s.region?1:0)
    hear.bed('dandy',s.tool==='dandy'?busy:0,mix(.86,1.14,v));hear.bed('body',s.tool==='body'?busy:0,mix(.90,1.10,v))
    // What he answers has a sound where it has one with a real one: the breath he lets go, the
    // nose that comes to see why you have stopped, the foot that he puts down again.
    const a=s.answer,at=side((work.scene as ReturnType<typeof groom>).lips());if(a.blows>heard.blows&&a.blow>.75){heard.blows=a.blows;hear.play('blow',.8,at,.86)}
    if(a.come>.55&&!heard.asked){heard.asked=true;hear.sniff(.8,at)}else if(a.come<.1)heard.asked=false
    if(a.foot>.3)heard.foot=true;else if(heard.foot){heard.foot=false;hear.thud(.34,.2)}
   }else if(work.kind==='feed'){
    const s=(work.scene as ReturnType<typeof feed>).state;if(s.given&&s.given!==heard.given){heard.given=s.given;heard.munch=3.2}
    heard.munch=Math.max(0,heard.munch-dt);hear.bed('chew',Math.max(.85*s.chew,heard.munch>0&&heard.munch<2.7?.7:0))
    if(s.carry==='treat'&&s.close>.75&&(heard.sniff-=dt)<=0){heard.sniff=.95;hear.sniff(.7)}
   }else{
    const s=(work.scene as Awaited<ReturnType<typeof lead>>).state;if(s.open>.02&&!heard.bolt){heard.bolt=1;hear.play('bolt2',1,.2)}
    if(s.phase==='free'&&!heard.free){heard.free=true;hear.play('blow',.8,.1)}
    wind(mix(.55,1,out))
   }
   if(work.kind!=='lead')wind(.5)
   return
  }
  hear.still();wind(.55)
  if(others.calls>heard.calls){heard.calls=others.calls;hear.play('blow',.85,.45,.72)}
  if(!meet)return
  if(way==='in'&&!heard.bolt&&hear.lately('bolt1'))heard.bolt=1
  if(way==='in'&&!heard.bolt&&walked>.12)heard.bolt=hear.play('bolt1',1,.25)||walked>1.2?1:0
  const s=meet.state,at=side(meet.nose)
  // It takes in who that is, and later the hand.
  if(guest?.mood.manner.door==='comes'&&way!=='back'&&s.t>2.1&&!heard.came){heard.came=true;hear.sniff(.6,at)}
  if(s.contact&&s.stroke<.5){if((heard.sniff-=dt)<=0){heard.sniff=1.02;hear.sniff(1,at)}}else heard.sniff=Math.min(heard.sniff,.12)
  if(s.blew>heard.blew+.2)hear.play('blow',.9,at);heard.blew=s.blew
 }
 // One picture further. `calm` is for people who get sick of moving cameras.
 function step(dt:number,h:Hand,calm:boolean,thingAt?:Aim){
  dt=Math.min(dt,.25);clock=(clock+dt)%ends;const [w,H]=size()
  Object.assign(hand,h);speed+=(Math.hypot((h.x-was.x)*w/H,h.y-was.y)/Math.max(dt,1/120)-speed)*Math.min(1,dt*9);was.x=h.x;was.y=h.y;pointed=thingAt
  if(work){
   // When it is over the hand goes down and one looks at the horse.
   prizes?.step(dt);const end=work.over>0;if(end)work.over+=dt
   work.scene.step(dt,end?{x:.98,y:-.98,down:false,on:false}:h,w,H,calm);listen(dt);return
  }
  if(!stall)return
  view(dt,calm);const c=set.camera;c.position.copy(lens.from);c.fov=lens.fov;c.aspect=w/H;c.lookAt(lens.to);c.updateProjectionMatrix();c.updateMatrixWorld()
  ray.setFromCamera(new T.Vector2(h.x,h.y),c)
  if(rack){if(rack.step(dt))hear?.knock(.10,.1*Math.random()-.05,1);face.aim(rack.middle())}
  // What is on its way up to the nail has a hand on it, and the horse looks.
  prizes?.want(pointed==='won');if(prizes?.step(dt))hear?.knock(.30,.25,1)
  const moving=prizes&&prizes.fresh===0&&!prizes.hung&&prizes.middle;helps=clip(helps+(moving?dt/.22:-dt/.30));if(prizes?.middle)aid.hold(prizes.middle,Math.min(helps,arrived()),c)
  // If nobody touches it for a while the horse has a look at it, as horses do
  // with everything that is new on their door. A tired one leaves it alone.
  const door=guest?.mood.manner.door,may=prizes?.fresh&&pointed===was.aim&&pointed!=='won'&&!reading&&(!h.on||(meet?.state.off??9)>.7)&&(guest?.back?.tired??0)<.6&&(door==='comes'||door==='looks');quiet=may&&walked>1?quiet+dt:0;was.aim=pointed
  const turn=quiet%13,tries=ease(clip((turn-5.2)/1.1))*(1-ease(clip((turn-8.6)/.9)));prizes?.tried(ease(clip((turn-6.4)/.5))*(1-ease(clip((turn-8.4)/.5))))
  const minded=tries>.01&&prizes?.middle?{at:prizes.middle,kind:'won'}:pointed==='won'||moving?prizes?.middle&&{at:prizes.middle,kind:'won'}:pointed&&things?{at:things.middle(pointed),kind:pointed}:reading&&things?{at:things.slate(),kind:'slate'}:undefined
  if(meet&&horse){
   for(let left=dt;left>1e-5;left-=1/30)set.ground(horse,meet.step(Math.min(left,1/30),lens.from,{ray:ray.ray,on:h.on&&reads<.3,speed,...(minded?{thing:minded}:{}),...(tries>.01?{tries}:{}),...(pinned?{past:steps}:{})}))
   const wants=h.on&&!pointed&&reads<.1&&walked>1&&meet.state.off<.85&&guest?.mood.manner.door!=='turns';shown=clip(shown+(wants?dt/.35:-dt/.3));{const out=Math.min(shown,arrived());if(out>.02&&!set.low)parted(horse)
    palm.hold(meet.offer,out,c,{press:meet.press,wet:meet.state.wet,near:meet.pose?under(horse,meet.pose,palm.flat.up)-.003:.024});if(meet.pose)lipsOn(horse,meet.pose,meet.lip,out>.6&&meet.state.off<.9?palm.flat:undefined)}
   if(meet.state.shy>.9){others.startle();puss?.flee()}else if(meet.state.blew>.9)puss?.flee()
  }
  if(!called&&!narrow&&walked>1.2)call()
  if(!asked_&&!narrow&&walked>.4)sweep()
  man?.step(dt,lens.from,others.nose)
  puss?.step(dt,lens.from,meet?.nose,hand.on&&speed>1.4)
  others.step(dt,lens.from,w/H,hand.on&&speed>.05)
  listen(dt)
 }
 const box_=(p:T.Vector3,half:readonly [number,number])=>{
  // The part of the page, from 0 to 1, that a thing in the barn covers.
  const c=set.camera,m=p.clone().project(c),far=p.distanceTo(c.position),k=1/(far*Math.tan(c.fov*PI/360)),[w,h]=size();return {x:.5+m.x/2,y:.5-m.y/2,w:half[0]*k*h/w,h:half[1]*k,seen:m.z<1}
 }
 return {
  set,show,begin,step,below(y:number){room=y},frame(k:Frame,now=false){asked=k;if(k)held=k;if(now)lean=+!!k},
  get work(){return work},get meet(){return meet},get horse(){return horse},get lens(){return work?work.scene.lens:lens},get near(){return way!=='in'||walked/2.9>.42},get settled(){return walked>.99*({in:2.9,left:1.5,right:1.5,back:1.0}[way])},
  // For the still pictures: nobody at home, and the door shut.
  empty(){stall?.open(0)},
  noon:shine,get others(){return others},get hour(){return sky},get cat(){return puss},get man(){return man},get reading(){return reads},read(on:boolean){reading=on},
  resized(){const [w,h]=size();if(stall&&!work&&w<h*.95!==narrow){const m=meet;if(rack){first_=rack.at;rack.dispose();rack=undefined}things?.dispose();narrow=w<h*.95;things=hang(stall,narrow,leather());things.write(guest!.slate);meet=m}},
  write(s:Slate){if(guest)guest.slate=s;things?.write(s)},
  spot(k:Hung){return things&&!work?box_(things.middle(k),things.half[k]):undefined},
  // The rosettes on the post, and all of them from close by.
  post(){const n=things&&!work&&!rack?(guest?.won?.length??0)-(prizes?.fresh??0):0;return n>0?box_(stall!.at(.68,n>2?1.44:1.88,.05),[.09,n>2?.68:.24]):undefined},
  rank(list:readonly Rosette[]|undefined,i=0){closer=!!list;if(list){ranks=list;first_=i;rack?.go(i)}},get rack(){return rack},
  // The rosette that nobody has hung yet, and the hand that does it.
  loose(){const at=!work&&prizes?.fresh?prizes.middle:undefined;return at&&box_(at,prizes!.half)},
  pin(){prizes?.hang(rests||work?0:.62)},get prizes(){return prizes},
  slate(){return things&&!work?box_(things.slate(),[.24,.33]):undefined},
  // The hand goes down. What was done so far is what was done.
  stop():Deed|undefined{if(!work||work.over)return undefined;work.over=1e-3;palm.hold(V(),0,set.camera);return work.scene.begun?work.scene.deed():undefined},
  draw(){const [w,h]=size();if(work)work.scene.draw(w,h,cut);else set.draw(lens,w,h,cut);cut=false},
  dispose(){over=true;clear();others.dispose();puss?.dispose();man?.dispose();lamp.dispose();hay.dispose();face.dispose();drop();palm.dispose();aid.dispose();set.dispose();restThings()}
 }
}
