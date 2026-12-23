// A flat strap: rein, bight and martingale fork. Two broad faces and two
// narrow edges with their own normals. An ellipse with smooth normals took the
// light like a hose, and edge-on it was thinner than a pixel and broke up.
import * as T from 'three'
import {hides} from '../keeper'
import {weave} from '../cloth'
import {dress} from '../tack'

export type Grip='rubber'|'stops'|'plain'
export type Strap={width:number,thick:number,sewn?:number,grip?:number}
// Round the section, in the frame (across, out). Counted against the clock
// when seen from the end of the strap, so the faces look outwards.
// A worn strap is a little rounded towards its edges, which draws its form.
const b=.34,section=[[1,-1,1,0],[1,1,1,0],[1,1,b,1],[0,1,0,1],[-1,1,-b,1],[-1,1,-1,0],[-1,-1,-1,0],[-1,-1,-b,-1],[0,-1,0,-1],[1,-1,b,-1]]
export const sides=section.length
const bevel=.0013,chamfer=.0008

export function strap(rings:number,kind:string,grip:Grip='plain'){
 const count=(rings+1)*sides,index:number[]=[],geometry=new T.BufferGeometry()
 for(let i=0;i<rings;i++)for(let j=0;j<sides;j++){
  const a=i*sides+j,b=i*sides+(j+1)%sides
  index.push(a,b,a+sides,b,b+sides,a+sides)
 }
 geometry.setIndex(index)
 const buffer=(name:string,size:number)=>{const a=new T.BufferAttribute(new Float32Array(count*size),size).setUsage(T.DynamicDrawUsage);geometry.setAttribute(name,a);return a}
 const position=buffer('position',3),normal=buffer('normal',3),core=buffer('core',3),face=buffer('face',3),uv=buffer('uv',2),trim=buffer('color',4)
 const across=new T.Vector3(),flat=new T.Vector3(),last=new T.Vector3(),p=new T.Vector3(),q=new T.Vector3();let run=0
 // One ring: its centre, the direction of the strap and the side that the
 // broad face looks to. The three need not be square to each other.
 function lay(i:number,at:T.Vector3,along:T.Vector3,out:T.Vector3,{width,thick,sewn=0,grip=0}:Strap){
  run=i?run+at.distanceTo(last):0;last.copy(at)
  flat.copy(out).addScaledVector(along,-out.dot(along)).normalize();across.crossVectors(flat,along)
  for(let j=0;j<sides;j++){
   const [x,y,nx,ny]=section[j],k=i*sides+j
   const edge=!ny,wide=edge?x*width:x*(width-bevel),high=edge?y*(thick-chamfer):y*thick,s=1/Math.hypot(nx,ny)
   q.copy(flat).multiplyScalar(high);p.copy(across).multiplyScalar(wide).add(q).add(at)
   position.setXYZ(k,p.x,p.y,p.z);core.setXYZ(k,at.x,at.y,at.z);face.setXYZ(k,q.x,q.y,q.z)
   normal.setXYZ(k,(across.x*nx+flat.x*ny)*s,(across.y*nx+flat.y*ny)*s,(across.z*nx+flat.z*ny)*s)
   uv.setXY(k,run,wide);trim.setXYZW(k,(edge?0:x?bevel:width)*10,sewn,1,grip)
  }
 }
 const done=()=>{for(const a of [position,normal,core,face,uv,trim])a.needsUpdate=true}
 return {geometry,lay,done,material:leather(kind,grip)}
}

const made=new Map<string,T.Material>(),texel={value:.002}
function leather(kind:string,grip:Grip){
 const key=kind+grip,known=made.get(key)
 if(known)return known
 const {tone,seam}=hides[kind],m=new T.MeshPhysicalMaterial({color:0xffffff,roughness:.44,specularIntensity:.42,clearcoat:.06,clearcoatRoughness:.4})
 dress(m,'rein',{hideTile:{value:weave('leather')},hideTone:{value:new T.Color().setRGB(...tone)},threadTone:{value:new T.Color().setRGB(...seam)},rubber:{value:grip==='rubber'?1:0}},`
  uniform sampler2D hideTile;uniform vec3 hideTone,threadTone;uniform float rubber;float hold_,seam_,groove;vec3 tile_;vec2 knob_;
 `,`
  tile_=texture2D(hideTile,at*9.).rgb;float broad=texture2D(hideTile,at*1.9+.37).b-.5,edge=trim.r*.1,wide=fwidth(edge),far=smoothstep(.0009,.0030,wide);
  hold_=smoothstep(.45,.55,trim.a);
  // Two rows of stitches where the leather is folded round the ring.
  groove=smoothstep(.0009+wide,.0003,abs(edge-.0030))*(1.-far)*(1.-hold_);
  float sewn_=step(.5,trim.g);seam_=groove*smoothstep(.62,.42,abs(fract(at.x/.0036)-.5)*2.)*sewn_;
  vec3 tone=hideTone*(1.+.30*(tile_.b-.5)+.40*broad);
  // The cut edge is burnished dark, the face is polished by the hand.
  tone*=1.-.42*smoothstep(.0020,.0,edge)*(1.-.7*far);
  tone=mix(tone,tone*.55,groove*mix(.35,.7,sewn_));tone=mix(tone,threadTone,seam_);
  // The hand part: small rubber knobs, or leather stops sewn across.
  vec2 cell=vec2(at.x/.0034,at.y/.0034);cell.x+=.5*step(.5,fract(cell.y*.5));vec2 c_=fract(cell)-.5;float knob=smoothstep(.42,.16,length(c_));
  float near_=1.-smoothstep(.12,.45,fwidth(at.x)/.0034);knob_=rubber*hold_*near_*c_*smoothstep(.46,.30,length(c_))*smoothstep(.0,.0016,edge);
  float stop_=(1.-rubber)*hold_*smoothstep(.0030,.0022,abs(fract(at.x/.085)-.5)*.085);
  vec3 gum=mix(hideTone,vec3(dot(hideTone,vec3(.4,.4,.2))),.35)*(.86-.30*near_*(1.-knob));
  tone=mix(tone,gum,hold_*rubber);tone=mix(tone,hideTone*.62,stop_);
  diffuseColor.rgb=tone;
 `,`
  roughnessFactor+=.14*(tile_.b-.5)+.10*broad+.25*seam_;roughnessFactor=clamp(mix(roughnessFactor,.92,hold_*rubber),.2,.95);
 `,`
  normal=bend(normal,-vViewPosition,at,(tile_.xy*2.-1.)*.45*(1.-hold_*rubber)+knob_*2.4);
 `)
 const build=m.onBeforeCompile
 m.onBeforeCompile=(shader,renderer)=>{
  build.call(m,shader,renderer)
  shader.uniforms.texel=texel
  // A strap seen on its edge is 4 mm wide, half a pixel from the rail. Keep
  // both widths at about a pixel, so that it stays one quiet line.
  shader.vertexShader='attribute vec3 core,face;uniform float texel;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   {
    float pixel=-(modelViewMatrix*vec4(core,1.)).z*texel/projectionMatrix[1][1];vec3 side_=position-core-face;
    float high_=length(face),wide_=length(side_);
    transformed=core+face*max(1.,.55*pixel/max(high_,1e-5))+side_*(wide_>1e-5?max(1.,.6*pixel/wide_):1.);
   }`)
 }
 m.userData.kept=true;made.set(key,m)
 return m
}
// The height of the picture that is being drawn, for the width in pixels.
export function measured(o:T.Mesh){
 const size=new T.Vector2()
 o.onBeforeRender=r=>{texel.value=2/((r.getRenderTarget() as T.WebGLRenderTarget|null)?.height||r.getDrawingBufferSize(size).y||720)}
 return o
}
