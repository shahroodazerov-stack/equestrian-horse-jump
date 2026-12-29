// A rider comes off. Three seconds: out of the saddle with the speed of the horse, onto
// arm, shoulder and back, over once with what is left of the way, and then sitting up on
// one hand and looking after the horse. Whoever watches must be able to breathe out.
//
// Two ways, and every other one lies between them:
//  over   after a stop or a stumble: over the shoulder, head first, a roll like that of a
//         judoka over one shoulder and the back until he sits, and back onto the elbow.
//  off    a spook, a turn, a bad landing: down the side beside the horse, onto shoulder
//         and hip, and rolling lengthwise along the track.
//
// What the body does with itself is made by hand: turn, back, neck, hands and feet as
// lines over the stages of the fall. Where it goes is worked out: thrown until it meets the
// ground, and there it neither sinks in nor slides more than sand and cloth allow. One
// plan is made from the tick of the fall and kept. The same tick gives the same plan, so
// a replay, slow motion and a step back agree.
import {Matrix4,Quaternion,Vector3} from 'three'
import {clip,mix} from '../mesh'
import {curve} from './ride-seat'
import {Happens as H} from '../../content/ride-events'
import type {Told} from '../horse/reactions'
const smooth=(t:number)=>{const x=clip(t);return x*x*(3-2*x)}
const V=(x=0,y=0,z=0)=>new Vector3(x,y,z),X=V(1),Y=V(0,1),Z=V(0,0,1)

// ---- The lines ------------------------------------------------------------------
// Stages: 0 leaves the saddle, 1 touches the ground, 2 the roll is over, 2.5 has settled,
// 3 begins to sit up, 4 sits. Angles in radians. Hands from the shoulder in the frame of
// the chest and feet from the hip in the frame of the pelvis, in lengths of the limb:
// forward, up along the body, outward. low is the side to which he falls.
type Line=readonly (readonly [number,number])[]
type Way3=readonly (readonly [number,number,number,number])[]
type Fall={
 over:Line,lean:Line,twist:Line,yaw:Line     // turn of the pelvis, see turnOf
 flex:Line,side:Line,wring:Line              // chest against pelvis: forward, to the low side, twisted
 nod:Line,tilt:Line                          // head against chest
 handLow:Way3,handHigh:Way3,footLow:Way3,footHigh:Way3
 tuckLow:Line,tuckHigh:Line                  // elbow: 0 out and back, 1 straight back
 kneeLow:Line,kneeHigh:Line                  // knee: 0 to the front, 1 outward
 toe:Line
}
const over:Fall={
 over:[[0,.25],[.35,.90],[.7,1.75],[1,2.52],[1.25,3.45],[1.55,4.50],[1.82,5.30],[2,5.58],[2.25,5.46],[2.5,5.24],[3,5.20],[3.6,5.76],[4,6.02],[4.5,6.06]],
 lean:[[0,.05],[.5,-.05],[1,-.50],[1.3,-.45],[1.7,-.02],[2.2,.25],[2.5,.42],[3,.42],[3.7,.27],[4.4,.25]],
 twist:[[0,.75],[.6,.85],[1,.80],[1.4,.50],[1.9,.10],[2.5,.02],[4,.05]],
 yaw:[[0,0],[1,0],[2,.12],[3,.05],[4,-.50],[4.5,-.55]],
 flex:[[0,.35],[.5,.32],[1,.72],[1.3,1.0],[1.7,.95],[2,.70],[2.5,.42],[3,.42],[3.6,.62],[4,.40],[4.4,.34]],
 side:[[0,.10],[1,.18],[1.5,0],[2.2,-.05],[2.6,-.15],[3,-.15],[3.7,-.12],[4,-.10]],
 wring:[[0,0],[1,.15],[1.6,0],[2.5,-.05],[3.4,-.10],[4,-.38]],
 nod:[[0,-.10],[.35,-.22],[.7,.45],[1,.85],[1.4,.85],[1.8,.45],[2.15,.05],[2.5,.22],[3,.25],[3.6,.10],[4,0]],
 tilt:[[0,0],[.6,-.15],[1,-.55],[1.4,-.30],[2,0],[2.5,.12],[4,0]],
 handLow:[[0,.70,.15,.20],[.35,.72,.50,.22],[.75,.55,.78,.20],[1,.45,.80,.18],[1.2,.52,.35,.30],[1.5,.45,-.12,.12],[1.8,.42,-.30,.40],[2.1,-.10,-.55,.62],[2.5,-.34,-.50,.60],[3,-.36,-.56,.58],[3.5,-.40,-.78,.42],[4,-.24,-.92,.24]],
 handHigh:[[0,.65,.10,.25],[.35,.62,.42,.45],[.75,.52,.74,.38],[1,.42,.80,.28],[1.25,.52,.25,.25],[1.5,.50,-.10,.10],[1.85,.62,-.12,.25],[2.1,.60,-.05,.42],[2.5,.45,-.38,.18],[3,.42,-.42,.10],[3.6,.66,-.25,.05],[4,.70,-.36,0]],
 footLow:[[0,.05,-.85,.28],[.4,-.28,-.84,.20],[.8,.02,-.72,.12],[1,.26,-.58,.10],[1.3,.52,-.36,.10],[1.7,.58,-.34,.12],[2,.66,-.44,.18],[2.5,.38,-.66,.24],[3,.36,-.64,.25],[3.6,.58,-.36,.24],[4,.66,-.20,.22]],
 footHigh:[[0,.15,-.80,.32],[.4,-.05,-.90,.26],[.8,.02,-.84,.20],[1,.10,-.74,.20],[1.3,.40,-.50,.16],[1.7,.62,-.42,.12],[2,.78,-.34,.14],[2.5,.34,-.54,.16],[3,.28,-.50,.14],[3.6,.46,-.30,.11],[4,.54,-.16,.10]],
 tuckLow:[[0,0],[4,0]],tuckHigh:[[0,0],[4,0]],
 kneeLow:[[0,.4],[1,.2],[2,.35],[2.5,.8],[4,1]],kneeHigh:[[0,.4],[1,.2],[2,.1],[4,.05]],toe:[[0,.1],[.5,.5],[1,.6],[1.6,.3],[2.4,.1],[4,.05]]
}
const off:Fall={
 // over is nought here: he tips to the side (lean) and turns about his own length (twist).
 over:[[0,.20],[.5,.30],[1,.20],[1.5,.05],[2,0],[4,0]],
 lean:[[0,.25],[.3,.70],[.65,1.32],[1,1.74],[1.22,1.56],[1.5,1.50],[2,1.53],[2.5,1.45],[3,1.36],[3.4,.88],[3.75,.42],[4,.30],[4.5,.28]],
 twist:[[0,0],[.5,.30],[1,.55],[1.25,-.45],[1.5,-1.95],[1.75,-3.55],[2,-4.75],[2.3,-5.02],[2.6,-4.92],[3,-4.95],[3.7,-5.15],[4,-5.20]],
 yaw:[[0,0],[1,-.12],[2,.18],[2.5,.24],[4,.30]],
 flex:[[0,.35],[.5,.30],[1,.42],[1.25,.22],[1.5,.10],[1.75,.26],[2,.30],[2.5,.16],[3,.22],[3.45,.66],[4,.42],[4.4,.36]],
 side:[[0,.12],[.5,.22],[1,-.18],[1.4,-.08],[2,0],[3,0],[4,-.05]],
 wring:[[0,0],[.6,-.15],[1.2,.10],[1.7,-.18],[2.2,.10],[3,0],[4,.35]],
 nod:[[0,0],[.6,.10],[1,.45],[1.3,.05],[1.5,-.18],[1.75,.25],[2,.30],[2.5,.05],[3,.18],[3.4,.45],[4,0]],
 tilt:[[0,-.10],[.6,-.35],[1,-.62],[1.3,-.30],[1.7,-.10],[2.4,0],[4,0]],
 handLow:[[0,.60,.20,.35],[.35,.42,.38,.72],[.75,.34,.62,.62],[1,.36,.62,.46],[1.2,.34,.58,.30],[1.45,.20,.58,.36],[1.75,.34,.44,.36],[2,.20,.10,.75],[2.4,.05,-.15,.88],[3,-.08,-.40,.80],[3.4,-.30,-.68,.52],[4,-.24,-.92,.24]],
 handHigh:[[0,.70,.05,.20],[.3,.72,.28,.18],[.7,.55,.40,.50],[1,.48,.42,.42],[1.25,.34,.54,.38],[1.5,.18,.58,.36],[1.74,.34,.54,.28],[1.98,.40,.35,.58],[2.3,.34,.05,.62],[2.7,.42,-.42,.22],[3,.42,-.46,.14],[3.5,.72,-.20,.10],[4,.68,-.38,.02]],
 footLow:[[0,.05,-.88,.26],[.5,-.05,-.92,.16],[1,.02,-.92,.10],[1.22,-.30,-.86,.10],[1.5,-.42,-.80,.12],[1.72,-.10,-.90,.12],[2,.18,-.88,.14],[2.5,.06,-.92,.18],[3,.08,-.86,.18],[3.5,.50,-.50,.18],[4,.66,-.20,.18]],
 footHigh:[[0,.15,-.72,.48],[.4,.30,-.70,.52],[.8,.34,-.74,.44],[1,.20,-.80,.36],[1.25,-.22,-.86,.22],[1.52,-.42,-.80,.16],[1.70,-.20,-.88,.18],[2,.30,-.70,.30],[2.5,.06,-.66,.22],[3,.08,-.58,.16],[3.6,.44,-.36,.12],[4,.54,-.18,.08]],
 tuckLow:[[0,0],[.5,.2],[.8,1],[1.6,1],[1.95,0],[4,0]],tuckHigh:[[0,0],[1,.2],[1.3,1],[1.86,1],[2.15,0],[4,0]],
 kneeLow:[[0,.4],[1,.2],[2,.3],[3,.6],[4,.95]],kneeHigh:[[0,.5],[1,.4],[2,.3],[3,.15],[4,.05]],toe:[[0,.1],[.5,.5],[1,.6],[2,.5],[3,.3],[4,.05]]
}
const three=(w:Way3)=>{const c=[1,2,3].map(k=>curve(w.map(q=>[q[0],q[k]] as const)));return (p:number)=>V(c[0](p),c[1](p),c[2](p))}
const lines=(f:Fall)=>({
 over:curve(f.over),lean:curve(f.lean),twist:curve(f.twist),yaw:curve(f.yaw),flex:curve(f.flex),side:curve(f.side),wring:curve(f.wring),nod:curve(f.nod),tilt:curve(f.tilt),
 tuckLow:curve(f.tuckLow),tuckHigh:curve(f.tuckHigh),kneeLow:curve(f.kneeLow),kneeHigh:curve(f.kneeHigh),toe:curve(f.toe),handLow:three(f.handLow),handHigh:three(f.handHigh),footLow:three(f.footLow),footHigh:three(f.footHigh)
})
const ways={over:lines(over),off:lines(off)}

// ---- The body --------------------------------------------------------------------
export type Frame={thigh:number,shin:number,upper:number,fore:number,hip:number,shoulder:Vector3,nape:Vector3,face:Vector3}
export const LOW=.14,HIGH=.31 // where the back bends, in metres above the hip
const about=(axis:Vector3,a:number)=>new Quaternion().setFromAxisAngle(axis,a)
// Pelvis, chest and head at one stage of a fall to that side, without a place. The
// direction of travel is the X of this frame.
function trunk(kind:keyof typeof ways,side:number,p:number,t=0){
 const w=ways[kind],hip=about(Y,-side*w.yaw(p)).multiply(about(Z,-w.over(p))).multiply(about(X,side*w.lean(p))).multiply(about(Y,side*w.twist(p)))
 // Out of breath, once there is time for it.
 const chest=about(Z,-w.flex(p)+.026*smooth((p-2)/.6)*Math.sin(6.6*t)).multiply(about(X,side*w.side(p))).multiply(about(Y,-side*w.wring(p)))
 const head=about(Z,-w.nod(p)).multiply(about(X,side*w.tilt(p)))
 return {hip,chest,head}
}
// The chest over the hip: half of the bend sits in the loin.
export function spineOf(chest:Quaternion){
 const low=new Quaternion().slerp(chest,.5),rest=low.clone().invert().multiply(chest)
 const at=(q:Quaternion,h:number)=>new Matrix4().makeRotationFromQuaternion(q).setPosition(V(0,h,0).sub(V(0,h,0).applyQuaternion(q)))
 const lumbar=at(low,LOW);return {lumbar,thoracic:lumbar.clone().multiply(at(rest,HIGH))}
}
// What of him can lie on the ground, from the middle of the hips: place and thickness.
function mass(b:Frame,q:ReturnType<typeof trunk>){
 const {thoracic}=spineOf(q.chest),up=(x:number,y:number,z:number)=>V(x,y,z).applyMatrix4(thoracic).applyQuaternion(q.hip),{x,y,z}=b.shoulder
 const turned=q.hip.clone().multiply(q.chest),skull=b.face.clone().sub(b.nape).add(V(-.075,.045,0)).applyQuaternion(q.head).applyQuaternion(turned).add(up(b.nape.x,b.nape.y,0))
 return [
  [V(0,0,b.hip).applyQuaternion(q.hip),.105],[V(0,0,-b.hip).applyQuaternion(q.hip),.105],[V(-.030,.02,0).applyQuaternion(q.hip),.115],
  [up(0,.20,.05),.10],[up(0,.20,-.05),.10],[up(x,y-.01,z),.062],[up(x,y-.01,-z),.062],[up(x-.01,y-.10,.07),.105],[up(x-.01,y-.10,-.07),.105],[skull,.128]
 ] as [Vector3,number][]
}
const G=9.81,TICK=1/120
export type Start={x:number,z:number,ground:number,yaw:number,speed:number,side:number,kind:keyof typeof ways,push:number,stopped?:number,aside?:number}
// Where the fence has weight (web/ride/crash.ts) he goes where he would go: the horse stops and he does not, so over the neck and into it.
export const into=(s:Start):Start=>s.stopped===undefined?s:{...s,push:clip(.50*s.stopped,1.3,3.1),aside:.55}
// Where the middle of the hips is at each tick, in the frame of the fall: X along the way
// of the throw, Y up from the ground, Z to its right.
export type Plan={kind:keyof typeof ways,side:number,yaw:number,stage:(t:number)=>number,path:Float64Array,land:number,origin:Vector3,bends?:Float64Array,reach?:(tick:number)=>void}
export const ticks=400
// The path is found step by step, and all of it at once is a dropped frame at the very moment
// when everybody looks. So it is only worked out as far as somebody asks. What comes out is
// the same whether it was asked for tick by tick or all at once.
export const toeOf=(kind:keyof typeof ways,p:number)=>ways[kind].toe(p)
export function planOf(b:Frame,s:Start):Plan{
 // After a stop he goes over the shoulder, past the fence. In the canter he goes on beside
 // the horse, a little apart from it.
 const {kind,side}=s,slow=clip(1-s.speed/4),aside=s.aside??(kind==='over'?mix(1.65,1.75,slow):1.95),forth=kind==='over'?s.push:Math.max(.7,s.speed*.97)
 const way=kind==='over'?Math.atan2(aside,forth):0,yaw=s.yaw-side*way,speed=kind==='over'?Math.hypot(aside,forth):forth,rise=kind==='over'?1.15:.45
 const lowest=(q:ReturnType<typeof trunk>)=>Math.max(...mass(b,q).map(([p,r])=>r-p.y))
 const high=1.76,touch=lowest(trunk(kind,side,1)),land=(rise+Math.sqrt(rise*rise+2*G*(high-touch)))/G
 const roll=kind==='over'?mix(.80,.66,clip((speed-2)/4)):mix(.62,.86,clip(speed/7)),rest=land+roll
 const stage=curve([[0,0],[land,1],[rest,2],[rest+.26,2.5],[rest+.58,3],[Math.max(rest+1.42,2.86),4],[3.4,4.5]])
 const path=new Float64Array(3*(ticks+1)),at=V(0,high,0),go=V(speed,rise,kind==='off'?side*aside:0)
 let was=mass(b,trunk(kind,side,0)),down=false
 path.set([0,high,0])
 let walked=0
 const walk=(to:number)=>{while(walked<Math.min(to,ticks)){
  const i=++walked
  const now=mass(b,trunk(kind,side,stage(i*TICK))),floor=Math.max(...now.map(([p,r])=>r-p.y))
  go.y-=G*TICK
  const y=at.y+go.y*TICK
  if(y<floor){
   // The place that touches: how it turns against the hip decides whether he rolls.
   const turn=V();let sum=0
   now.forEach(([p,r],k)=>{const w=Math.exp((r-p.y-floor)/.012);sum+=w;turn.addScaledVector(V().subVectors(p,was[k][0]),w/TICK)});turn.multiplyScalar(1/sum)
   // Sand and cloth: a hard blow takes much of the way at once, the rest rubs off.
   const slip=V(go.x+turn.x,0,go.z+turn.z),fast=slip.length(),bite=(down?0:.42*Math.max(0,-go.y))+7.6*TICK+3.2*fast*TICK
   slip.multiplyScalar(fast>bite?1-bite/fast:0)
   go.x=slip.x-turn.x;go.z=slip.z-turn.z;go.y=Math.min(.35,(floor-at.y)/TICK);if(!down)go.y=Math.min(go.y,0);at.y=floor;down=true
  }else at.y=y
  at.x+=go.x*TICK;at.z+=go.z*TICK;path.set([at.x,at.y,at.z],3*i);was=now
 }}
 const plan:Plan={kind,side,yaw,stage,path,land,origin:V(s.x,s.ground,s.z)}
 // Elbows and knees that would dig in are turned up, to whichever side is nearer. Rolling
 // over them that side changes in one tick. So where they point is gone through once,
 // rounded off over a twentieth of a second and kept.
 const raw=new Float64Array(12*(ticks+1)),bends=new Float64Array(12*(ticks+1)),level:Plan={...plan,yaw:0,origin:V()},from=still(),middle=V(),out=V(),until=Math.min(ticks,Math.ceil((rest+1.6)*120))
 const near=Array.from({length:23},(_,k)=>Math.exp(-(((k-11)/5)**2)))
 let felt=-1,rounded=-1
 const feel=(to:number)=>{while(felt<Math.min(to,until)){
  const i=++felt,q=fallenAt(b,level,i*TICK,from,X,()=>0,1);[[q.shoulders,q.elbows,q.wrists],[q.hips,q.knees,q.ankles]].forEach(([a,joint,end],k)=>[0,1].forEach(j=>out.subVectors(joint[j],middle.lerpVectors(a[j],end[j],.5)).normalize().toArray(raw,12*i+6*k+3*j)))
 }}
 plan.bends=bends
 plan.reach=tick=>{
  const to=Math.min(ticks,tick);walk(to+12);feel(to+11)
  while(rounded<to){const i=++rounded;for(let k=0;k<12;k++){let sum=0;for(let j=0;j<23;j++)sum+=near[j]*raw[12*clip(i+j-11,0,until)+k];bends[12*i+k]=sum}}
 }
 return plan
}
export const still=():Seated=>{const two=()=>[V(),V()],turns=()=>[new Quaternion(),new Quaternion()];return {hip:V(),turn:new Quaternion(),chest:new Quaternion(),face:new Quaternion(),head:V(),shoulders:two(),elbows:two(),wrists:two(),hands:turns(),knees:two(),ankles:two(),feet:turns()}}
// The joints of a body somewhere in the world. turn is that of the pelvis, chest is counted
// from it, all other places and turns are those of the world.
export type Body={hip:Vector3,turn:Quaternion,chest:Quaternion,face:Quaternion,head:Vector3,shoulders:Vector3[],elbows:Vector3[],wrists:Vector3[],hands:Quaternion[],hips:Vector3[],knees:Vector3[],ankles:Vector3[],feet:Quaternion[]}
// How he sat when it began, in the same places. The bends say where elbow and knee are.
export type Seated=Pick<Body,'hip'|'turn'|'chest'|'face'|'head'|'shoulders'|'elbows'|'wrists'|'hands'|'knees'|'ankles'|'feet'>
const basis=new Matrix4()
export const framed=(x:Vector3,y:Vector3,z:Vector3)=>new Quaternion().setFromRotationMatrix(basis.makeBasis(x,y,z))
// Two bones between fixed ends, bent towards a pole and lifted off the ground.
export function bent(a:Vector3,b:Vector3,upper:number,lower:number,pole:Vector3,floor:number){
 const axis=V().subVectors(b,a),far=axis.length(),most=(upper+lower)*.985;axis.multiplyScalar(1/Math.max(1e-6,far))
 if(far>most)b.copy(a).addScaledVector(axis,most)
 const least=Math.abs(upper-lower)+.05;if(far<least)b.copy(a).addScaledVector(axis,least)
 const d=clip(far,least,most),along=(upper*upper-lower*lower+d*d)/(2*d),r=Math.sqrt(Math.max(0,upper*upper-along*along)),middle=V().copy(a).addScaledVector(axis,along)
 const out=pole.clone().addScaledVector(axis,-pole.dot(axis)).normalize(),joint=middle.clone().addScaledVector(out,r)
 if(joint.y<floor){
  // Turn it about the line between the ends, just so far that it is above the ground.
  const other=V().crossVectors(axis,out),rise=Math.hypot(out.y,other.y),top=Math.atan2(other.y,out.y),open=Math.acos(clip((floor-middle.y)/Math.max(1e-6,r*rise),-1,1))
  const a=top>0?Math.max(0,top-open):Math.min(0,top+open);joint.copy(middle).addScaledVector(out,r*Math.cos(a)).addScaledVector(other,r*Math.sin(a))
 }
 return joint
}
// The hand at the end of the forearm `fore`, `high` above where it would lie. z is the axis of the elbow.
export function palm(fore:Vector3,z:Vector3,ribs:Quaternion,out:number,high:number){
 const flat=smooth(1-(high+.004)/.12),x=fore.clone(),level=V(-.12,0,.30*out).applyQuaternion(ribs).add(fore).setY(0).normalize()
 x.lerp(level,flat).normalize();z.addScaledVector(x,-z.dot(x)).normalize()
 return framed(x,V().crossVectors(z,x),z).multiply(about(Y,out*.42*(1-flat))).multiply(about(X,-out*1.35*flat))
}
// The foot under the shin, its toe down by `point`, over ground of that height.
export function footOf(hip:Vector3,knee:Vector3,ankle:Vector3,turn:Quaternion,point:number,ground:number){
 const shank=V().subVectors(knee,ankle).normalize(),toe=V().subVectors(knee,hip).normalize();toe.addScaledVector(shank,-toe.dot(shank)).addScaledVector(V(1).applyQuaternion(turn),.12);toe.addScaledVector(shank,-toe.dot(shank)).normalize()
 const tip=toe.clone().multiplyScalar(Math.cos(point)).addScaledVector(shank,-Math.sin(point))
 // The toe does not dig in, and a foot that stands stands flat.
 const least=(ground+.030-ankle.y)/.17,stand=smooth(1-(ankle.y-ground-.082)/.10)*smooth((shank.y-.35)/.4)
 tip.y=Math.max(tip.y,least,mix(-1,-.10,stand));tip.normalize()
 const across=V().crossVectors(tip,shank).normalize()
 return framed(tip,V().crossVectors(across,tip),across)
}
// The body t seconds after it has left the saddle. horse is where the horse is now: he
// looks after it.
export function fallenAt(b:Frame,plan:Plan,t:number,from:Seated,horse:Vector3,ground:(x:number,z:number)=>number,free=smooth(t/.24)):Body{
 const {kind,side,yaw,origin}=plan,w=ways[kind],p=plan.stage(Math.min(t,3.35)),q=trunk(kind,side,p,t),world=about(Y,yaw)
 const f=clip(t*120,0,ticks-.001),i=Math.floor(f),u=f-i;plan.reach?.(i+1);const hip=V(...[0,1,2].map(k=>mix(plan.path[3*i+k],plan.path[3*i+3+k],u)) as [number,number,number]).applyQuaternion(world).add(origin)
 // Where the elbow or the knee of this side points, from the plan once there is one.
 const bend=(k:number,j:number,own:Vector3)=>plan.bends?own.set(...[0,1,2].map(n=>mix(plan.bends![12*i+6*k+3*j+n],plan.bends![12*i+12+6*k+3*j+n],u)) as [number,number,number]).applyQuaternion(world):own,deep=plan.bends?-1e3:0
 // On a slope the ground is somewhere else.
 const land=ground(hip.x,hip.z);hip.y+=(land-origin.y)*smooth(t/Math.max(.1,plan.land))
 hip.lerpVectors(from.hip,hip,free)
 const turn=from.turn.clone().slerp(world.clone().multiply(q.hip),free),chest=from.chest.clone().slerp(q.chest,free),ribs=turn.clone().multiply(chest)
 const {thoracic}=spineOf(chest),on=(v:Vector3)=>v.clone().applyMatrix4(thoracic).applyQuaternion(turn).add(hip)
 // ---- Head: with the fall, and then to the horse.
 const nape=on(b.nape),face=from.face.clone().slerp(ribs.clone().multiply(q.head),free),seek=smooth((p-3.05)/.75)
 if(seek){
  const to=V().subVectors(horse,nape).setY(0).normalize(),own=V(1).applyQuaternion(ribs).setY(0).normalize(),a=Math.atan2(own.z*to.x-own.x*to.z,own.dot(to)),most=1.12
  // Right behind him he gives up, or his head would whip round when the horse crosses.
  const level=about(Y,Math.atan2(-own.z,own.x)+most*Math.tanh(a/most)*(1-smooth((Math.abs(a)-2.5)/.6))).multiply(about(Z,.05))
  face.slerp(level,seek)
 }
 const neck=ribs.clone().slerp(face,.5),head=from.head.clone().lerp(b.face.clone().sub(b.nape).applyQuaternion(neck).add(nape),free)
 const body:Body={hip,turn,chest,face,head,shoulders:[],elbows:[],wrists:[],hands:[],hips:[],knees:[],ankles:[],feet:[]}
 const arm=b.upper+b.fore,leg=b.thigh+b.shin
 for(const j of [0,1]){
  const out=j?1:-1,low=out===side,over=(v:Vector3)=>ground(v.x,v.z)
  // ---- Arm
  const shoulder=on(V(b.shoulder.x,b.shoulder.y,b.shoulder.z*out)),h=(low?w.handLow:w.handHigh)(p)
  shoulder.lerp(from.shoulders[j],1-free)
  const wrist=h.multiplyScalar(arm);wrist.z*=out;wrist.applyQuaternion(ribs).add(shoulder)
  const lie=over(wrist)+.052;if(wrist.y<lie+.03)wrist.y=Math.max(lie,lie+.03*Math.exp((wrist.y-lie-.03)/.03))
  if(low)wrist.y=mix(wrist.y,lie,smooth((p-2.1)/.4)) // the hand he leans on
  wrist.lerpVectors(from.wrists[j],wrist,free)
  const tuck=(low?w.tuckLow:w.tuckHigh)(p),pole=V(mix(-.55,-1,tuck),mix(-.55,-.20,tuck),out*mix(.62,.05,tuck)).applyQuaternion(ribs);bend(0,j,pole)
  if(free<1){const was=V().subVectors(from.elbows[j],V().lerpVectors(from.shoulders[j],from.wrists[j],.5)).normalize();pole.normalize().multiplyScalar(free).addScaledVector(was,1-free)}
  const elbow=bent(shoulder,wrist,b.upper,b.fore,pole,over(shoulder)+.05+deep),fore=V().subVectors(wrist,elbow).normalize(),z=V().crossVectors(V().subVectors(elbow,shoulder),fore)
  if(z.lengthSq()<1e-6)z.copy(Z).applyQuaternion(ribs)
  // On the ground the hand lies flat and a little outward, palm down. In the air it hangs
  // from the wrist.
  body.shoulders.push(shoulder);body.elbows.push(elbow);body.wrists.push(wrist);body.hands.push(from.hands[j].clone().slerp(palm(fore,z,ribs,out,wrist.y-lie),free))
  // ---- Leg
  const joint=V(0,0,b.hip*out).applyQuaternion(turn).add(hip),l=(low?w.footLow:w.footHigh)(p),ankle=l.multiplyScalar(leg);ankle.z*=out;ankle.applyQuaternion(turn).add(joint)
  const sole=over(ankle)+.082;if(ankle.y<sole+.03)ankle.y=Math.max(sole,sole+.03*Math.exp((ankle.y-sole-.03)/.03))
  // Once he has come to rest his feet lie or stand on the ground.
  ankle.y=mix(ankle.y,sole,smooth((p-1.95)/.5));ankle.lerpVectors(from.ankles[j],ankle,free)
  const wide=(low?w.kneeLow:w.kneeHigh)(p),guide=V(mix(1,.45,wide),mix(.10,.15,wide),out*mix(.12,.80,wide)).applyQuaternion(turn);bend(1,j,guide)
  if(free<1){const was=V().subVectors(from.knees[j],V().lerpVectors(joint,from.ankles[j],.5)).normalize();guide.normalize().multiplyScalar(free).addScaledVector(was,1-free)}
  const knee=bent(joint,ankle,b.thigh,b.shin,guide,over(joint)+.062+deep)
  body.hips.push(joint);body.knees.push(knee);body.ankles.push(ankle);body.feet.push(from.feet[j].clone().slerp(footOf(joint,knee,ankle,turn,w.toe(p),over(ankle)),free))
 }
 return body
}
// What the ride tells of the fall. Undefined while he sits in the saddle.
export function fallOf(events:readonly Told[],tick:number,s:Float32Array,down:number,side:number){
 for(let i=events.length-1;i>=0;i--){
  const e=events[i];if(e.type!==H.RiderFall||e.tick>tick)continue
  const t=(tick-e.tick)/120,yaw=s[3],a=e.approach??[s[1]-Math.sin(yaw)*s[4]*t,s[2]-Math.cos(yaw)*s[4]*t,yaw,s[4],s[33]]
  // A stop or a stumble throws him forward, everything else off the side.
  let kind:'over'|'off'='off',push=a[3],stopped:number|undefined
  for(let k=events.length-1;k>=0&&e.tick-events[k].tick<150;k--){
   const q=events[k];if(q.tick>e.tick)continue
   if(q.type===H.Refusal&&!q.side){kind='over';stopped=q.approach?.[0]??3;push=clip(stopped*.18,.55,.95);break}
   if(q.type===H.Stumble){kind='over';push=a[3]*.95;break}
  }
  return {t,tick:e.tick,start:{x:a[0],z:-a[1],ground:a[4],yaw:Math.PI/2-a[2],speed:a[3],side:e.side||side||1,kind,push,...stopped===undefined?{}:{stopped}} as Start}
 }
}
