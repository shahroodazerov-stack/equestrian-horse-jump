// The things people recognise a place by. Each stands at its surveyed spot
// around the show ground, true to size. Far ones are drawn in to fit the view.
import * as T from 'three'
import {V,bake,box,group,mesh,rand,rod} from './mesh'
import {moorings} from './fleet'
import {battersea,chateau,clockTower,hospital,shells} from './monuments'

// k_: a place that draws its own far land has set the mark into it already, this much smaller. murk: haze of its own.
export type Mark={k:string,x:number,y:number,z:number,yaw?:number,s?:number,k_?:number,murk?:number}
type Air={sun:T.Vector3,murk:number}
const {sin,cos,PI,hypot,pow,min,max,abs,floor}=Math
// Distance haze like that of the buildings, for something scaled by k. Thick summer haze is grey, thin clear air is blue.
export function hazed(m:T.MeshStandardMaterial,murk:number,k:number,rock=false){
 const before=m.onBeforeCompile
 m.onBeforeCompile=(s,r)=>{before.call(m,s,r);s.fragmentShader=s.fragmentShader.replace('#include <fog_fragment>',`float far_=vFogDepth*${(1/k).toFixed(4)};vec3 through=exp(-far_*vec3(${murk>3?'1.9,2.1,2.4':'1.55,2.15,3.6'})*1e-5*${murk.toFixed(2)});gl_FragColor.rgb=gl_FragColor.rgb*through+fogColor*.92*(1.-through);`)}
 m.customProgramCacheKey=()=>'mark'+murk+k.toFixed(4)+rock
 return m
}
// Rings of an upright figure: height, half width, half depth and offset ahead.
function figure(root:T.Object3D,rows:number[][],paint:T.Material,seg=22,fold=0){
 const p:number[]=[],i:number[]=[]
 rows.forEach(([y,w,d,o=0,side=0],j)=>{for(let k=0;k<=seg;k++){const a=2*PI*k/seg,f=1+fold*sin(a*9+j*.35)*(1-j/rows.length);p.push(side+w*f*cos(a),y,o+d*f*sin(a));if(j&&k){const t=j*(seg+1)+k;i.push(t-seg-2,t-1,t-seg-1,t-seg-1,t-1,t)}}})
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(p.length/3*2,2));g.setIndex(i);g.computeVertexNormals()
 const m=new T.Mesh(g,paint);root.add(m);return m
}
function liberty(root:T.Object3D,air:Air,k:number){
 const copper=hazed(new T.MeshStandardMaterial({color:0x86b3a0,roughness:.75,side:T.DoubleSide}),air.murk,k),stone=hazed(new T.MeshStandardMaterial({color:0xc9b99a,roughness:.9}),air.murk,k)
 const put=(g:T.BufferGeometry,m:T.Material,x:number,y:number,z:number)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);root.add(o);return o}
 for(let i=0;i<11;i++){const a=2*PI*i/11,o=put(new T.BoxGeometry(18,10,18),stone,24*cos(a),5,24*sin(a));o.rotation.y=-a+PI/4}
 put(new T.BoxGeometry(46,11,46),stone,0,5.5,0);put(new T.BoxGeometry(28,9,28),stone,0,15,0)
 const shaft=put(new T.CylinderGeometry(9.4,12.4,24,4),stone,0,31.5,0);shaft.rotation.y=PI/4;put(new T.BoxGeometry(17,2,17),stone,0,44.2,0)
 figure(root,[[45.2,5.6,5],[50,5.3,4.6],[56,4.9,4.2,.2],[62,4.4,3.8,.3],[67,4.1,3.3,.2],[71,3.8,2.9],[74,3.6,2.5],[76.5,3.9,2.3],[78.5,2.4,1.7],[79.6,1.3,1.3],[80.5,1.25,1.35],[82,1.6,1.8,.1],[83.8,1.65,1.9,.1],[85.4,1.5,1.6],[86.2,.7,.8],[86.4,.05,.05]],copper,26,.05)
 for(let i=0;i<7;i++){const a=PI*(i+.5)/7-PI/2,o=put(new T.ConeGeometry(.28,3.4,5),copper,2.6*sin(a),85.6+2.2*cos(a),.9);o.rotation.z=-a}
 const limb=(a:T.Vector3,b:T.Vector3,w:number,w2:number)=>{const d=b.clone().sub(a),o=put(new T.CylinderGeometry(w2,w,d.length(),12),copper,...a.clone().add(b).multiplyScalar(.5).toArray() as [number,number,number]);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize())}
 limb(V(-3,76,0),V(-4.6,84.5,.8),1.5,1);limb(V(-4.6,84.5,.8),V(-4.2,90.2,1),1,.75);limb(V(-4.2,90,1),V(-4.2,93.6,1),.6,1.3)
 const gold=hazed(new T.MeshStandardMaterial({color:0xf2c254,roughness:.35,metalness:.4}),air.murk,k);put(new T.SphereGeometry(1.25,12,8),gold,-4.2,95,1).scale.y=1.6
 limb(V(3.1,75.5,.4),V(4.5,69,2),1.4,1.1);const book=put(new T.BoxGeometry(4,7,.8),copper,4,70.5,2.6);book.rotation.set(-.2,.3,-.15)
}
function redeemer(root:T.Object3D,air:Air,k:number){
 const stone=hazed(new T.MeshStandardMaterial({color:0xd8d6c9,roughness:.8,side:T.DoubleSide}),air.murk,k),put=(g:T.BufferGeometry,x:number,y:number,z:number)=>{const o=new T.Mesh(g,stone);o.position.set(x,y,z);root.add(o);return o}
 put(new T.BoxGeometry(9,8,9),0,4,0);put(new T.BoxGeometry(24,3,24),0,-1.5,0)
 figure(root,[[8,4,3.6],[12,3.6,3.2],[18,3.2,2.8],[24,3,2.5],[28,3.2,2.3],[30.6,3.6,2.1],[32.4,2.6,1.7],[33.4,1.2,1.2],[34.3,1.3,1.4,.15],[36,1.45,1.6,.2],[37.4,1.2,1.3],[38,.3,.3]],stone,20,.04)
 for(const s of [-1,1]){const p=[];for(let i=0;i<=6;i++){const t=i/6;p.push([1.6-.55*t,s*(2.6+11.6*t),30.5-.25*t])}
  for(let i=0;i<6;i++){const a=p[i],b=p[i+1],o=put(new T.BoxGeometry(abs(b[1]-a[1])+.05,a[0]*1.5,a[0]*1.35),(a[1]+b[1])/2,a[2]-.2,0);o.rotation.z=0}
  put(new T.BoxGeometry(5.5,5.4,1.5),s*4.4,27.8,-.2);put(new T.BoxGeometry(1.9,.7,1.1),s*15,30.2,.1)}
}
// Crimson sheet in narrow upright ribs, hung in panels that differ a little.
function ribbed(m:T.MeshStandardMaterial){
 const before=m.onBeforeCompile,key=m.customProgramCacheKey()
 m.onBeforeCompile=(s,r)=>{before.call(m,s,r)
  s.vertexShader='varying vec3 rib_;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nrib_=(modelMatrix*vec4(position,1.)).xyz;')
  s.fragmentShader='varying vec3 rib_;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   {vec3 n=abs(normalize(cross(dFdx(rib_),dFdy(rib_))));float u=n.x>n.z?rib_.z:rib_.x,far=1.-smoothstep(.12,.5,fwidth(u)),up=step(n.y,.5);
    vec2 q=vec2(floor(u/3.6),floor(rib_.y/2.1)),h=fract(sin(vec2(dot(q,vec2(12.99,78.23)),dot(q,vec2(39.3,11.1))))*43758.5);
    float rib=.5+.5*sin(u*7.2);diffuseColor.rgb*=mix(1.,.80+.30*rib,far*up)*(.9+.2*h.x)*(1.-.22*up*smoothstep(.47,.5,abs(fract(u/3.6)-.5))*far)*mix(.72,1.,smoothstep(30.,62.,rib_.y));}`)}
 m.customProgramCacheKey=()=>key+'ribbed'
 return m
}
// Four cores carry six courses of red beams, each wider than the one below.
function pavilion(root:T.Object3D,air:Air,k:number){
 const red=ribbed(hazed(new T.MeshStandardMaterial({color:0x7d1b18,roughness:.58}),air.murk,k)),deep=ribbed(hazed(new T.MeshStandardMaterial({color:0x480f0e,roughness:.7}),air.murk,k)),pale=hazed(new T.MeshStandardMaterial({color:0xcfcac0,roughness:.8}),air.murk,k),glass=hazed(new T.MeshStandardMaterial({color:0x26343a,roughness:.12}),air.murk,k)
 const put=(m:T.Material,x:number,y:number,z:number,w:number,h:number,d:number)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=k===1;root.add(o)}
 for(const x of [-1,1])for(const z of [-1,1]){put(red,x*26,17,z*26,18.6,34,18.6);put(glass,x*26,14,z*26,18.9,24,9)}
 put(pale,0,4.5,8,168,9,150);put(pale,0,9.4,8,172,.8,154);for(let i=0;i<14;i++)put(glass,-78+i*12,4.6,83.2,9.4,6.4,.4)
 for(let j=0;j<7;j++){
  const y=34+j*4.2,h=38+j*5.2,n=9+j
  put(deep,0,y+1.6,0,2*h-7,4.1,2*h-7)
  for(const s of [-1,1]){put(red,0,y,s*h,2*h+5,1.9,2.3);put(red,s*h,y,0,2.3,1.9,2*h+5)
   for(let i=0;i<n;i++){const u=-h+(i+.5)*2*h/n;put(red,u,y+2.05,s*(h-.6),2,2.2,6.5);put(red,s*(h-.6),y+2.05,u,6.5,2.2,2)}}
 }
 put(red,0,63.6,0,141,1.8,141);put(pale,0,64.8,0,137,.9,137)
}
// The tall tower downtown: a square that turns into a square on its corner, and a mast.
function freedom(root:T.Object3D,air:Air,k:number){
 const glass=hazed(new T.MeshStandardMaterial({color:0x8db4cc,roughness:.14,metalness:.62,flatShading:true}),air.murk,k),steel=hazed(new T.MeshStandardMaterial({color:0xd3dade,roughness:.4,metalness:.3}),air.murk,k),put=(g:T.BufferGeometry,m:T.Material,y:number)=>{const o=new T.Mesh(g,m);o.position.y=y;root.add(o)}
 const a=[[-31,-31],[31,-31],[31,31],[-31,31]],b=[[0,-31],[31,0],[0,31],[-31,0]],p:number[]=[],tri=(...v:number[][])=>p.push(...v.flat()),A=(i:number)=>[a[i%4][0],57,a[i%4][1]],B=(i:number)=>[b[i%4][0],417,b[i%4][1]]
 for(let i=0;i<4;i++){tri(A(i),B(i),A(i+1));tri(B(i),B(i+1),A(i+1))}tri(B(0),B(3),B(1));tri(B(1),B(3),B(2))
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();put(g,glass,0)
 put(new T.BoxGeometry(62,57,62),steel,28.5);put(new T.CylinderGeometry(15,15,4,24),steel,421);put(new T.CylinderGeometry(.9,2.6,122,10),steel,480)
}
// The great flag of the riding field: a hundred metre staff.
function standard(root:T.Object3D,air:Air,k:number){
 const white=hazed(new T.MeshStandardMaterial({color:0xe9e8e2,roughness:.4}),air.murk,k)
 const pole=new T.Mesh(new T.CylinderGeometry(.45,1.15,100,16),white);pole.position.y=50;pole.castShadow=true;root.add(pole)
 const base=new T.Mesh(new T.CylinderGeometry(5,6,1.2,24),white);base.position.y=.6;root.add(base)
 const c=document.createElement('canvas');c.width=1024;c.height=584;const x=c.getContext('2d')!
 x.fillStyle='#00614a';x.fillRect(0,0,342,584);x.fillStyle='#f4f2ea';x.fillRect(342,0,342,584);x.fillStyle='#c21f30';x.fillRect(684,0,340,584)
 // The eagle on its cactus with the snake, in profile over a half wreath.
 x.scale(2,2);x.translate(256,143);const leaf=(p:string,...v:number[][])=>{x.fillStyle=p;x.beginPath();v.forEach((q,i)=>q.length===2?i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]):q.length===4?x.quadraticCurveTo(q[0],q[1],q[2],q[3]):x.bezierCurveTo(q[0],q[1],q[2],q[3],q[4],q[5]));x.fill()}
 for(const s of [-1,1])for(let i=0;i<11;i++){const a=.12+i*.135,r=53;x.save();x.translate(s*r*Math.cos(a),r*Math.sin(a)-2);x.rotate(s>0?a+.5:PI-a-.5);x.fillStyle=s>0?'#3f7d3c':'#2f6a45';for(const o of [-1,1]){x.beginPath();x.ellipse(o*3.4,-3,6.6,2.6,o*.75,0,7);x.fill()}x.restore()}
 x.strokeStyle='#c21f30';x.lineWidth=3;x.beginPath();x.moveTo(-7,54);x.lineTo(7,50);x.stroke();x.fillStyle='#2f7fae';x.fillRect(-24,38,48,4);x.fillStyle='#d2b25a';x.fillRect(-20,33,40,5)
 for(const [u,v,w,h,t] of [[0,25,8,10,0],[-13,20,7,9,-.6],[13,21,7,9,.6],[-20,11,5,7,-.3],[20,12,5,7,.4]]){x.save();x.translate(u,v);x.rotate(t);x.fillStyle='#3b8a4c';x.beginPath();x.ellipse(0,0,w,h,0,0,7);x.fill();x.fillStyle='#c8344a';x.beginPath();x.arc(0,-h,1.7,0,7);x.fill();x.restore()}
 leaf('#4a2f18',[2,-6],[14,-46,36,-44],[33,-36],[41,-34],[35,-27],[41,-23],[34,-17],[38,-12],[30,-7],[32,-1],[20,4],[8,10]);leaf('#5e3d1f',[-6,-8],[-14,-44,-31,-40],[-29,-33],[-35,-29],[-29,-24],[-33,-18],[-26,-14],[-28,-7],[-18,0],[-6,6])
 leaf('#7a5228',[-9,-28],[2,-30,4,-16],[10,-2,8,12],[2,20,-5,14],[-13,4,-12,-12],[-14,-20,-9,-28]);leaf('#5e3d1f',[4,8],[20,16],[17,20],[21,24],[12,25],[2,16]);x.fillStyle='#8c6233';x.beginPath();x.ellipse(-10,-29,7.4,6.2,-.3,0,7);x.fill();leaf('#e0b040',[-15,-33],[-24,-31,-24,-24],[-19,-26,-15,-26]);x.fillStyle='#1b1510';x.beginPath();x.arc(-12,-31,1.2,0,7);x.fill()
 x.strokeStyle='#5f8a4a';x.lineWidth=2.6;x.beginPath();x.moveTo(-20,-27);x.bezierCurveTo(-34,-20,-20,-10,-30,-4);x.bezierCurveTo(-38,2,-26,10,-18,3);x.stroke();for(const u of [-5,4]){leaf('#e0b040',[u,12],[u+3,12],[u+2,20],[u-3,20])}
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 const g=new T.PlaneGeometry(50,28.6,60,24);g.translate(25,-14.3,0)
 const m=hazed(new T.MeshStandardMaterial({map,roughness:.8,side:T.DoubleSide}),air.murk,k),time={value:0},before=m.onBeforeCompile
 m.onBeforeCompile=(s,r)=>{before.call(m,s,r);s.uniforms.time=time
  s.vertexShader='uniform float time;\n'+s.vertexShader.replace('#include <beginnormal_vertex>',`float r_=position.x/50.,ph=position.x*.26-time*1.5+position.y*.07,ph2=position.x*.11-time*.83-position.y*.16;float a_=1.9*smoothstep(0.,.35,r_)*.26,b_=2.6*r_*.11;vec3 objectNormal=normalize(vec3(-(a_*cos(ph)+b_*cos(ph2)),.12*sin(ph2),1.));`)
   .replace('#include <begin_vertex>','vec3 transformed=position;transformed.z+=1.9*smoothstep(0.,.35,r_)*sin(ph)+2.6*r_*sin(ph2);transformed.y-=r_*r_*7.+.8*sin(ph2*1.3)*r_;transformed.x*=.93;')}
 const flag=new T.Mesh(g,m);flag.position.set(.5,99,0);flag.rotation.y=-.5;flag.frustumCulled=false;root.add(flag)
 return (t:number)=>{time.value=t}
}
// ---------------------------------------------------------------- rock
const hash=(x:number,y:number,z:number)=>{const s=sin(x*127.1+y*311.7+z*74.7)*43758.5453;return s-floor(s)}
function noise(x:number,y:number,z:number){const a=floor(x),b=floor(y),c=floor(z),f=(t:number)=>t*t*(3-2*t),u=f(x-a),v=f(y-b),w=f(z-c),l=(p:number,q:number,t:number)=>p+(q-p)*t,h=(i:number,j:number,k:number)=>hash(a+i,b+j,c+k);return l(l(l(h(0,0,0),h(1,0,0),u),l(h(0,1,0),h(1,1,0),u),v),l(l(h(0,0,1),h(1,0,1),u),l(h(0,1,1),h(1,1,1),u),v),w)}
// Sandstone worn by wind: upright faces, soft strata, hollows and a round top.
function butte(p:number[],n:number[],r:number,R:number,H:number,seed:number,at:number[],low:boolean){
 const A=low?40:84,B=low?16:34,first=p.length/3
 for(let j=0;j<=B;j++)for(let i=0;i<=A;i++){
  const a=2*PI*(i%A)/A,t=j/B,y=H*(t<.78?t/.78*.80:.80+.20*sin((t-.78)/.22*PI/2)),cx=cos(a),cz=sin(a)
  // Let joints and gullies wander as they climb, and break them at the harder beds.
  const w=1.1*(noise(cx*2.1+seed,y*.055,cz*2.1)-.5)+.5*(noise(cx*4+seed,y*.17,cz*4)-.5),ux=cos(a+w),uz=sin(a+w)
  const big=noise(cx*1.3+seed,cz*1.3,seed*.7),mid=noise(cx*3.7+seed,y/H*1.6,cz*3.7),fine=noise(ux*11+seed,y*.34,uz*11)
  const beds=noise(seed*5,y*.23,3)*.7+noise(cx+seed,y*.85,cz)*.3,strata=.5+.5*sin(y*.55+3*noise(cx*2,y*.05,cz*2+seed)),hollow=max(0,noise(cx*4.2+seed,y*.13,cz*4.2)-.6),foot=1+.42*pow(max(0,1-t*5.5),2),cap=t<.78?1:cos((t-.78)/.22*PI/2)*.97+.03
  const slot=max(0,.6-noise(ux*4.1+seed*3,seed+y*.03,uz*4.1))*(.35+.9*noise(ux*2+seed,y*.05,uz*2))
  const q=R*(.62+.62*big+.22*mid+.05*fine-.05*strata-.20*beds-.42*hollow-slot*(t<.8?1:.4))*foot*(1-.16*t)*(j===B?0:cap)
  p.push(at[0]+q*cx,at[1]+y-1.5*(j===0?1:0),at[2]+q*cz);if(i&&j){const k=first+j*(A+1)+i;n.push(k-A-2,k-1,k-A-1,k-A-1,k-1,k)}
 }
}
function outcrops(root:T.Object3D,items:number[][],air:Air,sheet:[T.DataArrayTexture,T.DataArrayTexture],low:boolean,name:string){
 const p:number[]=[],n:number[]=[];for(const [x,y,z,R,H,s] of items)butte(p,n,0,R,H,s,[x,y,z],low)
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(n);g.computeVertexNormals()
 const m=new T.MeshStandardMaterial({color:0xffffff,roughness:.95,side:T.DoubleSide})
 m.onBeforeCompile=s=>{s.uniforms.walls={value:sheet[0]};s.uniforms.wallsN={value:sheet[1]}
  s.vertexShader='varying vec3 at3,n3;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nat3=(modelMatrix*vec4(transformed,1.)).xyz;n3=normal;')
  s.fragmentShader=`varying vec3 at3,n3;uniform highp sampler2DArray walls,wallsN;float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+1.),f.x),f.y);}vec3 bump_;float dark_;\n`+s.fragmentShader
   .replace('#include <map_fragment>',`{vec3 w=pow(abs(n3),vec3(4.));w/=w.x+w.y+w.z;vec2 a=at3.zy/7.3,b=at3.xz/7.3,c=at3.xy/7.3;
     vec3 t=texture(walls,vec3(a,15.)).rgb*w.x+texture(walls,vec3(b,15.)).rgb*w.y+texture(walls,vec3(c,15.)).rgb*w.z,m=texture(wallsN,vec3(a,15.)).xyz*w.x+texture(wallsN,vec3(b,15.)).xyz*w.y+texture(wallsN,vec3(c,15.)).xyz*w.z;
     vec3 t2=texture(walls,vec3(at3.zy/29.,15.)).rgb*w.x+texture(walls,vec3(at3.xz/29.,15.)).rgb*w.y+texture(walls,vec3(at3.xy/29.,15.)).rgb*w.z;
     float l=dot(t,vec3(.33)),l2=dot(t2,vec3(.33)),band=ns(vec2(at3.y*.42+1.5*ns(at3.xz*.05),at3.x*.01)),fine=ns(vec2(at3.y*1.9,at3.z*.05)),stain=ns(vec2(at3.x*.21+at3.z*.17,at3.y*.03));
     vec3 rock=mix(vec3(.42,.145,.055),vec3(.62,.30,.13),band)*mix(1.,.72+.5*fine,.6);rock=mix(rock,vec3(.12,.045,.026),smoothstep(.62,.86,stain)*.55*(1.-w.y));rock=mix(rock,vec3(.72,.42,.21),w.y*.45);
     diffuseColor.rgb=rock*(.35+1.35*l*l*2.)*(.7+.65*l2);bump_=vec3(m.x*2.-1.,m.y*2.-1.,0.);dark_=m.z*(.62+.38*smoothstep(-.4,.5,n3.y+.25));}`)
   .replace('#include <normal_fragment_maps>','normal=normalize(normal+mat3(viewMatrix)*(vec3(-n3.z,0.,n3.x)*bump_.x+vec3(0.,1.,0.)*bump_.y)*.8);')
   .replace('#include <aomap_fragment>','reflectedLight.indirectDiffuse*=dark_;reflectedLight.indirectSpecular*=.2;')}
 hazed(m,air.murk,1,true)
 const o=new T.Mesh(g,m);o.castShadow=o.receiveShadow=true;o.name=name;root.add(o)
}
// ---------------------------------------------------------------- beach
// Parasols, loungers and a lifeguard's hut between the ring and the surf.
export function beachClub(root:T.Object3D,shore:(x:number,z:number)=>number,low:boolean,palette:number[],hut:number){
 const g=group(root),r=rand(3391);g.name='Beach club'
 const cloth:number[]=[],tint:number[]=[],index:number[]=[],c=new T.Color()
 for(let z=-420;z<460;z+=low?9:5.2){
  if(abs(z)<74&&r()<.35)continue
  let x=56;while(x<520&&shore(x,z)<-9)x+=2
  if(x>510)continue
  for(let k=0;k<(low?1:3);k++){
   const X=x-1-k*5.6+(r()-.5)*1.6,Z=z+(r()-.5)*2.2;if(X<62||abs(Z)<70&&X<72||r()<.22)continue
   const y=-.07-max(0,30+shore(X,Z)+1.5)**2*.0008,h=2.15+.2*r(),R=1.25+.25*r(),paint=palette[floor(r()*palette.length)],lean=(r()-.5)*.12
   rod(g,0xe9e6dc,V(X,y,Z),V(X+lean,y+h+.35,Z),.028,.022,5)
   const o=cloth.length/3,n=8;cloth.push(X+lean,y+h+.32,Z);c.set(paint);tint.push(...c.toArray())
   for(let i=0;i<n;i++){const a=2*PI*i/n;cloth.push(X+lean+R*cos(a),y+h-.16,Z+R*sin(a));c.set(i%2?paint:palette[0]).multiplyScalar(.97);tint.push(...c.toArray());index.push(o,o+1+(i+1)%n,o+1+i)}
   for(const s of [-1,1])if(r()<.8&&abs(shore(X,Z))<60){const lz=Z+s*.75,b=group(g,X+.3,y,lz);b.rotation.y=(r()-.5)*.3;box(b,0xf0ece2,0,.32,0,1.35,.07,.6);const back=box(b,0xf0ece2,-.92,.5,0,.72,.07,.6);back.rotation.z=-.55;box(b,paint,0,.375,0,1.3,.03,.52);for(const q of [-.55,.55])box(b,0xbfb8a8,q,.15,0,.05,.3,.5);if(r()<.38){figureLying(b,r)}}
  }
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(cloth,3));geo.setAttribute('color',new T.Float32BufferAttribute(tint,3));geo.setIndex(index)
 const flat=geo.toNonIndexed();flat.computeVertexNormals();const tops=new T.Mesh(flat,new T.MeshStandardMaterial({vertexColors:true,roughness:.85,side:T.DoubleSide}));tops.name='Parasols';tops.castShadow=tops.receiveShadow=true
 if(hut)for(const z of [-150,185]){
  let x=60;while(x<520&&shore(x,z)<-24)x+=2
  const h=group(g,x,-.1,z);h.rotation.y=PI/2
  for(const a of [-1.5,1.5])for(const b of [-1.5,1.5])rod(h,0xe8e2d2,V(a*1.1,0,b*1.1),V(a,1.7,b),.1,.1,6)
  box(h,0xf7efe0,0,1.75,0,4.6,.16,4.4);box(h,hut,0,2.95,-.3,2.9,2.3,2.7);box(h,0xfff6e6,0,3.15,1.07,1.9,1.1,.05);box(h,0x20343c,0,3.15,1.1,1.65,.9,.04)
  const roof=mesh(h,new T.CylinderGeometry(.25,2.7,1.15,4),0xf0b64c,0,4.65,-.2);roof.rotation.y=PI/4
  for(const s of [-1,1]){box(h,0xf39ab0,s*2.2,2.3,0,.07,.08,4.3);for(let i=0;i<6;i++)box(h,0xf39ab0,s*2.2,2.05,-2+i*.8,.06,.5,.06)}
  for(let i=0;i<6;i++)box(h,0xf7efe0,0,.25+i*.27,3.9-i*.32,1.1,.06,.3)
  rod(h,0xd8d4c8,V(1.9,1.8,1.8),V(1.9,6.6,1.8),.04,.03,6);box(h,0x2f9e58,2.45,6.25,1.8,1,.6,.03)
 }
 bake(g,true,120);for(const o of g.children)if(o instanceof T.Mesh)o.castShadow=o.receiveShadow=true
 g.add(tops)
}
function figureLying(b:T.Object3D,r:()=>number){
 // A guest under a towel, reading.
 const skin=[0xc99373,0x8c5b41,0xe0b093][floor(r()*3)],suit=[0x27466b,0xb23b45,0x3b6b57,0xe7c25a][floor(r()*4)],cap=(x:number,y:number,z:number,l:number,w:number,p:number,t=0)=>{const o=mesh(b,new T.CapsuleGeometry(w,l,3,8),p,x,y,z);o.rotation.z=PI/2+t;return o}
 cap(.35,.47,-.1,.62,.075,suit);cap(.35,.47,.1,.62,.075,suit);cap(-.35,.55,0,.42,.16,suit,-.35);cap(-.3,.66,-.24,.35,.045,skin,-.2);cap(-.3,.66,.24,.35,.045,skin,-.2);const h=mesh(b,new T.SphereGeometry(.115,10,8),skin,-.86,.86,0);h.scale.y=1.15
 box(b,0xf4f1e8,-.12,.84,0,.03,.22,.3)
}

export function landmarks(root:T.Object3D,marks:Mark[],air:Air,sheet:[T.DataArrayTexture,T.DataArrayTexture],low:boolean,night=false){
 const steps:((t:number)=>void)[]=[],rocks:number[][]=[]
 for(const m of marks){
  if(m.k==='butte'){rocks.push([m.x,m.y,m.z,m.s??20,(m.yaw??30),1+abs(m.x*.013+m.z*.0071)]);continue}
  if(m.k==='rock')continue
  const d=hypot(m.x,m.z),k=m.k_??min(1,960/max(d,1)),g=m.k_?group(root,m.x,m.y,m.z):group(root,m.x*k,1.7+(m.y-1.7)*k,m.z*k);g.scale.setScalar(k*(m.s??1));g.rotation.y=m.yaw??0;g.name='Landmark '+m.k
  if(m.k==='liberty')liberty(g,air,k)
  else if(m.k==='redeemer'){
   // The mountain under it is part of the horizon and goes with the eye, so the statue does too.
   redeemer(g,air,k);g.updateWorldMatrix(true,true)
   g.traverse(o=>{if(!(o instanceof T.Mesh))return;const home=o.matrixWorld.clone(),to=new T.Matrix4();o.onBeforeRender=(_r,_s,eye)=>{const e=eye.matrixWorld.elements;if(!(eye as T.OrthographicCamera).isOrthographicCamera)o.matrixWorld.multiplyMatrices(to.makeTranslation(e[12],e[13]-1.7,e[14]),home)}})
  }
  else if(m.k==='freedom')freedom(g,air,k)
  else if(m.k==='pavilion')pavilion(g,air,k)
  else if(m.k==='standard')steps.push(standard(g,air,k))
  else if(m.k==='clock')clockTower(g,night)
  else if(m.k==='hospital')hospital(g,p=>hazed(p,air.murk,k))
  else if(m.k==='chateau')chateau(g,p=>hazed(p,m.murk??air.murk,k))
  else if(m.k==='battersea')battersea(g,p=>hazed(p,air.murk,k))
  else if(m.k==='moorings')moorings(g,low)
  else if(m.k==='shell')shells(g,night,low)
  // One mesh for each colour, however many beams it has.
  if(['pavilion','battersea','liberty'].includes(m.k)){bake(g);for(const o of g.children)o.castShadow=k===1}
  if(k<1)g.traverse(o=>{if(o instanceof T.Mesh)o.frustumCulled=false})
 }
 if(rocks.length)outcrops(root,rocks,air,sheet,low,'Sandstone')
 return (t:number)=>{for(const s of steps)s(t)}
}
