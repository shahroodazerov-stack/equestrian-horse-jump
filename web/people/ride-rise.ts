// He gets up again. He has sat there for a moment, on one hand, and has looked where the horse is. Then a foot goes to the
// ground, the weight goes over the hand onto it, the other knee comes under him, and with a hand on the knee in front he stands up.
// Then he lifts that hand to the stands.
// Whoever has seen somebody fall watches for exactly this.
//
// It goes on from the last place of ride-fall.ts and is a function of the time alone, like the fall itself.
import {Quaternion,Vector3} from 'three'
import {clip,mix} from '../mesh'
import {curve} from './ride-seat'
import {bent,framed,spineOf,type Body,type Frame} from './ride-fall'
const V=(x=0,y=0,z=0)=>new Vector3(x,y,z),X=V(1),Y=V(0,1),Z=V(0,0,1)
const about=(axis:Vector3,a:number)=>new Quaternion().setFromAxisAngle(axis,a),smooth=(t:number)=>{const x=clip(t);return x*x*(3-2*x)}
// When he begins, in seconds after he has left the saddle. He stands two and a half seconds later.
export const rises=3.45
const SOLE=.082,KNEE=.062
// Ahead of the place where he sat, towards the side he fell to, and up, in metres; angles in radians. Seconds from `rises`.
const ahead=curve([[0,0],[.42,.03],[.90,.13],[1.35,.17],[1.90,.35],[2.45,.42],[3,.42]])
const aside=curve([[0,0],[.45,.05],[.85,.08],[1.35,.02],[1.95,-.02],[2.5,0],[3,0]])
const lean=curve([[0,.05],[.42,.42],[.85,.80],[1.35,.36],[1.75,.62],[2.15,.40],[2.7,.02],[3.2,.02]])
const curl=curve([[0,.40],[.42,.42],[.85,.22],[1.35,.24],[1.80,.32],[2.6,.06],[3.2,.06]])
const tips=curve([[0,0],[.42,.20],[.85,.34],[1.35,.05],[1.9,0],[3,0]])
// The foot that stands: it is put down once and stays. The other one: under him, back onto its toes, and then beside the first.
const first={x:.47,z:-.13},other={x:curve([[0,.30],[.42,.10],[.92,-.27],[1.40,-.30],[1.78,.10],[2.10,.37],[3,.37]]),z:curve([[0,.22],[.36,.26],[.62,.36],[.95,.15],[1.40,.10],[1.78,.13],[2.10,.12],[3,.12]]),up:curve([[0,0],[.42,.012],[.92,.095],[1.40,.090],[1.76,.12],[2.10,0],[3,0]]),toes:curve([[0,0],[.42,.10],[.92,1.12],[1.40,1.18],[1.78,.55],[2.08,0],[3,0]])}

// sat: where he sat, from fallenAt at `rises`. t: seconds since then. side: to which side he fell. horse: he looks after it.
export function rising(b:Frame,sat:Body,side:number,t:number,horse:Vector3,ground:(x:number,z:number)=>number):Body{
 const go=V(1).applyQuaternion(sat.turn).setY(0).normalize(),yaw=Math.atan2(-go.z,go.x),level=about(Y,yaw),out_=V(0,0,side).applyQuaternion(level)
 const base=sat.hip.clone().setY(0),at=(x:number,z:number)=>base.clone().addScaledVector(go,x).addScaledVector(out_,z),over=(v:Vector3)=>ground(v.x,v.z),leg=b.thigh+b.shin,arm=b.upper+b.fore
 // From how he sat into the lines above.
 const own=smooth(t/.55),tall=SOLE+leg*.972,kneels=KNEE+b.thigh*.97,breath=.012*Math.sin(5.2*t)*(1-.5*smooth((t-2)/1.5))
 const hip=at(ahead(t),aside(t)),floor=over(hip),seat=sat.hip.y-floor
 hip.y=floor+curve([[0,seat],[.42,seat+.03],[.88,mix(seat,kneels,.62)],[1.26,kneels+.022],[1.52,kneels+.035],[2.0,tall*.88],[2.55,tall],[3.2,tall]])(t)
 const turn=sat.turn.clone().slerp(level.clone().multiply(about(Z,-lean(t))).multiply(about(X,side*tips(t))),own),chest=sat.chest.clone().slerp(about(Z,-curl(t)+breath),own)
 const {thoracic}=spineOf(chest),ribs=turn.clone().multiply(chest),on=(v:Vector3)=>v.clone().applyMatrix4(thoracic).applyQuaternion(turn).add(hip)
 // ---- Head: up to the horse, as far as a neck turns, and down at his feet for the moment in which he pushes off.
 const nape=on(b.nape),to=V().subVectors(horse,nape).setY(0).normalize(),front=V(1).applyQuaternion(ribs).setY(0).normalize(),a=Math.atan2(front.z*to.x-front.x*to.z,front.dot(to)),most=1.05
 const looks=about(Y,Math.atan2(-front.z,front.x)+most*Math.tanh(a/most)*(1-smooth((Math.abs(a)-2.5)/.6))*(1-.6*smooth((t-.3)/.4)*(1-smooth((t-1.7)/.7)))).multiply(about(Z,-.42*smooth((t-.2)/.5)*(1-smooth((t-1.6)/.7))))
 const face=sat.face.clone().slerp(looks,own),head=b.face.clone().sub(b.nape).applyQuaternion(ribs.clone().slerp(face,.5)).add(nape)
 const body:Body={hip,turn,chest,face,head,shoulders:[],elbows:[],wrists:[],hands:[],hips:[],knees:[],ankles:[],feet:[]}
 for(const j of [0,1]){
  // ---- Legs
  const out=j?1:-1,low=out===side,joint=V(0,0,b.hip*out).applyQuaternion(turn).add(hip),k=smooth(t/.44)
  const ankle=low?at(other.x(t),other.z(t)):at(first.x,first.z);ankle.y=over(ankle)+SOLE+(low?other.up(t):0)
  const was=sat.ankles[j].clone();ankle.lerpVectors(was,ankle,k);ankle.y+=(low?.03:.07)*Math.sin(Math.PI*k)
  // The lower knee lies outward on the ground until the hips are high enough for it to come under him.
  const wide=low?.96-.90*smooth((t-.72)/.66):.16,pole=go.clone().multiplyScalar(low?1-wide:1-.5*wide).addScaledVector(out_,(low?1:-1)*wide).addScaledVector(Y,low?.12*wide:.25)
  const before=V().subVectors(sat.knees[j],V().lerpVectors(sat.hips[j],sat.ankles[j],.5)).normalize();pole.normalize().multiplyScalar(own).addScaledVector(before,1-own)
  const knee=bent(joint,ankle,b.thigh,b.shin,pole,over(joint)+KNEE-(low?2*smooth((t-.02)/.30):0)),shank=V().subVectors(knee,ankle).normalize()
  const toes=low?other.toes(t):0,flat=go.clone().addScaledVector(out_,(low?1:-1)*.20).normalize(),tip=flat.multiplyScalar(Math.cos(toes)).addScaledVector(Y,-Math.sin(toes)-.02).normalize()
  const across=V().crossVectors(tip,Math.abs(tip.dot(shank))>.97?Y:shank).normalize()
  body.hips.push(joint);body.knees.push(knee);body.ankles.push(ankle);body.feet.push(sat.feet[j].clone().slerp(framed(tip,V().crossVectors(across,tip),across),k))
 }
 for(const j of [0,1]){
  // ---- Arms: the lower hand stays where it is until the knee is under him, the other one pushes on the knee in front.
  const out=j?1:-1,low=out===side,shoulder=on(V(b.shoulder.x,b.shoulder.y,b.shoulder.z*out)),side_=out_.clone().multiplyScalar(low?1:-1)
  const hangs=shoulder.clone().addScaledVector(Y,-arm*.955).addScaledVector(go,.05+.03*Math.sin(2.1*t+j)).addScaledVector(side_,.07),wrist=sat.wrists[j].clone()
  const holds=body.knees[j].clone().addScaledVector(Y,-.13+.205*smooth((t-.80)/.5)).addScaledVector(go,.09-.14*smooth((t-.80)/.5))
  if(low)wrist.lerp(hangs,smooth((t-.88)/.75));else{wrist.lerp(holds,smooth((t-.15)/.6));wrist.lerp(hangs,smooth((t-1.62)/.75))}
  // To those who have held their breath: nothing has happened to him.
  if(!low)wrist.lerp(shoulder.clone().addScaledVector(go,.17).addScaledVector(side_,.25).addScaledVector(Y,.31),smooth((t-2.2)/.75))
  const lie=over(wrist)+.052;wrist.y=Math.max(wrist.y,lie)
  const pole=go.clone().multiplyScalar(-.8).addScaledVector(side_,.55).addScaledVector(Y,-.1),before=V().subVectors(sat.elbows[j],V().lerpVectors(sat.shoulders[j],sat.wrists[j],.5)).normalize();pole.normalize().multiplyScalar(own).addScaledVector(before,1-own)
  const elbow=bent(shoulder,wrist,b.upper,b.fore,pole,over(shoulder)+.05),fore=V().subVectors(wrist,elbow).normalize(),z=side_.clone().multiplyScalar(out).addScaledVector(go,-.35*out)
  z.addScaledVector(fore,-z.dot(fore)).normalize()
  const loose=low?smooth((t-.88)/.5):smooth((t-.10)/.5)
  body.shoulders.push(shoulder);body.elbows.push(elbow);body.wrists.push(wrist);body.hands.push(sat.hands[j].clone().slerp(framed(fore,V().crossVectors(z,fore),z),loose))
 }
 return body
}
