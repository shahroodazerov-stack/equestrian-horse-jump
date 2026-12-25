// A hand that lies on the neck. He pats her after the last fence, he strokes her on the way home, and what one
// sees from outside has to be a palm on a coat: not a hand in the air above it.
//
// Where it lies and how it is turned come from the coat as it stands at this tick. When the place is too far for his arm his
// trunk goes after it, and what he can't lean he takes nearer to the withers. Nothing here remembers anything.
import {Matrix4,Quaternion,Vector3,type SkinnedMesh} from 'three'
import {clip,mix} from '../mesh'
import {CREST,neckAt,widthAt,type Coat} from './ride-fists'
const {cos,sin,abs,exp,hypot,min,max}=Math
// How he holds a hand that pats, thumb first, in the states of hands.ts: nearly flat, the thumb beside the first finger.
// So much of an arm is not quite straight.
export const ARM=.55
export const PATS=[2.8,.15,.15,.20,.25] as const
// Where such a hand touches, metres in its own frame, of the right one: thumb, first to little finger, heel and edge of the palm.
const SKIN=[[0,.062,-.043],[.066,.044,-.027],[.077,.012,-.009],[.067,-.007,-.004],[.048,-.018,.008],[-.048,.002,.007],[.020,-.018,.008]] as const
// How the palm lies in that frame, how the fingers point along the neck, and the place nearest to him, just before the withers.
const PALM=.44,FINGERS=.16,WITHERS=.45
export type Touch={side:number,much:number,x:number,y:number,off:number}
const m=new Matrix4(),X=new Vector3(),Y=new Vector3(),Z=new Vector3(),p=new Vector3(),q=new Quaternion()
// The same place on the neck so much nearer to him, from 0 to 1.
const nearer=({x,y}:Touch,k:number)=>{const x1=mix(x,min(x,WITHERS),k);return [x1,y+CREST(x1)-CREST(x)] as const}
export function touchAt(coat:Coat,horse:SkinnedMesh,on:Touch,near=0):{at:Vector3,turn:Quaternion}{
 const {side,off}=on,[x1,y1]=nearer(on,near),w=(a:number,b:number)=>widthAt(coat.wide,x1+a,y1+b),d=.03
 Z.set(-side*clip((w(2*d,0)-w(-d,0))/(3*d),-.6,.6),-side*clip((w(0,d)-w(0,-d))/(2*d),-1.2,.6),1).normalize()
 X.set(cos(FINGERS),sin(FINGERS),0);X.addScaledVector(Z,-X.dot(Z)).normalize();Y.crossVectors(Z,X)
 const turn=new Quaternion().setFromRotationMatrix(m.makeBasis(X,Y,Z)).multiply(q.setFromAxisAngle(X.set(1,0,0),side*PALM)),at=new Vector3(x1,y1,side*w(.03,0))
 // The neck is round and the hand gives: it turns until fingers and heel, thumb and little finger are as near to the coat.
 const gap=(k:number)=>{p.set(SKIN[k][0],SKIN[k][1],side*SKIN[k][2]).applyQuaternion(turn).add(at);return (side*p.z-widthAt(coat.wide,p.x,p.y))*abs(Z.z)}
 let least=0
 for(let i=0;i<3;i++){
  const g=SKIN.map((_,k)=>gap(k));least=min(...g);if(i===2)break
  const over=.8*clip((.5*(g[0]+g[1])-.5*(g[4]+g[6]))/.066,-.5,.5),along=.8*clip(((g[1]+g[2]+g[3])/3-g[5])/.118,-.4,.4)
  turn.premultiply(q.setFromAxisAngle(X.set(1,0,0).applyQuaternion(turn),-side*over)).premultiply(q.setFromAxisAngle(Y.set(0,1,0),side*along))
 }
 at.addScaledVector(Z,side*(off-least-.004))
 neckAt(coat,horse,x1,m);at.applyMatrix4(m)
 // The mean of some bones is not quite a turn.
 X.setFromMatrixColumn(m,0).normalize();Z.setFromMatrixColumn(m,2);Z.addScaledVector(X,-Z.dot(X)).normalize();Y.crossVectors(Z,X)
 return {at,turn:new Quaternion().setFromRotationMatrix(m.makeBasis(X,Y,Z)).multiply(turn)}
}
// How far his arm is too short for a place, metres, from a shoulder.
const short=(coat:Coat,horse:SkinnedMesh,on:Touch,near:number,shoulder:Vector3,arm:number)=>{const [x1,y1]=nearer(on,near);neckAt(coat,horse,x1,m);return p.set(x1,y1,on.side*(widthAt(coat.wide,x1,y1)+.03+on.off)).applyMatrix4(m).distanceTo(shoulder)-arm}
// How far he leans after it, `most` at most: a trunk that leans by one radian brings the shoulder this far.
const BRINGS=.45
export function leansFor(coat:Coat,horse:SkinnedMesh,on:readonly Touch[],shoulder:(side:number)=>Vector3,arm:number,most:number){
 const x=max(...on.map(q=>short(coat,horse,q,0,shoulder(q.side),arm)));return most*(1-exp(-.5*(x+hypot(x,.05))/(BRINGS*most)))
}
// And what is missing then he takes nearer to him: the farther along the neck the better, and what his arm is too short for
// weighs more with every centimetre. A hard limit would let the hand leap as the neck comes into reach.
const EVEN=.04
export function nearFor(coat:Coat,horse:SkinnedMesh,on:Touch,shoulder:Vector3,arm:number){
 const costs=(k:number)=>{const x=short(coat,horse,on,k,shoulder,arm),e=.5*(x+hypot(x,.03))/.05;return e*e+.6*k}
 // On some necks two places cost nearly the same, and the cheaper of the two changes within three ticks: the hand leapt there by a
 // centimetre and a half. So it is the mean of all places, and what costs more than the best one counts for little.
 const all=Array.from({length:21},(_,i)=>costs(i/20)),best=min(...all);let sum=0,much=0
 all.forEach((c,i)=>{const w=exp((best-c)/EVEN);sum+=w*i/20;much+=w})
 return sum/much
}
