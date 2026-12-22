// Tiling relief of scanned leather and cloth, shared by tack and clothing.
// Red and green hold the normal, blue the variation in colour or height.
import * as T from 'three'
const names=['leather','hide','wool','knit','twill','plush','linen'] as const
export type Weave=typeof names[number]
const maps=new Map<Weave,T.Texture>()
let pending:Promise<void>|undefined
export function loadCloth(){
 return pending??=Promise.all(names.map(async name=>{
  try{
   const img=new Image();img.src='./cloth/'+name+'.webp';await img.decode()
   const t=new T.Texture(img);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;t.needsUpdate=true;maps.set(name,t)
  }catch{/* A flat neutral tile is used instead. */}
 })).then(()=>{})
}
let flat:T.DataTexture|undefined
export function weave(name:Weave):T.Texture{
 const found=maps.get(name)
 if(found)return found
 if(!flat){flat=new T.DataTexture(new Uint8Array([128,128,128,255]),1,1);flat.needsUpdate=true}
 return flat
}
// Tangent frame from screen derivatives of any pair of coordinates.
export const frameOf=`
 vec3 bend(vec3 N,vec3 P,vec2 st,vec2 slope){
  vec3 q0=dFdx(P),q1=dFdy(P);vec2 s0=dFdx(st),s1=dFdy(st);
  vec3 a=cross(q1,N),b=cross(N,q0);vec3 T0=a*s0.x+b*s1.x,B0=a*s0.y+b*s1.y;
  float d=max(dot(T0,T0),dot(B0,B0));float k=d<=0.?0.:inversesqrt(d);
  return normalize(N+(T0*slope.x+B0*slope.y)*k*(gl_FrontFacing?1.:-1.));
 }`
