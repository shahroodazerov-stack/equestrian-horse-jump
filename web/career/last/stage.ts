// The farewell of a horse as a picture: who stands where in each shot, what the hands do and
// when the stand gets up. It knows the view of the game and nothing of its pages, so the
// tool that takes the pictures (tools/career/farewell-page.ts) plays the same one as the game.
//
// Everything is a function of the seconds in the shot, and nothing is slower than it is.
import * as T from 'three'
import type {InstancedBufferAttribute,Object3D} from 'three'
import type {Course} from '../../../content/courses'
import {blank,bounded,type Mood,type Way as Mind} from '../../horse/reactions'
import {packOf} from '../../people/cast-body'
import {Run} from '../../run'
import type {gameView} from '../../scene'
import type {RideEvent} from '../../sim'
import {bare,standing} from '../../show/honour/march'
import {fullest} from '../../show/honour/place'
import type {Eye} from '../../show/replay/shots'
import {onVenue} from '../../venue/parts'
import {Walk} from '../arrival/walk'
import {rider,type Lead} from './afoot'
import {V,clip,facing,mix,smooth,strideFor,upright,type Doing} from './body'
import {cloth,parcel,type Words} from './cloth'
import {helper,type Helper} from './helper'
import {cuts as all,lens,setOf,type Cut,type Name,type Set} from './shots'
import {unsaddle,type Saddle} from './tack'
type View=Awaited<ReturnType<typeof gameView>>
export type Pair={wasm:WebAssembly.Module,horse:number,version:number,mount?:Run['rec']['mount']}
const {sin,cos,max,min,PI,hypot}=Math
const bell=(t:number,a:number,b:number,c:number)=>t<=0?0:smooth(t/a)*(1-smooth((t-a-b)/c))
function through(c:T.PerspectiveCamera,e:Eye,aspect:number){
 c.aspect=aspect;c.fov=e.fov;c.position.set(...e.at);c.up.set(0,1,0);c.lookAt(...e.to);c.updateProjectionMatrix();c.updateMatrixWorld()
}
// The stand sits until the girth is undone. After that it is on its feet, and stays there.
// The crowd counts the seconds since there was something to cheer about: in the first three
// the arms are up, later they clap. Nobody cheers here, so it begins with the later part.
const claps=5.2
// The gate is open while they are in it, and somebody shuts it behind the last of them.
const shuts=9.1
let on_:Stage|undefined
onVenue('farewell',({scene})=>{
 const leaf=scene.getObjectByName('Gate leaf')?.parent;if(!leaf)return
 return {update(){if(on_)leaf.rotation.y=on_.gate*PI/2}}
})
// Ahead of the middle of the horse and to its right, on the ground of the ring.
const spot=(s:Float32Array,ahead:number,right:number,y=0)=>V(s[1]+sin(s[3])*ahead+cos(s[3])*right,s[33]+y,-(s[2]+cos(s[3])*ahead-sin(s[3])*right))
// `phi` is where somebody looks: 0 ahead with the horse, a quarter turn to its right.
const turn=(s:Float32Array,phi:number)=>facing(sin(s[3]),-cos(s[3]))-phi
type Leg={from:[number,number],to:[number,number],t0:number,t1:number,phi0:number,phi1:number,back?:boolean}
// Somebody goes from one place to another and stands there. Both feet are together at
// either end, because the steps are as long as the way asks for.
function goes(l:Leg,t:number){
 const way=hypot(l.to[0]-l.from[0],l.to[1]-l.from[1]),k=clip((t-l.t0)/(l.t1-l.t0)),long=l.t1-l.t0,a=min(.4,.45/long),
  // Off and to a stop within half a second.
  u=k<a?k*k/(2*a*(1-a)):k>1-a?1-(1-k)*(1-k)/(2*a*(1-a)):(k-a/2)/(1-a),stride=strideFor(way)
 return {at:[mix(l.from[0],l.to[0],u),mix(l.from[1],l.to[1],u)] as [number,number],phi:mix(l.phi0,l.phi1,smooth(k)),gone:(l.back?-1:1)*way*u,stride,going:bell(t-l.t0,min(.35,long/3),max(0,long-.7),min(.35,long/3))}
}
const stand=(at:[number,number],phi:number)=>({at,phi,gone:0,stride:1.36,going:0})
// Where one holds a saddle: under the arch in front and under the cantle, on the near side.
const grip={front:V(.315,1.56,-.10),back:V(-.27,1.65,-.12)},heart=V(.03,1.40,0)
// What goes up for a winner. Nobody has won anything here.
const loud=new Set(['Paper','Fireworks','Show lights','Fountains'])
export class Stage{
 at=0
 readonly seconds:number
 readonly set:Set
 // Where the leaf of the gate stands, 1 is open.
 gate=0
 private readonly eye=new T.PerspectiveCamera(40,1,.04,1800)
 private readonly parts:{shot:Name,from:number,to:number,walk?:Walk}[]=[]
 private readonly still:Float32Array
 private readonly mind:Mind
 private readonly before:Mind['follow']
 private readonly away:Object3D[]
 private readonly helpers:Partial<Record<'tomek'|'hanneke',Helper>>={}
 private readonly rug:ReturnType<typeof cloth>
 private readonly fold:ReturnType<typeof parcel>
 private saddle?:Saddle
 private lead?:Lead
 private carry=0
 private on=-1
 private ticks=0
 private lifted?:T.Matrix4
 private spread=-1
 constructor(private readonly view:View,private readonly course:Course,private readonly pair:Pair,words:Words,colour=0,cuts:readonly Cut[]=all){
  const {scene,actor}=view,seats=scene.getObjectByName('Seated public') as T.Mesh|undefined,{wasm,horse,version,mount}=pair
  const side=seats?fullest((seats.geometry.getAttribute('place') as InstancedBufferAttribute).array):1,q=this.set=setOf(course,side)
  const walk=()=>new Walk(wasm,course,horse,version,mount,q.walk),along=walk();let from=0
  // Two rings of a hundred have a fence in front of everything there. Then the lens goes with them.
  const list=q.rooms.walk<0?cuts.map(c=>c.shot==='walk'?{...c,shot:'beside' as const}:c):cuts
  for(const {shot,long} of list){
   const w=shot==='walk'||shot==='beside'?along:shot==='gate'?new Walk(wasm,course,horse,version,mount,q.out):undefined
   this.parts.push({shot,from,to:from+=long,walk:w})
  }
  this.seconds=from;this.still=standing(wasm,bare(course),horse,version,q.slot)
  const near=scene.getObjectByName('Near public'),stars=near?.userData.stars as {mesh:Object3D,live:Record<string,T.IUniform>}[]|undefined
  // The two who have come along stand at the gate for every ride. Now they are in here.
  this.away=[...stars?.map(s=>s.mesh)??[],...scene.children.filter(o=>loud.has(o.name))];for(const o of this.away)o.layers.mask=0
  const live=stars?.[0]?.live;if(live)for(const who of ['tomek','hanneke'] as const)if(packOf(who)){const h=helper(scene,who,live,false);if(h){this.helpers[who]=h;h.mesh.visible=false}}
  this.rug=cloth(actor.horse,words,colour);if(this.rug){this.rug.root.visible=false;actor.root.add(this.rug.root)}
  this.fold=parcel(colour);this.fold.root.visible=false;scene.add(this.fold.root)
  this.mind=actor.way as Mind;this.before=this.mind.follow
  this.mind.follow=(s,revision,clock)=>{this.before?.(s,revision,clock);this.mind.mood=this.shows(this.mind.mood)}
  on_=this
 }
 get part(){return this.parts.find(p=>this.at<p.to)??this.parts.at(-1)!}
 get index(){return this.parts.indexOf(this.part)}
 get shot(){return this.part.shot}
 get clock(){return this.ticks}
 // The horse as it stands or goes now, for the ear.
 get horse(){const w=this.part.walk;return w?w.sample():this.still}
 // What he shows. In front of all of them he looks once around, then there is a hand on
 // his nose. On the way out he goes with a long neck like after work.
 private shows(now:Readonly<Mood>):Readonly<Mood>{
  const p=this.part,t=this.at-p.from,m:Mood={...blank(),...now,ears:[...now.ears],curl:[...now.curl],rest:[...now.rest]},ears=(l:number,r:number)=>{m.ears=[l,r]}
  if(p.shot==='alone'){const seen=bell(t-1.4,.5,1.5,.9);m.neck+=.04+.05*seen;m.bend+=.13*seen;m.face+=.13*seen;ears(.55+.4*seen,.55+.4*seen)}
  else if(p.shot==='face'||p.shot==='saddle'||p.shot==='rug'){
   const time=t+(p.shot==='face'?0:7),lifted=p.shot==='saddle'?bell(t-3.0,.4,.9,1.2):0,soft=.75+.25*smooth(time/2.5)
   m.neck-=.32*soft-.06*lifted;m.head-=.04*soft;m.lid+=.30*soft*(1-lifted);m.nostril+=.15*lifted
   // One ear goes to whoever is behind him.
   ears(.25-.75*lifted,.2-.45*bell(time-4.2,.3,1.1,.4)-.75*lifted)
  }else{const heard=bell((t+1)%4.3-1.2,.25,1.0,.35);m.neck-=.10;m.head+=.02;ears(.35-.6*heard,.30)}
  return bounded(m)
 }
 step(dt:number,heard:(e:RideEvent,s:Float32Array)=>void=()=>{}){
  const was=this.part;this.at=min(this.seconds,this.at+dt);this.ticks+=dt*120;this.carry+=dt*120
  for(;this.carry>=1;this.carry--)was.walk?.tick(e=>heard(e,was.walk!.sample()))
 }
 private crowd(p:{shot:Name}){return p.shot==='alone'||p.shot==='face'?Infinity:claps}
 // Everybody in the ring for this picture.
 private place(s:Float32Array,gone:number){
  const {shot,from}=this.part,t=this.at-from,{actor}=this.view,moves=shot==='walk'||shot==='beside'||shot==='gate',clock=this.ticks/120
  if(shot==='alone'){this.mind.afoot=undefined;return}
  if(!this.saddle){this.saddle=unsaddle(actor,this.view.scene);actor.root.updateMatrixWorld(true)}
  const tack=this.saddle,eye=this.eye.position,tomek=this.helpers.tomek,hanneke=this.helpers.hanneke
  const on=!tomek||shot==='face'||shot==='saddle'&&t<lifts
  if(on){actor.root.updateMatrixWorld(true);tack.put(actor.saddle.matrixWorld);this.lifted=undefined}
  const late=shot==='walk'?1.7:0 // Before the stand the picture belongs to the two of them.
  const world=(l:{at:[number,number],phi:number})=>({at:spot(s,...l.at),turn:turn(s,l.phi)})
  if(tomek){
   tomek.mesh.visible=true
   let l=stand([0,0],0),d:Partial<Doing>={},closed:[number,number]=[.4,.4],holds=0
   if(shot==='face')l=goes({from:[-7.4,-1.9],to:[-.9,-1.25],t0:.2,t1:5.6,phi0:.12,phi1:.35},t)
   else if(shot==='saddle'){
    // He takes the girth, then the saddle, two steps back with it, and turns round.
    const back=goes({from:[.06,-.68],to:[.02,-1.28],t0:lifts+.75,t1:lifts+1.75,phi0:PI/2,phi1:PI/2,back:true},t)
    l=t<lifts+1.75?back:goes({from:[.02,-1.28],to:[.72,-2.06],t0:lifts+1.75,t1:lifts+3.3,phi0:PI/2,phi1:-.75},t);holds=smooth((t-lifts)/1.35)
    const girth=1-smooth((t-1.9)/.8)
    d={lean:.30*girth+.10*(1-holds)*smooth((t-1.9)/.8)-.05*holds,bow:.42*girth+.06*(1-holds),sinks:.05*girth,elbows:.15}
    if(t<lifts){
     // The left hand holds the flap up and the right one is at the buckles.
     const pull=.030*sin(clock*7)*bell(t-.3,.3,1.1,.3),g=girth
     const a=V().lerpVectors(grip.front,V(.20,1.20,-.36),g),b=V().lerpVectors(grip.back,V(.05,1.06+pull,-.35),g)
     d.hands=[a.applyMatrix4(tack.at),b.applyMatrix4(tack.at)];d.look=V(.08,mix(1.5,1.05,g),-.3).applyMatrix4(tack.at)
    }
   }else if(shot==='rug'){l=stand([2.55,-1.75],PI-.55);holds=1}
   else{l={at:[-3.9-late,-1.35],phi:0,gone:gone+.4,stride:1.42,going:1};holds=1}
   const w=world(l)
   if(holds){
    // From where it lay into his arms: up first, then towards him.
    const body=new T.Matrix4().compose(w.at,upright(w.turn),V(1,1,1)),carried=body.multiply(new T.Matrix4().makeBasis(V(0,0,-1),V(0,1,0),V(1,0,0)).setPosition(.40,1.02+.012*sin(2*PI*(l.gone/l.stride)*2)*l.going,0)).multiply(new T.Matrix4().makeScale(1,1,.74)).multiply(new T.Matrix4().makeTranslation(-heart.x,-heart.y,-heart.z))
    this.lifted??=holds<1?tack.at.clone():carried
    const [p0,q0,k0,p1,q1,k1]=[V(),new T.Quaternion(),V(),V(),new T.Quaternion(),V()];this.lifted.decompose(p0,q0,k0);carried.decompose(p1,q1,k1)
    const over=smooth((holds-.12)/.88),p=p0.clone().lerp(p1,over);p.y=mix(p0.y,p1.y,over)+.15*bell(holds,.26,.12,.6)
    tack.put(new T.Matrix4().compose(p,q0.slerp(q1,over),k0.lerp(k1,over)))
    d.hands=[grip.front.clone().applyMatrix4(tack.at),grip.back.clone().applyMatrix4(tack.at)];closed=[.8,.8]
    d.look??=shot==='saddle'?holds<1?heart.clone().applyMatrix4(tack.at):spot(s,1.5,0,1.5):moves?spot(s,-.4,0,1.5):spot(s,.4,0,1.5)
   }
   d.look??=spot(s,-.2,0,1.3)
   tomek.pose({...w,gone:l.gone,stride:l.stride,going:l.going,breath:sin(clock*1.4),...d},{warm:shot==='rug'||moves?.55:.25,joy:moves?.18:0,blink:blinks(clock,1)},closed,eye)
  }
  if(this.rug){
   const drawn=smooth((t-1.0)/2.6),k=mix(.16,1,shot==='rug'?drawn:1);this.rug.root.visible=shot==='rug'||moves
   if(k!==this.spread){this.spread=k;this.rug.spread(k)}
   if(hanneke){
    hanneke.mesh.visible=true;let l=stand([0,0],0),d:Partial<Doing>={look:spot(s,.6,0,1.5)},closed:[number,number]=[.4,.4]
    this.fold.root.visible=shot==='face'||shot==='saddle'
    if(shot==='face')l=goes({from:[-8.6,1.2],to:[-1.70,1.05],t0:.4,t1:6.2,phi0:0,phi1:0},t)
    else if(shot==='saddle')l=stand([-1.70,1.05],-.45)
    else if(shot==='rug'){
     // On the far side, with the edge of the cloth in both hands.
     const edge=mix(.40,-.80,k),was=mix(.40,-.80,.16),way=.95*(was+.80),free=smooth((t-3.9)/.7)
     l={at:[edge-.16,.80],phi:PI-.55,gone:was-edge,stride:strideFor(way),going:bell(t-1.0,.35,1.9,.5)};closed=[.8,.8]
     // Then she passes a hand over it once and lets it be.
     const w0=world(l),hang=(z:number)=>V(.05,.83,z).applyQuaternion(upright(w0.turn)).add(w0.at),pat=bell(t-3.9,.4,1.3,.6)
     const near=spot(s,edge+.03,.34,1.36),far=spot(s,edge+.03,.10,1.60),flat=spot(s,-.70+.09*cos((t-3.9)*2.6),.16,1.60)
     d={bow:.12*(1-free)+.12*pat,lean:.05,hands:[near.lerp(hang(-.25),free),far.lerp(hang(.25),smooth((t-5.6)/.8)).lerp(flat,pat)],look:t<5.6?spot(s,edge,0,1.55):spot(s,1.3,0,1.6),elbows:.1}
    }else l={at:[-4.25-late,1.15],phi:0,gone:gone+1.1,stride:1.36,going:1}
    const w=world(l)
    if(this.fold.root.visible){
     const m=new T.Matrix4().compose(w.at,upright(w.turn),V(1,1,1)).multiply(new T.Matrix4().makeTranslation(.33,1.06,0));this.fold.root.matrix.copy(m);this.fold.root.matrixWorldNeedsUpdate=true
     d.hands=[V(.36,1.045,-.17).applyQuaternion(upright(w.turn)).add(w.at),V(.36,1.045,.17).applyQuaternion(upright(w.turn)).add(w.at)];d.elbows=.05
    }
    hanneke.pose({...w,gone:l.gone,stride:l.stride,going:l.going,breath:sin(clock*1.3+1),...d},{warm:.6,joy:moves?.25:0,blink:blinks(clock,2)},closed,eye)
   }
  }
  // The rider. On the way out there is somebody to look at.
  const close=shot==='face',lead:[number,number]=moves?[1.22,-.60]:close?[1.50,-.43]:[1.90,-.06],look=moves?spot(s,mix(9,4,bell(t-1.5,.7,1.4,.8)),mix(-.6,-2.8,bell(t-1.5,.7,1.4,.8)),1.6):undefined
  this.lead={how:moves?'leads':close?'cheek':'head',at:spot(s,...lead),turn:turn(s,moves?0:close?2.15:PI),gone:moves?gone:0,stride:1.40,going:moves?1:0,t:shot==='face'?t:t+3,irons:tack.irons(),look}
  this.mind.afoot=this.walks??=rider(actor as unknown as Parameters<typeof rider>[0],()=>this.lead!)
 }
 private walks?:ReturnType<typeof rider>
 draw(dt:number,o:{calm:boolean,depth:number,aspect:number}){
  const {view}=this,p=this.part,i=this.index,t=this.at-p.from,moves=!!p.walk,s=moves?p.walk!.sample(min(1,this.carry)):this.still,run=p.walk?.run
  if(i!==this.on)view.reset()
  if(!moves)s[0]=Math.floor(this.ticks)
  const kept=s[24];s[24]=this.course.g.length-1
  this.gate=p.shot==='gate'?1-smooth((t-shuts)/1.9):0
  this.place(s,p.walk?.gone??0)
  const e=lens(this.set,p.shot,o.calm?.5:min(1,t/(p.to-p.from)),[s[1],s[33],-s[2]],s[3],o.aspect)
  through(this.eye,e,o.aspect)
  view.lend(this.eye,{focus:hypot(e.to[0]-e.at[0],e.to[1]-e.at[1],e.to[2]-e.at[2]),aperture:o.calm?0:e.open*o.depth,travel:undefined})
  // He takes his hat to them once.
  const bow=p.shot==='alone'?smooth((t-1.6)*1.2)*smooth((5.4-t)*1.2):0
  view.draw(s,dt,this.ticks/120,moves?0:5,o.calm,6.1,47,bow,0,this.crowd(p),false,false,1,run?.leanAt(s)??0,{head:0,eye:0},this.pair.version,run?.travelAt(s)??0,run?.shoesAt(s))
  s[24]=kept;this.on=i
 }
 end(){
  if(on_===this)on_=undefined
  this.mind.afoot=undefined;this.mind.follow=this.before;this.saddle?.drop();this.rug?.drop();this.fold.drop()
  for(const h of Object.values(this.helpers))h.drop()
  for(const o of this.away)o.layers.mask=1
  this.view.lend();this.view.reset()
 }
}
const lifts=2.9
// Lids go down for an eighth of a second, never both at once.
const blinks=(t:number,who:number)=>{const q=(t+who*1.7)%3.7;return q<.16?sin(PI*q/.16):0}
