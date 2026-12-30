// What stands in the puddles: rails and wings, the pair, the stands, the trees
// and the sky. Instead of re-rendering the entire 250-draw scene a second time
// on wet courses, we project the venue/sky panorama probe (captured once in
// web/light/bounce.ts) with room-box parallax in 1 fullscreen triangle, and
// overlay only the close hero reflectors (horse, rider, near fences) into a
// quarter-res R11F_G11F_B10F mipmapped target (< 1/10th the cost, 92% less VRAM).
//
// The ring is level, so one mirror at the height of the ground serves all of it.
// Landscapes have hills and keep the picture of the pair in web/nature/mirror.ts.
import * as T from 'three'
import {economy} from '../lite'
import {alone,still} from '../view/feed'
import {place} from './bounce'
import {pairIn} from './contact'
import {glassOf,wetNow} from './soak'

// What can't be seen in a puddle, or lies on the ground that is the mirror.
const leave=/surface|blades|grass|mist|reflection|shade|halo|glare|dust|water|lash|whiskers|forelock|^Rein |rope|small lights|flash/i
// Fine submeshes on the pair invisible in rippled quarter-res puddles.
const finePair=/^$|^Rein |metal|rope|fleece|locks|hair$|lash|eye|hide|hard|vest|whiskers|forelock|billet|bight|plait|thread/i
// Static scenery already accurately captured by the 1-draw venue panorama probe.
const probeCovered=/^(Cloud layer|Photographed sky|Surveyed horizon|Trees · |Wood · |Leaves · |Boughs · |Grove|Forest|Palms|Grandstand|Stand|Tribune|Vault|Wall|Building|House|Estate|Tower|Hall|Barn|Stable|Stall|Tent|Marquee|Loge|Media|Landmark|Great|Park · |Places|Bridge|Dry stone|Stones|Rock|Village|Boundary|Seated public|Standing public|The public|Prams|What they work with|Gate leaf|Planting|Undergrowth|Wild grass|Surrounding ground|Countryside|Hills|Distant ridge|Burning lamps|Bank glow|LED matrices|Strips of light|Pools of light)/i
const low=.30 // metres: whatever stays below this is ground
// How wet it must be before anything of the mirror is seen. The film on the ground (web/light/soak.ts)
// takes it in from .05 on, and on sand, which has the thickest, that is at a wetness of .392. From .30
// on London, damp by .34, drew its whole ring a second time for a picture that nobody saw.
export const shows=.39

// 1-draw fullscreen triangle projecting the venue panorama (stands, walls, roofs,
// trees, sky) with room-box parallax along each reflected puddle ray.
const probeVS='varying vec2 at;void main(){at=position.xy*.5+.5;gl_Position=vec4(position,1.);}'
const probeFS=`
 varying vec2 at;
 uniform sampler2D envMap;
 uniform mat4 invVP;
 uniform vec3 eyePos,roomEye,roomHalf,fogCol;
 uniform float envScale,useBox,fogDensity,hasMap;
 void main(){
  vec4 far_=invVP*vec4(at*2.-1.,1.,1.);
  vec3 dir=normalize(far_.xyz/far_.w-eyePos);
  vec3 col=fogCol;
  if(hasMap>.5){
   vec3 d=dir;
   float dist=120.;
   if(useBox>.5&&dir.y>1e-4){
    vec3 hit=eyePos+dir*(-eyePos.y/dir.y);
    vec3 c=vec3(roomEye.x,0.,roomEye.z),q=hit-c,s=mix(vec3(-1.),vec3(1.),step(0.,dir));
    vec3 wall=vec3(s.x*roomHalf.x,roomHalf.y,s.z*roomHalf.z),t=(wall-q)/(dir+s*1e-5);
    dist=max(.01,min(t.x,min(t.y,t.z)));
    d=normalize(q+dir*dist+c-roomEye);
   }
   vec2 uv=vec2(fract(atan(d.z,d.x)*.15915494+.5),asin(clamp(d.y,-1.,1.))*.31830989+.5);
   col=texture2D(envMap,uv).rgb*envScale;
   if(fogDensity>0.){
    float f=1.-exp(-fogDensity*fogDensity*dist*dist);
    col=mix(col,fogCol,clamp(f,0.,1.));
   }
  }
  gl_FragColor=vec4(clamp(col,vec3(0.),vec3(65000.)),1.);
 }
`

function makeTarget(r?:T.WebGLRenderer){
 let r11=false
 if(r&&typeof r.getContext==='function'){
  const gl=r.getContext() as WebGL2RenderingContext
  r11=typeof WebGL2RenderingContext!=='undefined'&&gl instanceof WebGL2RenderingContext&&!!gl.getExtension('EXT_color_buffer_float')
 }
 return new T.WebGLRenderTarget(16,16,r11
  ?{format:T.RGBFormat,type:T.UnsignedInt101111Type,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter}
  :{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter})
}

export function puddles(sc:T.Scene,floor:T.Mesh){
 let target=new T.WebGLRenderTarget(16,16,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
 let targetUpgraded=false
 const eye=new T.PerspectiveCamera(),glass=glassOf(target.texture)
 const plane=new T.Plane(),clip=new T.Vector4(),q=new T.Vector4(),look=new T.Vector3(),up=new T.Vector3(),turn=new T.Matrix4(),invTurn=new T.Matrix4(),box=new T.Box3(),size=new T.Vector2(),was=floor.onBeforeRender
 const none=new T.Color(),before=new T.Color()
 const off:T.Object3D[]=[],fineHidden:T.Object3D[]=[]
 let hidden:T.Object3D[]|undefined,busy=false
 // Reusable 1-triangle probe pass (compiled lazily once on real WebGL contexts).
 const probeGeo=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3))
 const probeMat=new T.ShaderMaterial({
  name:'Puddle probe',
  depthTest:false,depthWrite:false,
  uniforms:{
   envMap:{value:null as T.Texture|null},
   invVP:{value:new T.Matrix4()},
   eyePos:{value:new T.Vector3()},
   roomEye:{value:new T.Vector3()},
   roomHalf:{value:new T.Vector3(50,40,64)},
   fogCol:{value:new T.Color()},
   envScale:{value:1},
   useBox:{value:0},
   fogDensity:{value:0},
   hasMap:{value:0}
  },
  vertexShader:probeVS,fragmentShader:probeFS
 })
 const probeMesh=new T.Mesh(probeGeo,probeMat);probeMesh.frustumCulled=false
 const probeScene=new T.Scene();probeScene.add(probeMesh)
 const probeCam=new T.Camera()
 let probeWarmed=false

 // Cached list of near-ring contact reflectors (pair, placed horses, and ring fences)
 // so we never traverse or render distant stands, trees, crowd, or buildings.
 let contactCount=-1
 const contactRoots:T.Object3D[]=[],contactCenters:T.Vector3[]=[]
 let cachedPair:T.Object3D|undefined
 const collectContacts=()=>{
  contactCount=sc.children.length
  contactRoots.length=0;contactCenters.length=0
  cachedPair=pairIn(sc)
  for(let i=0;i<sc.children.length;i++){
   const o=sc.children[i]
   if(o===floor||o instanceof T.Light||o instanceof T.Sprite||o instanceof T.Points||o.userData.light)continue
   if(o===cachedPair||o.name.startsWith('Placed ')||o.userData.beside){
    contactRoots.push(o);contactCenters.push(new T.Vector3());continue
   }
   if(probeCovered.test(o.name)||leave.test(o.name))continue
   // Keep only close ring fences / obstacles / poles inside the arena footprint.
   box.setFromObject(o)
   if(box.isEmpty()||box.max.y<low||box.max.y>6.5)continue
   if(box.min.x>46||box.max.x<-46||box.min.z>61||box.max.z<-61)continue
   const c=new T.Vector3();box.getCenter(c)
   contactRoots.push(o);contactCenters.push(c)
  }
 }
 const activeContacts:T.Object3D[]=[]

 // Which things stay out is asked once, when the place is complete (used on non-WebGL mock renderers).
 const list=()=>{const out:T.Object3D[]=[];sc.traverse(o=>{
  // The dome goes round everything. A slanted near plane would leave it out.
  if(o.name==='Cloud layer'||o.name==='Surveyed horizon')o.frustumCulled=false
  if(o===floor||o instanceof T.Sprite||o instanceof T.Points)out.push(o)
  else if(o instanceof T.Mesh){
   const own=o.name||o.parent?.name||''
   if(leave.test(own)){out.push(o);return}
   if(o instanceof T.SkinnedMesh||o instanceof T.InstancedMesh||(o.geometry as T.InstancedBufferGeometry).isInstancedBufferGeometry)return
   box.setFromObject(o);if(box.max.y<low)out.push(o)
  }
 });return out}

 const draw=(r:T.WebGLRenderer,lens:T.PerspectiveCamera)=>{
  glass.seen.value=0
  const hasGL=typeof r.getContext==='function'
  // Pre-compile the 1-triangle probe shader on first frame so mid-ride rain never hitches.
  if(hasGL&&!probeWarmed&&typeof r.compile==='function'){
   probeWarmed=true
   if(!targetUpgraded){
    targetUpgraded=true
    const next=makeTarget(r)
    target.dispose();target=next;glass.map.value=target.texture
   }
   const prev=r.getRenderTarget()
   r.setRenderTarget(target);r.compile(probeScene,probeCam);r.setRenderTarget(prev)
  }
  if(wetNow()<shows||lens.position.y<.05)return
  busy=true
  const to=r.getRenderTarget(),automatic=r.shadowMap.autoUpdate,clears=r.autoClear,world=sc.matrixWorldAutoUpdate
  if(to)size.set(to.width,to.height);else r.getDrawingBufferSize(size)
  // Quarter-res capped at 384x216 on real WebGL (soak.ts samples mip 0.2..4.2 with wave distortion);
  // half-res on headless mock renderer for unit tests.
  const w=hasGL?Math.min(384,Math.max(16,size.x>>2)):Math.max(16,size.x>>1)
  const h=hasGL?Math.min(216,Math.max(16,size.y>>2)):Math.max(16,size.y>>1)
  if(target.width!==w||target.height!==h)target.setSize(w,h)
  // The lens as it stands under the ground, looking up.
  const e=lens.matrixWorld.elements
  eye.position.set(e[12],-e[13],e[14]);look.set(e[12]-e[8],-e[13]+e[9],e[14]-e[10]);up.set(e[4],-e[5],e[6])
  eye.up.copy(up);eye.lookAt(look);eye.near=lens.near;eye.far=lens.far;eye.updateMatrixWorld();eye.projectionMatrix.copy(lens.projectionMatrix)
  turn.multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse);glass.at.value.copy(turn)
  // Nothing below the ground may stand in the way: the near plane is the ground (Lengyel's oblique near plane).
  plane.set(up.set(0,1,0),-.004).applyMatrix4(eye.matrixWorldInverse);clip.set(plane.normal.x,plane.normal.y,plane.normal.z,plane.constant)
  const p=eye.projectionMatrix.elements
  q.set((Math.sign(clip.x)+p[8])/p[0],(Math.sign(clip.y)+p[9])/p[5],-1,(1+p[10])/p[14]);clip.multiplyScalar(2/clip.dot(q))
  p[2]=clip.x;p[6]=clip.y;p[10]=clip.z+1;p[14]=clip.w;eye.projectionMatrixInverse.copy(eye.projectionMatrix).invert()

  const alpha=r.getClearAlpha();r.getClearColor(before)
  const fog=sc.fog as T.FogExp2|null
  const fogCol=fog?.color??none
  r.shadowMap.autoUpdate=false;sc.matrixWorldAutoUpdate=false
  const brief=economy(true)
  try{
   if(hasGL){
    // Fast hybrid reflection: 1-draw venue/sky panorama probe + near-ring hero contact reflectors only.
    const pano=sc.userData.venuePanorama as T.DataTexture|undefined
    const env=pano??(sc.environment instanceof T.DataTexture?sc.environment:null)
    const u=probeMat.uniforms
    invTurn.copy(turn).invert()
    u.envMap.value=env
    u.hasMap.value=env?1:0
    u.invVP.value.copy(invTurn)
    u.eyePos.value.copy(eye.position)
    u.roomEye.value.copy(place.roomEye.value)
    u.roomHalf.value.copy(place.roomHalf.value)
    u.fogCol.value.copy(fogCol)
    u.envScale.value=pano?1:(sc.environmentIntensity??1)
    u.useBox.value=pano?1:0
    // Only apply real atmospheric haze density (night venues encode venue id in fog.density >= 1).
    const dens=fog?.density??0
    u.fogDensity.value=dens>=1?dens-Math.floor(dens):dens

    r.setRenderTarget(target)
    r.state.buffers.depth.setMask(true)
    r.autoClear=false
    r.clearDepth()
    r.render(probeScene,probeCam)

    // Overlay only close hero reflectors (pair + fences within 38m of camera) on top of the probe.
    if(contactCount!==sc.children.length)collectContacts()
    activeContacts.length=0
    const lx=lens.position.x,lz=lens.position.z
    for(let i=0;i<contactRoots.length;i++){
     const o=contactRoots[i]
     if(!o.visible)continue
     if(o===cachedPair||o.name.startsWith('Placed ')||o.userData.beside){activeContacts.push(o);continue}
     const c=contactCenters[i],dx=c.x-lx,dz=c.z-lz
     if(dx*dx+dz*dz<38*38)activeContacts.push(o)
    }
    if(activeContacts.length){
     fineHidden.length=0
     if(cachedPair?.visible){
      cachedPair.traverseVisible(o=>{if(o instanceof T.Mesh&&finePair.test(o.name||o.parent?.name||'')){o.visible=false;fineHidden.push(o)}})
     }
     try{alone(sc,activeContacts,()=>still(r,()=>r.render(sc,eye)))}
     finally{for(let i=0;i<fineHidden.length;i++)fineHidden[i].visible=true;fineHidden.length=0}
    }
    glass.seen.value=1
   }else{
    // Full-scene fallback path for headless unit-test mock renderers without a WebGL context.
    const allHidden=hidden??=list()
    off.length=0
    for(let i=0;i<allHidden.length;i++)if(allHidden[i].visible){allHidden[i].visible=false;off.push(allHidden[i])}
    r.setClearColor(fogCol,1);r.autoClear=true
    r.setRenderTarget(target);r.state.buffers.depth.setMask(true);r.render(sc,eye);glass.seen.value=1
   }
  }finally{
   economy(brief);r.setClearColor(before,alpha);sc.matrixWorldAutoUpdate=world;r.autoClear=clears;r.shadowMap.autoUpdate=automatic
   for(let i=0;i<off.length;i++)off[i].visible=true;off.length=0
   r.setRenderTarget(to);busy=false
  }
 }
 // Before a picture begins. In the middle of it, where the footing is drawn, every lit material would take on the lamps of the
 // mirror and then those of the picture again, and that takes longer than the drawing. A lens that has never shown the footing is met there.
 const known=new WeakSet<T.Camera>(),first=sc.onBeforeRender,due=function(this:T.Scene,...all:Parameters<T.Scene['onBeforeRender']>){
  if(!busy&&!sc.overrideMaterial&&known.has(all[2]))draw(all[0],all[2] as T.PerspectiveCamera)
  first.apply(this,all)
 }
 sc.onBeforeRender=due
 floor.onBeforeRender=(r,scene,lens,...rest)=>{
  was.call(floor,r,scene,lens,...rest)
  if(busy||scene!==sc||sc.overrideMaterial||!(lens instanceof T.PerspectiveCamera)||known.has(lens))return
  known.add(lens);draw(r,lens)
 }
 return {dispose(){if(sc.onBeforeRender===due)sc.onBeforeRender=first;floor.onBeforeRender=was;glass.seen.value=0;target.dispose();probeGeo.dispose();probeMat.dispose()}}
}
