// The lawn between the pool and the head of the Grand Canal, as the photographers in the top rows had it before them in August
// 2024: a small pond behind a dam of split logs, beds of rudbeckia that curl round both its ends, a sanded walk that comes down to the water
// of the canal, young shrubs in a row that is none, and a fence of chestnut on either side. Measured in a telephoto over the ring:
// the pool, the banks of the canal and the garden front give its lens and its height, the lawn the rest.
import * as T from 'three'
import type {Body,P3} from './body'
import type {Leaves} from './planters-leaves'
import {paint} from './surfaces'
import {rise} from './versailles-plan'

const {PI,abs,cos,floor,hypot,max,min,sin}=Math
type Q=readonly [number,number]
// A bed along a line: x and z of its middle, half its width.
type Bed=readonly (readonly [number,number,number])[]
const beds:readonly Bed[]=[
 [[-20.6,-141.5,.5],[-18.2,-139,2.0],[-13.6,-136.6,3.2],[-9.2,-136,3.1],[-6.2,-138.5,2.2],[-4.4,-142,1.2]],[[-13.0,-154.6,.6],[-10.2,-155.8,1.6],[-6.8,-155,1.9],[-4.4,-151.4,1.3],[-3.9,-147.6,.7]],
 [[21.6,-140.6,.5],[19.2,-138,2.1],[14.8,-136.2,3.3],[10.4,-136.4,3.0],[7.6,-139,2.1],[5.8,-142.5,1.1]],[[14.4,-155.2,.6],[11.6,-156,1.7],[8.2,-154.8,1.9],[5.9,-151,1.2],[5.3,-147.8,.7]]]
const shore:readonly Q[]=[[-10.6,-116.4],[-10.0,-120.5],[-7.4,-125.8],[-4.6,-131.6],[-3.7,-137.6],[5.2,-137.8],[6.2,-131.4],[8.6,-125.4],[10.6,-120.2],[11.0,-116.2],[4.6,-114.8],[-4.2,-114.7]]
// Seen from so flat an angle the pond is above all a mirror: the three pale logs of the dam lie in it the wrong way up, behind them the
// grass of the bank, and only the last metres have the sky. Between the ripples one looks down on yellow clay.
export const lapping={value:0}
function muddy(){
 const m=new T.MeshStandardMaterial({name:'Muddy water',color:0x6b4c1a,roughness:.30,envMapIntensity:.05})
 m.onBeforeCompile=s=>{
  s.uniforms.lapping=lapping
  s.vertexShader='varying vec3 at3;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nat3=(modelMatrix*vec4(transformed,1.)).xyz;')
  s.fragmentShader=`varying vec3 at3;uniform float lapping;float wh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float wn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(wh(i),wh(i+vec2(1.,0.)),f.x),mix(wh(i+vec2(0.,1.)),wh(i+1.),f.x),f.y);}\n`+s.fragmentShader.replace('#include <opaque_fragment>',`{
   vec2 q=at3.xz,d_=vec2(.31,-.42)*lapping;vec2 e=vec2(wn(q*1.6+d_)-.5+.6*(wn(q*4.3-d_*1.7)-.5),wn(q*1.6+31.-d_*.8)-.5+.6*(wn(q*4.3+57.+d_*1.4)-.5));
   vec3 v=normalize(at3-cameraPosition),n=normalize(vec3(e.x*.020,1.,e.y*.030)),r=reflect(v,n);float up_=max(r.y,.004),f=.02+.98*pow(1.-clamp(-dot(v,n),0.,1.),5.);
   vec3 lit=(reflectedLight.directDiffuse+reflectedLight.indirectDiffuse)/max(diffuseColor.rgb,vec3(1e-3)),sky=vec3(.34,.37,.36);
   float far_=r.z<-.02?(at3.z+139.6)/-r.z:60.,high=far_*up_,x=at3.x+r.x*far_;
   float log_=abs(fract(high/.29)-.5)*2.;vec3 bark=mix(vec3(.29,.215,.125),vec3(.11,.078,.046),smoothstep(.45,1.,log_))*(.8+.4*wn(vec2(x*2.3,floor(high/.29)*7.)));
   vec3 grass=vec3(.10,.13,.035)*(.75+.5*wn(vec2(x*1.4,high*3.)));bool dam=abs(x-.75)<5.3;
   vec3 seen_=mix(dam?mix(bark,grass,smoothstep(1.02,1.16,high)):grass,sky,smoothstep(2.0,3.6,high+1.2*(wn(vec2(x*.7,3.))-.5)));
   outgoingLight=lit*mix(diffuseColor.rgb*(.8+.4*wn(q*.6)),seen_,clamp(f*1.05,0.,.94));}
   #include <opaque_fragment>`)}
 m.customProgramCacheKey=()=>'muddy';return m
}
export function garden(root:T.Object3D,b:Body,l:Leaves,low:boolean,r:()=>number){
 const up=(x:number,z:number)=>rise(x,z),bark=paint('timber',0x9a7a56),stake=paint('timber',0x9a7d55),dark=paint('timber',0x5d4a37),sand=paint('render',0xb9a98d)
 // The water lies level with the grass and is as brown as the clay below it.
 {const w=new T.Mesh(new T.BufferGeometry(),muddy()),s=new T.Shape();shore.forEach(([x,z],i)=>i?s.lineTo(x,-z):s.moveTo(x,-z));const g=new T.ShapeGeometry(s,low?1:6);g.rotateX(-PI/2);g.translate(0,up(0,-116)+.09,0);w.geometry=g;w.name='Pond behind the pool';w.receiveShadow=true;w.userData.noShadow=true;root.add(w)}
 for(let i=0;i<shore.length;i++){const [x,z]=shore[i],[e,f]=shore[(i+1)%shore.length],L=hypot(e-x,f-z),n=max(1,floor(L/(low?1.6:.34)));for(let k=0;k<n;k++){const t=k/n,q=(k+.94)/n,h=.24+.07*r(),X=x+(e-x)*t,Z=z+(f-z)*t,U=x+(e-x)*q,V=z+(f-z)*q,y=up(X,Z),c=.7+.5*r();b.hue=[c,c,c];b.bar(dark,[X,y+h-.16,Z],[U,up(U,V)+h-.16,V],.09,.36,false)}}
 b.hue=undefined
 // The dam: logs one on the other between two posts, a shelf with pots of flowers in front of it, and boulders.
 {const z=-139.6,y=up(0,z);for(let k=0;k<3;k++)for(let i=0;i<4;i++){const a=-3.9+2.35*i+.2*(r()-.5),c=.86+.3*r();b.hue=[c,c,c];b.pipe(bark,[[a,y+.16+.27*k,z+.05*(r()-.5)],[a+2.28,y+.16+.27*k,z+.05*(r()-.5)]],.135,low?5:9)}b.hue=undefined
  b.pipe(bark,[[-4.7,y+1.02,z-.1],[.4,y+1.0,z-.05],[6.2,y+1.04,z-.12]],.19,low?6:10,.17);for(const x of [-4.2,.8,5.6])b.pipe(dark,[[x,y-.2,z+.18],[x,y+1.05,z+.18]],.09,low?4:7)
  for(let i=0;i<(low?5:17);i++){const x=-3.6+8.6*r(),q=.16+.24*r();b.hue=[.8+.4*r(),.8+.4*r(),.8+.35*r()];b.turn(paint('render',0xa39a86),x,z+.55+.5*r(),[[q*.8,y-.05],[q,y+q*.4],[q*.7,y+q*.9],[0,y+q*1.05]],5)}b.hue=undefined
  for(let i=0;i<(low?5:15);i++){const x=-3.7+8.8*(i+.5*r())/15,w=.24+.12*r();l.dome('geraniums',[x,y+.30,z+.62],[w,.2,w],low?2:6,.2,{from:-.2,bloom:true,tints:[new T.Color(.82,.80,.72),new T.Color(.70,.30,.36),new T.Color(.85,.70,.28)],shade:.6})}}
 // The sand of the walk spreads like the foot of a glass where it meets the way along the canal.
 {const m=(t:number):[number,number,number]=>{const z=-140.2-37*t,w=2.7+.5*sin(t*5)+4.6*max(0,t-.72)**1.4*7;return [.5-w,.5+w,z]},n=low?5:14;for(let i=0;i<n;i++){const [a,c,z]=m(i/n),[e,f,v]=m((i+1)/n),k=.94+.1*r();b.hue=[k,k,k];b.quad(sand,[a,up(a,z)+.05,z],[c,up(c,z)+.05,z],[f,up(f,v)+.05,v],[e,up(e,v)+.05,v],[1,0,0])}b.hue=undefined}
 // Rudbeckia stands to the knee, thick in the middle of a bed and thin along its edge, and between the heads there is green.
 const gold=[new T.Color(.52,.36,.016),new T.Color(.58,.42,.02),new T.Color(.42,.26,.012),new T.Color(.56,.44,.05)],green=[new T.Color(.44,.62,.24),new T.Color(.54,.68,.26),new T.Color(.36,.52,.22)]
 for(const bed of beds)for(let i=1;i<bed.length;i++){
  const [x0,z0,w0]=bed[i-1],[x1,z1,w1]=bed[i],L=hypot(x1-x0,z1-z0),nx=-(z1-z0)/L,nz=(x1-x0)/L,n=floor(L*(w0+w1)*(low?1.6:15))
  for(let k=0;k<n;k++){const t=r(),w=w0+(w1-w0)*t,q=(r()*2-1),e=abs(q),x=x0+(x1-x0)*t+nx*w*q,z=z0+(z1-z0)*t+nz*w*q,y=up(x,z),h=(.50+.20*r())*(1-.35*e**4),s=low?1.7:1
   if(k%5<(low?2:3))l.card('daisies',x,y+h*.88,z,(.17+.09*r())*s,(.17+.09*r())*s,{yaw:6.3*r(),pitch:-.9+.8*r(),bloom:true,tint:gold[floor(4*r())],ao:.62+.38*r(),sway:.3,n:[.5*(r()-.5),1,.5*(r()-.5)]})
   else l.tuft('sedge',x,y-.04,z,.66*s,h*(.92+.30*r()),low?2:3,{tint:green[floor(3*r())],ao:.5+.4*r()})}}
 // Red fountain grass behind the boards, juniper and young box beside it, two standard roses at the walk.
 const wine=new T.Color(.62,.26,.24);for(const [x,z,h] of [[-8.7,-117.2,.95],[-6.0,-116.6,1.0],[7.0,-117.4,.9],[8.4,-117,1.05],[13.1,-118.4,1.15],[14.4,-118,1.0],[15.7,-118.7,1.05],[24.2,-119,1.0],[25.6,-118.3,.95],[27.1,-119.2,1.1]] as const)for(let i=0;i<(low?1:4);i++)l.tuft('feathergrass',x+.3*(r()-.5),up(x,z)-.03,z+.3*(r()-.5),h*.75,h*(.85+.3*r()),low?3:5,{tint:wine,ao:.7})
 const bush=(what:'pine'|'box'|'oleander'|'olive',x:number,z:number,w:number,h:number,tint:P3)=>{const y=up(x,z),t=new T.Color(...tint);l.dome(what,[x,y+h*.46,z],[w/2,h*.55,w/2],low?8:round_(26*w*h),low?.55:.36,{from:-.75,tint:t,shade:.38});b.pipe(dark,[[x,y-.1,z],[x,y+h*.4,z]],.035,4)}
 bush('oleander',.6,-119.5,1.7,2.4,[.72,.62,.44]);bush('pine',-22.7,-127,1.9,1.7,[.8,.85,.7]);bush('pine',-21.4,-126,1.3,1.2,[.8,.9,.7]);bush('box',-18.9,-122,1.0,.95,[.8,.85,.7]);bush('pine',17.0,-124,1.5,1.5,[.75,.85,.7]);bush('pine',20.6,-129,1.2,1.8,[.8,.9,.7]);bush('box',18.6,-124.5,1.3,.9,[.8,.9,.7])
 bush('box',-3.6,-143.5,.95,1.2,[.7,.85,.6]);bush('box',4.8,-143.6,.95,1.25,[.7,.85,.6]);bush('oleander',-5.2,-181,1.2,1.7,[.8,.7,.6]);bush('oleander',5.9,-180,1.3,1.9,[.8,.7,.6]);bush('box',-19.6,-178,.8,.7,[.8,.8,.6])
 // Three trunks lie where the horses of the week before jumped them.
 for(const [x,z,w] of [[19.4,-126.4,3.4],[-23.4,-128.6,2.6]] as const){const y=up(x,z);b.pipe(bark,[[x-w/2,y+.26,z+.2],[x+w/2,y+.28,z-.3]],.24,low?6:10,.21);b.pipe(bark,[[x-w/2+.4,y+.20,z+.75],[x+w/2-.6,y+.22,z+.3]],.17,low?5:9)}
 // White steps of wood stand at the bank, thin stakes with a rope along it.
 {const x=22.6,z=-205,y=up(x,z),m=paint('timber',0xe4e2da);b.slab(m,x,y+.42,z,5.6,.08,.9,'b');for(const s of [-1,1]){b.bar(m,[x+s*2.75,y,z+.7],[x+s*2.75,y+1.5,z-.7],.07,.3,false);b.slab(m,x+s*2.75,y+.5,z,.1,1.0,.9,'b')}for(let k=0;k<3;k++)b.slab(m,x,y+.14+.24*k,z+.7-.3*k,5.4,.05,.28,'b')}
 {const n=low?14:58;let was:P3|undefined;for(let i=0;i<=n;i++){const x=-66+132*i/n,z=-196-.0016*x*x+.5*(r()-.5),y=up(x,z),top:P3=[x+.05*(r()-.5),y+.92+.1*r(),z];b.bar(paint('fibre',0xe6e6e0),[x,y,z],top,low?.05:.032,.032,false);if(was&&!low)b.bar(paint('fibre',0xe6e6e0),was,top,.014,.014,false);was=top}}
 // Split chestnut, wired pale to pale, no two of one length.
 for(const line of [[[-39.5,-142],[-34,-160],[-28.6,-181]],[[27.8,-181],[29.6,-168],[32.4,-150],[35.4,-138]],[[-24.6,-55],[-25.2,-70],[-26,-84],[-31,-96],[-39.5,-104]],[[25.2,-84],[33,-97],[44,-104]]] as const)for(let i=1;i<line.length;i++){const [a,c]=line[i-1],[e,g]=line[i],L=hypot(e-a,g-c),n=max(1,floor(L/(low?.7:.15)));for(let k=0;k<n;k++){const x=a+(e-a)*k/n,z=c+(g-c)*k/n,y=up(x,z),h=1.05+.14*r(),q=.75+.5*r();b.hue=[q,q*.98,q*.95];b.bar(stake,[x,y,z],[x+.03*(r()-.5),y+h,z],low?.09:.055,.022,false)}}
 b.hue=undefined;void cos;void min
}
const round_=Math.round
