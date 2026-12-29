// The legs of a foal in motion. He is worked out as a grown horse, and then each part is drawn in towards the joint that it hangs on
// (shaping in web/yard/loose.ts): the trunk towards the belly, the thigh towards the stifle. Standing, that was put together again by one
// step to the side. In a stride it was not: the thigh turned about a place that is no hip, its head went 12 to 18 cm out of the pelvis, and
// the skin between seat bone and thigh fell in to a black gap. Here each leg begins where his own hip or shoulder is. The fetlock stays
// where it stands, no bone changes its length, and what is left over is shared out between stifle, hock and thigh. Where that is not enough,
// at the end of a long stride, the heel comes up over the toe.
import * as T from 'three'
import {landmarks} from '../anatomy'
import {bearingToe} from '../hoof'

const V=()=>new T.Vector3(),bind=[0,1,2,3].map(landmarks),line=[V(),V(),V(),V()],was=[V(),V(),V()],root=V(),d=V(),e=V(),tip=V(),over=V()
const turn=[new T.Quaternion(),new T.Quaternion(),new T.Quaternion(),new T.Quaternion()],half=new T.Quaternion(),m=new T.Matrix4(),still=new T.Quaternion(),heel=new T.Quaternion()
const HEEL=.55   // how far the heel may come up, in radians
// Turns a bone by q in the frame of the horse, and brings the point p of the sculpture to `to`.
function carry(b:T.Matrix4,q:T.Quaternion,p:T.Vector3,to:T.Vector3){
 b.premultiply(m.makeRotationFromQuaternion(q));d.copy(p).applyMatrix4(b);b.elements[12]+=to.x-d.x;b.elements[13]+=to.y-d.y;b.elements[14]+=to.z-d.z
}
// bones: from hip or blade down to the foot, eight of them, already drawn in. trunk is what the hip hangs on, drawn in too: the pelvis,
// for a foreleg the blade. hoof: what is nailed to the foot. Says how far the leg was too short for its hip in the end, in metres.
export function rooted(i:number,bones:readonly T.Bone[],trunk:T.Matrix4,hoof?:T.Matrix4):number{
 const [H,A,B,C,D]=bind[i],[p0,p1,p2,p3]=line,foot=bones[7].matrix
 p0.copy(H).applyMatrix4(bones[1].matrix);p1.copy(A).applyMatrix4(bones[1].matrix);p2.copy(B).applyMatrix4(bones[3].matrix);p3.copy(C).applyMatrix4(bones[5].matrix)
 for(let k=0;k<3;k++)was[k].subVectors(line[k+1],line[k])
 const long=[was[0].length(),was[1].length(),was[2].length()],all=long[0]+long[1]+long[2]
 root.copy(H).applyMatrix4(trunk);d.subVectors(root,p0)
 // The joints between go along by their share, and that is nearly it.
 p1.addScaledVector(d,.70);p2.addScaledVector(d,.28)
 const most=all*.9985;p3.copy(C).applyMatrix4(foot)
 if(root.distanceTo(p3)>most){
  // Over the toe, about the line across the hoof, as little as will do.
  tip.set(D.x+bearingToe,0,D.z).applyMatrix4(foot);over.setFromMatrixColumn(foot,2).normalize();const from=d.subVectors(p3,tip).clone();let low=0,high=HEEL
  const up=(a:number)=>p3.copy(from).applyQuaternion(heel.setFromAxisAngle(over,-a)).add(tip)
  for(let n=0;n<9;n++){const a=(low+high)/2;if(root.distanceTo(up(a))>most)low=a;else high=a}
  up(high);m.makeRotationFromQuaternion(heel);d.copy(tip).applyMatrix4(m);m.setPosition(tip.x-d.x,tip.y-d.y,tip.z-d.z);foot.premultiply(m);hoof?.premultiply(m)
 }
 // A leg that still cannot reach is not pulled out longer. The hip gives way.
 const far=root.distanceTo(p3),short=Math.max(0,far-most);if(short>0)root.lerp(p3,short/far)
 p0.copy(root)
 for(let n=0;n<12;n++){
  p1.sub(p0).setLength(long[0]).add(p0);p2.sub(p1).setLength(long[1]).add(p1)
  // Back from the foot, which does not move.
  p2.sub(p3).setLength(long[2]).add(p3);if(Math.abs(p2.distanceTo(p1)-long[1])<2e-5)break
  p1.sub(p2).setLength(long[1]).add(p2)
 }
 for(let k=0;k<3;k++)turn[k].setFromUnitVectors(d.copy(was[k]).normalize(),e.subVectors(line[k+1],line[k]).normalize())
 // The skin over a hip goes along by half. A blade has its own way.
 carry(bones[0].matrix,i%2?still:half.slerpQuaternions(still,turn[0],.5),H,p0);carry(bones[1].matrix,turn[0],A,p1)
 carry(bones[2].matrix,half.slerpQuaternions(turn[0],turn[1],.5),A,p1);carry(bones[3].matrix,turn[1],B,p2)
 carry(bones[4].matrix,half.slerpQuaternions(turn[1],turn[2],.5),B,p2);carry(bones[5].matrix,turn[2],C,p3)
 carry(bones[6].matrix,half.slerpQuaternions(turn[2],still,.5),C,p3)
 return short
}
