import type {Vector3,Object3D,Mesh,Material} from 'three'

// The body turns and the eyes settle on the jumping line while the
// horizon stays level. Sample the solved head in horse-local metres.
// Retain the old jump tracking as the stabilised frame of reference.
export function saddleView(eye:Vector3,h:number,turn:number,gaze:number,comfort:boolean){
 if(comfort)return {forward:.26,side:0,up:2.29+.85*h,look:0}
 const forward=.26+.106*Math.tanh((eye.x-.083)/.264)
 const side=.111*Math.tanh(eye.z/.194)
 const rise=.071*Math.tanh((eye.y-h-2.316)/.215)
 // Look a few degrees into the curve, not all the way to a fence
 // behind the horse on a rollback. No roll, pitch swing or FOV pulse.
 const look=1.08*Math.tanh(.65*turn+1.09*gaze)
 return {forward,side,up:2.29+.85*h+rise,look}
}
// The lens sits where the face is, so the head and the trunk are left out of that one
// picture: helmet, chin strap, collar and the jacket down to the elbows. The sleeves, the
// hands and the reins stay. Shadows and reflections come from other materials and stay too.
const hidden=/^Rider (skin|eye|strand|locks|hair|shell|hard|linen|collar|badge|vest)$/,elbow=.2 // metres down the sleeve
export function headless(rider:Object3D,on:boolean){
 rider.userData.headless=on
 rider.traverse(o=>{
  const m=(o as Mesh).material as Material|undefined
  if(m&&hidden.test(o.name))m.colorWrite=m.depthWrite=!on
 })
 if(rider.userData.bare)rider.userData.bare.value=on?1:0
}
// Teaches the jacket to leave out its trunk, and the leather of the gloves the chin strap,
// which is made with them. Once, before the first picture.
export function ownSleeves(rider:Object3D){
 const bare=rider.userData.bare={value:0}
 rider.traverse(o=>{
  const gone=o.name==='Rider wool'?`(trim.g-.2)*.8<${elbow.toFixed(3)}`:o.name==='Rider hide'?'trim.a>.5':undefined;if(!gone)return
  const m=(o as Mesh).material as Material,compile=m.onBeforeCompile.bind(m),key=m.customProgramCacheKey.bind(m)
  m.onBeforeCompile=(shader,r)=>{
   compile(shader,r);shader.uniforms.bare=bare
   // The green of a corner counts the metres down the sleeve (web/rider.ts).
   shader.fragmentShader='uniform float bare;\n'+shader.fragmentShader.replace(/void main\(\)\s*{/,`$&\n if(bare>.5&&${gone})discard;`)
  }
  m.customProgramCacheKey=()=>key()+'-sleeves'
 })
}
