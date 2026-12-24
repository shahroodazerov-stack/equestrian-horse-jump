// One person of the story as a mesh. The pose lies in the stage of the near figures, in
// a row of its own; colour, slope and gloss are pictures of 2048 made for this person;
// six weights move the face. One draw, and one more for the shadow.
import * as T from 'three'
import {crowdLight,crowdLit} from './crowd-light'
import {faceUnit,starUnit,unpackCast,type Star as Packed} from './cast-pack'
import type {Star} from './cast'

type Ready={pack:Packed,colour:HTMLImageElement,slope:HTMLImageElement}
const ready=new Map<string,Ready>()
export async function loadCast(){
 const file=await fetch('./crowd/cast.bin');if(!file.ok)return
 const picture=async(b:Blob)=>{const i=new Image();i.src=URL.createObjectURL(b);await i.decode();URL.revokeObjectURL(i.src);return i}
 await Promise.all((await unpackCast(await file.arrayBuffer())).map(async pack=>{const [colour,slope]=await Promise.all([picture(pack.colour),picture(pack.slope)]);ready.set(pack.who,{pack,colour,slope})}))
}
export const packOf=(who:string)=>ready.get(who)?.pack
export const packs=()=>[...ready.values()].map(r=>r.pack)
// Beyond this many metres of a lens like the eye one does not see what the light level leaves out.
export const fine=12
const vertex=(stage:string,faces:boolean)=>`
 #define SLOT(i) texelFetch(${stage},ivec2(i,row_),0)
 uniform highp sampler2D stage;uniform int row_;uniform float face_[6];
 attribute vec4 limb,pull;attribute vec3 bend,face0,face1,face2,face3,face4,face5;
 varying vec3 at_,slant_;varying vec4 turn_;varying vec2 on_;varying vec4 around;flat varying float kind_;
 vec3 posed(){
  on_=uv;kind_=limb.w;vec3 p=position/${starUnit}.${faces?`+(face0*face_[0]+face1*face_[1]+face2*face_[2]+face3*face_[3]+face4*face_[4]+face5*face_[5])/${faceUnit}.`:''};
  ivec3 b=ivec3(limb.xyz+.5)*2;
  vec4 q=SLOT(b.x)*pull.x+SLOT(b.y)*pull.y+SLOT(b.z)*pull.z,d=SLOT(b.x+1)*pull.x+SLOT(b.y+1)*pull.y+SLOT(b.z+1)*pull.z;float l=1./length(q);q*=l;d*=l;
  p+=2.*cross(q.xyz,cross(q.xyz,p)+q.w*p);p+=2.*(q.w*d.xyz-d.w*q.xyz+cross(q.xyz,d.xyz));
  at_=p;turn_=q;slant_=bend+2.*cross(q.xyz,cross(q.xyz,bend)+q.w*bend);vec4 place=SLOT(52),set_=SLOT(54);float s=sin(place.w),c=cos(place.w),size=SLOT(53).w;
  around=vec4(set_.z,set_.w,p.y,distance(cameraPosition,place.xyz));
  return place.xyz+size*(vec3(s,0.,c)*p.x+vec3(0.,p.y,0.)+vec3(-c,0.,s)*p.z);
 }`
const dressed=(s:T.WebGLProgramParametersWithUniforms,uniforms:Record<string,T.IUniform>,faces:boolean)=>{
 Object.assign(s.uniforms,uniforms)
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+vertex('stage',faces)).replace('#include <begin_vertex>','vec3 transformed=posed();').replace('#include <beginnormal_vertex>','vec3 objectNormal=vec3(0.,1.,0.);')
}
export function body(who:Star,stage:T.IUniform<T.DataTexture>,live:Record<string,T.IUniform>,low:boolean,place:{x:number,y:number,z:number}){
 const {pack,colour,slope}=ready.get(who)!,g=new T.BufferGeometry()
 const s=new T.InterleavedBuffer(pack.skin,8),f=new T.InterleavedBuffer(pack.face,18)
 g.setAttribute('position',new T.BufferAttribute(pack.position,4));g.setAttribute('bend',new T.BufferAttribute(pack.normal,4,true));g.setAttribute('uv',new T.BufferAttribute(pack.uv,2,true))
 g.setAttribute('limb',new T.InterleavedBufferAttribute(s,4,0));g.setAttribute('pull',new T.InterleavedBufferAttribute(s,4,4,true))
 for(let i=0;i<6;i++)g.setAttribute('face'+i,new T.InterleavedBufferAttribute(f,3,i*3))
 const index=new Uint16Array(pack.full.length+pack.lite.length);index.set(pack.full);index.set(pack.lite,pack.full.length);g.setIndex(new T.BufferAttribute(index,1))
 const reach=new T.Sphere(new T.Vector3(place.x,place.y+.9,place.z),1.9);g.boundingSphere=new T.Sphere(new T.Vector3(),1e4);g.boundingBox=new T.Box3(new T.Vector3(-1e4,-1e4,-1e4),new T.Vector3(1e4,1e4,1e4))
 const texture=(i:HTMLImageElement,srgb:boolean)=>{
  let from:TexImageSource=i;if(low){const c=document.createElement('canvas');c.width=c.height=1024;const x=c.getContext('2d')!;x.drawImage(i,0,0,1024,1024);from=c}
  const t=new T.Texture(from as HTMLImageElement);t.flipY=false;t.premultiplyAlpha=false;if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=low?2:8;t.needsUpdate=true;return t}
 const uniforms:Record<string,T.IUniform>={...live,stage,row_:{value:0},face_:{value:new Float32Array(6)},colour_:{value:texture(colour,true)},slope_:{value:texture(slope,false)}}
 const m=new T.MeshStandardMaterial({color:0xffffff,roughness:.9,side:T.DoubleSide})
 m.onBeforeCompile=q=>{
  dressed(q,uniforms,true)
  q.fragmentShader=`
 #define SLOT(i) texelFetch(stage,ivec2(i,row_),0)
 uniform highp sampler2D stage;uniform int row_;uniform sampler2D colour_,slope_;
 varying vec3 at_,slant_;varying vec4 turn_;varying vec2 on_;flat varying float kind_;vec3 lean_;float shut_,gloss_;
${crowdLight}
 float hides(vec3 p,vec3 n,vec3 a,vec3 b,float r){vec3 k=b-a,d=a+k*clamp(dot(p-a,k)/max(1e-5,dot(k,k)),0.,1.)-p;float l=length(d);return max(0.,dot(n,d)/l)*min(1.,r/l)*smoothstep(r*1.02,r*1.45,l)*smoothstep(.42,.10,l);}
`+q.fragmentShader
   .replace('#include <map_fragment>',`
  vec4 c_=texture2D(colour_,on_);
  // Far away the ends of the hair would melt into the air before the rest does.
  vec2 du_=dFdx(on_)*2048.,dv_=dFdy(on_)*2048.;c_.a*=1.+.22*max(0.,.5*log2(max(dot(du_,du_),dot(dv_,dv_))));if(clamp((c_.a-.5)/max(fwidth(c_.a),.08)+.5,0.,1.)<.5)discard;
  vec4 s_=texture2D(slope_,on_),q_=normalize(turn_);gloss_=s_.a;
  // Locks, lashes, the towel and other small things have no slope in the picture.
  vec3 n_=s_.xyz*2.-1.;if(dot(n_,n_)<.2)lean_=normalize(slant_);else{lean_=normalize(n_);lean_+=2.*cross(q_.xyz,cross(q_.xyz,lean_)+q_.w*lean_);}diffuseColor.rgb=c_.rgb;
  // The lower edge of a head of hair is no ledge.
  if(kind_>1.5&&kind_<2.5)lean_=normalize(vec3(lean_.x,max(lean_.y,-.12),lean_.z));
  vec4 e0=SLOT(58),w0=SLOT(59),e1=SLOT(60),w1=SLOT(61),h0=SLOT(62);
  shut_=(1.-.80*hides(at_,lean_,e0.xyz,w0.xyz,.046))*(1.-.80*hides(at_,lean_,e1.xyz,w1.xyz,.046))*(1.-.55*hides(at_,lean_,h0.xyz,h0.xyz+vec3(0.,.02,0.),.105)*step(at_.y,h0.y-.06));
  // Rain lies on hair and shoulders.
  float wet_=SLOT(56).w*(.36+.64*clamp(lean_.y*1.4+.25,0.,1.));if(kind_>.5&&kind_<1.5)wet_*=.35;diffuseColor.rgb*=1.-(kind_>1.5&&kind_<2.5?.55:.42)*wet_;`)
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(gloss_,min(gloss_,.5),wet_);')
   .replace('#include <normal_fragment_maps>',`
  {vec4 pl=SLOT(52);float s=sin(pl.w),c=cos(pl.w);vec3 n=lean_;if(!gl_FrontFacing&&(kind_<1.5||kind_>2.5&&kind_<3.5))n=-n;
   normal=normalize((viewMatrix*vec4(vec3(s,0.,c)*n.x+vec3(0.,n.y,0.)+vec3(-c,0.,s)*n.z,0.)).xyz);}`)
   .replace('#include <aomap_fragment>',`#include <aomap_fragment>
  ${crowdLit}
  #if NUM_DIR_LIGHTS>0
  // At the gate no shadow map follows the sun. A head and a chest still stand in their own
  // way: without this the light comes through the neck and shines on lips and lids.
  {vec3 l_=(vec4(directionalLights[0].direction,0.)*viewMatrix).xyz;vec4 pl=SLOT(52),h_=SLOT(62);float s=sin(pl.w),c=cos(pl.w);l_=vec3(l_.x*s+l_.z*c,l_.y,-l_.x*c+l_.z*s);
   vec3 up_=at_-h_.xyz;float skull=smoothstep(-.17,-.11,up_.y),own_=smoothstep(-.34,.10,dot(normalize(up_*vec3(.9,.7,1.)),l_));
   vec3 mid_=at_-vec3(h_.x,0.,h_.z)*clamp(at_.y/max(.1,h_.y),0.,1.);mid_.y=0.;float r_=length(mid_),chest=(1.-skull)*step(0.,at_.y)*(1.-smoothstep(.19,.24,r_)),side_=smoothstep(-.40,.10,dot(mid_/max(r_,1e-3),l_)+.35*l_.y);
   float free_=kind_>1.5&&kind_<2.5?1.:mix(1.,own_,skull)*mix(1.,side_,chest);reflectedLight.directDiffuse*=free_;reflectedLight.directSpecular*=free_;}
  if(kind_>.5&&kind_<1.5)reflectedLight.directDiffuse*=vec3(1.)+vec3(.60,.10,-.04)*exp(-5.*max(0.,dot(normal,directionalLights[0].direction)));
  #endif
  reflectedLight.indirectDiffuse*=shut_;reflectedLight.indirectSpecular*=shut_;`)
 }
 m.customProgramCacheKey=()=>'cast-body'
 const depth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide});depth.onBeforeCompile=q=>dressed(q,uniforms,false);depth.customProgramCacheKey=()=>'cast-shadow'
 const mesh=new T.Mesh(g,m);mesh.name=who[0].toUpperCase()+who.slice(1);mesh.customDepthMaterial=depth;mesh.castShadow=mesh.receiveShadow=true;mesh.matrixAutoUpdate=false;mesh.visible=false
 // The points come from the stage, so the frustum is asked about the place.
 ;(mesh as unknown as {boundingSphere:T.Sphere}).boundingSphere=reach
 let near=false;const cost={triangles:0}
 const range=(full:boolean)=>{g.setDrawRange(full?0:pack.full.length,full?pack.full.length:pack.lite.length)}
 mesh.onBeforeRender=()=>range(near);mesh.onBeforeShadow=()=>range(false)
 g.addEventListener('dispose',()=>{uniforms.colour_.value.dispose();uniforms.slope_.value.dispose();depth.dispose()})
 return {who,mesh,cost,live,face:uniforms.face_.value as Float32Array,
  // In which row the pose lies, and how far away the person is for this lens.
  at(row:number,far:number,x:number,y:number,z:number){uniforms.row_.value=row;near=!low&&far<fine;cost.triangles=(near?pack.full.length:pack.lite.length)/3;reach.center.set(x,y+.9,z);mesh.visible=true}}
}
export type Body=ReturnType<typeof body>
