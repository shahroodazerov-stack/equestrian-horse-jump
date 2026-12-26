import * as T from 'three'
import {V} from './mesh'
import {CHEST,PASTERN,limber} from './horse/rig-bend'
import type {Neck} from './horse/muscles'

// Joint centres of the fitted body, in metres. +X to the nose, +Y up and
// +Z to the horse's right. tools/assets/horse/body.py shares this table.
const joints={
 F:[V(.690,1.225,.167),V(.490,.950,.167),V(.620,.544,.167),V(.620,.178,.167),V(.699,0,.167)],
 H:[V(-.735,1.300,.167),V(-.510,.955,.167),V(-.845,.560,.167),V(-.784,.178,.167),V(-.710,0,.167)]
}
export const neckRoot=V(.575,1.46,0),poll=V(1.08,1.969,0)
export function landmarks(i:number){
 return joints[i%2?'F':'H'].map(p=>V(p.x,p.y,i<2?-p.z:p.z))
}
const chain=['LH','LF','RH','RF']
const names=(i:number)=>i%2?['Blade','Upper','Elbow','Lower','Carpus','Cannon','Fetlock','Foot']:['Hip','Upper','Stifle','Lower','Hock','Cannon','Fetlock','Foot']
const binding=[0,1,2,3].map(landmarks)
const p=V(),q=V(),a=new T.Quaternion(),b=new T.Quaternion(),one=V(1,1,1),scratch=new T.Matrix4(),raised=new T.Matrix4()
// A joint turned half way between its neighbours keeps the volume of the
// skin that a straight blend of two matrices would pinch. share is how far it turns with the
// second one, held how far it goes along with it at that place.
function between(out:T.Matrix4,u:T.Matrix4,v:T.Matrix4,at:T.Vector3,share=.5,held=share){
 a.setFromRotationMatrix(u);b.setFromRotationMatrix(v);a.slerp(b,share)
 p.copy(at).applyMatrix4(u);q.copy(at).applyMatrix4(v);p.lerp(q,held)
 out.compose(V(),a,one)
 q.copy(at).applyMatrix4(out)
 return out.setPosition(p.sub(q))
}
// Where the loin meets the croup. The skin goes from one to the other within a hand's breadth there, so the loin has to
// be where the croup is: when it hung half way between croup and ribs, a croup that sinks by 8 cm at the canter
// left a step of 4 cm behind it. Now the long way to the saddle takes that up, in one curve.
const lumbar=V(-.44,1.36,0),ROUND=.24
// The upper border of the blade, about which it turns.
export const border=V(.41,1.545,0)
export type Life={breath:number,jaw:number,flare:number,blink:number,ears:T.Euler[],work?:number[]}
export type Fit={ear:number[],lid:number[],gaze:number[],eye:number[],jaw:number[],nostril:number[]}
export function articulate(skeleton:T.Skeleton,fit:Fit){
 limber(skeleton)
 const at=new Map(skeleton.bones.map(bone=>[bone.name,bone]))
 const bone=(name:string)=>{
  const found=at.get(name)
  if(!found)throw Error('Missing horse joint '+name)
  found.matrixAutoUpdate=false
  return found
 }
 const [spine,loin,pelvis,root,neck,nape,head,front]=['Spine','Loin','Pelvis','NeckRoot','Neck','Nape','Poll',CHEST].map(bone)
 const legs=chain.map((l,i)=>names(i).map(k=>bone(l+k))),pasterns=chain.map(l=>bone(l+PASTERN))
 const jaw=bone('Jaw'),sides=['L','R'].map(s=>({ear:bone(s+'Ear'),nostril:bone(s+'Nostril'),lid:bone(s+'Lid'),ribs:bone(s+'Ribs')}))
 const inverse=new T.Matrix4(),turn=new T.Quaternion(),from=V(),to=V(),pivot=V()
 const place=(o:T.Bone,m:T.Matrix4)=>{o.matrix.copy(m);o.matrixWorldNeedsUpdate=true}
 // Rotate a small part about its own root in the frame of its parent.
 function about(o:T.Bone,parent:T.Matrix4,centre:T.Vector3,r:T.Euler){
  scratch.makeRotationFromEuler(r);p.copy(centre).applyMatrix4(scratch)
  scratch.setPosition(q.copy(centre).sub(p));o.matrix.multiplyMatrices(parent,scratch);o.matrixWorldNeedsUpdate=true
 }
 const euler=new T.Euler(),V3=(v:number[],side:number)=>V(v[0],v[1],Math.abs(v[2])*side)
 const ear=[-1,1].map(s=>V3(fit.ear,s)),eye=[-1,1].map(s=>V3(fit.eye,s)),hinge=V(...fit.jaw as [number,number,number])
 const rib=[-1,1].map(s=>V(.10,1.2,.30*s))
 // The upper lid turns about the line between the corners of the eye.
 const corner=V(fit.lid[0],fit.lid[1],0).normalize(),lift=new T.Matrix4()
 return function set(trunk:T.Matrix4,hips:T.Matrix4,crest:T.Matrix4,face:T.Matrix4,limbs:T.Matrix4[][],shoulders:T.Vector3[],life:Life,chest=trunk,arch=0,crown=0,shape?:Neck){
  place(spine,trunk);place(front,chest);place(pelvis,hips);place(neck,shape||crown?raised.makeTranslation(-.70*(crown+(shape?.up??0)),.71*(crown+(shape?.up??0)),shape?.side??0).premultiply(crest):crest);place(head,face)
  between(loin.matrix,trunk,hips,lumbar,.62,.95);between(root.matrix,chest,neck.matrix,neckRoot)
  // crown: the neck between withers and poll is carried up into an arch, or the throat stands
  // out below it. Its two ends stay where they are.
  // A back that rounds stands higher between its two ends than a hinge would, by arch a hand's breadth or two behind the saddle.
  if(arch){scratch.makeRotationZ(arch/ROUND);p.copy(lumbar).applyMatrix4(scratch);scratch.setPosition(q.copy(lumbar).sub(p));loin.matrix.multiply(scratch)}
  between(nape.matrix,neck.matrix,face,poll)
  // Thick when it is short and thin when it is long (neckOf in horse/muscles.ts). Skin, mane, plaits and straps hang on these joints and go along.
  if(shape){neck.matrix.multiply(raised.makeScale(1,1,shape.wide));root.matrix.multiply(raised.makeScale(1,1,1+.5*(shape.wide-1)))}
  for(const o of [loin,root,nape])o.matrixWorldNeedsUpdate=true
  inverse.copy(chest).invert()
  limbs.forEach((m,i)=>{
   const [H,A,B,C]=binding[i],l=legs[i]
   place(l[1],m[0]);place(l[3],m[1]);place(l[5],m[2]);place(l[7],m[3])
   // Whoever gives no fifth matrix has pastern and hoof in one piece.
   const pastern=m[4]??m[3];place(pasterns[i],pastern)
   if(i%2){
    // The blade swings about its upper border as the shoulder travels.
    pivot.copy(border).setZ(H.z*.62)
    from.subVectors(H,pivot);to.copy(shoulders[i]).applyMatrix4(inverse).sub(pivot)
    const slide=to.length()-from.length()
    turn.setFromUnitVectors(from.clone().normalize(),to.normalize())
    scratch.compose(V(),turn,one);p.copy(pivot).applyMatrix4(scratch)
    scratch.setPosition(q.copy(pivot).sub(p).addScaledVector(to,.8*slide))
    l[0].matrix.multiplyMatrices(chest,scratch)
   }else{
    between(l[0].matrix,hips,m[0],H)
    // The pushing quarter draws together and stands out, the resting one hangs.
    const work=life.work?.[i/2]??.4,side=i?1:-1,full=work-.4
    scratch.makeScale(1-.05*full,1+.03*full,1+.30*full)
    scratch.setPosition(-.70*.05*full,-1.38*.03*full+.010*full,-side*.12*.30*full)
    l[0].matrix.multiply(scratch)
   }
   between(l[2].matrix,m[0],m[1],A);between(l[4].matrix,m[1],m[2],B);between(l[6].matrix,m[2],pastern,C)
   for(const o of l)o.matrixWorldNeedsUpdate=true
  })
  about(jaw,face,hinge,euler.set(0,0,-life.jaw))
  sides.forEach((s,i)=>{
   const side=i?1:-1
   about(s.ear,face,ear[i],life.ears[i])
   lift.makeRotationAxis(corner,-side*(1.02*life.blink-.03));p.copy(eye[i]).applyMatrix4(lift)
   lift.setPosition(q.copy(eye[i]).sub(p));s.lid.matrix.multiplyMatrices(face,lift);s.lid.matrixWorldNeedsUpdate=true
   scratch.makeTranslation(.0016*life.flare,.0022*life.flare,.0055*side*life.flare)
   s.nostril.matrix.multiplyMatrices(face,scratch);s.nostril.matrixWorldNeedsUpdate=true
   // The ribs swing out like a door: hinged behind the elbow, where the girth holds them, and widest behind the last one. Pushed out all
   // alike they moved by two centimetres a stride, under his rider's leg, and the flank that everybody sees from behind stood still.
   scratch.makeRotationY(side*.058*life.breath);p.copy(rib[i]).applyMatrix4(scratch)
   scratch.setPosition(rib[i].x-p.x-.002*life.breath,rib[i].y-p.y-.003*life.breath,rib[i].z-p.z+.004*side*life.breath)
   s.ribs.matrix.multiplyMatrices(trunk,scratch);s.ribs.matrixWorldNeedsUpdate=true
  })
 }
}
