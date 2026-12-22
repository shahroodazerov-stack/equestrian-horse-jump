// The horse's eye. A wet globe behind the sculpted lids, with the iris and
// the horizontal pupil refracted through the cornea, and lashes on the lid.
import * as T from 'three'
import {V,rand} from './mesh'
import type {Fit} from './anatomy'

type Eye=Fit&{gaze:number[],globe:number}
function globe(fit:Eye){
 const g=new T.SphereGeometry(fit.globe,40,28)
 const p=g.attributes.position,v=V()
 // The cornea stands forward of the globe.
 for(let i=0;i<p.count;i++){
  v.fromBufferAttribute(p,i)
  const c=v.z/fit.globe,rise=.0016*T.MathUtils.smoothstep(c,.62,1)
  v.multiplyScalar(1+rise/fit.globe);p.setXYZ(i,v.x,v.y,v.z)
 }
 g.computeVertexNormals()
 return g
}
function wet(){
 const m=new T.MeshPhysicalMaterial({color:0xffffff,roughness:.3,clearcoat:1,clearcoatRoughness:.025,ior:1.4,specularIntensity:.35})
 m.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 eyeAt,eyeView;\n'+shader.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
   eyeAt=position;eyeView=transpose(mat3(modelMatrix))*(cameraPosition-(modelMatrix*vec4(transformed,1.)).xyz);`)
  shader.fragmentShader=`varying vec3 eyeAt,eyeView;
   float eh(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
   float en(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(eh(i),eh(i+vec2(1,0)),f.x),mix(eh(i+vec2(0,1)),eh(i+vec2(1,1)),f.x),f.y);}
   `+shader.fragmentShader.replace('#include <map_fragment>',`
   vec3 V0=normalize(eyeView);
   vec2 q=eyeAt.xy*1000.;                                  // millimetres on the front of the globe
   // Look through the cornea to the iris 3.4 mm behind it.
   vec3 bent=refract(-V0,normalize(eyeAt),1./1.34);
   vec2 iq=q+bent.xy/max(.25,-bent.z)*3.4*smoothstep(19.,10.,length(q));
   float limb=length(q/vec2(17.2,14.6)),iris=length(iq/vec2(15.8,13.2)),ang=atan(iq.y,iq.x);
   float fibre=en(vec2(ang*26.,iris*3.))*.6+en(vec2(ang*61.,iris*6.))*.4;
   vec3 sclera=mix(vec3(.040,.026,.019),vec3(.012,.008,.0065),smoothstep(1.35,1.02,limb));
   vec3 tint=mix(vec3(.027,.0108,.0046),vec3(.0095,.0044,.0027),smoothstep(.40,.95,iris))*(.55+.9*fibre);
   // Horizontal pupil, with the dark granules on its upper edge.
   vec2 pq=iq-vec2(0.,.2);float bump_=1.1*en(vec2(iq.x*.9,4.))*smoothstep(0.,1.,pq.y)*smoothstep(7.,2.,abs(pq.x));
   float pupil=length(max(abs(pq)-vec2(5.4,1.),0.))-3.0-bump_;
   tint=mix(tint,vec3(.0035,.0040,.0060),smoothstep(.45,-.45,pupil));
   vec3 tone=mix(sclera,tint,smoothstep(1.06,.97,limb));
   // Lids and lashes shade the top of the globe.
   float lidShade=smoothstep(15.5,5.,q.y+.35*q.x*.4)*smoothstep(-16.,-9.,q.y);
   diffuseColor.rgb=tone*(.25+.75*lidShade);
   `).replace('#include <aomap_fragment>',`
   reflectedLight.indirectDiffuse*=.35+.65*lidShade;
   #ifdef USE_CLEARCOAT
    clearcoatSpecularIndirect*=.12+.88*lidShade;clearcoatSpecularDirect*=.35+.65*lidShade;
   #endif
   `)
 }
 m.customProgramCacheKey=()=>'horse-eye'
 return m
}
function lashes(fit:Eye,side:number){
 const pos:number[]=[],r=rand(41),n=70
 const centre=V(fit.eye[0],fit.eye[1],Math.abs(fit.eye[2])*side)
 const back=V(fit.lid[0],fit.lid[1],0),length=back.length();back.normalize()
 const out=V(fit.gaze[0],fit.gaze[1],-fit.gaze[2]*side).normalize(),up=V().crossVectors(back,out).multiplyScalar(side<0?-1:1).normalize()
 if(up.y<0)up.negate()
 for(let i=0;i<n;i++){
  const u=(i+.5+.8*(r()-.5))/n,x=(u-.5)*length*1.04,arc=Math.pow(Math.max(0,4*u*(1-u)),.62)*.0222
  const root=centre.clone().addScaledVector(back,x).addScaledVector(up,arc-.001)
  // Follow the globe outwards at this height, just under the lid.
  const depth=Math.sqrt(Math.max(1e-6,fit.globe**2-Math.min(.9*fit.globe**2,x*x*.55+arc*arc)))
  root.addScaledVector(out,depth+.0050)
  const reach=(.022+.014*r())*(.5+.5*Math.sin(Math.PI*u)),lean=(u-.5)*1.05+.25*(r()-.5)
  const mid=root.clone().addScaledVector(out,reach*.62).addScaledVector(up,-reach*.20).addScaledVector(back,lean*reach*.4)
  const tip=root.clone().addScaledVector(out,reach).addScaledVector(up,-reach*.30).addScaledVector(back,lean*reach)
  const w=.00055
  for(const [a,b,c] of [[root,mid,1],[mid,tip,0]] as [T.Vector3,T.Vector3,number][]){
   const s=c?w:w*.7,e=c?w*.7:w*.12
   const A=a.clone().addScaledVector(back,-s),B=a.clone().addScaledVector(back,s),C=b.clone().addScaledVector(back,e),D=b.clone().addScaledVector(back,-e)
   for(const v of [A,B,C,A,C,D])pos.push(v.x,v.y,v.z)
  }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.computeVertexNormals()
 return g
}
export function eyes(head:T.Object3D,skeleton:T.Skeleton,fit:Eye,low:boolean){
 const glass=wet(),hair=new T.MeshLambertMaterial({color:0x17100c,side:T.DoubleSide}),shape=globe(fit)
 return [-1,1].map(side=>{
  const ball=new T.Mesh(shape,glass),name=side<0?'LLid':'RLid'
  ball.position.set(fit.eye[0],fit.eye[1],Math.abs(fit.eye[2])*side)
  // +X follows the opening between the lids, +Z looks outwards.
  const z=V(fit.gaze[0],fit.gaze[1],-fit.gaze[2]*side).normalize()
  const x=V(-fit.lid[0],-fit.lid[1],0).addScaledVector(z,fit.lid[0]*z.x+fit.lid[1]*z.y).normalize(),y=V().crossVectors(z,x)
  if(y.y<0){y.negate();x.negate()}
  const rest=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z))
  ball.quaternion.copy(rest);ball.receiveShadow=true;head.add(ball)
  if(!low){
   const lash=new T.Mesh(lashes(fit,side),hair);lash.matrixAutoUpdate=false;lash.castShadow=false
   const lid=skeleton.getBoneByName(name)!
   head.parent!.add(lash)
   return {ball,rest,follow(){lash.matrix.copy(lid.matrix);lash.matrixWorldNeedsUpdate=true}}
  }
  return {ball,rest,follow(){}}
 })
}
