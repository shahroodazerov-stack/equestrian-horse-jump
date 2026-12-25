// Tomek leads a horse. His body, face and clothes are those of the riders'
// department (web/people/cast-body.ts), and the walk is the one that people have at
// a show (web/people/crowd-figures.ts), in step with the forelegs beside him. The
// right hand is wherever the rope is, and the arm goes there from the shoulder.
// He is made for the light of the lamps and for some metres of distance.
// In the morning he sweeps the aisle (`sweeper` below), both hands on the broom.
import * as T from 'three'
import {V,clip} from '../../mesh'
import {body,loadCast,packOf} from '../../people/cast-body'
import {bones,carrier} from '../../people/crowd-pack'

const {PI,sin,cos,max,sqrt}=Math,wide=64
const no=(n:string)=>bones.indexOf(n),armOf=(s:'l'|'r')=>({upper:no('upperarm_'+s),lower:no('lowerarm_'+s),hand:no('hand_'+s)}),arm=armOf('r'),left=armOf('l')
export const loadLeader=()=>loadCast()
export const hasLeader=()=>!!packOf('tomek')
export type Leader=ReturnType<typeof leader>
export function leader(world:T.Object3D,low:boolean,broom=false){
 const {frame,names}=packOf('tomek')!,J=Array.from({length:26},(_,b)=>V(frame.joints[3*b],frame.joints[3*b+1],frame.joints[3*b+2])),pose=max(0,names.indexOf('watch'))
 const local=Array.from({length:26},(_,b)=>new T.Quaternion().fromArray(frame.turns,(pose*26+b)*4)),Q=J.map(()=>new T.Quaternion()),A=J.map(()=>V())
 // The right hand is closed as in whichever of his poses holds something the tightest.
 for(const s of ['r','l']){const bent=(p:number)=>[no('fingers_'+s),no('tips_'+s)].reduce((n,b)=>n+Math.acos(Math.min(1,Math.abs(frame.turns[(p*26+b)*4+3]))),0),tight=names.reduce((best,_,p)=>bent(p)>bent(best)?p:best,0);for(const n of ['fingers_'+s,'tips_'+s,'thumb_'+s])if(s==='r'||broom)local[no(n)].fromArray(frame.turns,(tight*26+no(n))*4)}
 const data=new Float32Array(wide*4),stage={value:new T.DataTexture(data,wide,1,T.RGBAFormat,T.FloatType)}
 const live={nearTo:{value:new T.Vector4()},nearEdge:{value:new T.Vector2(0,1)},grain:{value:0},seatGlow:{value:V()},ringGlow:{value:V()},beamed:{value:0},ringed:{value:0}}
 const him=body('tomek',stage,live,low,{x:0,y:0,z:0});world.add(him.mesh)
 // Straight under a lamp every fold of the trousers would be a stripe, white above and
 // black below. In here cloth is smoother than under the sky.
 {const m=him.mesh.material as T.Material,before=m.onBeforeCompile.bind(m);m.onBeforeCompile=(q,r)=>{before(q,r);q.fragmentShader=q.fragmentShader.replace('// The lower edge of a head of hair is no ledge.','if(kind_<.5)lean_=normalize(mix(normalize(slant_),lean_,.3));')};m.customProgramCacheKey=()=>'cast-body-lamps'}
 const q=new T.Quaternion(),axis=[V(1,0,0),V(0,1,0),V(0,0,1)],a=V(),b_=V(),grip=V(),goal=V(),ends=[V(),V()]
 const twist=(b:number,k:0|1|2,angle:number)=>{Q[b].premultiply(q.setFromAxisAngle(axis[k],angle))}
 // The bone from here to there now points along `to`.
 const point=(b:number,next:number,to:T.Vector3)=>{a.subVectors(J[next],J[b]).applyQuaternion(Q[b]).normalize();Q[b].premultiply(q.setFromUnitVectors(a,b_.copy(to).normalize()))}
 const put=(t:number,x:number,y:number,z:number,w:number)=>{data.set([x,y,z,w],t*4)}
 return {
  mesh:him.mesh,
  // The middle of the closed right hand, in the world, since the last step.
  hand:grip,
  // `at` is the ground under him, `step` the angle of his stride, `rope` where the hand
  // wants to be, and `look` how far he turns his head to the horse, in radians.
  step(at:T.Vector3,step:number,rope:T.Vector3,look:number,far:number){
   const drop=-.88*(1-cos(.35*cos(step)))
   for(let b=0;b<26;b++){
    const u=carrier[b]
    if(u<0){Q[b].copy(local[b]);A[b].copy(J[b]);A[b].y+=drop-frame.floor}
    else{Q[b].copy(Q[u]).multiply(local[b]);A[b].subVectors(J[b],J[u]).applyQuaternion(Q[u]).add(A[u])}
    if(b===0){twist(0,1,.05*cos(step));twist(0,0,.025*sin(step))}
    else if(b<4){twist(b,2,-.022);twist(b,1,-.045*cos(step))}
    else if(b===4){twist(b,1,-look*.35)}
    else if(b===5){twist(b,1,-look*.65);twist(b,2,-.10)}
    else if(b===arm.upper){
     // Two bones reach for the rope, and the elbow stays below and a little behind.
     goal.subVectors(rope,at);const l1=J[arm.lower].distanceTo(J[arm.upper]),l2=J[arm.hand].distanceTo(J[arm.lower]),d=a.subVectors(goal,A[b]),l=Math.min(d.length(),(l1+l2)*.985),way=d.clone().normalize(),x=(l1*l1-l2*l2+l*l)/(2*l),h=sqrt(max(0,l1*l1-x*x)),down=V(-.45,-1,.12).addScaledVector(way,-V(-.45,-1,.12).dot(way)).normalize()
     goal.copy(A[b]).addScaledVector(way,l);const elbow=A[b].clone().addScaledVector(way,x).addScaledVector(down,h);point(b,arm.lower,elbow.sub(A[b]))
    }else if(b===arm.lower)point(b,arm.hand,V().subVectors(goal,A[b]))
    else if(b===8)twist(b,2,-.30*cos(step))
    else if(b===10)twist(b,2,.30-.12*cos(step))
    else if(b>=20){
     // The heel comes down, the foot rolls, the toes push, the knee swings through.
     const u_=step+(b&1?PI:0),c=cos(u_),thigh=.36*c+.05,knee=.08+.60*max(0,-sin(u_+.55))**1.6
     twist(b,2,b<22?thigh:b<24?-knee:.20*max(0,c)**3-.52*max(0,-cos(u_+.18))**5-thigh+knee)
    }
   }
   write(at,PI/2,far)
   grip.copy(J[no('fingers_r')]).sub(J[arm.hand]).multiplyScalar(.85).applyQuaternion(Q[arm.hand]).add(A[arm.hand]).add(at)
  },
  // Sweeping. `turn` is where he faces, forward is (sin, cos). `side` is where the
  // broom is between left and right, `work` is 1 while he sweeps and 0 while he stands
  // and leans on it, `look` turns his head and `up` lifts it. `high` and `low_` are the
  // hands on the broom, in his own frame: ahead, up, to the right.
  sweep(at:T.Vector3,turn:number,side:number,work:number,look:number,up:number,high:T.Vector3,low_:T.Vector3,far:number){
   const bow=.075*work+.012,stand=[.17,-.13],drop=-.88*(1-cos(.15))
   for(let b=0;b<26;b++){
    const u=carrier[b]
    if(u<0){Q[b].copy(local[b]);A[b].copy(J[b]);A[b].y+=drop-frame.floor;A[b].x-=.05*work}
    else{Q[b].copy(Q[u]).multiply(local[b]);A[b].subVectors(J[b],J[u]).applyQuaternion(Q[u]).add(A[u])}
    if(b===0)twist(0,1,-.10*side*work)
    else if(b<4){twist(b,2,-bow*1.35);twist(b,1,-.085*side*work)}
    else if(b===4){twist(b,1,-look*.4);twist(b,2,(up-.10)*.4+bow*1.6)}
    else if(b===5){twist(b,1,-look*.6);twist(b,2,(up-.10)*.6+bow*1.6)}
    else if(b===arm.upper)reach(arm,low_,1)
    else if(b===left.upper)reach(left,high,-1)
    else if(b===arm.lower)point(b,arm.hand,V().subVectors(ends[1],A[b]))
    else if(b===left.lower)point(b,left.hand,V().subVectors(ends[0],A[b]))
    else if(b>=20){const s=stand[b&1],knee=.16+.05*side*work*(b&1?1:-1);twist(b,2,b<22?s+knee*.5:b<24?-knee:knee*.5-s)}
   }
   write(at,turn,far)
  },
  // The face: what the day was like, and a blink.
  face(warm:number,time:number){him.face[2]=clip(warm);const t=time%3.7;him.face[5]=t<.16?sin(PI*t/.16):0},
  show(yes:boolean){him.mesh.visible=yes},
  dispose(){world.remove(him.mesh);him.mesh.geometry.dispose();(him.mesh.material as T.Material).dispose();stage.value.dispose()}
 }
 // Two bones reach for a place, the elbow below and away from the body.
 function reach(q:typeof arm,to:T.Vector3,side:number){
  const l1=J[q.lower].distanceTo(J[q.upper]),l2=J[q.hand].distanceTo(J[q.lower]),from=A[q.upper],d=to.clone().sub(from),l=Math.min(d.length(),(l1+l2)*.985),way=d.normalize(),x=(l1*l1-l2*l2+l*l)/(2*l),h=sqrt(max(0,l1*l1-x*x)),down=V(-.35,-1,.55*side),end=ends[side>0?1:0]
  down.addScaledVector(way,-down.dot(way)).normalize();end.copy(from).addScaledVector(way,l);point(q.upper,q.lower,from.clone().addScaledVector(way,x).addScaledVector(down,h).sub(from))
 }
 function write(at:T.Vector3,turn:number,far:number){
   for(let b=0;b<26;b++){
    const t=a.copy(J[b]).applyQuaternion(Q[b]).negate().add(A[b]),{x,y,z,w}=Q[b]
    put(2*b,x,y,z,w);put(2*b+1,.5*(t.x*w+t.y*z-t.z*y),.5*(t.y*w+t.z*x-t.x*z),.5*(t.z*w+t.x*y-t.y*x),-.5*(t.x*x+t.y*y+t.z*z))
   }
   // Along x: his body and the world look the same way.
   put(52,at.x,at.y,at.z,turn);put(53,.62,.62,.62,1);put(54,0,1,.55,0);put(55,1,0,0,0);put(56,0,0,0,0);put(57,J[13].x,J[13].y,J[13].z,0)
   for(const [t,b] of [[58,10],[59,12],[60,11],[61,13]])put(t,A[b].x,A[b].y,A[b].z,0);put(62,A[5].x,A[5].y+.09,A[5].z,0);put(63,J[5].x,J[5].y,J[5].z,0)
   stage.value.needsUpdate=true;him.at(0,far,at.x,at.y,at.z)
 }
}
