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
  shader.vertexShader='varying vec3 eyeAt,eyeView;varying vec2 eyeUp;\n'+shader.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
   eyeAt=position;eyeView=transpose(mat3(modelMatrix))*(cameraPosition-(modelMatrix*vec4(transformed,1.)).xyz);
   // A horse turns its eyes in their sockets as the head goes up and down, so
   // that the pupil stays level with the ground. Four fifths of the way here.
   eyeUp=(transpose(mat3(modelMatrix))*vec3(0.,1.,0.)).xy;eyeUp=normalize(mix(vec2(0.,1.),eyeUp/max(.2,length(eyeUp)),.8));`)
  shader.fragmentShader=`varying vec3 eyeAt,eyeView;varying vec2 eyeUp;
   float eh(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
   float en(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(eh(i),eh(i+vec2(1,0)),f.x),mix(eh(i+vec2(0,1)),eh(i+vec2(1,1)),f.x),f.y);}
   `+shader.fragmentShader.replace('#include <map_fragment>',`
   vec3 V0=normalize(eyeView);
   vec2 q=eyeAt.xy*1000.;                                  // millimetres on the front of the globe
   // Look through the cornea to the iris 3.4 mm behind it.
   vec3 bent=refract(-V0,normalize(eyeAt),1./1.34);
   vec2 iq=q+bent.xy/max(.25,-bent.z)*3.4*smoothstep(19.,10.,length(q));
   float limb=length(q/vec2(17.2,14.6)),iris=length(iq/vec2(15.8,13.2)),ang=atan(iq.y,iq.x);
   // Threads run from the pupil outwards, gathered into folds.
   float fibre=en(vec2(ang*26.,iris*3.))*.5+en(vec2(ang*61.,iris*6.))*.3+en(vec2(ang*9.,iris*9.))*.35;
   // The white is brown near the iris. It shows, if at all, in the corners.
   vec3 sclera=mix(vec3(.030,.019,.014),mix(vec3(.050,.030,.022),vec3(.20,.145,.118),smoothstep(20.5,24.5,abs(q.x))),smoothstep(1.10,1.34,limb));
   vec3 tint=mix(vec3(.082,.0365,.0170),vec3(.046,.0205,.0105),smoothstep(.50,1.0,iris))*(.50+.88*fibre);
   // The cornea is a lens. It throws the light from above on the lower half of the iris.
   float well=smoothstep(9.,-10.,dot(iq,eyeUp));tint*=mix(.46,1.42,well*smoothstep(1.02,.66,iris)+.20*well);
   // Horizontal pupil, with the dark granules on its upper edge and small ones below.
   vec2 pq=vec2(iq.x*eyeUp.y-iq.y*eyeUp.x,dot(iq,eyeUp))-vec2(0.,.2);
   float bump_=2.3*pow(en(vec2(pq.x*.62+3.,4.)),1.4)*smoothstep(0.,1.,pq.y)*smoothstep(8.5,3.5,abs(pq.x))+.7*en(vec2(pq.x*.9,9.))*smoothstep(0.,-1.,pq.y)*smoothstep(8.,3.,abs(pq.x));
   float pupil=length(max(abs(pq)-vec2(7.6,1.1),0.))-2.7-bump_;
   vec3 deep=mix(vec3(.0030,.0036,.0062),vec3(.0075,.0088,.0135),smoothstep(3.,-5.,pq.y));
   // The granules are loose, dull and brown black, before the pupil.
   deep=mix(deep,vec3(.017,.0105,.0080)*(.5+en(iq*2.2)),smoothstep(-2.5,-.4,pupil+bump_*.6)*smoothstep(.4,1.4,pq.y));
   tint=mix(tint,deep,smoothstep(.55,-.45,pupil));
   // Where the cornea ends it is milky, and blue against the dark.
   vec3 tone=mix(sclera,tint,smoothstep(1.07,.96,limb));
   tone+=vec3(.0135,.0175,.0210)*exp(-pow((limb-.985)/.055,2.))*(.35+.65*smoothstep(-2.,10.,abs(q.y)));
   // Lids and lashes shade the top of the globe.
   float lidShade=smoothstep(14.5,4.,q.y+.14*q.x)*smoothstep(-15.,-9.5,q.y);
   diffuseColor.rgb=tone*(.22+.78*lidShade);
  `).replace('#include <aomap_fragment>',`
   reflectedLight.indirectDiffuse*=.42+.78*lidShade;
   #ifdef USE_CLEARCOAT
    // What is mirrored in it is broken by the lashes at the top, and along the
    // lower lid stands a line of tears that catches the light.
    float comb=en(vec2(q.x*1.7+.25*q.y,q.y*.12))*.6+en(vec2(q.x*4.3+.6*q.y,q.y*.2))*.4;
    float lash=smoothstep(3.,9.5,q.y+4.*(comb-.5));
    clearcoatSpecularIndirect*=(.16+.84*lidShade)*mix(1.,.18+.5*comb,lash);clearcoatSpecularDirect*=.45+.55*lidShade;
   #endif
   `)
 }
 m.customProgramCacheKey=()=>'horse-eye-3'
 return m
}
function lashes(fit:Eye,side:number){
 const pos:number[]=[],r=rand(41),n=128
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
  const reach=(.017+.014*r())*(.45+.55*Math.sin(Math.PI*Math.min(1,u*1.12))),lean=(u-.5)*1.05+.25*(r()-.5)
  const mid=root.clone().addScaledVector(out,reach*.62).addScaledVector(up,-reach*.20).addScaledVector(back,lean*reach*.4)
  const tip=root.clone().addScaledVector(out,reach).addScaledVector(up,-reach*.30).addScaledVector(back,lean*reach)
  const w=.00034+.00016*r()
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
