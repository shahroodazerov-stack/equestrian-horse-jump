// Tiling relief of scanned leather and cloth, shared by tack and clothing.
// Red and green hold the normal, blue the variation in colour or height.
import * as T from 'three'
import {decoded} from './view/textures'
import {drawable} from './view/drawable'
const names=['leather','hide','wool','knit','twill','plush','linen'] as const
export type Weave=typeof names[number]
// Behind the weaves lie the folds of the coats, five layers for each, see web/costume/falls.ts.
const coats=['coat-men','coat-women'] as const,FALLS=5
export const COATS=names.length
const maps=new Map<Weave,T.Texture>(),SIDE=512,LAYERS=names.length+FALLS*coats.length
let pending:Promise<void>|undefined
// The same weaves as the layers of one texture. A card has sixteen places for textures in one
// draw, and at night the lamps take most of them: the rider's clothes ask for one, not for six.
const bolt=new T.DataArrayTexture(new Uint8Array(SIDE*SIDE*4*LAYERS).fill(128),SIDE,SIDE,LAYERS)
for(let i=COATS*SIDE*SIDE*4+3;i<bolt.image.data!.length;i+=4)(bolt.image.data as Uint8Array)[i]=255
bolt.wrapS=bolt.wrapT=T.RepeatWrapping;bolt.minFilter=T.LinearMipmapLinearFilter;bolt.magFilter=T.LinearFilter;bolt.generateMipmaps=true;bolt.anisotropy=8;bolt.needsUpdate=true
export const weaves={value:bolt}
export const layer=(name:Weave)=>names.indexOf(name)
export const weavesPars=`uniform highp sampler2DArray weaves_;
 vec3 woven(int k,vec2 st){return texture(weaves_,vec3(st,float(k))).rgb;}
`
export function loadCloth(){
 const c=document.createElement('canvas');c.width=c.height=SIDE
 const x=c.getContext('2d',{willReadFrequently:true})!
 x.setTransform(1,0,0,-1,0,SIDE) // The first row of a layer is the lowest, as in the single pictures.
 const took=(img:HTMLImageElement,left:number,top:number,w:number,h:number)=>{x.drawImage(img,left,top,w,h,0,0,SIDE,SIDE);return x.getImageData(0,0,SIDE,SIDE).data},bytes=bolt.image.data as Uint8Array,AREA=SIDE*SIDE*4
 const folds=coats.map(async (name,i)=>{try{const img=new Image();img.src='./cloth/'+name+'.webp';await drawable(img);
  // On the left slope and height, on the right how open a place is to the sky. That one goes into the fourth channel.
  for(let k=0;k<FALLS;k++){const to=(COATS+i*FALLS+k)*AREA;bytes.set(took(img,0,k*SIDE,SIDE,SIDE),to);const open=took(img,SIDE,k*SIDE,SIDE,SIDE);for(let j=0;j<AREA;j+=4)bytes[to+j+3]=open[j]}
 }catch{/* The coat stays smooth. */}})
 return pending??=Promise.all([...folds,...names.map(async (name,k)=>{
  try{
   const img=new Image();img.src='./cloth/'+name+'.webp';await drawable(img)
   const t=new T.Texture(img);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;t.needsUpdate=true;maps.set(name,decoded(t,'./cloth/'+name+'.webp'))
   bytes.set(took(img,0,0,img.width,img.height),k*AREA)
  }catch{/* A flat neutral tile is used instead. */}
 })]).then(()=>{bolt.needsUpdate=true})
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
