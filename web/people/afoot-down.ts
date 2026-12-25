// Getting down from the horse, 2.6 seconds: the feet leave the irons, the trunk goes forward over the
// hands, the right leg swings back over the croup, and he lies across the saddle for a moment and slides down along
// it. The knees give when he lands. One hand stays on the pommel until he has his balance. Then
// he turns to the horse and stands as afoot.ts has it.
//
// It begins with the seat that was drawn last and ends with the first moment of the loop, joint for
// joint, for all six bodies. The frame is that of the horse: X ahead, Y up, Z to its right. He gets down on the left.
import {Quaternion,Vector3} from 'three'
import {clip,mix} from '../mesh'
import {bent,framed,spineOf,type Frame,type Seated} from './ride-fall'
import type {Standing} from './afoot'
export const DOWN=2.6
const {exp,sqrt}=Math,V=(x=0,y=0,z=0)=>new Vector3(x,y,z),about=(a:Vector3,by:number)=>new Quaternion().setFromAxisAngle(a,by),X=V(1),Y=V(0,1),Z=V(0,0,1)
const ease=(t:number)=>{const x=clip(t);return x*x*(3-2*x)},bell=(t:number,long:number,up:number,down:number)=>t<=0||t>=long?0:ease(t/up)*ease((long-t)/down)
// A way through places at given seconds, without a corner. At both ends it stands still.
function through(keys:readonly (readonly [number,Vector3])[]){
 const slope=keys.map((k,i)=>i&&i<keys.length-1?keys[i+1][1].clone().sub(keys[i-1][1]).multiplyScalar(1/(keys[i+1][0]-keys[i-1][0])):V())
 return (t:number)=>{let i=0;while(i<keys.length-2&&t>=keys[i+1][0])i++;const [a,p]=keys[i],[b,q]=keys[i+1],h=b-a,u=clip((t-a)/h),u2=u*u,u3=u2*u;return p.clone().multiplyScalar(2*u3-3*u2+1).addScaledVector(slope[i],(u3-2*u2+u)*h).addScaledVector(q,-2*u3+3*u2).addScaledVector(slope[i+1],(u3-u2)*h)}
}
const grip=(x:Vector3,z:Vector3)=>{const a=x.clone().normalize(),c=z.clone().addScaledVector(a,-a.dot(z)).normalize();return framed(a,V().crossVectors(c,a),c)}
const pole=(joint:Vector3,a:Vector3,b:Vector3)=>joint.clone().sub(a.clone().add(b).multiplyScalar(.5)).normalize()
// `from` is the seat, `end` how he stands afterwards.
export function getsDown(b:Frame,from:Seated,end:Standing,t:number,SOLE:number):Standing{
 const leg=b.thigh+b.shin,[,shoulderY,wide]=b.shoulder.toArray(),land=1.46,over=ease((t-.30)/.75),done=ease((t-1.98)/.62),x0=from.hip.x,y0=from.hip.y,at=.08,out=-.60
 // ---- Which way he looks with his hips: ahead, then at the horse's side, then as he will stand.
 const yawOf=(q:Quaternion)=>{const v=V(1).applyQuaternion(q);return Math.atan2(-v.z,v.x)},last=yawOf(end.turn),yaw=mix(-1.32*ease((t-.45)/.80),last,ease((t-1.72)/.80))
 const tilt=-(.16*ease(t/.35)+.62*bell(t-.15,1.35,.55,.62)),pelvis=about(Y,yaw).multiply(about(Z,tilt)).multiply(about(X,.20*bell(t-.40,.95,.40,.45)))
 const turn=from.turn.clone().slerp(pelvis,ease(t/.45)).slerp(end.turn,done)
 // ---- The feet. The right one goes over the croup and well clear of it.
 const L=V(at+.115,SOLE,out-.02),R=V(at-.105,SOLE,out),mid=V(mix(at,end.ankles[0].x,.62),SOLE+.055,mix(out,end.ankles[0].z,.6)-.05),la=from.ankles[0],ra=from.ankles[1]
 const ankles=[
  t<land?through([[0,la],[.22,la.clone().add(V(-.050,.015,-.075))],[.80,V(x0+.02,y0-leg*.93,-.44)],[1.18,V(at+.05,y0-leg*1.12,out+.10)],[land,L]])(t):t<1.80?L.clone():t<2.14?through([[1.80,L],[1.97,mid],[2.14,end.ankles[0].clone().add(V(-.20,0,-.05))]])(t):t<2.36?end.ankles[0].clone().add(V(-.20,0,-.05)):through([[2.36,end.ankles[0].clone().add(V(-.20,0,-.05))],[2.47,end.ankles[0].clone().add(V(-.09,.035,-.03))],[2.60,end.ankles[0]]])(t),
  t<land+.05?through([[0,ra],[.22,ra.clone().add(V(-.060,.015,.075))],[.55,V(x0-.46,y0-.22,.42)],[.80,V(x0-.60,y0+.17,.10)],[1.00,V(x0-.50,y0-.02,-.36)],[1.22,V(at-.20,y0-leg*.80,out-.02)],[land+.05,R]])(t):t<2.08?R.clone():through([[2.08,R],[2.24,R.clone().lerp(end.ankles[1],.5).add(V(0,.065,-.03))],[2.40,end.ankles[1]]])(t)]
 const footYaw=(j:number)=>mix(-1.32+(j?-.16:.16),yawOf(end.feet[j]),ease((t-(j?2.06:1.82))/.34)),toes=.55*bell(t-.45,1.0,.35,.30)
 const feet=[0,1].map(j=>from.feet[j].clone().slerp(about(Y,j?-1.32*ease((t-.75)/.5):yaw).multiply(about(Z,-toes)),ease((t-.05)/.45)).slerp(about(Y,footYaw(j)).multiply(about(Z,t>land&&t<1.7?0:-.4*bell(t-(j?2.06:1.82),.36,.12,.16))),ease((t-land+.20)/.20)).slerp(end.feet[j],ease((t-2.3)/.3)))
 // ---- The hips: up over the hands, across, down along the saddle, and the knees take it.
 const stand=SOLE+leg*.965,hip=through([[0,from.hip],[.42,V(x0+.055,y0+.055,-.02)],[.86,V(x0+.09,y0+.10,-.17)],[1.14,V(at,y0-.16,-.40)],[land,V(at,stand+.02,out+.055)],[1.64,V(at-.01,stand-.125,out+.01)],[1.92,V(at+.10,stand-.01,out-.04)],[2.60,end.hip]])(t)
 const joints=(h:Vector3)=>[-1,1].map(s=>V(0,0,b.hip*s).applyQuaternion(turn).add(h))
 // Nobody has longer legs than he has: over a foot that stands the hips come down, a foot in the air comes along.
 if(t>land-.06){const w=ease((t-land+.06)/.10),room=joints(hip).map((j,i)=>{const d=j.clone().sub(ankles[i]);return ankles[i].y+sqrt(Math.max(.05,(.983*leg)**2-d.x*d.x-d.z*d.z))-j.y}),soft=.008,most=-soft*Math.log(exp(-room[0]/soft)+exp(-room[1]/soft));if(most<0)hip.y+=most*w*(1-done*ease((t-2.45)/.15))}
 const hips=joints(hip);hips.forEach((h,j)=>{const d=ankles[j].clone().sub(h),far=d.length();if(far>.983*leg)ankles[j].copy(h).addScaledVector(d,.983*leg/far)})
 // ---- Trunk and head.
 const chest=from.chest.clone().slerp(about(Z,-.10-.52*bell(t,1.50,.55,.60)-.20*bell(t-land+.05,.60,.16,.36)).multiply(about(Y,-.16*over*(1-done))),ease(t/.35)).slerp(end.chest,done)
 const ribs=turn.clone().multiply(chest),{thoracic}=spineOf(chest),place=(v:Vector3)=>v.clone().applyMatrix4(thoracic).applyQuaternion(turn).add(hip)
 // He looks where he will land, then at the horse.
 const face=from.face.clone().slerp(about(Y,mix(-.10,-.75,over)).multiply(about(Z,-.42-.22*bell(t-.7,.9,.3,.4))),ease((t-.05)/.40)).slerp(about(Y,mix(-1.05,yawOf(end.face),ease((t-1.7)/.7))).multiply(about(Z,-.06)),ease((t-1.42)/.42)).slerp(end.face,done)
 const nape=place(b.nape),neck=ribs.clone().slerp(face,.5),free=b.face.clone().sub(b.nape).applyQuaternion(neck).add(nape),head=free.clone().add(from.head.clone().sub(free).multiplyScalar(1-ease(t/.35))).lerp(end.head,done)
 // ---- The hands: the right one on the pommel, the left one in the mane, and they stay there until he stands.
 const mane=V(x0+.60,y0+.030,-.075),pommel=V(x0+.335,y0+.035,-.015),flatOn=(j:number)=>grip(V(.80,-.10,j?-.50:.35),j?V(.10,1,-.10):V(-.10,-1,.10))
 const shoulders:Vector3[]=[],elbows:Vector3[]=[],wrists:Vector3[]=[],hands:Quaternion[]=[],knees:Vector3[]=[],flat:number[]=[],closed:number[]=[]
 for(const j of [0,1]){
  const s=j?1:-1,own=place(V(b.shoulder.x,shoulderY,wide*s)),shoulder=own.clone().add(from.shoulders[j].clone().sub(own).multiplyScalar(1-ease(t/.35))).lerp(end.shoulders[j],done),leaves=j?1.78:1.60,k=ease((t-leaves)/(2.55-leaves)),w=ease((t-(j?.04:.10))/.30)
  const hold=(j?pommel:mane).clone().add(V(-.055,.045,j?.0:-.020)),wrist=from.wrists[j].clone().lerp(hold,w)
  // From there to where it belongs, in front of the body and not through it.
  wrist.lerp(end.wrists[j],k).add(V(0,-.10,-.10).multiplyScalar(4*k*(1-k)*(j?1:.6)))
  const bend=pole(from.elbows[j],from.shoulders[j],from.wrists[j]).lerp(V(-.50,.05,s*.75).lerp(V(-.42,-.80,s*.52),ease((t-.55)/.55)).applyQuaternion(about(Y,yaw)),w).lerp(pole(end.elbows[j],end.shoulders[j],end.wrists[j]),ease((t-leaves)/.5)).normalize()
  elbows.push(bent(shoulder,wrist,b.upper,b.fore,bend,0));shoulders.push(shoulder);wrists.push(wrist)
  hands.push(from.hands[j].clone().slerp(flatOn(j),w).slerp(end.hands[j],k));flat.push(mix(.35*w,end.flat[j],k));closed.push(mix(mix(1,.45,w),end.closed[j],k))
  const toe=V(1,0,0).applyQuaternion(feet[j]).setY(0),knee=pole(from.knees[j],hips[j],from.ankles[j]).lerp(j?V(.35,-.30,.75).lerp(toe.clone(),ease((t-.95)/.4)):toe.clone(),ease(t/.45)).normalize()
  knees.push(bent(hips[j],ankles[j],b.thigh,b.shin,knee.lerp(pole(end.knees[j],end.hips[j],end.ankles[j]),done).normalize(),0))
 }
 const strain=bell(t-.35,1.2,.4,.5),f={...end.face_};f.press=mix(f.press,.35,strain);f.blow=Math.max(f.blow,.5*bell(t-land-.05,.8,.15,.5))
 return {...end,hip,turn,chest,face,head,shoulders,elbows,wrists,hands,hips,knees,ankles,feet,face_:f,gaze:end.gaze*done,raise:mix(-.15*ease(t/.3),end.raise,done),close:mix(.10*bell(t-land+.05,.3,.08,.15),end.close,done),flat,closed,sway:end.sway*done+.10*bell(t-land+.02,.7,.15,.45)}
}
