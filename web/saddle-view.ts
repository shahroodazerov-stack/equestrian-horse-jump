import type {Object3D,Mesh,Material} from 'three'
// The lens sits where the face is, so the head and the trunk are left out of that one
// picture: helmet, chin strap, collar and jacket (web/people/suit.ts). The hands and the reins stay,
// and the sleeves are changed for some that are made to be seen from near by (web/costume/sleeve.ts). Shadows and reflections come from other
// materials and stay too.
// When the horse throws up his neck the rider goes past it and the lens stays behind him. Then
// his own arms would hang before it like curtains, so they are left out for that moment too.
// The fleece between saddle and saddle cloth is left out as well. From up here one looks onto its edge: a grey plate
// that came up behind the cloth in every stride and went again. The cloth goes on under it as far as the saddle.
export function headless(rider:Object3D,on:boolean,armless?:boolean){
 rider.userData.headless=on;if(armless!==undefined)rider.userData.armless=armless
 const bare=on&&!!rider.userData.armless
 rider.traverse(o=>{
  // The clothes are one mesh and know which of them are worn on the head.
  if(o.userData.saddle)o.visible=on&&!bare
  const m=(o as Mesh).material as Material|undefined
  if(o.userData.bare){o.userData.bare.value=on?1:0;for(const q of [m].flat())if(q)q.colorWrite=q.depthWrite=!bare}
  if(m&&/^Rider (skin|eye|strand|locks|hair)$/.test(o.name))m.colorWrite=m.depthWrite=!on
 })
 const fleece=rider.parent?.getObjectByName('Tack fleece');if(fleece)fleece.visible=!on
}
