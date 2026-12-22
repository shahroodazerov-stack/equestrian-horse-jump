// Trees and shrubs. Each is a card showing a real tree from the nearest of
// six sides, or from above for the high cameras. Baked light from every
// direction lets the sun rake, back-light and shade the crown as it would
// the living one. The pictures are made in tools/assets/plants/trees.py.
import * as T from 'three'
import type {Plant,Species} from './groves'
import {stops} from '../content/circuit'

type Entry={size:number[],cell:number[],roof:number,metres:number[],base:number,span:number,top:number,mean:number[]}
let book:Record<string,Entry>|undefined
const ready=new Map<string,[T.Texture,T.Texture]>()
async function picture(url:string,srgb:boolean){
 const img=new Image();img.src=url;await img.decode()
 const t=new T.Texture(img);t.anisotropy=4;t.needsUpdate=true
 if(srgb)t.colorSpace=T.SRGBColorSpace
 return t
}
// Which specimens stand in for a species depends on the country.
const south:Record<Species,string[]>={olive:['olive0','olive1'],pine:['stone0','stone1'],cypress:['cypress0','cypress1'],scrub:['bush1','bush2','bush0']}
const parkland:Record<Species,string[]>={olive:['leaf1','leaf0','leaf2','small0'],pine:['leaf2','leaf1','pine0'],cypress:['fir1'],scrub:['bush0','bush2','small0']}
const alps:Record<Species,string[]>={olive:['fir0','leaf1','fir1','pine0'],pine:['fir0','pine0','fir1'],cypress:['fir1'],scrub:['bush0','bush2']}
function palette(site:number,field:boolean){
 if(field)return south
 const scene=stops[site].scene
 return scene==='alpine'?alps:['athens','villa','harbour','crescent'].includes(scene)?south:parkland
}
// Large crowns never come from a small, ancient olive.
function specimen(p:Plant,i:number,site:number,field:boolean){
 const set=palette(site,field)[p.kind],k=Math.floor(Math.abs(Math.sin(p.x*12.9898+p.z*78.233)*43758.5453)%1*set.length)
 if(p.kind==='olive'&&p.h>7.5&&set===south.olive)return ['leaf1','leaf2','leaf0'][i%3]
 return set[k]
}
let pending:Promise<void>|undefined
export function loadForest(){
 return pending??=(async()=>{
  book=await (await fetch('./trees/trees.json')).json()
  await Promise.all(Object.keys(book!).map(async name=>{
   ready.set(name,await Promise.all([picture(`./trees/${name}.webp`,true),picture(`./trees/${name}-light.webp`,false)]))
  }))
 })()
}
const lobes=`
 uniform sampler2D wood,sunlit;uniform vec4 page,page2;varying vec4 seen;varying float swap,steep;varying vec3 dye;varying vec3 across,above,ahead;
 vec3 lit0,lit1;
 void RE_Crown(const in IncidentLight directLight,const in vec3 geometryPosition,const in vec3 geometryNormal,const in vec3 geometryViewDir,const in vec3 geometryClearcoatNormal,const in LambertMaterial material,inout ReflectedLight reflectedLight){
  vec3 l=directLight.direction,d=vec3(dot(l,across),dot(l,above),dot(l,ahead)),w=d*d;
  float front=w.x*(d.x>0.?lit0.x:lit0.y)+w.y*max(0.,sign(d.y))*lit0.z+w.z*(d.z>0.?lit1.x:0.),back=w.z*(d.z>0.?0.:lit1.y);
  // Leaves held against the sun glow yellow-green.
  reflectedLight.directDiffuse+=directLight.color*(front+back*vec3(1.25,1.35,.62)*THROUGH)*1.12*BRDF_Lambert(material.diffuseColor);
 }
 #undef RE_Direct
 #define RE_Direct RE_Crown
`
const placing=(roof:boolean,depth:boolean)=>`
 vec3 eye=${depth?'vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2])':'cameraPosition-(place.xyz+vec3(0.,shape.x*.5,0.))'};
 eye=normalize(eye);
 float high=${depth?'0.':'smoothstep(.62,.80,eye.y)'};
 vec3 flat_=normalize(vec3(eye.x,1e-4,eye.z)*vec3(1.,0.,1.));
 float turn_=mod((atan(flat_.x,flat_.z)-place.w)/1.04719755+12.,6.),i0=floor(turn_),i1=mod(i0+1.,6.);
 float even=smoothstep(.30,.70,turn_-i0);
 vec2 cell=page.xy;
 ${roof?`
 float cy=cos(place.w),sy=sin(place.w);
 vec3 x_=vec3(cy,0.,-sy),z_=vec3(-sy,0.,-cy),up_=vec3(0.,1.,0.);
 float on=step(.001,high);
 vec3 transformed=place.xyz+vec3(0.,shape.x*.62,0.)+(x_*position.x+z_*(position.y-.5))*shape.w*on;
 vec2 uv0=vec2(position.x+.5,1.-position.y)*page.zw+vec2(0.,2.*cell.y),uv1=uv0;even=0.;`:`
 vec3 x_=normalize(cross(vec3(0.,1.,0.),flat_)),z_=vec3(0.,1.,0.),up_=flat_;
 float bend=position.y*position.y*(sin(breeze*(.9+.3*shape.z)+shape.z*9.)+.4*sin(breeze*2.3+shape.z*31.))*.0045*shape.x;
 vec3 transformed=place.xyz+x_*(position.x*shape.y+bend)+vec3(0.,(position.y-page2.x)*page2.y*shape.x,0.);
 vec2 uv0=(vec2(mod(i0,3.),floor(i0/3.))+vec2(position.x+.5,1.-position.y))*cell,uv1=(vec2(mod(i1,3.),floor(i1/3.))+vec2(position.x+.5,1.-position.y))*cell;`}
`
export type Look={tint?:(p:Plant)=>T.Color,name:string}
export function forest(sc:T.Scene,plan:readonly Plant[],site:number,field:boolean,look:Look){
 const breeze={value:0},sets=new Map<string,Plant[]>(),group=new T.Group();group.name=look.name;sc.add(group)
 plan.forEach((p,i)=>{const n=specimen(p,i,site,field);if(!sets.has(n))sets.set(n,[]);sets.get(n)!.push(p)})
 for(const [name,trees] of sets){
  const e=book?.[name],maps=ready.get(name)
  if(!e||!maps)continue
  const [wood,sunlit]=maps,n=trees.length,place=new Float32Array(4*n),shape=new Float32Array(4*n),dye=new Float32Array(3*n),c=new T.Color()
  const page=new T.Vector4(e.cell[0]/e.size[0],e.cell[1]/e.size[1],e.roof/e.size[0],e.roof/e.size[1])
  trees.forEach((p,i)=>{
   const k=p.h/e.top,ratio=2*p.w/(e.metres[0]*k),width=e.metres[0]*k*Math.min(1.25,Math.max(.85,.6+.4*ratio))
   place.set([p.x,p.y,p.z,p.yaw],4*i);shape.set([p.h,width,p.yaw/6.283,e.span*k*width/(e.metres[0]*k)],4*i)
   c.setScalar(Math.min(1.2,.72+.33*p.tint));if(look.tint)c.multiply(look.tint(p));dye.set([c.r,c.g,c.b],3*i)
  })
  const uniforms={wood:{value:wood},sunlit:{value:sunlit},page:{value:page},// Shrubs are drawn denser than they grow. Let some light back in.
   page2:{value:new T.Vector4(e.base/e.metres[1],e.metres[1]/e.top,name.startsWith('bush')?.10:.02,name.startsWith('bush')?1.9:1.18)},breeze}
  for(const roof of [false,true]){
   const g=new T.InstancedBufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute([-.5,0,0,.5,0,0,-.5,1,0,.5,1,0],3))
   g.setAttribute('normal',new T.Float32BufferAttribute([0,1,0,0,1,0,0,1,0,0,1,0],3));g.setIndex([0,1,2,1,3,2])
   g.setAttribute('place',new T.InstancedBufferAttribute(place,4));g.setAttribute('shape',new T.InstancedBufferAttribute(shape,4));g.setAttribute('tone',new T.InstancedBufferAttribute(dye,3));g.instanceCount=n
   const head='attribute vec4 place,shape;attribute vec3 tone;uniform vec4 page,page2;uniform float breeze;varying vec4 seen;varying float swap,steep;varying vec3 dye;varying vec3 across,above,ahead;\n'
   const mat=new T.MeshLambertMaterial({side:T.DoubleSide})
   mat.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,uniforms)
    shader.vertexShader=head+shader.vertexShader.replace('#include <beginnormal_vertex>',placing(roof,false)+`
     seen=vec4(uv0,uv1);swap=even;steep=${roof?'high':'1.-high'};dye=tone;
     across=(viewMatrix*vec4(x_,0.)).xyz;above=(viewMatrix*vec4(z_,0.)).xyz;ahead=(viewMatrix*vec4(up_,0.)).xyz;
     vec3 objectNormal=normalize(up_*.45+vec3(0.,.8,0.)+x_*position.x*.8);`).replace('#include <begin_vertex>','')
    if(roof)shader.vertexShader=shader.vertexShader.replace('above=(viewMatrix*vec4(z_,0.)).xyz;ahead=(viewMatrix*vec4(up_,0.)).xyz','above=(viewMatrix*vec4(z_,0.)).xyz;ahead=(viewMatrix*vec4(0.,1.,0.,0.)).xyz')
    shader.fragmentShader=shader.fragmentShader.replace('#include <lights_lambert_pars_fragment>','#include <lights_lambert_pars_fragment>\n'+lobes)
     .replace('#include <map_fragment>',`
      vec4 c0=texture2D(wood,vec2(seen.x,1.-seen.y)),c1=texture2D(wood,vec2(seen.z,1.-seen.w));
      float dither=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
      if(steep<dither+.004)discard;
      // Smaller mip levels thin a crown. Restore its cover before the cut.
      vec2 span=fwidth(seen.xy)*vec2(textureSize(wood,0));float level=max(0.,log2(max(span.x,span.y)));
      float solid=mix(c0.a,c1.a,swap)*(1.+.22*level),edge=(solid-${/^(cypress|bush|stone)/.test(name)?'.24':'.38'})/max(fwidth(solid),.12)+.5;
      if(edge<.25+.5*dither)discard;
      float t0=(1.-swap)*(c0.a+1e-3),t1=swap*(c1.a+1e-3),share=t1/(t0+t1);
      vec2 half_=vec2(.5,1.);
      lit0=mix(texture2D(sunlit,vec2(seen.x*.5,1.-seen.y)).rgb,texture2D(sunlit,vec2(seen.z*.5,1.-seen.w)).rgb,share);
      lit1=mix(texture2D(sunlit,vec2(seen.x*.5+.5,1.-seen.y)).rgb,texture2D(sunlit,vec2(seen.z*.5+.5,1.-seen.w)).rgb,share);
      lit0=lit0*lit0*page2.w+page2.z;lit1=lit1*lit1*page2.w+page2.z;
      diffuseColor.rgb=mix(c0.rgb,c1.rgb,share)*dye;
      #if UMBRELLA
      // Mature needles are a deep, dusty green over grey-brown plates.
      diffuseColor.rgb=mix(vec3(dot(diffuseColor.rgb,vec3(.3,.6,.1))),diffuseColor.rgb,.62)*vec3(.70,.70,.76);
      #endif`)
     .replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')
     .replace('#include <aomap_fragment>','reflectedLight.indirectDiffuse*=min(1.,lit1.z*1.15+.03);')
   }
   Object.assign(mat,{defines:{THROUGH:/^(stone|fir|pine|cypress)/.test(name)?'.32':'.85',UMBRELLA:Number(name.startsWith('stone'))}})
   mat.customProgramCacheKey=()=>'crown'+roof+/^(cypress|bush|stone)/.test(name)
   const m=new T.Mesh(g,mat);m.name=look.name+' · '+name+(roof?' from above':'');m.frustumCulled=false;m.userData.trees=n;m.userData.species=name
   if(!roof){
    m.castShadow=true
    const cast=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide})
    cast.onBeforeCompile=shader=>{
     Object.assign(shader.uniforms,uniforms)
     shader.vertexShader='attribute vec4 place,shape;uniform vec4 page,page2;uniform float breeze;varying vec4 seen;\n'+shader.vertexShader.replace('#include <begin_vertex>',placing(false,true)+'seen=vec4(uv0,uv1);')
     shader.fragmentShader='uniform sampler2D wood;varying vec4 seen;\n'+shader.fragmentShader.replace('#include <map_fragment>','if(texture2D(wood,vec2(seen.x,1.-seen.y)).a<.5)discard;')
    }
    cast.customProgramCacheKey=()=>'crown shadow'
    m.customDepthMaterial=cast
   }
   group.add(m)
  }
 }
 return (tick:number)=>{breeze.value=tick/120}
}
