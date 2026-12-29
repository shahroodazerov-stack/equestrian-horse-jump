// THE LIGHT THAT COMES BACK from the sand, the boards, the roof and the stands, worked out once for a place on the second core
// (engine/render/bounced.h says how). What is found lies in one small block of numbers on the card: for each point how much light there is in
// each colour against the light over the ring, and from where it comes. A surface reads it three times in a picture and nothing else.
//
// The light of every place was set for the ring, by eye and by photographs. There this changes nothing: it is one in the middle.
import * as T from 'three'
import {surfacesOf} from './things'
import {gather} from './pieces'
import type {LampRig} from './lamps'
import type {BouncedReport} from './pieces-core'
type P=readonly [number,number,number]
// The points: metres between two of them, how many each way, and the height of the lowest. The layers lie closest together near the ground.
export const field={step:2.4,nx:72,ny:12,nz:88,low:.4} as const
const {step,nx,ny,nz,low}=field,first=(n:number)=>-(n-1)/2*step
export type BouncedOptions={
 ground:P,beyond:P                // colour of the ring and of the ground around it, as a share of the light
 ring:readonly [number,number]    // half its width and its length
 sky:T.DataTexture|undefined      // picture of all directions with the light of the sky or of the lamps far away. None in a closed hall
 strength:number                  // times that
 beams:readonly {to:T.Vector3,light:T.Color,top?:number}[] // the sun, and banks of lamps that count as one light from one side. `top`: metres where they hang
 rig?:LampRig
}
export type Bounced={map:T.Data3DTexture,high:number,report?:BouncedReport}
const flat=T.DataUtils.fromHalfFloat
const W=48,H=24
// The sky as a mean over 48 by 24 directions.
function skyOf(t:T.DataTexture,by:number){
 const {width:w,height:h}=t.image,d=t.image.data as unknown as Uint16Array|Float32Array,size=d.length/(w*h),out=new Float32Array(3*W*H),n=new Float32Array(W*H),half=d instanceof Uint16Array
 for(let j=0;j<h;j++){const r=Math.cos(((j+.5)/h-.5)*Math.PI);for(let i=0;i<w;i++){const k=(j*H/h|0)*W+(i*W/w|0),s=size*(j*w+i);n[k]+=r;for(let q=0;q<3;q++)out[3*k+q]+=r*(half?flat(d[s+q]):d[s+q])}}
 for(let k=0;k<W*H;k++)for(let q=0;q<3;q++)out[3*k+q]*=by/(n[k]||1)
 return out
}
export function blockOf(rows:Uint16Array<ArrayBuffer>){
 const map=new T.Data3DTexture(rows as unknown as Uint8Array<ArrayBuffer>,nx,nz,3*ny);map.format=T.RGBAFormat;map.type=T.HalfFloatType;map.minFilter=map.magFilter=T.LinearFilter;map.colorSpace=T.NoColorSpace;map.needsUpdate=true;return map
}
// Asks for it. `then` comes between two pictures some seconds later, or never where there is no second core. False: do not wait.
export function bounced(root:T.Object3D,o:BouncedOptions,then:(b:Bounced)=>void){
 const {corners,surfaces}=surfacesOf(root)
 // Up to the ridge of the roof, for a vault as well as for a low hall.
 let top=0;for(let i=1;i<corners.length;i+=3)if(corners[i]>top&&Math.abs(corners[i-1])<90&&Math.abs(corners[i+1])<110)top=corners[i]
 const high=Math.min(46,Math.max(16,top+2))-low,beams=new Float32Array(7*o.beams.length)
 o.beams.forEach((b,i)=>beams.set([b.to.x,b.to.y,b.to.z,b.light.r,b.light.g,b.light.b,b.top??0],7*i))
 const rig=o.rig?.source;if(rig)for(let k=0;k<rig.lamps.length;k+=19)for(let q=6;q<9;q++)rig.lamps[k+q]*=rig.share
 return gather({corners,surfaces,sky:o.sky?skyOf(o.sky,o.strength):new Float32Array(3*W*H),beams,lamps:rig,
  numbers:new Float32Array([first(nx),low,first(nz),step,nx,ny,nz,high,...o.ground,...o.beyond,...o.ring,128,4,W,H])},
  (rows,report)=>then({map:blockOf(rows as Uint16Array<ArrayBuffer>),high,report}))
}
// What a surface at p that looks along n gets, against the ring.
export const bouncedShader=`
 uniform highp sampler3D bouncedMap;uniform vec3 bouncedRing,bouncedUp,bouncedTall;uniform float bouncedHigh;
 // 1 where the light is worked out, 0 as long as there is only the count of the open sky.
 float bouncedTold(){return step(1e-5,abs(bouncedUp.x)+abs(bouncedTall.x));}
 vec3 bouncedAt(vec3 p){return vec3((p.x-(${first(nx).toFixed(1)}))/${(step*nx).toFixed(1)}+${(.5/nx).toFixed(5)},(p.z-(${first(nz).toFixed(1)}))/${(step*nz).toFixed(1)}+${(.5/nz).toFixed(5)},(sqrt(clamp((p.y-${low.toFixed(1)})/bouncedHigh,0.,1.))*${(ny-1).toFixed(1)}+.5)/${(3*ny).toFixed(1)});}
 // How much light there is at a point, from wherever it comes: one over the ring, a quarter under a deep roof.
 float bouncedWhole(vec3 p){return bouncedHigh<=0.?1.:dot(texture(bouncedMap,bouncedAt(p)).rgb,vec3(.2126,.7152,.0722));}
 vec3 bouncedShare(vec3 p,vec3 n){
  if(bouncedHigh<=0.)return vec3(1.);
  vec3 q=bouncedAt(p);
  vec2 in_=smoothstep(vec2(0.),vec2(9.)/vec2(${(step*nx).toFixed(1)},${(step*nz).toFixed(1)}),min(q.xy,1.-q.xy));
  vec4 a=texture(bouncedMap,q),b=texture(bouncedMap,q+vec3(0.,0.,${(1/3).toFixed(6)}));vec3 c=texture(bouncedMap,q+vec3(0.,0.,${(2/3).toFixed(6)})).rgb;float up=1.5*n.y*n.y-.5;
  vec3 share_=max(.05*a.rgb,a.rgb*(1.+a.w*n.x+b.w*n.z)+b.rgb*n.y+c*up)/max(vec3(.12),1.+bouncedRing.x*n.x+bouncedRing.z*n.z+bouncedUp*n.y+bouncedTall*up);
  return mix(vec3(1.),min(vec3(4.),share_),in_.x*in_.y);
 }`
// The same for a point that only the program asks about, and for tests.
export function bouncedAt(b:Bounced,p:P,n:P){
 const d=b.map.image.data as unknown as Uint16Array,q=[(p[0]-first(nx))/step,Math.sqrt(Math.min(1,Math.max(0,(p[1]-low)/b.high)))*(ny-1),(p[2]-first(nz))/step].map((v,i)=>Math.min([nx,ny,nz][i]-1.001,Math.max(0,v))),[i,j,k]=q.map(Math.floor),[u,v,w]=[q[0]-i,q[1]-j,q[2]-k],r=new Float64Array(12)
 for(let c=0;c<8;c++){const x=c&1,y=c>>1&1,z=c>>2,s=(x?u:1-u)*(y?v:1-v)*(z?w:1-w),at=4*(((j+y)*nz+k+z)*nx+i+x);for(let q=0;q<12;q++)r[q]+=s*flat(d[at+(q>>2)*4*nx*ny*nz+(q&3)])}
 const up=1.5*n[1]*n[1]-.5,g=b.report,side=1+r[3]*n[0]+r[7]*n[2],ring=1+(g?g.way[0]*n[0]+g.way[2]*n[2]:0)
 const own=(c:number)=>Math.max(.05*r[c],r[c]*side+r[4+c]*n[1]+r[8+c]*up)/Math.max(.12,ring+(g?g.up[c]*n[1]+g.tall[c]*up:0))
 return [own(0),own(1),own(2)] as const
}
