// The people of the show who are in the lane behind the gate when somebody rides in. They have been here since six and
// have other things to do: a groom of another stable comes from the boxes with a head collar over her shoulder, the boy who
// will carry the tray later has a folding chair under his arm, and the president stands in the middle of it with a telephone at
// his ear. They hear the hoofs, look round and make room, each at a moment of their own and in a way of their own.
// She lets him pass, looks up and nods to him: that is the first time today that somebody has noticed him.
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
import {fetchThree,spectators} from './cast-rail'
import {fetchGivers} from './givers'

const {PI,sin,cos,max,hypot,abs}=Math,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
export const crew=['groom','steward','president'] as const
type Who=typeof crew[number]
const people:Record<Who,Person>={
 groom:{who:'groom',ball:.128,wide:.072,apart:.10,beat:.53,slack:.004},
 steward:{who:'steward',ball:.146,wide:.085,apart:.10,beat:.12,slack:.003},
 president:{who:'president',ball:.142,wide:.105,belly:.055,apart:.135,beat:.77,slack:.006}}
// The places where the lane has been measured, by number of the stop: Paris.
export const sites=[5]
// Behind the rail on the left, where it bends to the gate.
export const railing={x:-5.4,z:-3.74}

// ---- When and where ----------------------------------------------------------------------
// In the frame of the lane: X into the ring from its end, Z to the right of whoever rides in. `from` is where the middle of the
// horse is at second 0 and `pace` how fast it goes, `hers` where the trainer stands on the left.
export type Comes={from:number,pace:number,hers:number}
export type Passer={who:Who,x:number,by:number,way:Path,feet:Steps}
export function passersOf({from,pace,hers}:Comes):Passer[]{
 // On her side of the lane nobody stands nearer than a metre and a half to her.
 const off=(x:number)=>abs(x-hers)>1.5?x:hers+(x<hers?-1.5:1.5),at=(x:number)=>(x-from)/pace
 const stop=(t:number,x:number,z:number,turn:number,more:object={})=>({at:t,x,z,turn,...more})
 const plan:[Who,number,number,(by:number,x:number)=>Path][]=[
  // She comes towards them along the wall and sees them first. She stands still with her back to the cloth until he has gone by.
  ['groom',off(-24.2),.50,(by,x)=>path([stop(by-3.2,x+3.1,-1.75,PI),{...stop(by-1.0,x,-2.18,toward(-.55,1)),go:by+.15,soft:.5},{...stop(by+1.0,x,-2.18,toward(.62,1)),soft:.4}])],
  // He crosses with the chair, stops in the middle, sees what comes and is quick about the rest of it.
  ['steward',-13.2,.42,(by,x)=>path([{...stop(by-6.0,x-.9,-.35,toward(.3,1)),go:by-6.0},{...stop(by-4.3,x-.25,.42,toward(.45,1)),go:by-2.85,soft:.4},{...stop(by-1.45,x+.35,2.22,toward(-.75,-1)),go:by+.35,soft:.35},{...stop(by+1.25,x+.35,2.22,toward(.8,-1)),soft:.4}])],
  // He has his back to it and goes on talking until it is quite near.
  ['president',off(-8.9),.41,(by,x)=>path([{...stop(by-7.0,x-.5,.62,toward(1,.25)),go:by-6.2},{...stop(by-4.9,x,.45,toward(1,-.15)),go:by-3.15,soft:.5},{...stop(by-.95,x+.15,-2.12,toward(-.60,1)),go:by+.40,soft:.40},{...stop(by+1.4,x+.15,-2.12,toward(.75,1)),soft:.45}])]
 ]
 return plan.flatMap(([who,x,pace_,make],k)=>{const by=at(x);if(by<-1.2)return [];const way=make(by,x);return [{who,x,by,way,feet:steps(way,by-8,by+7,pace_,people[who].wide,k%2)}]})
}

// ---- Them --------------------------------------------------------------------------------
const ready=()=>crew.every(w=>packOf(w))
export function passers(world:T.Object3D,course:Course,low:boolean){
 const gate=entryOf(course),lane:Place={x:gate,z:60,turn:PI/2},figures=new Map<Who,{me:Rig,shade:ReturnType<typeof tread>}>(),chair=foldingChair(),phone=telephone(),rail=spectators(world,low);world.add(chair.mesh,phone.mesh)
 let plan:{of:number,at:Comes,list:Passer[]}|undefined,was=0,here=false
 const rest=()=>{for(const f of figures.values()){f.me.show(false);f.shade.show(false)}chair.mesh.visible=phone.mesh.visible=false;rail.rest()}
 const get=(who:Who)=>{let f=figures.get(who);if(!f){f={me:rig(world,people[who],low),shade:tread(world)};figures.set(who,f)}return f}
 const M=new T.Matrix4(),F=new T.Matrix4().makeRotationY(lane.turn).setPosition(lane.x,0,lane.z);rest()
 // On the horse, in the frame of the lane: `x` ahead of the rider, `y` up.
 const on=(s:Float32Array,x:number,y:number,z=0)=>{const a=s[3],wx=s[1]+sin(a)*x+cos(a)*z,wz=-s[2]-cos(a)*x+sin(a)*z;return V(60-wz,y,wx-gate)}
 const doing=(p:Passer,t:number,s:Float32Array):Doing=>{
  const {by}=p,face=()=>on(s,.05,2.42),head=()=>on(s,1.25,1.85),along:(x:number,y?:number,z?:number)=>()=>T.Vector3=(x,y=1.5,z=0)=>()=>V(p.x+x,y,z)
  if(p.who==='groom'){
   // The free hand at the rope, so that it does not swing.
   const rope=(_t:number,me:Rig):Hold=>({at:me.chest(.155,1.12,-.105),to:V(.10,.85,.55),palm:V(-1,.05,.1),reach:.085,off:.026,curl:.70,thumb:.7,out:V(-.5,-1,-.5)}),nod=swell(t-by-.18,.75,.24,.36),glad=ease((t-by+1.1)/.7)
   const looks:Look[]=[[-30,.5,along(-9,1.4,-1.2)],[by-2.7,.4,head],[by-.75,.4,face]]
   return {path:p.way,steps:p.feet,left:[[-30,1,rope]],looks,chin:.02,nod:-.24*nod,lean:.01-.03*swell(t-by+1.0,1.6,.5,.7),face:f=>{f[Warm]=.30+.60*glad;f[Joy]=.62*glad;talks(f,t,by+.30,.55,2)}}
  }
  if(p.who==='steward'){
   // Under the left arm, and with both hands when it has to be quick.
   const under=(_t:number,me:Rig):Hold=>({at:me.chest(.070,.902,-.266),to:V(.95,-.10,.12),palm:V(.05,.92,.45),reach:.07,off:.018,curl:.55,thumb:.4,out:V(-1,-.25,-.55)})
   const holds=(_t:number,me:Rig):Hold=>({at:me.chest(.315,1.07,-.150),to:V(.25,-.30,-1),palm:V(-1,-.1,-.2),reach:.08,off:.020,curl:.60,thumb:.6,out:V(-.4,-1,.6)}),hurry=swell(t-by+2.9,2.6,.3,.7)
   const looks:Look[]=[[-30,.5,()=>V(p.x+1.2,1.2,6)],[by-3.25,.30,head],[by-2.45,.35,()=>V(p.x+.6,1.0,4)],[by-1.30,.35,head],[by-.35,.40,face]],right:Turn[]=[[-30,1,()=>undefined],[by-3.05,.45,holds],[by+1.2,.8,()=>undefined]]
   return {path:p.way,steps:p.feet,left:[[-30,1,under]],right,looks,lean:.02+.04*hurry,side:.012,arms:.8,nod:-.10*swell(t-by-.15,.6,.2,.3),face:f=>{f[Worry]=.75*swell(t-by+3.2,3.3,.25,.8);f[Warm]=.55*ease((t-by-.05)/.6)}}
  }
  // The telephone at the left ear, the other hand up: yes, yes, pardon, I am gone.
  const ear=(_t:number,me:Rig):Hold=>({at:me.skull(.012,.030,-.098),to:me.skullward(-.34,.93,.06),palm:me.skullward(-.05,-.06,1),reach:.085,off:.012,curl:.34,thumb:.5,out:V(.35,-1,-.55)})
  const pardon=(t_:number,me:Rig):Hold=>({at:me.chest(.34,1.24+.012*sin(t_*5),.25),to:V(.34,.93,.10),palm:V(.92,-.30,-.15),reach:.09,curl:.14,thumb:.1,out:V(-.5,-1,.5)})
  const tells=(t_:number,me:Rig):Hold=>({at:me.chest(.32,1.05+.03*sin(t_*2.7),.20),to:V(.85,.20,-.30),palm:V(-.1,.60,-.80),reach:.09,curl:.28,thumb:.1,out:V(-.5,-1,.45)})
  const looks:Look[]=[[-30,.6,()=>V(p.x+7,.9,1.6)],[by-5.0,.7,()=>V(p.x+5,.7,-.6)],[by-3.40,.35,head],[by-2.6,.35,()=>V(p.x+.3,1.2,-5)],[by-.95,.40,face],[by+1.15,.6,()=>V(p.x+6,1.4,.6)]],start=swell(t-by+3.5,1.0,.12,.6)
  return {path:p.way,steps:p.feet,left:[[-30,1,ear]],right:[[-30,1,tells],[by-1.25,.55,pardon],[by+.75,.8,()=>undefined]],looks,arms:.6,lean:-.02+.05*swell(t-by+3.2,2.0,.4,.6),nod:-.15*swell(t-by-.05,.8,.25,.4),chin:.05*start,
   face:f=>{f[Worry]=.45*start;f[Warm]=.25+.55*swell(t-by+.7,2.2,.5,.9);f[Joy]=.35*swell(t-by+.4,1.6,.4,.7);talks(f,t,by-6.6,3.0,3);talks(f,t,by-2.4,.8,1);talks(f,t,by+1.3,2.4,2)}}
 }
 return {
  update(s:Float32Array,eye?:T.Vector3){
   const tick=s[0],gap=tick-was;was=tick
   const inside=s[2]+60
   if(!(s[29]!==1&&inside<-5&&abs(s[1]-gate)<2.6&&abs(near(s[3]))<.5||plan&&s[29]!==1&&gap>=0&&gap<240&&tick-plan.of<1500&&s[2]<-30)){plan=undefined;return rest()}
   if(!plan||gap<0||gap>240){
    const pace=clip(s[4],2.4,4.2);if(inside>-5||pace<2.5){plan=undefined;return rest()}
    // Where the trainer waits (wayIn in cast-lane.ts).
    const says=word.at===undefined?undefined:word.at+.75*(word.long??1.25),at:Comes={from:inside,pace,hers:says===undefined?-4.4:clip(inside+pace*says,inside+3,-4.4)};plan={of:tick,at,list:passersOf(at)}
   }
   // Whoever is not there by the time one looks down the lane does not come any more.
   const t=(tick-plan.of)/120;here=t<.05?ready():here||t<2&&ready();if(!here)return rest()
   rail.pose(t,(railing.x-plan.at.from)/plan.at.pace,railing,lane,on(s,.05,2.42),on(s,1.25,1.85),eye)
   for(const who of crew){
    const p=plan.list.find(q=>q.who===who);if(!p){const f=figures.get(who);f?.me.show(false);f?.shade.show(false);if(who==='steward')chair.mesh.visible=false;if(who==='president')phone.mesh.visible=false;continue}
    const {me,shade}=get(who),d=doing(p,t,s),q=p.way(t);me.pose(t,d,lane,eye?hypot(eye.x-lane.x-q.z,eye.z-lane.z+q.x):4);me.show(true);shade.show(true);shade.set(me.feet,lane,people[who].ball)
    if(who==='steward'){
     // The chair lies against his ribs, its back ahead and a little up.
     const c=M.makeRotationZ(.16+.05*sin(t*7)*clip(hypot(p.way(t+.1).x-p.way(t-.1).x,p.way(t+.1).z-p.way(t-.1).z)/.3));c.setPosition(me.chest(.05,1.107,-.262));M.premultiply(new T.Matrix4().makeRotationY(q.turn).setPosition(q.x,0,q.z)).premultiply(F).decompose(chair.mesh.position,chair.mesh.quaternion,chair.mesh.scale);chair.mesh.visible=true
    }
    if(who==='president'){me.held(0,.092,.013).premultiply(F).decompose(phone.mesh.position,phone.mesh.quaternion,phone.mesh.scale);phone.mesh.visible=true}
   }
  },
  get now(){return plan},figures,rail,
  dispose(){rest();for(const f of figures.values()){f.me.drop();f.shade.drop()}figures.clear();rail.dispose();chair.drop();phone.drop()}
 }
}
// ---- What they carry -----------------------------------------------------------------------
// Boxes and bars in one piece, each in its colour.
function carpentry(parts:readonly {at:readonly [number,number,number],size:readonly [number,number,number],tone:number,tilt?:number}[],mat:T.MeshPhysicalMaterialParameters){
 const P:number[]=[],N:number[]=[],C:number[]=[],I:number[]=[],v=V(),c=new T.Color()
 for(const p of parts){const g=new T.BoxGeometry(...p.size),m=new T.Matrix4().makeRotationZ(p.tilt??0).setPosition(...p.at),n=P.length/3,a=g.attributes.position,b=g.attributes.normal;c.set(p.tone)
  for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i).applyMatrix4(m);P.push(v.x,v.y,v.z);v.fromBufferAttribute(b,i).transformDirection(m);N.push(v.x,v.y,v.z);const w=.86+.14*sin(i*1.7+n);C.push(c.r*w,c.g*w,c.b*w)}
  for(const i of g.index!.array)I.push(n+i);g.dispose()}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I)
 const material=new T.MeshPhysicalMaterial({vertexColors:true,...mat}),mesh=new T.Mesh(g,material);mesh.castShadow=mesh.receiveShadow=true;mesh.frustumCulled=false
 return {mesh,drop(){mesh.removeFromParent();g.dispose();material.dispose()}}
}
// A garden chair as it stands in every park of the city, folded flat: two pairs of iron bars and slats of beech, painted green once.
// X is its height, Y its width.
const foldingChair=()=>{const iron=0x1d2b25,green=0x2f5a45,out:{at:[number,number,number],size:[number,number,number],tone:number,tilt?:number}[]=[]
 for(const y of [-1,1]){out.push({at:[0,y*.195,-.010],size:[.84,.022,.012],tone:iron},{at:[-.03,y*.178,.012],size:[.78,.022,.012],tone:iron,tilt:y*.012})}
 for(let i=0;i<6;i++)out.push({at:[-.205+i*.066,0,-.026],size:[.050,.37,.014],tone:green});for(const x of [.27,.36])out.push({at:[x,0,-.022],size:[.060,.40,.014],tone:green});out.push({at:[-.40,0,.004],size:[.018,.38,.012],tone:iron},{at:[.40,0,-.010],size:[.018,.40,.012],tone:iron})
 return carpentry(out,{roughness:.55,metalness:.10,clearcoat:.25,clearcoatRoughness:.5})}
const telephone=()=>carpentry([{at:[0,0,0],size:[.072,.148,.0085],tone:0x15171a},{at:[0,0,-.0047],size:[.068,.143,.0012],tone:0x05070a},{at:[-.018,.052,.0052],size:[.026,.026,.003],tone:0x2a2d31}],{roughness:.28,metalness:.35,clearcoat:.8,clearcoatRoughness:.15})

onVenue('people in the lane',({scene,course,low})=>{
 if(!course.circuit||course.land||!sites.includes(course.circuit.site)||course.mode!==0&&course.mode!==3)return
 let p:ReturnType<typeof passers>|undefined
 // The bodies come for the great classes, while the page before the ride is open. Otherwise with the first look down the lane.
 if(typeof document!=='undefined')void import('../show/entrance').then(m=>{if(m.walksOut()){void fetchGivers();void fetchThree()}},()=>{})
 return {update(s){if(!p){if(s[2]>-65)return;void fetchGivers();void fetchThree();p=passers(scene,course,low)}p.update(s)},dispose(){p?.dispose()}}
})
