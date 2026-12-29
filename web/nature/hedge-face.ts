// The long clipped hedges: behind the rail of a ring, between the tents and in the parks
// round it. One mesh for all of them, with the same face of box leaves as the hedges in
// the ring (tools/assets/plants/clipped.py), and twigs along the upper edges.
import * as T from 'three'
import {rand} from '../mesh'
import {faceOf} from '../arena/fences-craft'
import {air,breeze,Leaves} from '../arena/planters-leaves'
const {hypot,max,round,PI}=Math

// From x0, z0 to x1, z1, standing on y, then height and width in metres. The last number says where the next
// piece of the same hedge goes on: 1 at the beginning, 2 at the end, 3 at both.
export type Hedge=number[]
// The face of a clipped hedge, laid on in metres of the world. `tint` multiplies its green: pittosporum is lighter than box.
// `grain`: how large its leaves are, 1 as the scan has them: box and privet. Pittosporum and laurel have them nearly twice as long.
export function hedgeSkin(low:boolean,tint:readonly [number,number,number]=[1,1,1],grain=1){
 const own_=faceOf('hedge'),face={...own_,size:own_.size*grain},m=new T.MeshStandardMaterial({color:0xffffff,roughness:.7,side:T.DoubleSide})
 m.onBeforeCompile=s=>{
  Object.assign(s.uniforms,face.uniforms,{air})
  s.vertexShader='varying vec3 at3,n3;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nat3=(modelMatrix*vec4(transformed,1.)).xyz;n3=normal;')
  s.fragmentShader=`varying vec3 at3,n3;uniform sampler2DArray craftA,craftB;uniform vec4 air;vec3 lean_;float deep_;
   float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
   float n2(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+1.),f.x),f.y);}
  `+s.fragmentShader.replace('#include <map_fragment>',`{
    vec3 w=abs(n3);int side_=w.y>max(w.x,w.z)?1:w.x>w.z?0:2;vec2 q=side_==1?at3.xz:side_==0?at3.zy:at3.xy;
    float off_=distance(cameraPosition,at3),near_=1.-smoothstep(16.,38.,off_),gust=${low?'0.':'(.35+.65*n2(at3.xz*.55-vec2(cos(air.z),sin(air.z))*air.x*1.1+at3.y*.4))'};
    ${low?'':`// The leaves lie in layers a hand deep: as one passes, those in front slide over those behind.
    if(near_>0.){vec3 V=normalize(cameraPosition-at3);vec2 gx=dFdx(q)*${(1/face.size).toFixed(4)},gy=dFdy(q)*${(1/face.size).toFixed(4)},dq=(side_==1?V.xz:side_==0?V.zy:V.xy)/max(.30,abs(side_==1?V.y:side_==0?V.x:V.z))*.075*near_/6.;
     for(int k=0;k<6;k++){float h_=dot(textureGrad(craftA,vec3(q*${(1/face.size).toFixed(4)},${face.layer}.),gx,gy).rgb/vec3(${face.mean.join()}),vec3(.3,.6,.1));if(smoothstep(.20,1.45,h_)>=1.-float(k)/6.)break;q-=dq;}}
    vec2 stir=vec2(sin(air.x*4.7+n2(q*5.)*14.),sin(air.x*3.9+n2(q*5.+9.)*14.))*gust*(1.-smoothstep(24.,60.,off_));q+=stir*.0035;`}
    // Two readings of the tile, one of them mirrored, change places every half a metre: no pattern in fifty metres. Neither is
    // turned: the leaves hang one way, and on their side they caught the sun in patches like the cloth of a soldier.
    float swap=smoothstep(.40,.60,n2(q*2.3+5.)*.7+n2(q*9.)*.3);vec2 q1=q*${(1/face.size).toFixed(4)},q2=vec2(-q.x,q.y)*${(1/face.size/1.17).toFixed(4)}+vec2(.37,.61);
    vec3 a=mix(texture(craftA,vec3(q1,${face.layer}.)).rgb,texture(craftA,vec3(q2,${face.layer}.)).rgb,swap);
    vec2 b1=texture(craftB,vec3(q1,${face.layer}.)).xy*2.-1.,b2=texture(craftB,vec3(q2,${face.layer}.)).xy*2.-1.,b=mix(b1,vec2(-b2.x,b2.y),swap)${low?'':'+stir*.20'};
    // Each plant in the row is a little different, and one in a while is a yellow one.
    float plant=floor((side_==0?at3.z:at3.x)/.8+.5*n2(q*3.)),own=h2(vec2(plant,3.)),grown=n2(q*.7+20.);
    // Between the leaves one looks into the hedge, and there it is nearly black.
    a/=vec3(${face.mean.join()});float lit=dot(a,vec3(.3,.6,.1));
    diffuseColor.rgb=a*mix(.38,1.,smoothstep(.25,1.05,lit))*mix(vec3(.047,.077,.016),vec3(.066,.100,.024),.55*own+.45*grown);
    diffuseColor.rgb*=mix(vec3(1.),vec3(1.35,1.15,.8),step(.93,own)*.6)*vec3(${tint.map(v=>v.toFixed(3)).join()});
    lean_=(side_==1?vec3(b.x,0.,b.y):side_==0?vec3(0.,b.y,b.x):vec3(b.x,b.y,0.));deep_=min(1.,.55*lit);}`)
   .replace('#include <normal_fragment_maps>','normal=normalize(normal+mat3(viewMatrix)*lean_*(gl_FrontFacing?1.:-1.));')
   .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.specularF90=.18;material.specularColor*=.6;')
   .replace('#include <aomap_fragment>','reflectedLight.indirectDiffuse*=.55+.45*deep_;reflectedLight.indirectSpecular*=.3;')}
 m.userData.gives=[.064,.110,.019] // of the light
 m.customProgramCacheKey=()=>'long-hedge'+(low?'':' deep')+tint+(grain===1?'':' '+grain)
 return m
}
// `fresh`: how light the sprigs are that stand out of it. From ten metres one is a blot of a few pixels, and lighter than the hedge it looks like confetti.
export function hedgerow(root:T.Object3D,list:Hedge[],low:boolean,fresh=1){
 if(!list.length)return
 const p:number[]=[],i:number[]=[],r=rand(811),l=new Leaves(false,811,.5),all=list.reduce((a,[x0,z0,x1,z1])=>a+2*hypot(x1-x0,z1-z0),0),every=max(.09,all/4200),green=new T.Color()
 const at=(x:number,z:number,k:number)=>{const v=Math.sin(x*12.9898+z*78.233+k*37.719)*43758.5453;return v-Math.floor(v)}
 for(const [x0,z0,x1,z1,y,h,w,on=0] of list){
  const long=hypot(x1-x0,z1-z0),n=max(1,round(long/(low?1.6:.45))),dx=(x1-x0)/long,dz=(z1-z0)/long,o=p.length/3,line=[[-1,0],[-1.04,.35],[-1.02,.8],[-.93,.97],[-.3,1.01],[.3,1.0],[.93,.97],[1.02,.8],[1.04,.35],[1,0]],m=line.length
  for(let k=0;k<=n;k++){const joined=k===0?on&1:k===n?on&2:0,t=k/n*long,X=x0+dx*t,Z=z0+dz*t;line.forEach(([u,v],j)=>{const q=joined?at(X,Z,j):r(),e=joined?at(Z,X,j):r(),a=w/2*u*(1+.07*(q-.5))*((k===0||k===n)&&!joined?.92:1);p.push(X-dz*a,y-.1+v*(h+.1)*(1+.03*(e-.5)),Z+dx*a)})}
  for(let k=1;k<=n;k++)for(let j=1;j<m;j++){const q=o+k*m+j;i.push(q-m-1,q-m,q-1,q-m,q,q-1)}
  for(const k of [0,n])if(!(on&(k?2:1)))for(let j=1;j<m-1;j++){const q=o+k*m;i.push(...(k?[q,q+j,q+j+1]:[q,q+j+1,q+j]))}
  // Three weeks after the shears single sprigs stand out of the face again: with them a hedge has a depth when one rides along it.
  const near=max(0,1-hypot((x0+x1)/2,(z0+z1)/2)/90)
  if(!low&&every<.24&&near>0)for(const e of [-1,1]){const room=long*h,count=Math.min(900,round(room*7*near));for(let c=0;c<count;c++){
   const t=long*r(),v=.10+.86*r()**.8,a=e*w/2*(.985+.05*r()),nx=-dz*e,nz=dx*e,f=(.56+.40*r()*v)*fresh
   l.twig('boxS',x0+dx*t-dz*a,y+h*v,z0+dz*t+dx*a,[nx*(.9+.5*r())+(r()-.5)*.8,.35+.8*r(),nz*(.9+.5*r())+(r()-.5)*.8],.26+.24*r(),PI*r(),{sway:.05+.06*v,ao:.55+.35*v*r(),tint:green.setRGB(f*1.02,f*1.05,f*.82),n:[nx*.85,.4,nz*.85]})}}
  // Against the sky and the sand the edge is one of leaves, not of a knife.
  if(!low&&every<.24)for(const e of [-1,1])for(let t=every*r();t<long;t+=every*(.7+.6*r())){
   const a=e*w/2*(.90+.08*r()),f=(.66+.24*r())*fresh,nx=-dz*e*.4,nz=dx*e*.4
   l.twig('boxS',x0+dx*t-dz*a,y+h*.955,z0+dz*t+dx*a,[nx+(r()-.5)*.7,1,nz+(r()-.5)*.7],.42+.30*r(),PI*r(),{sway:.05,ao:.75+.25*r(),tint:green.setRGB(f*1.02,f*1.05,f*.85),n:[nx*.8,.85,nz*.8]})
  }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(i);g.computeVertexNormals()
 const m=hedgeSkin(low)
 const o=new T.Mesh(g,m);o.name='Clipped hedges';o.onBeforeRender=()=>breeze();o.receiveShadow=true;root.add(o)
 if(l.tris){const twigs=l.build();twigs.name='Twigs on the hedges';twigs.castShadow=false;root.add(twigs)}
}
