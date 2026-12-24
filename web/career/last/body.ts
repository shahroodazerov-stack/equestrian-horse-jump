// Somebody on foot: where every joint of a body is that stands, walks and holds something.
// The rider beside the horse and the people of the yard are posed by the same few lines.
// Pure geometry in metres. Ahead is the X of a body, up is Y and Z is to its right, as in
// web/people/ride-fall.ts, where the body of the rider comes from.
//
// A foot that stands does not slide: what counts is the way that has been gone, never the
// time. Whoever stops at `rests` of a stride has both feet beside each other.
import {Matrix4,Quaternion,Vector3} from 'three'
import {spineOf,type Body,type Frame} from '../../people/ride-fall'
const {sin,cos,min,max,abs,sqrt,hypot,atan2,PI}=Math
export const V=(x=0,y=0,z=0)=>new Vector3(x,y,z)
const X=V(1),Y=V(0,1),Z=V(0,0,1)
export const about=(axis:Vector3,a:number)=>new Quaternion().setFromAxisAngle(axis,a),upright=(a:number)=>about(Y,a),nods=(a:number)=>about(Z,a),tips=(a:number)=>about(X,a)
export const clip=(x:number,a=0,b=1)=>max(a,min(b,x)),smooth=(t:number)=>{const x=clip(t);return x*x*(3-2*x)},mix=(a:number,b:number,t:number)=>a+(b-a)*t
const basis=new Matrix4(),framed=(x:Vector3,y:Vector3,z:Vector3)=>new Quaternion().setFromRotationMatrix(basis.makeBasis(x,y,z))
// The turn about the upright of a body that looks along (x, z).
export const facing=(x:number,z:number)=>atan2(-z,x)

export const stands=.6                      // the part of a stride for which a foot is down
export const rests=stands/2                 // here one foot is under the hip and the other goes by
export type Doing={
 at:Vector3,turn:number                     // the ground under the hips, and the turn about the upright
 gone?:number,stride?:number,going?:number  // metres walked, metres of two steps, 0 stands to 1 walks
 lean?:number,bow?:number,twist?:number,side?:number // of the whole trunk, of the chest over the hips, its turn to the right, over to the right
 sinks?:number                              // metres the hips come down, with bent knees
 look?:Vector3,nod?:number,tilt?:number     // where the eyes go, and the head on top of it
 hands?:readonly [Vector3|undefined,Vector3|undefined],palms?:readonly [Quaternion|undefined,Quaternion|undefined]
 elbows?:number                             // how far they stand off the body
 breath?:number,sole?:number,wide?:number}
// Two bones between fixed ends, bent towards a pole.
function joint(a:Vector3,b:Vector3,upper:number,lower:number,pole:Vector3){
 const axis=V().subVectors(b,a),far=axis.length(),most=(upper+lower)*.985,least=abs(upper-lower)+.05;axis.multiplyScalar(1/max(1e-6,far))
 if(far>most)b.copy(a).addScaledVector(axis,most);else if(far<least)b.copy(a).addScaledVector(axis,least)
 const d=clip(far,least,most),along=(upper*upper-lower*lower+d*d)/(2*d),r=sqrt(max(0,upper*upper-along*along)),out=pole.clone().addScaledVector(axis,-pole.dot(axis)).normalize()
 return V().copy(a).addScaledVector(axis,along).addScaledVector(out,r)
}
// Where a foot is, ahead of the hip and above the ground, and how it is tipped. `p` is its
// part of the stride: down on the heel at nought, up from the toes at `stands`.
const ball=.125,heel=-.055,front=.265
export function footAt(p:number,stride:number,going:number,sole:number){
 const back=front-stands,q=(p-stands)/(1-stands)
 let x:number,tip:number,lift=0
 if(p<stands){x=(front-p)*stride;tip=.30*(1-smooth(p/.11))-.72*smooth((p-.36)/(stands-.36))}
 else{
  // It leaves as fast as the ground went and comes down as fast.
  const h=1-stands,a=2*q**3-3*q*q+1,b=q**3-2*q*q+q,c=-2*q**3+3*q*q,d=q**3-q*q
  x=stride*(back*a-h*b+front*c-h*d);tip=mix(-.72,.10,smooth(q/.55))+.20*smooth((q-.55)/.45);lift=.045*sin(PI*q)
 }
 tip*=going;const f=tip<0?ball:heel,c=cos(tip),s=sin(tip)
 return {x:x+f-f*c-sole*s,y:sole+lift*going-(f*s-sole*c)-sole,tip}
}
export function afoot(b:Frame,d:Doing):Body{
 const {gone=0,stride=1.36,going=0,lean=0,bow=0,twist=0,side=0,sinks=0,nod=0,tilt=0,elbows=0,breath=0,sole=.082,wide=1}=d
 const leg=b.thigh+b.shin,at=((gone/stride+rests)%1+1)%1,wave=2*PI*at,world=upright(d.turn),part=(j:number)=>(at+(j?.5:0))%1
 const feet=[0,1].map(j=>footAt(part(j),stride,going,sole)),out=[-1,1]
 // The hips go forward with the leg in front, and over the one that carries.
 const swing=-.085*going*cos(wave),over=-.020*going*cos(wave-2*PI*rests)
 const stance=b.hip*.80*wide+.006
 // As high as the straighter leg lets them.
 const reach=feet.map(f=>f.y+sqrt(max(.2,(leg*.986)**2-f.x*f.x)))
 const high=-Math.log(Math.exp(-40*reach[0]*1)+Math.exp(-40*reach[1]))/40+.012-sinks
 const hip=V(0,high,over).applyQuaternion(world).add(d.at)
 const turn=world.clone().multiply(upright(swing)).multiply(tips(side*.4-.02*going*sin(wave-2*PI*rests+.4))).multiply(nods(-lean))
 const chest=nods(-bow+.012*breath).multiply(tips(side*.6)).multiply(upright(-twist-1.7*swing)),ribs=turn.clone().multiply(chest)
 const {thoracic}=spineOf(chest),on=(v:Vector3)=>v.clone().applyMatrix4(thoracic).applyQuaternion(turn).add(hip)
 // --- Head
 const nape=on(b.nape),eyes=nape.clone().addScaledVector(Y,.16),own=V(1).applyQuaternion(ribs),ownTurn=facing(own.x,own.z)
 let yaw=0,pitch=-.03
 if(d.look){const to=V().subVectors(d.look,eyes),a=facing(to.x,to.z)-ownTurn;yaw=1.15*Math.tanh((a-2*PI*Math.round(a/2/PI))/1.15);pitch=clip(atan2(to.y,hypot(to.x,to.z)),-.75,.45)}
 const face=upright(ownTurn+yaw).multiply(nods(pitch-nod)).multiply(tips(tilt)),neck=ribs.clone().slerp(face,.5)
 const head=b.face.clone().sub(b.nape).applyQuaternion(neck).add(nape)
 const body:Body={hip,turn,chest,face,head,shoulders:[],elbows:[],wrists:[],hands:[],hips:[],knees:[],ankles:[],feet:[]}
 const arm=b.upper+b.fore
 for(const j of [0,1]){
  const o=out[j],shoulder=on(V(b.shoulder.x,b.shoulder.y+.004*breath,b.shoulder.z*o)),goal=d.hands?.[j]
  // Without anything to do an arm swings against the leg on its side.
  const a=-.34*going*cos(wave+(j?PI:0))+.05,free=V(arm*.955*sin(a)+.05,-arm*.955*cos(a),o*(.055+elbows*.3)).applyQuaternion(world).add(shoulder)
  const wrist=goal?goal.clone():free,
   // The elbow hangs. Only a hand that is low sends it behind the back.
   high=clip((wrist.y-shoulder.y+.45)/.35),pole=V(mix(-1,-.20,high),mix(-.35,-1,high),o*(.30+elbows)).applyQuaternion(ribs)
  const elbow=joint(shoulder,wrist,b.upper,b.fore,pole),fore=V().subVectors(wrist,elbow).normalize(),z=V().crossVectors(V().subVectors(elbow,shoulder),fore)
  if(z.lengthSq()<1e-6)z.copy(Z).applyQuaternion(ribs)
  z.addScaledVector(fore,-z.dot(fore)).normalize()
  body.shoulders.push(shoulder);body.elbows.push(elbow);body.wrists.push(wrist);body.hands.push(d.palms?.[j]??framed(fore,V().crossVectors(z,fore),z))
  // --- Leg
  const root=V(0,0,b.hip*o).applyQuaternion(turn).add(hip),f=feet[j],ankle=V(f.x,f.y,stance*o).applyQuaternion(world).add(d.at)
  const knee=joint(root,ankle,b.thigh,b.shin,V(1,.1,.10*o).applyQuaternion(world))
  body.hips.push(root);body.knees.push(knee);body.ankles.push(ankle);body.feet.push(world.clone().multiply(upright(-o*.13)).multiply(nods(f.tip)))
 }
 return body
}
// How long a stride has to be for a way of so many metres to end with the feet together.
export const strideFor=(way:number,like=1.36)=>way/(max(1,Math.round(way/like*2))/2)
