// The part of the many lamps that runs on the card: engine/render/lamps.h, line by line. It takes the
// place that three.js has for lit rectangles, which this game does not use. So it stands in the shader of
// every lit material of a place that has such lamps, and in no shader of a place that has none.
//
// It reads one block of numbers and no texture: the coat of the horse has no texture to spare.
import * as T from 'three'
import {EQ_UBER_BLOCK_GLSL,flushUber,setLampRing,uberGlobals} from '../../view/shader-uber'
export {flushUber,setLampRing}
export const lampRing=uberGlobals.lampRing
export type Layout={lamps:number,perCell:number,movers:number,cells:number[],corners:number[],lampAt:number,cornerAt:number,cellAt:number,rows:number,numbers:number}
const vec=(v:readonly number[])=>`vec3(${v.map(n=>n.toFixed(1)).join()})`,ivec=(v:readonly number[])=>`ivec3(${v.join()})`
export const lampPars=(l:Layout)=>`
#if NUM_RECT_AREA_LIGHTS > 0
 struct RectAreaLight{vec3 color;vec3 position;vec3 halfWidth;vec3 halfHeight;};
 uniform RectAreaLight rectAreaLights[NUM_RECT_AREA_LIGHTS];
#else
${EQ_UBER_BLOCK_GLSL}
#endif
 // The lights with a shadow map stand for the lamps over the ring, so they reach the ring and no seat behind it:
 // LampRig.within. Three numbers that three.js sends anyway: half its width, its far end and its near end.
 float keyRing_(vec3 p){
#if NUM_RECT_AREA_LIGHTS > 0
  vec3 r=rectAreaLights[0].color;
#else
  vec3 r=ubLampRing_.xyz;
#endif
  if(r.x<=0.)return 1.;
  vec2 q=abs(p.xz-vec2(0.,.5*(r.z-r.y)))-vec2(r.x,.5*(r.y+r.z))+8.;
  return 1.-smoothstep(-.4,3.4,length(max(q,0.))+min(max(q.x,q.y),0.)-8.);
 }
 layout(std140) uniform LampField{vec4 lampRow_[${l.cellAt}];uvec4 lampCell_[${l.rows-l.cellAt}];};
 // What arrives at p from one lamp, and the way back to it. width_ is half the angle under which one sees its glass.
 vec3 lampLight_(int i,vec3 p,out vec3 way,out float width_){
  vec4 a=lampRow_[i],b=lampRow_[i+1],c=lampRow_[i+2],d=lampRow_[i+3];
  vec3 w=a.xyz-p;float size=floor(d.w)*.01,d2=dot(w,w),strength;
  if(dot(d.xyz,d.xyz)>0.){
   vec3 e=w-d.xyz,f=w+d.xyz,u=f-e,g=e+u*clamp(-dot(e,u)/dot(u,u),0.,1.);float le=max(1e-3,length(e)),lf=max(1e-3,length(f));
   vec3 both=e/le+f/lf;float k=length(both);
   strength=k/(le*lf+dot(e,f)+2.*size*size);way=both/max(k,1e-5);d2=dot(g,g);
  }else{strength=1./(d2+size*size);way=w*inversesqrt(max(d2,1e-8));}
  width_=size*inversesqrt(d2+size*size);
  float far=d2*a.w,fade=clamp(1.-far*far,0.,1.),t=clamp(b.w*-dot(way,c.xyz)+c.w,0.,1.);
  return b.rgb*(max(t*t,fract(d.w))*fade*fade*strength);
 }
`
// Goes behind all the other lights. A lamp with a wide glass has a wide gloss, so the surface counts as rougher for it.
export const lampLoop=(l:Layout)=>`
#if defined( RE_Direct )
 if(lampRow_[0].w>0.){
  vec3 lampP_=cameraPosition-vViewPosition*mat3(viewMatrix),lampN_=inverseTransformDirection(geometryNormal,viewMatrix);
  vec3 lampU_=clamp((lampP_-lampRow_[0].xyz)*lampRow_[1].xyz,0.,1.);
  // The light of all the small and far ones, between the eight corners round this point.
  vec4 softA_=vec4(0.),softB_=vec4(0.);vec3 softC_=vec3(0.);
  {
   vec3 q=lampU_*${vec(l.corners.map(n=>n-1))};ivec3 at=min(ivec3(q),${ivec(l.corners.map(n=>n-2))});q-=vec3(at);
   for(int i=0;i<8;i++){
    ivec3 o=ivec3(i&1,(i>>1)&1,i>>2);vec3 s=mix(1.-q,q,vec3(o));float k=s.x*s.y*s.z;ivec3 c=at+o;
    int r=${l.cornerAt}+3*(c.x+${l.corners[0]}*(c.y+${l.corners[1]}*c.z));
    softA_+=k*lampRow_[r];softB_+=k*lampRow_[r+1];softC_+=k*lampRow_[r+2].xyz;
   }
  }
  float dim_=lampRow_[1].w,limit_=softA_.w,width_;IncidentLight lamp_;lamp_.visible=true;
  #ifdef STANDARD
   float rough_=material.roughness,rough2_=rough_*rough_;
  #endif
  ivec3 cell_=min(ivec3(lampU_*${vec(l.cells)}),${ivec(l.cells.map(n=>n-1))});
  int at_=${l.perCell/4}*(cell_.x+${l.cells[0]}*(cell_.y+${l.cells[1]}*cell_.z));
  for(int i=0;i<${l.perCell+l.movers};i++){
   int n;float share_=1.;
   if(i<${l.perCell}){int w=at_+(i>>2);n=int((lampCell_[w>>2][w&3]>>uint(8*(i&3)))&255u);if(n==255){i=${l.perCell-1};continue;}}
   else{n=i-${l.perCell};if(lampRow_[2][n]<=0.)continue;n+=${l.lamps-l.movers};}
   vec3 way_,light_=lampLight_(${l.lampAt}+4*n,lampP_,way_,width_);
   if(i<${l.perCell}){float y=dot(light_,vec3(.2126,.7152,.0722));share_=dim_*smoothstep(limit_,2.*limit_,y);}
   if(share_*max(light_.r,max(light_.g,light_.b))<=1e-6)continue;
   lamp_.color=light_*share_;lamp_.direction=normalize((viewMatrix*vec4(way_,0.)).xyz);
   #ifdef STANDARD
    material.roughness=sqrt(min(1.,rough2_+.5*width_));
   #endif
   RE_Direct(lamp_,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);
  }
  if(softB_.w>0.){
   // As one lamp from their common direction, so that hair, cloth and varnish answer to it in their own way, and
   // the rest evenly. Together a floor and a wall get exactly what all of them would give.
   vec3 soft_=softA_.rgb*(dim_/softB_.w),n2_=lampN_*lampN_,half_=max(vec3(0.),mix(softB_.xyz,softB_.xyz-softC_,step(lampN_,vec3(0.))));
   float all_=dot(n2_,half_),toward_=length(softC_),one_=max(0.,dot(lampN_,softC_));
   if(toward_>1e-6){
    lamp_.color=soft_*toward_;lamp_.direction=normalize((viewMatrix*vec4(softC_/toward_,0.)).xyz);
    #ifdef STANDARD
     material.roughness=sqrt(min(1.,rough2_+.5*(1.-toward_/softB_.w)+.06));
    #endif
    RE_Direct(lamp_,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);
   }
   reflectedLight.directDiffuse+=soft_*max(0.,all_-one_)*BRDF_Lambert(material.diffuseColor);
  }
  #ifdef STANDARD
   material.roughness=rough_;
  #endif
 }
#endif
`
// From `#if ...NUM_RECT_AREA_LIGHTS > 0` to the #endif that belongs to it.
export function without(chunk:string){
 const from=chunk.search(/#if[^\n]*NUM_RECT_AREA_LIGHTS > 0/);if(from<0)throw Error('three.js has moved its rectangles')
 let depth=0,at=from
 for(;;){
  const m=/#(if|endif)[^\n]*/g;m.lastIndex=at;const hit=m.exec(chunk);if(!hit)throw Error('three.js has moved its rectangles')
  at=hit.index+hit[0].length;depth+=hit[1]==='if'?1:-1
  if(!depth)return [chunk.slice(0,from),chunk.slice(at)] as const
 }
}
let shared:Layout|undefined
export function shareLamps(l:Layout){
 if(shared)return
 shared=l
 // Tell tools/three/patch.ts that LampField is branch-skipped uniformly via lampRow_[0].w > 0.
 // so NUM_RECT_AREA_LIGHTS never splits compiled programs between day and night venues.
 ;(globalThis as {__eqUnifiedLamps?:boolean}).__eqUnifiedLamps=true
 const C=T.ShaderChunk
 const [a,b]=without(C.lights_pars_begin);C.lights_pars_begin=a+lampPars(l)+b
 const [c,d]=without(C.lights_physical_pars_fragment);C.lights_physical_pars_fragment=c+d
 // Behind the boards the light of the ring is over, and with it the search for its shadow.
 const [e,f]=without(C.lights_fragment_begin),sun='getDirectionalLightInfo( directionalLight, directLight );',body=e+f;if(!body.includes(sun))throw Error('three.js has moved its directional lights')
 C.lights_fragment_begin=body.replace(sun,sun+`
  if(lampRow_[0].w>0.)directLight.color*=keyRing_(cameraPosition-vViewPosition*mat3(viewMatrix));`)+lampLoop(l)
}
