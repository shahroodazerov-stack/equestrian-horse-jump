// Grooming. The brush goes where the hand goes. With the hair the dust comes
// out and the coat lights up behind it, against it the horse says so. It leans
// where it itches and it says no where it is ticklish (`answer.ts` says how). Then a
// hand down each leg, and four feet to pick out.
import * as T from 'three'
import {V,clip,mix,rand} from '../../mesh'
import {ease,type Loose,type Wish} from '../loose'
import type {Groomed,Manner,Region} from '../hands'
import type {Lens,Stage} from './stage'
import {dusty} from './coat'
import {eye,nearness,steady} from './eye'
import {answer} from './answer'
import {bed,grip,roundLeg,type Tool} from './grip'
import {lipsOff,lipsOn,parted} from './lips'
import {motes} from './motes'
import {settle} from './settle'
import {touch,type Hit} from './touch'
import {shod} from '../hoofs'
import {stands,worklamp} from './workday'
import {ticking,type Hand} from './input'

const regions:readonly Region[]=['face','poll','neck','withers','shoulder','back','belly','croup','legs']
const feel={
 bright:1.30,                 // the lens opened for the darker side of the barn
 arm:.86,wide:57,             // how far your eye is from him, in metres, and the lens that goes with it
 near:{eye:.66,fov:50,leg:.45,low:38}, // so near the eye comes to the hand that works
 back:.17,far:.88,wider:62,behind:.40,  // and so far it goes back when he answers, so that one sees who does
 under:.03,lens:.0068,        // hardly a step more when it is his belly: his ears are far from there, but hands that are far away are small. How far the lens is open: your own sleeve is not to be a blur
 comes:.22,chin:.065,         // the step back when his head comes round to you, and how far his chin is under his lips
 nose:.088,                   // metres from the middle of his muzzle to the middle of your forearm when the two touch
 leans:.052,rolls:.034,gives:.030, // metres and radians of his weight in the hand, and what of it goes on into you
 firm:{dandy:1,body:.80,hand:.12,pick:0,clip:0} as Record<Tool,number>,
 light:.42,                   // slower than this over a ticklish place is gentle, in metres a second
 itch:2.6,cool:4.5,stays:.7,   // seconds at the place it likes until the lip goes long, to forget it, and between two strokes
  bite:.0100,                  // metres of stroke that take a fifth of the dust
 clean:.20,                   // less dust than this is clean
 lift:1.1,pick:1.15           // seconds to lift a foot, metres of picking until it is clean
}
export type Groom=ReturnType<typeof groom>
export type GroomSay='itch'|'tickle'|'against'|'leg'|'foot'|'clean'
// `open`: how far the lens is opened for the coat he has. A dark bay needs more light than a chestnut.
export function groom(set:Stage,l:Loose,light:T.Object3D,m:Manner,{soil=.8,seed=1,shine=.2,heading=stands,place=V(),side=-1,open=1,say=()=>{}}:{open?:number,soil?:number,seed?:number,shine?:number,heading?:number,place?:T.Vector3,side?:1|-1,say?:(what:GroomSay,at?:Region|number)=>void}={}){
 const coat=dusty(l,soil,seed,shine),body=touch(l,light,l.limber),hand=grip(set.world,set.camera,l,{few:set.low}),head=eye(seed),air=motes(set.world,set.sun),unshoe=shod(l.feet),r=rand(seed*31+5)
 const count={with:0,all:0,soft:0,hard:0},feet:[number,number,number,number]=[0,0,0,0],felt=[1,1,1,1],told=new Set<string>(),he=answer(m,seed)
 const s={itch:0,there:0,cross:0,sore:0,calm:0,twitch:0,stamp:0,lifted:0,holding:-1,turn:0,itched:false,time:0,along:.80,bent:0,goal:-1,low:0,press:0,speed:0,mine:0,tilt:0,pan:0,more:0,wide:0,rock:0,came:0,blows:0,behind:0,nose:9,lacks:0,gap:9,at:0,round:0,off:0,shy:false,load:0,cloud:0,edge:true,quiet:0,away:false,air:false,runs:0,empty:0,waits:0,lone:0,offX:9,offY:9,frees:false,worked:false,rounds:0,done:-9,jerks:0,jerked:-9,heeds:0}
 // The lip that goes long is the upper one alone, so they have to come apart.
 if(!set.low)parted(l)
 const calm=settle(9),ticks=ticking();let lain:T.Vector3|undefined,last:Hit|undefined,now:Hit|undefined,lens:Lens={from:V(),to:V(),fov:40,open:.012},pose:ReturnType<Loose['pose']>|undefined,stamp=0,tool:Tool='dandy',flank=side
 const ray=new T.Raycaster(),beside=new T.Ray(),aim=V(),held2=V(),face=V(),normal=V(0,0,-1),spot=V(),way=V(),lift=V(),up=V(),high=V(0,.8,0),root=new T.Matrix4(),floor=new T.Matrix4(),px={x:0,y:0,on:false,still:false},slip=new T.Vector2(),slipped=new T.Vector2(),skin=V(),gap=V(),tip=V(),held=V(),shoves=[V(),V()] as const,toArm=V(),sweep=V(),stood=V(),heard=V(),ribs={from:V(),to:V(),gap:V()},stays={from:V(),at:V()},lift_=new T.Matrix4(),turned=new T.Quaternion(),gap_=V(),flat=V(),wood={x:1,y:0},sole=new T.Matrix4(),tell=(k:GroomSay,at?:Region|number)=>{const key=k+(at??'');if(!told.has(key)){told.add(key);say(k,at)}}
 coat.heads(heading)
 // Where one stands does not go with him when he steps aside.
 const world=(x:number,y:number,z:number)=>V(x,y,z).applyMatrix4(floor)
 // For face and eyes, as with the ridden one (horse/face-skin.ts, eyes.ts).
 const mood={ears:[0,0],lid:0,rest:[0,0],jaw:0,puff:0,white:0,clamp:0};l.root.userData.way={mood}
 function view(){
  // At arm's length, a little behind the shoulder, so that its face is in sight.
  const a=s.along+.22*s.behind*s.wide,front=ease((a-.35)/.4)
  if(s.holding>=0&&s.lifted>.02){
   const fore=s.holding%2===1,z=(s.holding<2?-1:1),u=ease(s.lifted),far=V(fore?.02:-1.32,1.02,z*.62),at=V(fore?.33:-.93,.47,z*.16),home=V(a-.24,1.60,flank*(.24+feel.arm)),to=V(a+.05,1.42,flank*.12)
   return {from:world(...home.lerp(far,u).toArray()),to:world(...to.lerp(at,u).toArray()),fov:mix(feel.wide,44,u),open:feel.lens,bright:feel.bright*open}
  }
  // Whoever is bent down to the belly stands up when he says something, or one would see a flank and no face.
  const b=ease(s.bent)*(1-.72*ease(s.wide)*(1-s.low)),w=b*s.low,out=feel.back*(s.wide+s.more)*(1-.6*b)+feel.gives*ease(he.state.bliss)+.030*he.state.nudge
  return {from:world(a-mix(.24,.12,b),mix(mix(1.54,1.62,front),1.10-.20*s.low,b),flank*(.24+feel.arm+.12*b-.20*w+out)),to:world(a+mix(mix(.0,.06,front),0,b),mix(mix(1.26,1.47,front),.46-.26*s.low,b),flank*.12),fov:mix(feel.wide,54,b),open:feel.lens,bright:feel.bright*open}
 }
 // On a phone held upright there is only room for a hand's breadth of neck beside the brush. There one stands
 // farther back with a wider lens, and turns a little to his head, or one would brush a horse without a face.
 const tall=(aspect:number)=>clip((1.1-aspect)/.55),upright=(aspect:number,near:number,fov:number)=>{const n=nearness(near,fov,aspect),u=tall(aspect)*(1-s.low);return {near:n.near*mix(1,1.20,u),fov:mix(n.fov,Math.max(n.fov,70),u)}}
 // One does not put one's head into him: so far from the middle of him it stays.
 const inside=V(),back=new T.Matrix4(),keep=(p:T.Vector3)=>{inside.copy(p).applyMatrix4(back.copy(root).invert());const least=mix(.60,.44,ease(s.low));if(inside.z*flank<least&&inside.x>-1.2&&inside.x<.85){inside.z=flank*least;p.copy(inside).applyMatrix4(root)}}
 // Whoever goes round him has the open door at his shoulder there too: the light goes past his head with
 // you, or one would brush his other side in his own shade.
 let door:T.Vector3|undefined
 // So low a light runs along him, and with the shade of the ring there were rows of dots in it.
 // The door is as wide as a wagon: behind his head some of it still reaches your hands and his shoulder, from
 // the same side. So what lies in the shade has a form.
 const shade=set.sun.shadow,was={normal:shade.normalBias,bias:shade.bias,takes:shade.intensity};shade.normalBias=.021;shade.bias=-.0007;shade.intensity=.80
 function daylight(dt:number){
  const to=flank<0?0:1;if(s.round===to)return
  door??=set.sun.position.clone();s.round=to>s.round?Math.min(to,s.round+dt/1.7):Math.max(to,s.round-dt/1.7);const u=1-2*ease(s.round)
  held.copy(door).applyAxisAngle(up.set(0,1,0),-heading);held.z*=u;set.sun.position.copy(held.applyAxisAngle(up,heading));worklamp(set,-u);if(s.round===0)door=undefined
 }
 // Everything that happens in one sixtieth of a second.
 function tick(dt:number,h:Hand,width:number,height:number,still:boolean){
  s.time+=dt;stamp++;daylight(dt);if(s.rounds>0&&((s.rounds+=dt)>.62||!hand.left.group.visible&&!hand.right.group.visible))round_()
  floor.makeRotationY(heading).setPosition(place);stood.set(0,0,-flank*he.far*he.aside).applyMatrix4(floor);root.makeRotationY(heading).setPosition(stood)
  // Whoever is answered steps back a little, and sees him do it.
  const a_=he.state,says=Math.max(ease(he.state.bliss*1.4),he.state.come,ease(he.state.sore*1.3),he.state.gone,.75*ease(he.state.low*1.6),.6*he.state.melt,.9*he.state.well,.9*he.state.look,.22*he.state.ear);s.wide+=(says-s.wide)*(1-Math.exp(-dt*(still?0:says>s.wide?mix(2.6,3.4,s.behind)+1.8*ease(a_.sore*2):.6)))
  const below_=a_.x>5?0:ease((1.24-a_.y)/.16)*ease((.5-a_.x)/.4)*(a_.y>.86?1:0)
  // At his croup his face is far away and his tail is near: one steps back farther for both.
  {const x=now?.rest.x??(a_.x>5?0:a_.x);s.behind+=(ease((-.22-x)/.34)*(s.holding<0?1:0)-s.behind)*(1-Math.exp(-dt*2.4))}
  lens=head.see(dt,view(),{hand:s.turn>.05?spot:undefined,mind:s.turn*(s.holding>=0?.6:1),still,...(pose?{face:face.set(1.18,1.84,0).applyMatrix4(pose.face).applyMatrix4(pose.root),turns:clip(.5*he.state.sore+.6*s.cross+.35*he.state.bliss+.5*he.state.come+.34*he.state.well)*(1-ease(s.bent))}:{})})
  head.close(dt,lens,{hand:s.turn>.03?spot:undefined,by:s.holding>=0?0:s.turn*mix(.80,1,s.press),...upright(width/height,mix(mix(feel.near.eye,feel.far+.17*s.more+feel.under*below_+feel.behind*s.behind+feel.comes*ease(a_.come),s.wide),feel.near.leg,s.low),mix(mix(feel.near.fov,feel.wider,s.wide),feel.near.low,s.low)),quick:s.low,turns:mix(.20,.92,s.low*ease(s.bent)),still,keep})
  // His ears belong to what he says. If they are over the edge one looks up a little.
  if(pose&&s.holding<0){
   tip.set(1.15,2.19,flank*.095).applyMatrix4(pose.face).applyMatrix4(pose.root).sub(lens.from);held.subVectors(lens.to,lens.from);const far=Math.hypot(held.x,held.z),ahead=(tip.x*held.x+tip.z*held.z)/far,side=Math.abs(tip.x*held.z-tip.z*held.x)/far
   // From the ears down to his chin. If both do not find room, one goes back until they do.
   skin.copy(l.lips).applyMatrix4(pose.face).applyMatrix4(pose.root).sub(lens.from);skin.y-=feel.chin;const below=Math.min(0,Math.atan2(skin.y,Math.max(.15,(skin.x*held.x+skin.z*held.z)/far))-Math.atan2(held.y,far)+lens.fov*Math.PI/360*.86)*Math.min(1,says*2)
   const need=ahead>.15&&side/ahead<Math.tan(lens.fov*Math.PI/360)*width/height*1.45?Math.atan2(tip.y,ahead)-Math.atan2(held.y,far)-lens.fov*Math.PI/360*.87:0,down=ease(s.bent)*mix(mix(.3,1,s.low),s.low,ease(s.wide)),most=mix(.30,.46,ease(s.wide)),room=s.turn>.3?clip(((s.quiet>0?skin.copy(spot).project(set.camera).y:h.y+slip.y)+.92)/.26):1,over=side/Math.max(ahead,.1)<2?Math.max(need-most*room*(1-down),below<0?need-below:0):0,goal=below<0&&need>below?mix(need,below,.5+.3*a_.come):need+below
   s.tilt+=(clip(goal,mix(-.06,-.30,a_.come),most)*room*(1-down)-s.tilt)*(1-Math.exp(-dt*(still?.8:mix(3.4,8,Math.max(a_.come,Math.min(1,a_.sore*2))))));lens.to.y+=Math.tan(s.tilt)*far
   // And so does his mouth. A little to the side is enough, for the hand must stay where it is.
   tip.copy(l.lips).applyMatrix4(pose.face).applyMatrix4(pose.root).sub(lens.from);const deep=(tip.x*held.x+tip.z*held.z)/far,off=(tip.z*held.x-tip.x*held.z)/far,edge=Math.atan(Math.tan(lens.fov*Math.PI/360)*width/height)*.84,out=deep>.1?Math.atan2(off,deep):0
   const front=tall(width/height)*ease(((now?.rest.x??0)-.30)/.30),wants=clip(Math.abs(out)-edge*mix(1,.8,front),0,Math.max(mix(.20,.42,s.behind),.25*front))*Math.sign(out)*Math.max(s.wide,front)*(Math.sign(out)*(now?h.x+slip.x:0)<-.70?0:1);s.pan+=(wants-s.pan)*(1-Math.exp(-dt*(still?.6:1.2)));held.subVectors(lens.to,lens.from).applyAxisAngle(up.set(0,1,0),-s.pan);lens.to.copy(lens.from).add(held)
   // Where turning does not help, one goes back another step.
   const lost=Math.max(over,Math.abs(out)-edge-.12);s.more=clip(s.more+dt*(still?0:lost>.02&&says>.25?1.7*clip(lost*7+.3):lost<-.06||says<.05?-.30:0),0,1+mix(.8*ease(s.bent)*(1-s.low),-.4,below_))
  }
  const c=set.camera;c.position.copy(lens.from);c.fov=lens.fov;c.aspect=width/height;c.lookAt(lens.to);if(lens.roll)c.rotateZ(lens.roll);c.updateProjectionMatrix();c.updateMatrixWorld()
  // A hand that lies on him goes with his skin and not with the picture. When he leans, or when
  // one steps back to see him, it is still where it was, and a stroke starts from there. What
  // that puts between hand and pointer wears off as the pointer moves.
  {
   const moved=Math.hypot((h.x-px.x)*c.aspect,h.y-px.y)
   if(h.down&&px.on&&last&&he.state.gone===0&&s.holding<0){const p=skin.copy(body.carried(lain??last.rest)).applyMatrix4(l.root.matrix).add(gap).project(c);slip.set(p.x-px.x,p.y-px.y).multiplyScalar(Math.exp(-moved*.9)).clampLength(0,.95)}
   else slip.multiplyScalar(Math.exp(-moved*1.6))
  }
  ray.setFromCamera(new T.Vector2(clip(h.x+slip.x,-1,1),clip(h.y+slip.y,-1,1)),c);now=h.on&&he.state.gone<.12?body.hit(ray.ray,stamp):undefined
  // What the pointer itself is on. A brush lies a little beside it where he is round, and if that were taken
  // for the place of the pointer, the brush would creep on by as much in every picture.
  const bare=now
  // How fast the hand itself goes. That he moves under it is not a stroke.
  {const half=Math.tan(c.fov*Math.PI/360),v=now&&px.on?Math.hypot((h.x-px.x)*half*c.aspect,(h.y-px.y)*half)*now.far/dt:0;s.mine+=(v-s.mine)*Math.min(1,dt*14);px.still=Math.abs(h.x-px.x)+Math.abs(h.y-px.y)<2e-4;px.x=h.x;px.y=h.y;px.on=!!now}
  if(now&&(tool==='dandy'||tool==='body'||tool==='hand')&&now.region!=='legs')now=bed(now,p=>body.hit(beside.set(lens.from,aim.subVectors(p,lens.from).normalize()),stamp),c,...(tool==='hand'?[.040,.055] as const:[]))
  // The edge of the picture leads along the horse.
  if(h.on&&Math.abs(h.x)>.78&&s.holding<0)s.along=clip(s.along+flank*Math.sign(h.x)*dt*.9*(Math.abs(h.x)-.78)/.22,-.75,.86)
  // Down at the lower edge one bends the knees, at the upper edge one stands up.
  // Not while he answers, and afterwards only when the pointer moves again: nobody bends to the floor by himself.
  if(s.wide>.35)s.edge=false;else if(!px.still)s.edge=true
  // Down only as long as there is something of him under the hand: whoever went to the words at the lower edge stood before an
  // empty floor. And who has had nothing but floor for a while stands up again.
  s.empty=now||tool==='pick'||!h.on||s.bent<.05?0:s.empty+dt;if(s.empty>1.4&&s.goal<0){s.goal=0;s.empty=0}
  if(h.on&&Math.abs(h.y)>.74&&(h.y>0||now)&&s.holding<0&&s.edge)s.bent=clip(s.bent-Math.sign(h.y)*dt*1.3*(Math.abs(h.y)-.74)/.26)
  if(s.goal>=0){s.bent+=Math.sign(s.goal-s.bent)*Math.min(Math.abs(s.goal-s.bent),dt*1.3);if(s.bent===s.goal)s.goal=-1}
  // Whoever goes down a leg with his hand goes down with it.
  if(h.down&&s.goal<0&&s.holding<0&&last&&last.region==='legs'&&last.rest.y<.66&&s.bent<.9)s.bent=clip(s.bent+dt*.75*clip((.78-last.rest.y)/.3))
  // The eyes go down the leg with the hand.
  s.low+=((now?.region==='legs'?clip((.70-now.rest.y)/.5):0)-s.low)*Math.min(1,dt*1.8)
  s.press+=((h.down&&now?1:0)-s.press)*Math.min(1,dt*14)
  let ticklish=false
  if(now){
   spot.copy(now.at);normal.lerp(now.normal,Math.min(1,dt*13)).normalize()
   if(last&&h.down&&last.rest.distanceTo(now.rest)<.35){
    way.subVectors(now.at,last.at);const far=way.length(),v=far/dt;if(far>1e-4)now.along=way.dot(now.lay)/far;s.speed+=(v-s.speed)*Math.min(1,dt*9)
    if(tool==='pick'){if(s.holding>=0&&s.lifted>.9&&now.leg===s.holding&&now.rest.y<.2)scrape(far)}
    else if(tool==='hand'&&now.region==='legs'){
     const k=now.leg;if(way.y<0&&felt[k]>now.rest.y)felt[k]=now.rest.y;if(felt[k]<.22)tell('leg',k)
    }else if(far>.0006){
     // How the wood lies on him: as far round from the stroke on the standing body as it is here.
     const rested=skin.subVectors(now.rest,last.rest);{held.setFromMatrixColumn(hand.root.matrix,0).applyQuaternion(turned.setFromRotationMatrix(root).invert());gap_.copy(way).applyQuaternion(turned);const a=Math.atan2(held.y,held.x)-Math.atan2(gap_.y,gap_.x)+Math.atan2(rested.y,rested.x);wood.x=Math.cos(a);wood.y=Math.sin(a);hand.felt?.grain(wood.x,wood.y,tool==='hand'?.05:tool==='body'?.092:.100)}
     const lay=way.normalize().dot(now.lay),steps=Math.max(1,Math.ceil(far/.007));let out=0;s.runs+=far
     // Nobody sets a brush down as one sets down a stamp. In the first hand's breadth of a stroke it comes to press.
     const presses=mix(.12,1,ease(s.runs/.075))
     // As much comes off a metre at any frame rate, and less under a hasty hand.
     for(let i=1;i<=steps;i++)out+=coat.stroke(held.copy(last.rest).lerp(now.rest,i/steps),tool as 'dandy'|'body'|'hand',feel.firm[tool]*presses*Math.min(1,v/.12,2.6/v)*far/steps/feel.bite,lay,rested,wood,Math.atan2(held2.crossVectors(now.lay,way).dot(now.normal)*(lay<0?-1:1),Math.abs(lay)))
     count.all+=far;if(lay>-.1)count.with+=far
     if(now.region===m.tickle){ticklish=s.mine>.045&&(s.mine>feel.light||lay<-.3);if(ticklish)count.hard+=far;else count.soft+=far}
     else if(lay<-.35)s.cross=Math.min(1,s.cross+dt*1.1*(.5+m.lively))
     if(tool!=='hand'){s.load=Math.min(1,s.load+out*.0011);s.cloud=Math.min(1,s.cloud+out*.010);hand.soil(s.load);sweep.lerp(held.copy(way).multiplyScalar(Math.min(1.2,v)),.3)}
     if(out>.15&&r()<.75)air.puff(spot,normal,way.multiplyScalar(Math.min(1.2,v)),out*1.1,.35*s.cloud)
    }
   }else s.speed*=Math.exp(-dt*6)
  }else s.speed*=Math.exp(-dt*6)
  // At the end of a stroke the brush leaves him with a flick, and there the dust flies.
  if(s.cloud>.06&&(!h.down||!now||sweep.dot(held.copy(way))<0&&s.speed>.1||s.speed<.05)){air.puff(held.copy(spot).addScaledVector(normal,.03),normal,sweep,8+18*s.cloud,Math.min(1,.35+s.cloud));s.cloud=0}
  if(!h.down||!now)s.runs=0
  last=h.down?now:undefined;if(last&&(!px.still||!lain)){lain=(bare??last).rest.clone();gap.copy(body.carried(lain)).applyMatrix4(l.root.matrix).sub((bare??last).at).negate()}if(!last)lain=undefined
  if(h.down&&now&&tool!=='pick'){s.worked=now.region!=='face'&&now.region!=='poll'&&now.region!=='legs';if(s.worked)stays.at.copy(now.rest)}
  // What the horse makes of it.
  const a=he.state,strokes=now&&tool!=='pick'&&s.holding<0;he.step(dt,{on:!!strokes,down:h.down,x:now?.rest.x??a.x,y:now?.rest.y??a.y,region:now?.region,speed:s.mine,lay:now?.along??0})
  s.itch=clip(s.itch+(a.there>0&&a.bliss>.2?dt*Math.min(1,a.warm*1.6)/feel.itch:-dt/feel.cool));if(s.itch>.93&&!s.itched){s.itched=true;tell('itch',m.itch)}
  // A hand that comes back to him after a while is a surprise: the muscle under his skin pulls once where it lies, as for a fly, and the ear on
  // your side comes round to you. While one goes on he knows it, and does it rarely. Whoever wants less movement sees none of it.
  if(a.shiver>1.2&&now)hand.felt?.shiver(now.rest,1)
  else if(a.shiver&&now&&!still&&(s.time-s.done>2.4||r()<.06&&s.time-s.jerked>12)){s.jerks=.11;s.jerked=s.time;s.heeds=1.9}
  if(s.jerks>0){s.jerks-=dt;if(s.jerks<=0&&now)hand.felt?.shiver(now.rest,1,true)}
  s.heeds=Math.max(0,s.heeds-dt);if(h.down&&now)s.done=s.time
  if(ticklish&&now)hand.felt?.shiver(now.rest,.55+.45*a.sore)
  if(ticklish)tell('tickle',m.tickle);s.sore=a.sore
  if(s.cross>.6)tell('against');s.cross=Math.max(0,s.cross-dt*.35)
  const pleased=h.down&&tool!=='pick'&&!ticklish&&s.cross<.2&&s.speed>.04;s.calm=clip(s.calm+(pleased?dt*(.05+.10*m.ease):-dt*.03));s.stamp=a.foot
  // A firm hand rocks him, forward and back with every stroke.
  if(now?.along!==undefined&&last)way.subVectors(now.at,held.copy(last.at));s.rock+=((h.down&&now&&last?clip(s.mine/.9)*Math.sign(way.dot(held.set(1,0,0).transformDirection(root))):0)-s.rock)*Math.min(1,dt*5)
  if(tool==='pick'&&now?.leg!==undefined&&now.leg>=0&&h.down&&s.holding<0){
   // Only the feet on this side. For the others one goes round.
   const k=now.leg%2+(flank<0?0:2);if(feet[k]<1)s.holding=k
  }
  // With the pick one looks at a foot and not at the floor between them.
  if(tool==='pick'&&s.holding<0&&s.bent>.2&&Math.abs(h.x)<.78)s.along+=((s.along<-.05?-.64:.64)-s.along)*Math.min(1,dt*1.8)
  if(s.holding>=0)s.along+=((s.holding%2?.62:-.62)-s.along)*Math.min(1,dt*3)
  // Whoever takes something else or goes round puts the foot down first, clean or not.
  s.lifted=clip(s.lifted+(s.holding>=0&&feet[s.holding]<1&&!s.away?dt/feel.lift:-dt/.8));if(s.lifted===0){s.holding=-1;s.away=false}
  air.step(dt,s.time)
  // He has stepped out of the hand. Nobody holds it out in the air then, and nobody takes his hands off a horse
  // that has been startled: the one that worked goes up from there to his ribs and lies still, and he is
  // held at the shoulder with the other, until he is quiet. Then it goes back to where the pointer is.
  const left_=a.gone>=.12&&h.on&&s.holding<0;s.shy=s.shy?a.sore>.15||a.gone>0:a.sore>=.4||a.gone>0
  if(left_&&s.quiet===0){ribs.gap.copy(body.carried(ribs.from)).applyMatrix4(l.root.matrix).sub(spot).negate();const {x,y}=ribs.from;ribs.to.set(x>.6?x:clip(x+.05,-.55,.45),Math.max(y,1.15),flank*.26)}
  s.quiet=clip(s.quiet+(left_||s.quiet>0&&s.shy?dt/.60:-dt/.70));let lies=now
  if(s.quiet>0){
   if(now)held.copy(now.at);else held.copy(body.carried(ribs.from)).applyMatrix4(l.root.matrix).add(ribs.gap)
   held.lerp(skin.copy(body.carried(ribs.to)).applyMatrix4(l.root.matrix),ease(s.quiet));lies=body.hit(beside.set(lens.from,aim.subVectors(held,lens.from).normalize()),stamp);if(lies){spot.copy(lies.at);normal.lerp(lies.normal,Math.min(1,dt*9)).normalize()}
  }else if(now)ribs.from.copy(now.rest)
  // He sinks his head or turns it to you, and the pointer that has not moved is suddenly over his face or over the floor. Nobody
  // holds a brush before the eyes of a horse who looks at him: it waits on his coat where it worked last, until one goes on with it. Nor is it gone
  // from one picture to the next because the pointer went over the edge of him.
  {
   const talks=Math.max(a.well,a.look,a.come,a.bliss,.8*a.low)>(s.waits>0?.08:.22),waits=s.worked&&tool!=='pick'&&s.holding<0&&s.quiet===0&&a.gone===0&&(now?(talks||tool!=='hand'&&Math.hypot(h.x-s.offX,h.y-s.offY)<.16)&&!h.down&&(now.region==='face'||now.region==='poll'):talks||s.lone<(h.on?8:1.4))
   s.lone=now?0:s.lone+dt;if(h.down){s.offX=h.x;s.offY=h.y}if(s.waits===0)stays.from.copy(now?now.rest:stays.at)
   s.waits=s.quiet>0?0:clip(s.waits+(waits?dt/.45:-dt/.40));if(!s.worked)s.waits=0
   if(s.waits>0){
    held.copy(now&&!waits?now.at:skin.copy(body.carried(stays.from)).applyMatrix4(l.root.matrix)).lerp(skin.copy(body.carried(stays.at)).applyMatrix4(l.root.matrix),ease(s.waits))
    lies=body.hit(beside.set(lens.from,aim.subVectors(held,lens.from).normalize()),stamp);if(lies&&lies.region!=='face'&&lies.region!=='poll'){spot.copy(lies.at);normal.lerp(lies.normal,Math.min(1,dt*9)).normalize()}else lies=undefined
   }
  }
  // Whoever has the pick in his hand has it there wherever he points: beside the hoof it is before him in the air.
  const idle=tool==='pick'&&!lies&&a.gone<.12&&s.quiet===0
  if(idle){ray.setFromCamera(slipped.set(h.on?clip(h.x+slip.x,-.62,.72):.26,h.on?clip(h.y+slip.y,-.62,.55):-.34),c);const far=ray.ray.direction.y<-.05?Math.min(.62,(c.position.y-.06)/-ray.ray.direction.y):.62;held.copy(c.position).addScaledVector(ray.ray.direction,far);if(s.air)spot.lerp(held,1-Math.exp(-dt*16));else spot.copy(held);normal.lerp(held.copy(ray.ray.direction).negate(),1-Math.exp(-dt*9)).normalize()}
  s.air=idle
  s.turn+=((lies?1:0)-s.turn)*Math.min(1,dt*3);s.off=clip(s.off+(left_&&!lies||s.rounds>0?dt/.55:-dt/.65))
  const seen=(!!lies||s.press>.05||left_||idle)&&s.off<.995,calms=ease(s.quiet);hand.show(seen);if(seen){
   hand.lay(shoves[0].lengthSq()>1e-7?held.copy(spot).addScaledVector(shoves[0],.32):spot,tool==='pick'?lift.copy(lens.from).sub(spot).normalize().multiplyScalar(.5).addScaledVector(normal,.3).add(high).normalize():normal,Math.max(s.press*(1-calms),.44*calms)*(1-s.off),{dt,hit:lies,around:tool==='hand'?roundLeg(lies,s.press*(1-calms)):0,shove:shoves[0],away:s.off,quiet:true,lean:tool==='hand'?mix(.30*ease((1.24-(lies?.rest.y??9))/.16),.42,calms):0})
  }else hand.rest(dt)
  pose=l.pose(s.time,calm(dt,wish()));lipsOn(l,pose,he.lip());pushes(dt)
  // The other hand carries the foot.
  if(s.holding>=0&&s.lifted>.25){sole.multiplyMatrices(root,pose.soles[s.holding]);hand.hold(sole)}
  else{hand.hold();const under=lies?ease((1.32-lies.rest.y)/.22)*(lies.region==='legs'?0:1):0,wide=Math.max(under,calms);{const says=Math.max(a.well,a.look,a.bliss,.9*a.low);s.frees=says>(s.frees?.22:.50)}hand.second(lies&&s.holding<0&&!s.rounds?spot:undefined,p=>body.hit(beside.set(lens.from,aim.subVectors(p,lens.from).normalize()),stamp),{dt,aside:mix(.29,.40,wide),low:mix(.07,-.30,wide),cups:wide,calm:calms,carry:p=>body.carried(p).applyMatrix4(l.root.matrix),shove:shoves[1],head:a.come<.05&&!s.frees,...(s.frees&&pose?{free:face.set(1.16,1.70,0).applyMatrix4(pose.face).applyMatrix4(pose.root)}:{})})}
 }
 // The arm he can get at. That is mostly the one that lies on his shoulder: no horse reaches
 // his own ribs with his nose, and behind the withers he only looks round.
 const forearm=()=>{const o=hand.other,x=(p:T.Vector3)=>held.copy(p).applyMatrix4(back.copy(root).invert()).x;for(const [n,a] of [[1,hand.left],[0,hand.right]] as const)if(a.group.visible&&(n===0||o.on>.7&&!o.holds)&&x(way.lerpVectors(a.wrist,a.elbow,.62))>.50)return {n,a,shove:shoves[n]};return undefined}
 // His nose against your sleeve. The arm comes the last few fingers towards him, as everybody's does,
 // gives way by as much as he pushes, and comes back when he stops.
 function pushes(dt:number){
  const on=pose&&he.state.come>.2?forearm():undefined;s.nose=9
  // How far short of the sleeve he stops he learns while he is there, and goes on until he feels it.
  for(const [n,shove] of shoves.entries()){
   const most=held.set(0,0,0);if(pose&&on?.n===n){
    tip.copy(l.lips).add(way.set(-.035,.045,0)).applyMatrix4(pose.face).applyMatrix4(pose.root)
    const arm_=way.copy(on.a.elbow).addScaledVector(shove,-.72).sub(on.a.wrist),k=clip(skin.subVectors(tip,on.a.wrist).dot(arm_)/Math.max(1e-5,arm_.lengthSq()),.2,1.1);skin.copy(on.a.wrist).addScaledVector(arm_,k).sub(tip);const far=skin.length(),in_=feel.nose-far;s.nose=-in_;s.gap=toArm.copy(on.a.elbow).sub(on.a.wrist).multiplyScalar(k).add(on.a.wrist).distanceTo(tip)-feel.nose;s.at=k;toArm.copy(skin).divideScalar(Math.max(far,1e-3));if(far>1e-3)most.copy(toArm).multiplyScalar(clip(in_*1.25,-.21*ease(he.state.come*1.4-.4),.085)+.050*he.state.nudge)
   }
   shove.lerp(most,1-Math.exp(-dt*(most.lengthSq()>shove.lengthSq()?26:7)))
   // The wool lies loose on the arm: under his lips it goes in first, and it is the last to come back.
   const own=n?hand.left:hand.right;own.press(pose&&on?.n===n?tip:undefined,on?.n===n?clip((.030-s.nose)/.045)*(.010+.008*he.state.nudge):0)
  }
  s.lacks=on&&s.nose<1?clip(s.lacks+clip(s.nose-.006,-.06,.12)*dt*4*he.state.come,0,.21):s.lacks*Math.exp(-dt*3)
 }
 function scrape(far:number){
  const k=s.holding;feet[k]=Math.min(1,feet[k]+far/feel.pick);if(r()<.5)air.puff(spot,V(0,-1,0),V(0,-.6,0),1.1)
  if(feet[k]>=1)tell('foot',k)
 }
 function wish():Wish{
  const me=lens.from,a=he.state,hind=flank<0?0:2,bliss=ease(a.bliss*1.15)*(1-a.come),tight=ease(Math.max(a.sore,.6*a.flinch)*1.5),gone=he.aside,soft=ease(a.melt),much=mix(.50,1,he.heavy),well=a.well*much*(1-tight)*(1-a.come),wakes=a.look*(1-tight)
  // The farther back the place is, the farther he comes round to it. So his face is in the picture.
  const round=-flank*(.26+.75*ease((.30-(a.x>5?.5:a.x))/.85)),goes=(1-s.lifted)*(1-ease(s.lifted))
  // The nose goes to the hand, or to the arm behind it, and pushes.
  const by=forearm(),nose=tip.copy(by?by.a.wrist:spot).lerp(by?by.a.elbow:hand.right.elbow,by?.62:.52).addScaledVector(by?.shove??held.set(0,0,0),-.55).applyMatrix4(lift_.copy(root).invert()).add(by?held.set(feel.nose*.80,feel.nose*.62,0):held.set(.17-.11*a.nudge,.02+.03*a.nudge,0));// Farther back than this his neck would have to fold up.
  if(by)nose.addScaledVector(held.copy(toArm).transformDirection(lift_),s.lacks+.022*a.nudge);nose.x=clip(nose.x,by?.65:.30,1.0);nose.y=Math.max(by?1.24:1.36,nose.y);nose.z=flank*Math.max(.46,Math.min(by?.74:.62,nose.z*flank));nose.applyMatrix4(root)
  // The lid does not stand still where it hangs: it sinks, comes up a little and sinks again.
  const lids=Math.max(mix(.16,.62,he.heavy)*bliss,.30*a.low*(1-tight),.72*soft,.5*a.sigh,well*(.52+.05*Math.sin(s.time*1.1)+.04*Math.sin(s.time*.47)));mood.white=.55*tight*(1-.4*gone);mood.lid=.42*Math.max(bliss,.8*a.low,soft,well)*(1-tight);mood.rest[0]=Math.max(.8*a.low,soft,well)*(1-tight)*(1-bliss)
  // The ear on the far side falls out to the side, as a hand does that has gone to sleep. His weight goes over to the other foot, slowly.
  const ear=flat.set(1.16,2.04,-flank*2.4).applyMatrix4(pose?pose.face:lift_.identity()).applyMatrix4(root),over=well*(ease(.5+.75*Math.sin(s.time*.82))-.5)
  const heeds=ease(s.heeds/.5)*(1-bliss),hears=heeds>.02?heard.copy(spot).lerp(me,.75*heeds):spot,turns_=Math.max(a.ear*(1-.75*bliss)*(1-.8*well),.97*heeds)
  const swish=a.swish<0?0:Math.min(1,a.swish*5,(1.1-a.swish)*3)*(a.swish<1.1?1:0)
  return {place:stood,heading,
   // The ear on your side goes to the hand and stays there for a while. The eye is there
   // first, and the head comes only when something is wrong or when you have stopped.
   hark:flank<0?[hears,ear]:[ear,hears],harken:flank<0?[turns_,.95*well]:[.95*well,turns_],look:me,heed:clip(.50*tight*(1-.3*gone)+.30*ease(s.cross*1.5)+(.62+.3*ease((.2-a.x)/.4))*a.come+.25*gone+.44*wakes),eye:me,watch:Math.max(.9*a.eye*(1-bliss)*(1-well),a.come,.9*tight,wakes),
   level:clip(mix(.06,-.64,ease(Math.max(a.low*.96,.80*well)+.04))*(1-wakes)+.45*wakes-.12*bliss+.80*tight+.35*s.cross-.35*soft,-1,1),doze:clip(Math.max(.45*ease(a.low*1.1-.12),.70*well)*(1-tight)*(1-bliss)+.55*bliss+.6*soft-.5*a.come)*(1-wakes),pin:.90*ease((a.sore-.16)/.42)*(1-.6*gone),shut:lids*(1-a.come)*(1-wakes),open:.16*well*(1-bliss),
   stretch:bliss,round,lip:.85*bliss*(1-.55*(1-he.heavy)*a.come)+.16*a.come+.10*a.nudge+.18*a.low,chew:.55*he.chews,lean:flank*.3*bliss,flare:.45*tight+.25*bliss+.9*a.sigh+.4*a.come,blow:.8*a.sigh+.5*a.come,
   reach:nose.clone(),near:clip(by?.88*ease(a.come)+.12*Math.min(1,a.nudge*1.6):.66*ease(a.come)+.20*a.nudge)*(.25+.75*ease(((a.x>5?.4:a.x)+.15)/.4)),
   give:[goes*(flank*(feel.leans*mix(.62,1.55,he.heavy)*bliss*(1+mix(.35,.08,he.heavy)*Math.sin(s.time*5.2))+.026*s.press*(1-tight)+.030*a.nudge+.045*ease(a.come))-flank*(.030*tight+.020*a.flinch)*(1-gone)+.042*over),goes*(flank*(feel.rolls*bliss-.030*tight*(1-gone))+.030*over),goes*(.010*s.rock+.012*a.nudge)],
   step:a.gone>0?[0,1,2,3].map(k=>{const f=he.foot(k,flank);return [-flank*he.far*(f.at-gone),.055*f.up,.50*f.up] as const}):undefined,
   bend:[-.05*a.sigh+bliss*(mix(.27,-.17,he.heavy)+mix(.05,.015,he.heavy)*Math.sin(s.time*6.9)),-flank*.10*soft-flank*.055*s.press*(1-tight)*ease(((a.x>5?0:a.x)-.30)/.35)*(tool==='pick'?0:1)+flank*.16*tight*(1-gone)+flank*bliss*mix(.10,.0,he.heavy)*Math.sin(s.time*3.1),-flank*(.12*soft-bliss*(mix(.05,.015,he.heavy)*Math.sin(s.time*8.3)-.16*he.heavy)),.10*tight-.10*a.sigh+.10*a.nudge+bliss*mix(.16,-.26,he.heavy)+.10*well],
   ...(swish?{wag:[.62*swish*Math.sin(a.swish*8.8)*-flank,.16*swish] as [number,number]}:{}),
   stamp:[hind,s.stamp>0?1.6*ease(Math.min((1-s.stamp)*4,s.stamp*2.6)):0],held:s.holding>=0?[s.holding,ease(s.lifted)]:undefined
  }
 }
 // A hoof is picked out with the right hand on either side.
 const hands=()=>hand.change(flank>0&&tool!=='pick'?-1:1)
 const round_=()=>{flank=flank<0?1:-1;s.rounds=0;s.worked=false;s.away=s.holding>=0;s.goal=tool==='pick'?1:0;hands()}
 function share(){const out:Partial<Record<Region,number>>={};for(const k of regions){const p=body.samples[k];if(p?.length)out[k]=p.filter(q=>coat.dust(q)<feel.clean).length/p.length}return out}
 return {
  coat,hand,take(t:Tool){
   // From the feet one stands up again, or the eye would stay down at the floor with a brush in the hand.
   if(t==='pick')s.goal=1;else{if(tool==='pick')s.goal=0;s.away=s.holding>=0}
   tool=t;hand.take(t);hands()
  },
  // Round to the other side, the way one goes: past the head.
  // Both hands come off him first, and one goes when they are out of the picture.
  cross(){if(s.rounds>0)return;if(hand.left.group.visible||hand.right.group.visible)s.rounds=1e-3;else round_()},
  get state(){return {...s,slip,...{answer:he.state,itchAt:he.itch,tickleAt:he.tickle},tool,region:now?.region,feet:[...feet]}},
  step(dt:number,h:Hand,width:number,height:number,still?:boolean){ticks(dt,h,(d,at)=>tick(d,at,width,height,still??steady()));if(pose)set.ground(l,pose)},
  draw(width:number,height:number,cut=false){set.draw(lens,width,height,cut)},
  get lens(){return lens},get last(){return now},
  lips(){return pose?l.lips.clone().applyMatrix4(pose.face).applyMatrix4(pose.root):V()},
  // His head as it is held now, from the standing body into the barn.
  face(){return pose?new T.Matrix4().multiplyMatrices(pose.root,pose.face):new T.Matrix4()},
  // Where a point of the standing body is in the picture now.
  screen(p:T.Vector3){const q=body.carried(p).applyMatrix4(root).project(set.camera);return [q.x,q.y] as const},
  share,
  // Has anything been done at all?
  get begun(){return count.all>.05||feet.some(f=>f>0)||felt.some(y=>y<.6)},
  deed():Groomed{
   return {did:'groom',clean:share(),lay:count.all?count.with/count.all:1,gentle:count.soft+count.hard?count.soft/(count.soft+count.hard):1,itched:s.itched,feet:feet.map(f=>f>=1) as Groomed['feet'],felt:felt.filter(y=>y<.22).length>=2,seconds:Math.round(s.time)}
  },
  dispose(){shade.normalBias=was.normal;shade.bias=was.bias;shade.intensity=was.takes;delete l.root.userData.way;lipsOff(l);hand.dispose();air.dispose();coat.dispose();unshoe()}
 }
}
