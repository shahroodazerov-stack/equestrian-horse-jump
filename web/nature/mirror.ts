// The horse seen again in rivers, lakes and wet sand. One small picture is
// drawn from below the water, through the patch where the reflection lies. The
// patch is the near plane of that camera, so a point of the water is a point of
// the picture and the ripples only have to push the look-up aside.
import * as T from 'three'
import {economy} from '../lite'
import {headless} from '../saddle-view'
import {alone,still} from '../view/feed'
import type {Renderer} from '../render'

// spot: middle of the patch (x and z of the world), half its size, strength.
export const pairMirror={pairMap:{value:null as T.Texture|null},spot:{value:new T.Vector4(0,0,5,0)}}
export const mirrorShader=`
 #ifndef PAIR_
 #define PAIR_
 uniform sampler2D pairMap;uniform vec4 spot;
 // Colour and cover of the pair over a point of the water, pushed by its slope.
 vec4 pairAt(vec2 q,vec2 slope){
  if(spot.w<=0.)return vec4(0.);vec2 w=(q+slope*1.7-spot.xy)/spot.z,e=smoothstep(vec2(1.),vec2(.9),abs(w));float k=e.x*e.y;if(k<=0.)return vec4(0.);
  vec4 c=texture2D(pairMap,w*.5+.5);return vec4(c.rgb/max(c.a,.01),c.a*k*spot.w);
 }
 #endif
`
// Ripples swallow anything smaller than a hand. Buckles, reins, lashes and locks
// stay out of the picture, which spares it more than half of its draws.
const fine=/^$|^Rein |metal|rope|fleece|locks|hair$|lash|eye|hide|hard|vest|whiskers|forelock/
const reach=2.9 // metres from the hooves to the top of the hat
export function patchFor(eye:T.Vector3,x:number,z:number,level:number,out:T.Vector4){
 const h=eye.y-level,dx=eye.x-x,dz=eye.z-z,share=reach/(reach+h)*.5;return out.set(x+dx*share,z+dz*share,Math.hypot(dx,dz)*share+2.3,1)
}
// Look up through the patch from where the eye would stand under water.
export function under(camera:T.PerspectiveCamera,eye:T.Vector3,level:number,spot:T.Vector4){
 const h=eye.y-level,x=eye.x-spot.x,z=eye.z-spot.y,s=spot.z
 camera.position.set(eye.x,level-h,eye.z);camera.quaternion.set(0,0,0,1);camera.rotateX(Math.PI/2);camera.near=h;camera.far=h+8
 camera.projectionMatrix.makePerspective(-s-x,s-x,s-z,-s-z,h,h+8,camera.coordinateSystem);camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();camera.updateMatrixWorld();return camera
}
export function pairReflection(sc:T.Scene,actor:T.Group,rider:T.Group){
 const level=sc.getObjectByName('Living water')?.userData.level as ((x:number,z:number)=>number|undefined)|undefined;if(!level)return
 // Half-res 256x256 target (75% less VRAM & fill-rate vs 512x512; ripples blur fine detail via slope*1.7).
 const target=new T.WebGLRenderTarget(256,256,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter}),camera=new T.PerspectiveCamera(),spot=pairMirror.spot.value,small:T.Object3D[]=[]
 pairMirror.pairMap.value=target.texture;spot.w=0
 // What the hooves throw up is mirrored too: the same drops, seen from below.
 const spray=sc.getObjectByName('Thrown footing') as T.Mesh|undefined,twin=spray&&new T.Mesh(spray.geometry,spray.material)
 if(twin){twin.frustumCulled=false;twin.matrixAutoUpdate=false}
 const mirrored=twin?[twin,actor]:[actor]
 const frustum=new T.Frustum(),clip=new T.Matrix4(),patchSphere=new T.Sphere(),clearCol=new T.Color()
 const lastEye=new T.Vector3(Infinity,Infinity,Infinity),lastActor=new T.Vector3(Infinity,Infinity,Infinity)
 let tick=0,lastTick=-99,hasFrame=false
 return {
  update(r:Renderer,lens:T.PerspectiveCamera){
   tick++;spot.w=0
   const {x,y,z}=actor.position,top=level(x,z)
   if(top===undefined||!actor.visible||y-top>1.2||lens.position.y-top<.06)return
   const distSq=lens.position.distanceToSquared(actor.position)
   if(distSq>55*55||r.getRenderTarget())return
   patchFor(lens.position,x,z,top,spot)
   // Strictly frustum-cull the water reflection patch against the main camera.
   frustum.setFromProjectionMatrix(clip.multiplyMatrices(lens.projectionMatrix,lens.matrixWorldInverse),lens.coordinateSystem)
   patchSphere.center.set(spot.x,top,spot.y);patchSphere.radius=spot.z*1.42
   if(!frustum.intersectsSphere(patchSphere)){spot.w=0;return}
   // Staggered temporal update when distant (> 24m) and camera + horse moved minimally.
   if(hasFrame&&distSq>24*24&&(tick-lastTick)<2&&lastEye.distanceToSquared(lens.position)<.16&&lastActor.distanceToSquared(actor.position)<.04)return
   under(camera,lens.position,top,spot)
   const shown=rider.visible,masked=!!rider.userData.headless
   r.getClearColor(clearCol);const alpha=r.getClearAlpha()
   try{
    r.info.render.frame++;if(twin)twin.visible=spray!.visible;rider.visible=true;if(masked)headless(rider,false)
    small.length=0
    actor.traverseVisible(o=>{if(o instanceof T.Mesh&&fine.test(o.name||o.parent?.name||''))small.push(o)})
    for(let i=0;i<small.length;i++)small[i].visible=false
    r.setRenderTarget(target);r.setClearColor(0,0)
    const brief=economy(true);try{alone(sc,mirrored,()=>still(r,()=>r.render(sc,camera)))}finally{economy(brief)}
    hasFrame=true;lastTick=tick;lastEye.copy(lens.position);lastActor.copy(actor.position)
   }finally{for(let i=0;i<small.length;i++)small[i].visible=true;small.length=0;r.setClearColor(clearCol,alpha);r.setRenderTarget(null);rider.visible=shown;if(masked)headless(rider,true)}
  },
  warm(r:Renderer){
   const shown=rider.visible,masked=!!rider.userData.headless
   rider.visible=true;if(masked)headless(rider,false)
   try{r.setRenderTarget(target);alone(sc,mirrored,()=>r.compile(sc,camera))}finally{r.setRenderTarget(null);rider.visible=shown;if(masked)headless(rider,true)}
  },
  dispose(){target.dispose();if(pairMirror.pairMap.value===target.texture){pairMirror.pairMap.value=null;spot.w=0}}
 }
}
