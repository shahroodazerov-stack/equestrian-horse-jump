import type {Object3D,Mesh,Material,Matrix4,Skeleton} from 'three'
// The lens sits where the face is, so the head and the trunk are left out of that one
// picture: helmet, chin strap, collar and jacket (web/people/suit.ts). The hands and the reins stay,
// and the sleeves are changed for some that are made to be seen from near by (web/costume/sleeve.ts). Shadows and reflections come from other
// materials and stay too.
// When the horse throws up his neck the rider goes past it and the lens stays behind him. Then
// his own arms would hang before it like curtains, so they are left out for that moment too.
// The fleece between saddle and saddle cloth stays: it ends under the head of the saddle now, and what one sees of it
// is a little wool on both sides of the pommel, as on a real one. While it came out before the saddle it was left out.
export function headless(rider:Object3D,on:boolean,armless?:boolean){
 rider.userData.headless=on;if(armless!==undefined)rider.userData.armless=armless
 const bare=on&&!!rider.userData.armless
 rider.traverse(o=>{
  // The clothes are one mesh and know which of them are worn on the head.
  if(o.userData.saddle)o.visible=on&&!bare
  if(o.userData.afar)o.visible=!on
  const m=(o as Mesh).material as Material|undefined
  if(o.userData.bare){o.userData.bare.value=on?1:0;for(const q of [m].flat())if(q)q.colorWrite=q.depthWrite=!bare}
  if(m&&/^Rider (skin|eye|strand|locks|hair|single hairs)$/.test(o.name))m.colorWrite=m.depthWrite=!on
 })
}
// The neck of the body is as wide behind the ears as two hands before the withers, 25 cm at a third of the way and 29 over
// the cheeks, where a warmblood has 18 and 20. From outside nobody sees it. From the saddle it was a post: 120 pixels
// wide from one end to the other. So for this one picture head and neck are drawn together from both sides, and the plaits, the bridle and
// the ears with them, for they hang on the same joints. The root of the neck and the shoulder blades stay, and it opens towards the rider.
// It is one number, the width of the head; the neck below it takes a little more than half of that. 1 leaves everything as
// it is. The new body is 19 cm wide above the middle of the neck, as in life, and 25 over the cheeks, and it stands at 1 now.
export const slim={head:1,get neck(){return 1-.55*(1-this.head)}}
const slender=[['neck',['Neck']],['head',['Nape','Poll','Jaw','LEar','REar','LNostril','RNostril','LLid','RLid']]] as const
// After the pose, which sets every joint anew for each picture. The matrices are those of the rig, so the third column is his width.
export function draws(skeleton:Skeleton,head:Object3D){
 const thin=(m:Matrix4,k:number)=>{for(let i=8;i<11;i++)m.elements[i]*=k}
 for(const [part,names] of slender)for(const name of names){const o=skeleton.getBoneByName(name);if(o){thin(o.matrix,slim[part]);o.matrixWorldNeedsUpdate=true}}
 thin(head.matrix,slim.head);head.matrixWorldNeedsUpdate=true
}
