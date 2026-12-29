// The people of the show who are in the lane behind the gate when somebody rides in. They have been here since six and
// have other things to do: a groom of another stable comes from the boxes with a head collar over her shoulder, the boy who
// will carry the tray later has a folding chair under his arm, and the president stands in the middle of it with a telephone at
// his ear. They hear the hoofs, look round and make room, each at a moment of their own and in a way of their own.
// She lets him pass, looks up and nods to him: that is the first time today that somebody has noticed him.
//
// In the other rings it is the same people in other clothes, with other things in their hands, at other places of the lane, and where
// it rains out of doors they have their hoods up and he has an umbrella.
//
// All of it is a function of the ride at its tick, as in cast-lane.ts: down the lane the horse goes at an even trot, so the
// second at which it passes a place is known when it comes into the picture. Bodies out of public/crowd/givers.bin.
import * as T from 'three'
import type {Course} from '../../content/courses'
import {entryOf} from '../arena/entry'
import {onVenue} from '../venue/parts'
import {packOf} from './cast-body'
import {word} from './cast-lane'
import {Joy,Warm,Worry,talks} from './cast-say'
import {clip,ease,near,path,rig,steps,swell,toward,tread,type Doing,type Hold,type Look,type Path,type Person,type Place,type Rig,type Steps,type Turn} from './cast-rig'
import {fetchThree,spectators,type Spot} from './cast-rail'
import {board,bucket,cap,cup,director,foldingChair,hood,ladder,list,plank,telephone,umbrella,type Thing} from './cast-things'
import {showerOf} from './crowd-rain'
import {fetchGivers} from './givers'

const {PI,sin,cos,max,hypot,abs}=Math,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
export const crew=['groom','steward','president'] as const
type Who=typeof crew[number]
const people:Record<Who,Person>={
 groom:{who:'groom',ball:.128,wide:.072,apart:.10,beat:.53,slack:.004},
 steward:{who:'steward',ball:.146,wide:.085,apart:.10,beat:.12,slack:.003},
 president:{who:'president',ball:.142,wide:.105,belly:.055,apart:.135,beat:.77,slack:.006}}
// The places where the lane has been measured (tests/people/cast-passers.test.ts builds each of them and looks what stands there), by number of the stop.
// Where along the lane each of them is met and on which side they make room, -1 the left of whoever rides in, what he carries under
// his arm, what is in the hand of the president and in hers, the colours of what they wear, and where the family stands at the rail.
type Meets=readonly [x:number,side:1|-1]
export type Ring={/* metres of the way in behind the gate, where it is a short one */long?:number,groom?:Meets,steward?:Meets,president?:Meets,under:()=>Thing,hand:'phone'|'list'|'cup',bucket?:number,open?:boolean,rail?:Spot,
 wears:Record<Who,readonly (readonly [from:number,to:number])[]>,dye?:readonly (readonly [number,number,number])[],rain:readonly [hers:number,his:number,umbrella:number]}
// The colours in which they were painted.
const jumper=0x2a4258,breeches=0x72675a,blazer=0x14412f,chinos=0x8d806a,suit=0x23262e
export const rings:Record<number,Ring>={
 // Paris
 5:{groom:[-24.2,-1],steward:[-13.2,1],president:[-8.9,-1],under:foldingChair,hand:'phone',rail:{x:-5.4,z:-3.74},wears:{groom:[],steward:[],president:[]},rain:[0,0,0]},
 // Aachen: the way along the judges' tower, with a wall on the left and open ground on the right, where all of them make room.
 1:{groom:[-23.2,1],steward:[-14.4,1],president:[-9.6,1],under:plank,hand:'list',bucket:0x1d4f91,open:true,rail:{x:-20.4,z:-2.71,tight:true,own:.48},wears:{groom:[[jumper,0x70222c],[breeches,0x55585c]],steward:[[blazer,0x1d2b4c],[chinos,0x8f8f8c]],president:[[suit,0x4a4034]]},dye:[[.20,.035,.040],[.050,.075,.045],[.055,.150,.300]],rain:[0x2f4a63,0x37402f,0x1d2f28]},
 // Calgary
 2:{groom:[-22.9,1],steward:[-15.0,-1],president:[-10.9,1],under:ladder,hand:'list',bucket:0x9a2a20,open:true,rail:{x:-19.8,z:-2.90,tight:true,own:.48},wears:{groom:[[jumper,0xa8742a],[breeches,0x35445a]],steward:[[blazer,0x5b3f2a],[chinos,0x3c4b60]],president:[[suit,0x474d3f]]},dye:[[.36,.17,.045],[.045,.060,.115],[.33,.060,.045]],rain:[0x8a6a1e,0x2b2f36,0x5a1d1f]},
 // Rome
 4:{groom:[-24.0,1],steward:[-9.4,1],president:[-14.6,-1],under:()=>foldingChair(0x3a3430,0xa85a3a),hand:'phone',open:true,rail:{x:-12.6,z:-4.05,own:.48},wears:{groom:[[jumper,0x66734f],[breeches,0xa59a84]],steward:[[blazer,0x566b80],[chinos,0xb0a48c]],president:[[suit,0x8c7d61]]},dye:[[.42,.36,.26],[.100,.140,.190],[.36,.080,.050]],rain:[0x4d5c43,0x22314a,0x20242c]},
 // Geneva: the way in from the warm-up is a black passage of fifteen metres. Nobody carries a chair through it,
 // and the family sits in the stand: there is no rail to lean on.
 8:{long:20,groom:[-10.6,-1],president:[-6.6,1],under:board,hand:'cup',wears:{groom:[[jumper,0x8e2a26],[breeches,0x33363c]],steward:[[blazer,0x4c1a26],[chinos,0x4b4e55]],president:[[suit,0x5a5d63]]},dye:[[.060,.055,.060],[.34,.27,.17],[.045,.180,.120]],rain:[0,0,0]},
 // New York
 21:{groom:[-22.8,-1],steward:[-15.6,1],president:[-10.2,-1],under:()=>director(),hand:'cup',bucket:0x26282b,open:true,rail:{x:-10.8,z:-3.92,own:.48},wears:{groom:[[jumper,0x767a80],[breeches,0x34465e]],steward:[[blazer,0x9c7a4e],[chinos,0x252d3d]],president:[[suit,0x25365a]]},dye:[[.055,.095,.200],[.29,.045,.050],[.40,.38,.33]],rain:[0x3a4b5c,0x2c3a31,0x16181c]}}
// The hall in Bercy has the people of Paris. Its way in is a passage of nineteen metres between black curtains: no rail to lean
// on, and no room for a man with a chair under his arm.
rings[32]={...rings[5],long:19,groom:[-14.6,1],steward:undefined,rail:undefined}
export const sites=Object.keys(rings).map(Number)
// Behind the rail on the left, where it bends to the gate.
export const railing=rings[5].rail!

// ---- When and where ----------------------------------------------------------------------
// In the frame of the lane: X into the ring from its end, Z to the right of whoever rides in. `from` is where the middle of the
// horse is at second 0 and `pace` how fast it goes, `hers` where the trainer stands on the left.
export type Comes={from:number,pace:number,hers:number}
export type Passer={who:Who,x:number,s:number,by:number,way:Path,feet:Steps}
export function passersOf({from,pace,hers}:Comes,ring:Ring=rings[5]):Passer[]{
 // On her side of the lane nobody stands nearer than a metre and a half to her.
 const off=(x:number,side:number)=>side>0||abs(x-hers)>1.5?x:hers+(x<hers?-1.5:1.5),at=(x:number)=>(x-from)/pace
 const stop=(t:number,x:number,z:number,turn:number,more:object={})=>({at:t,x,z,turn,...more})
 // `s` is 1 where they stand on the side on which they were drawn: she and he on the left, the steward on the right.
 const plan:Record<Who,[number,(by:number,x:number,s:number)=>Path]>={
  // She comes towards them along the wall and sees them first. She stands still with her back to the cloth until he has gone by.
  groom:[.50,(by,x,s)=>path([stop(by-3.2,x+3.1,-1.27*s,PI),{...stop(by-1.0,x,-2.10*s,toward(-.55,s)),go:by+.15,soft:.5},{...stop(by+1.0,x,-2.10*s,toward(.62,s)),soft:.4}])],
  // He crosses with the chair, stops in the middle, sees what comes and is quick about the rest of it.
  steward:[.42,(by,x,s)=>path([{...stop(by-6.0,x-.9,-.35*s,toward(.3,s)),go:by-6.0},{...stop(by-4.3,x-.25,.42*s,toward(.45,s)),go:by-2.85,soft:.4},{...stop(by-1.45,x+.35,2.10*s,toward(-.75,-s)),go:by+.35,soft:.35},{...stop(by+1.25,x+.35,2.10*s,toward(.8,-s)),soft:.4}])],
  // He has his back to it and goes on talking until it is quite near.
  president:[.41,(by,x,s)=>path([{...stop(by-7.0,x-.5,.62*s,toward(1,.25*s)),go:by-6.2},{...stop(by-4.9,x,.45*s,toward(1,-.15*s)),go:by-3.15,soft:.5},{...stop(by-.95,x+.15,-2.08*s,toward(-.60,s)),go:by+.40,soft:.40},{...stop(by+1.4,x+.15,-2.08*s,toward(.75,s)),soft:.45}])]}
 return crew.flatMap((who,k)=>{const spot=ring[who];if(!spot)return [];const [x0,side]=spot,x=off(x0,side),by=at(x);if(by<-1.2)return [];const s=who==='steward'?side:-side,way=plan[who][1](by,x,s);return [{who,x,s,by,way,feet:steps(way,by-8,by+7,plan[who][0],people[who].wide,k%2)}]})
}

// ---- Them --------------------------------------------------------------------------------
const ready=()=>crew.every(w=>packOf(w))
export function passers(world:T.Object3D,course:Course,low:boolean){
 const ring=rings[course.circuit?.site??5]??rings[5],w0=ring.open?showerOf(course):undefined,wet=!!w0&&w0.from<0,gate=entryOf(course),lane:Place={x:gate,z:60,turn:PI/2},figures=new Map<Who,{me:Rig,shade:ReturnType<typeof tread>}>(),chair=ring.under(),phone=ring.hand==='phone'?telephone():ring.hand==='cup'?cup():list(),pail=ring.bucket===undefined?undefined:bucket(ring.bucket),brolly=wet?umbrella(ring.rain[2]):undefined,hoods:Partial<Record<Who,ReturnType<typeof hood>>>=wet?{groom:hood(ring.wears.groom.find(q=>q[0]===jumper)?.[1]??ring.rain[0]),steward:cap(ring.rain[1])}:{},rail=spectators(world,low,ring.dye,wet)
 const things=[chair,phone,pail,brolly,...Object.values(hoods)].filter(q=>!!q);for(const q of things)world.add(q.mesh)
 let plan:{of:number,at:Comes,list:Passer[]}|undefined,was=0,here=false
 const rest=()=>{for(const f of figures.values()){f.me.show(false);f.shade.show(false)}for(const q of things)q.mesh.visible=false;rail.rest()}
 const get=(who:Who)=>{let f=figures.get(who);if(!f){f={me:rig(world,people[who],low),shade:tread(world)};f.me.wears(ring.wears[who]);figures.set(who,f)}return f}
 const M=new T.Matrix4(),F=new T.Matrix4().makeRotationY(lane.turn).setPosition(lane.x,0,lane.z);rest()
 // On the horse, in the frame of the lane: `x` ahead of the rider, `y` up.
 const on=(s:Float32Array,x:number,y:number,z=0)=>{const a=s[3],wx=s[1]+sin(a)*x+cos(a)*z,wz=-s[2]-cos(a)*x+sin(a)*z;return V(60-wz,y,wx-gate)}
 const doing=(p:Passer,t:number,s:Float32Array):Doing=>{
  const {by}=p,face=()=>on(s,.05,2.42),head=()=>on(s,1.25,1.85),along:(x:number,y?:number,z?:number)=>()=>T.Vector3=(x,y=1.5,z=0)=>()=>V(p.x+x,y,z)
  if(p.who==='groom'){
   // The free hand at the rope, so that it does not swing.
   const rope=(_t:number,me:Rig):Hold=>({at:me.chest(.155,1.12,-.105),to:V(.10,.85,.55),palm:V(-1,.05,.1),reach:.085,off:.026,curl:.70,thumb:.7,out:V(-.5,-1,-.5)}),nod=swell(t-by-.18,.75,.24,.36),glad=ease((t-by+1.1)/.7)
   const looks:Look[]=[[-30,.5,along(-9,1.4,-1.2*p.s)],[by-2.7,.4,head],[by-.75,.4,face]]
   return {path:p.way,steps:p.feet,left:[[-30,1,rope]],looks,chin:.02,nod:-.24*nod,lean:.01-.03*swell(t-by+1.0,1.6,.5,.7),face:f=>{f[Warm]=.30+.60*glad;f[Joy]=.62*glad;talks(f,t,by+.30,.55,2)}}
  }
  if(p.who==='steward'){
   // Under the left arm, and with both hands when it has to be quick.
   const under=(_t:number,me:Rig):Hold=>({at:me.chest(.070,.902,-.266),to:V(.95,-.10,.12),palm:V(.05,.92,.45),reach:.07,off:.018,curl:.55,thumb:.4,out:V(-1,-.25,-.55)})
   const holds=(_t:number,me:Rig):Hold=>({at:me.chest(.315,1.07,-.150),to:V(.25,-.30,-1),palm:V(-1,-.1,-.2),reach:.08,off:.020,curl:.60,thumb:.6,out:V(-.4,-1,.6)}),hurry=swell(t-by+2.9,2.6,.3,.7)
   const looks:Look[]=[[-30,.5,()=>V(p.x+1.2,1.2,6*p.s)],[by-3.25,.30,head],[by-2.45,.35,()=>V(p.x+.6,1.0,4*p.s)],[by-1.30,.35,head],[by-.35,.40,face]],right:Turn[]=[[-30,1,()=>undefined],[by-3.05,.45,holds],[by+1.2,.8,()=>undefined]]
   return {path:p.way,steps:p.feet,left:[[-30,1,under]],right,looks,lean:.02+.04*hurry,side:.012,arms:.8,nod:-.10*swell(t-by-.15,.6,.2,.3),face:f=>{f[Worry]=.75*swell(t-by+3.2,3.3,.25,.8);f[Warm]=.55*ease((t-by-.05)/.6)}}
  }
  // Or the order of starting, held where he can read it without his glasses, or a cup of coffee that must not be spilled.
  const reads=()=>{const q=p.way(t);return V(q.x+.52*cos(q.turn),1.12,q.z-.52*sin(q.turn))}
  const page=(_t:number,me:Rig):Hold=>({at:me.chest(.335,1.165,-.105),to:V(.42,.22,.88),palm:V(-.62,.70,.12),reach:.08,curl:.30,thumb:.45,out:V(-.35,-1,-.45)})
  const cups=(_t:number,me:Rig):Hold=>({at:me.chest(.315,1.12+.006*sin(t*1.7),-.135),to:V(.74,.10,.62),palm:V(-.62,0,.78),reach:.08,curl:.48,thumb:.62,out:V(-.35,-1,-.45)})
  const shelter=(_t:number,me:Rig):Hold=>({at:me.chest(.235,1.185,.165),to:V(.80,.10,-.58),palm:V(-.56,.02,-.80),reach:.06,curl:.86,thumb:.8,out:V(-.35,-1,.45)})
  // The telephone at the left ear, the other hand up: yes, yes, pardon, I am gone.
  const ear=(_t:number,me:Rig):Hold=>({at:me.skull(.012,.030,-.098),to:me.skullward(-.34,.93,.06),palm:me.skullward(-.05,-.06,1),reach:.085,off:.012,curl:.34,thumb:.5,out:V(.35,-1,-.55)})
  const pardon=(t_:number,me:Rig):Hold=>({at:me.chest(.34,1.24+.012*sin(t_*5),.25),to:V(.34,.93,.10),palm:V(.92,-.30,-.15),reach:.09,curl:.14,thumb:.1,out:V(-.5,-1,.5)})
  const tells=(t_:number,me:Rig):Hold=>({at:me.chest(.32,1.05+.03*sin(t_*2.7),.20),to:V(.85,.20,-.30),palm:V(-.1,.60,-.80),reach:.09,curl:.28,thumb:.1,out:V(-.5,-1,.45)})
  const looks:Look[]=[[-30,.6,ring.hand==='list'?reads:()=>V(p.x+7,.9,1.6*p.s)],[by-5.0,.7,ring.hand==='list'?reads:()=>V(p.x+5,.7,-.6*p.s)],[by-3.40,.35,head],[by-2.6,.35,()=>V(p.x+.3,1.2,-5*p.s)],[by-.95,.40,face],[by+1.15,.6,()=>V(p.x+6,1.4,.6*p.s)]],start=swell(t-by+3.5,1.0,.12,.6)
  return {path:p.way,steps:p.feet,left:ring.hand==='phone'?[[-30,1,ear]]:ring.hand==='cup'?[[-30,1,cups]]:[[-30,1,page],[by-2.9,.7,()=>undefined]],right:brolly?[[-30,1,shelter]]:[[-30,1,ring.hand==='phone'?tells:()=>undefined],[by-1.25,.55,pardon],[by+.75,.8,()=>undefined]],looks,arms:.6,lean:-.02+.05*swell(t-by+3.2,2.0,.4,.6),nod:-.15*swell(t-by-.05,.8,.25,.4),chin:.05*start,
   face:f=>{f[Worry]=.45*start;f[Warm]=.25+.55*swell(t-by+.7,2.2,.5,.9);f[Joy]=.35*swell(t-by+.4,1.6,.4,.7);if(ring.hand==='phone')talks(f,t,by-6.6,3.0,3);talks(f,t,by-2.4,.8,1);if(ring.hand==='phone')talks(f,t,by+1.3,2.4,2)}}
 }
 return {
  update(s:Float32Array,eye?:T.Vector3){
   const tick=s[0],gap=tick-was;was=tick
   const inside=s[2]+60
   if(!(s[29]!==1&&inside<-5&&abs(s[1]-gate)<2.6&&abs(near(s[3]))<.5||plan&&s[29]!==1&&gap>=0&&gap<240&&tick-plan.of<1500&&s[2]<-30)){plan=undefined;return rest()}
   if(!plan||gap<0||gap>240){
    const pace=clip(s[4],2.4,4.2);if(inside>-5||pace<2.5){plan=undefined;return rest()}
    // Where the trainer waits (wayIn in cast-lane.ts).
    const says=word.at===undefined?undefined:word.at+.75*(word.long??1.25),at:Comes={from:inside,pace,hers:says===undefined?-4.4:clip(inside+pace*says,inside+3,-4.4)};plan={of:tick,at,list:passersOf(at,ring)}
   }
   // Whoever is not there by the time one looks down the lane does not come any more.
   const t=(tick-plan.of)/120;here=t<.05?ready():here||t<2&&ready();if(!here)return rest()
   if(ring.rail)rail.pose(t,(ring.rail.x-plan.at.from)/plan.at.pace,ring.rail,lane,on(s,.05,2.42),on(s,1.25,1.85),eye)
   for(const who of crew){
    const p=plan.list.find(q=>q.who===who);if(!p){const f=figures.get(who);f?.me.show(false);f?.shade.show(false);if(who==='steward')chair.mesh.visible=false;if(who==='president'){phone.mesh.visible=false;if(brolly)brolly.mesh.visible=false}if(who==='groom'&&pail)pail.mesh.visible=false;const h=hoods[who];if(h)h.mesh.visible=false;continue}
    const {me,shade}=get(who),d=doing(p,t,s),q=p.way(t);me.pose(t,d,lane,eye?hypot(eye.x-lane.x-q.z,eye.z-lane.z+q.x):4);me.show(true);shade.show(true);shade.set(me.feet,lane,people[who].ball)
    if(who==='steward'){
     // The chair lies against his ribs, its back ahead and a little up.
     const c=M.makeRotationZ(.16+.05*sin(t*7)*clip(hypot(p.way(t+.1).x-p.way(t-.1).x,p.way(t+.1).z-p.way(t-.1).z)/.3));c.setPosition(me.chest(.05,1.107,-.262));M.premultiply(new T.Matrix4().makeRotationY(q.turn).setPosition(q.x,0,q.z)).premultiply(F).decompose(chair.mesh.position,chair.mesh.quaternion,chair.mesh.scale);chair.mesh.visible=true
    }
    if(who==='president'){
     const into=(q:Thing,m:T.Matrix4)=>{m.premultiply(F).decompose(q.mesh.position,q.mesh.quaternion,q.mesh.scale);q.mesh.visible=true}
     into(phone,ring.hand==='phone'?me.held(0,.092,.013):me.held(0,0,0));if(brolly)into(brolly,me.held(1,.078,.030))
    }
    // The bucket hangs from her fingers, whatever the hand does.
    if(who==='groom'&&pail){const at=V().setFromMatrixPosition(me.held(1,.085,.022)),o=V(0,0,.035).applyAxisAngle(V(0,1,0),q.turn);M.makeRotationY(q.turn+.5).setPosition(at.x+o.x,at.y,at.z+o.z).premultiply(F).decompose(pail.mesh.position,pail.mesh.quaternion,pail.mesh.scale);pail.mesh.visible=true}
    hoods[who]?.put(me,1,new T.Matrix4().makeRotationY(q.turn).setPosition(q.x,0,q.z).premultiply(F))
   }
  },
  get now(){return plan},figures,rail,
  dispose(){rest();for(const f of figures.values()){f.me.drop();f.shade.drop()}figures.clear();rail.dispose();for(const q of things)q.drop()}
 }
}
onVenue('people in the lane',({scene,course,low})=>{
 if(!course.circuit||course.land||!sites.includes(course.circuit.site)||course.mode!==0&&course.mode!==3)return
 let p:ReturnType<typeof passers>|undefined
 // The bodies come for the great classes, while the page before the ride is open. Otherwise with the first look down the lane.
 if(typeof document!=='undefined')void import('../show/entrance').then(m=>{if(m.walksOut()){void fetchGivers();void fetchThree()}},()=>{})
 return {update(s){if(!p){if(s[2]>-65)return;void fetchGivers();void fetchThree();p=passers(scene,course,low)}p.update(s)},dispose(){p?.dispose()}}
})
