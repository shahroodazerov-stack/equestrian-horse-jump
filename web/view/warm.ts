// NOTHING NEW DURING A RIDE. A shader that is compiled or a picture that goes to
// the card in the middle of a ride stops it for a moment. So everything that
// belongs to the venue is made ready behind the loading screen, also what the
// first picture did not show: water and sand that a hoof will throw up, leaves
// round a fence, a tent behind the camera. tools/cost-hitches.mjs lists what
// still comes late.
import * as T from 'three'
const small=()=>new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,colorSpace:T.LinearSRGBColorSpace})
// Drawing asks for one shader, waits until the driver has it, and then asks for
// the next. A driver works on several at once if it knows them. So all shaders of
// the place are named to it before the first picture needs any of them.
// The pair waits until the light of the place has been measured (light/bounce.ts),
// because that writes new lines into its materials.
export function early(r:T.WebGLRenderer,sc:T.Scene,camera:T.Camera,pair:T.Object3D){
 const name=(of:T.Object3D)=>{const was=r.getRenderTarget(),room=small();r.setRenderTarget(room);r.compile(of,camera,sc);r.setRenderTarget(was);room.dispose()}
 const all=sc.children,before=sc.onBeforeRender;let depth=0
 try{sc.children=all.filter(o=>o!==pair);name(sc)}finally{sc.children=all}
 sc.onBeforeRender=(...about)=>{
  depth++;try{before.apply(sc,about)}finally{depth--}
  if(!depth&&about[2]===camera){sc.onBeforeRender=before;name(pair)}
 }
}
// What it answers with is asked before each picture of the ride: a picture from a file that
// came later goes to the card alone, one in a frame, and not all of them when the lens finds them.
export function warm(r:T.WebGLRenderer,sc:T.Scene,camera:T.Camera){
 // Clods and blades get their colours with the first hoof, and with them another
 // shader. White from the start is the same picture.
 sc.traverse(o=>{if(o instanceof T.InstancedMesh&&!o.count&&!o.instanceColor&&(!o.name||o.name.startsWith('Loose')))o.setColorAt(0,new T.Color(1,1,1))})
 const was=r.getRenderTarget(),room=small()
 r.setRenderTarget(room);r.compile(sc,camera)
 // The sky to come, if the weather turns. three makes a set of blurred copies of
 // a sky when it first lights something.
 const next=sc.userData.nextEnvironment as T.Texture|undefined,now=sc.environment
 if(next&&next!==now){sc.environment=next;r.compile(sc,camera);sc.environment=now;r.compile(sc,camera)}
 const seen=new Set<T.Texture>(),late=new Set<T.Texture>(),known=(t:T.Texture)=>!!(r.properties.get(t) as {__webglInit?:boolean}).__webglInit,show=(v:unknown)=>{
  if(Array.isArray(v)){if((v[0] as T.Texture|undefined)?.isTexture)v.forEach(show);return}
  const t=v as T.Texture|undefined
  if(!t?.isTexture||t.isRenderTargetTexture||seen.has(t))return
  seen.add(t)
  if(known(t))return
  if(t.version>0&&t.image)r.initTexture(t);else late.add(t)
 }
 sc.traverse(o=>{
  const {material,customDepthMaterial}=o as T.Mesh
  for(const m of [material,customDepthMaterial].flat() as (T.Material|undefined)[])if(m){
   const own=(r.properties.get(m) as {uniforms?:Record<string,T.IUniform>}).uniforms??(m as T.ShaderMaterial).uniforms
   if(own)for(const u of Object.values(own))show(u?.value)
   show((m as T.MeshStandardMaterial).map)
  }
 })
 // One picture of everything, four pixels wide, also of what stands behind the camera.
 // It takes the shapes and the bones to the card. The first cut to another side of the
 // ring would otherwise wait for them.
 const held:T.Object3D[]=[],{autoUpdate,needsUpdate}=r.shadowMap
 sc.traverse(o=>{if(o.frustumCulled){held.push(o);o.frustumCulled=false}})
 r.shadowMap.autoUpdate=r.shadowMap.needsUpdate=false
 try{r.render(sc,camera)}finally{for(const o of held)o.frustumCulled=true;r.shadowMap.autoUpdate=autoUpdate;r.shadowMap.needsUpdate=needsUpdate}
 r.setRenderTarget(was);room.dispose()
 return ()=>{for(const t of late){if(known(t)){late.delete(t);continue}if(t.version>0&&t.image){late.delete(t);r.initTexture(t);return}}}
}
// A driver may still be at work on a shader long after it was asked for, and the
// first picture that needs it waits. Ask each for its list of values here: that
// answer comes only when it is done.
export function settled(r:T.WebGLRenderer){for(const p of r.info.programs??[])(p as unknown as {getUniforms():unknown}).getUniforms()}
// The place that goes takes its shaders along, and the next one asks for nearly the same
// again: between two rounds in one ring that is almost every one of them. So the shaders of
// the last place stay until the place after the next, also for the way back from the
// jump-off to a course with water. Then what nobody uses goes as it always went.
type Program={usedTimes:number,destroy():void}
const held=new WeakMap<Program,number>()
export function hold(r:T.WebGLRenderer){
 const all=(r.info.programs??[]) as unknown as Program[],used=all.filter(p=>p.usedTimes>(held.get(p)??0)),old:T.Material[]=[]
 for(const p of used){p.usedTimes++;held.set(p,(held.get(p)??0)+1)}
 return {
  // three knows a shader of our own by its material, and forgets it with the last one.
  // A material that takes pictures along when it goes is not kept for its shader.
  spare(m:T.Material){if(((m as unknown as {_listeners?:{dispose?:unknown[]}})._listeners?.dispose?.length??0)>1)m.dispose();else old.push(m)},
  release(){
   for(const m of old.splice(0))m.dispose()
   for(const p of used.splice(0)){held.set(p,held.get(p)!-1);if(--p.usedTimes===0){const i=all.indexOf(p);if(i>=0){all[i]=all[all.length-1];all.pop()}p.destroy()}}
  }
 }
}
// What a venue read from files for itself alone, its map from above, hills and
// sky, leaves the card with it. Shared pictures carry a name and stay.
export function letGo(r:T.WebGLRenderer,m:T.Material){
 const own=(r.properties.get(m) as {uniforms?:Record<string,T.IUniform>}).uniforms
 if(own)for(const u of Object.values(own)){const t=u?.value as T.Texture|undefined;if(t?.isTexture&&!t.name&&!t.isRenderTargetTexture&&t.image instanceof HTMLImageElement)t.dispose()}
}
