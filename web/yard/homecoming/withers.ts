// Where the neck grows out of the withers. The body was made for a horse that carries a rider: the skin over the
// withers lay wholly on the back and a hand's breadth further on wholly on the neck. As soon as he grazed, that hand's
// breadth was pulled out to half a metre, straight as a tent rope, and the withers stood up as its pole.
// Two things are done about it. The skin goes over from the back to the neck little by little, along half a metre
// of the crest. And the strong band that a horse has from the withers to the poll is there: it is drawn straight when
// the head goes down, and takes the skin above it along. As long as he carries his head it changes nothing.
import * as T from 'three'
import {V,clip} from '../../mesh'
import {pasterns} from '../pasterns'

const s3=(a:number,b:number,x:number)=>{const u=clip((x-a)/(b-a));return u*u*(3-2*u)}
// On the standing horse, in metres: where the band leaves the withers, where it comes to the neck, and how far it reaches.
const from=[.27,1.636],to=[.78,1.947],long=Math.hypot(to[0]-from[0],to[1]-from[1]),ax=(to[0]-from[0])/long,ay=(to[1]-from[1])/long
const band={much:.45,deep:.55,ends:.40},over=[.22,.66],lean=.35,low=[1.38,1.60]
// How much of the skin at this place belongs to the neck, if `neck` of it did before and `head` belongs to the head.
export function shareOf(x:number,y:number,neck:number,head:number){
 const up=s3(low[0],low[1],y);return up?neck+(s3(over[0],over[1],x+lean*(y-1.65))*(1-head)-neck)*up:neck
}
// And how much of it is held by the band.
export function bandOf(x:number,y:number,head:number){
 const t=((x-from[0])*ax+(y-from[1])*ay)/long,h=(y-from[1])*ax-(x-from[0])*ay,e=band.ends
 return band.much*s3(-e,e,t)*(1-s3(1-e,1+e,t))*s3(-band.deep,-.02,h)*(1-head)
}
const A=V(),B=V(),P=V(),X=V(),Y=V(),Z=V(),Q=V(),rest=new T.Matrix4().makeBasis(V(ax,ay,0),V(-ay,ax,0),V(0,0,1)).setPosition(from[0],from[1],0).invert(),now=new T.Matrix4()
// The joint of the band for this moment: from the withers, as the back has them, to the crest, as the neck has it.
// `loose()` calls this when every other joint has its place, so the pasterns go along here.
export function hangs(joint:T.Bone,back:T.Matrix4,neck:readonly [T.Matrix4,number][]){
 A.set(from[0],from[1],0).applyMatrix4(back);B.set(0,0,0);Z.setFromMatrixColumn(back,2)
 for(const [m,w] of neck){B.addScaledVector(P.set(to[0],to[1],0).applyMatrix4(m),w);Z.addScaledVector(Q.setFromMatrixColumn(m,2),w)}
 X.subVectors(B,A).divideScalar(long);const thick=Math.cbrt(Math.abs(back.determinant()));Z.addScaledVector(X,-Z.dot(X)/X.lengthSq()).setLength(thick);Y.crossVectors(Z,X).setLength(thick)
 joint.matrix.multiplyMatrices(now.makeBasis(X,Y,Z).setPosition(A),rest);joint.matrixWorldNeedsUpdate=true;pasterns(joint,thick)
}
// Where on the seven links the band comes to the neck.
export const lands=[to[0],to[1]] as const
