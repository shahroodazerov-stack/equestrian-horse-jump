// Petals that fall wherever a cherry stands: a few on a still morning, and a flight of them when a gust goes through the
// crowns. Each is worked out from the clock and its own number, so a replay may jump into it. The gust is the one that
// bows the grass. The storm of the old avenue (moments/avenue.ts) has petals of its own on top of these.
import * as T from 'three'
import {rand} from '../mesh'
import type {Relief} from '../wild-relief'
import {breath,windShader} from './wind'

const cell=4,wide=42
export function petals(root:T.Object3D,r:Relief,trees:readonly {name?:string,x:number,z:number,h:number,w:number}[],sun:T.Vector3,key:T.Vector3,sky:number,clock:T.IUniform<number>,low:boolean){
 // Where a petal may let go: how tall the crown is there and how full.
 const nx=Math.ceil(r.box.z/cell),nz=Math.ceil(r.box.w/cell),data=new Uint8Array(4*nx*nz)
 for(const t of trees){if(!t.name?.startsWith('cherry')||r.near(t.x,-t.z)>42)continue
  const R=t.w*.55+2.5,u=t.x+breath.value.x*2-r.box.x,v=t.z+breath.value.y*2-r.box.y
  for(let j=Math.max(0,Math.floor((v-R)/cell));j<=Math.min(nz-1,Math.floor((v+R)/cell));j++)for(let i=Math.max(0,Math.floor((u-R)/cell));i<=Math.min(nx-1,Math.floor((u+R)/cell));i++){const d=1-Math.hypot((i+.5)*cell-u,(j+.5)*cell-v)/R;if(d<=0)continue;const n=4*(j*nx+i);data[n]=Math.max(data[n],Math.min(255,t.h*10));data[n+1]=Math.min(255,data[n+1]+255*Math.min(.8,d*1.7))}}
 const map=new T.DataTexture(data,nx,nz,T.RGBAFormat);map.minFilter=map.magFilter=T.LinearFilter;map.needsUpdate=true
 const shape:readonly (readonly [number,number])[]=[[0,-1],[.62,-.18],[.50,.80],[0,.56],[-.50,.80],[-.62,-.18]],pos:number[]=[],index:number[]=[];shape.forEach(([x,y],i)=>{pos.push(x,y,.34*(x*x*1.1+(y-.05)**2*.55)-.20);if(i>1)index.push(0,i-1,i)})
 const g=new T.InstancedBufferGeometry(),n=low?520:3600,q=rand(8821),seed=new Float32Array(4*n);for(let i=0;i<4*n;i++)seed[i]=q();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(index);g.setAttribute('seed',new T.InstancedBufferAttribute(seed,4));g.instanceCount=n
 const m=new T.ShaderMaterial({name:'Falling petals',side:T.DoubleSide,uniforms:{clock,breath,sun:{value:sun},key:{value:key},fill:{value:sky},crowns_:{value:map},relief_:{value:r.ground},box:{value:r.box},cells:{value:new T.Vector2(r.nx,r.nz)}},vertexShader:`attribute vec4 seed;uniform vec4 box;uniform vec2 cells;uniform sampler2D relief_,crowns_;uniform float clock;uniform vec3 sun;varying float tone,face,thru,shade_;varying vec2 p_;${windShader}
  vec4 hash4(vec4 p){vec4 q=fract(p*vec4(.1031,.1030,.0973,.1099));q+=dot(q,q.wzxy+33.33);return fract((q.xxyz+q.yzzw)*q.zywx);}
  float ground_(vec2 p){vec2 uv=(p-box.xy)/box.zw;return texture2D(relief_,(uv*(cells-1.)+.5)/cells).r;}
  void main(){
   float life=8.+5.*seed.w,c=clock/life+seed.z*9.,k=floor(c),u=(c-k)*life;vec4 h=hash4(vec4(seed.xyz*91.7,k+3.7)),h2=hash4(vec4(seed.zwx*57.3,k+11.3));
   // They fall in a square before the lens that goes with it; each keeps its place in the land for as long as it falls.
   vec2 ahead=-vec2(viewMatrix[0][2],viewMatrix[2][2]),o=cameraPosition.xz+ahead/max(length(ahead),.01)*15.-${(wide/2).toFixed(1)},p=mod((seed.xy+h.xy)*${wide.toFixed(1)}-o,${wide.toFixed(1)})+o;
   vec4 crown=texture2D(crowns_,(p-box.xy)/(vec2(${nx}.,${nz}.)*${cell.toFixed(1)}));float tall=max(crown.r*25.5,5.),G=gustAt(p,clock-u)/max(breath.z,.05);
   bool gone=h.z>crown.g*(.30+.65*G*G)+.008;
   float kind=seed.w*3.,vy=kind<1.2?.80+.35*h.w:kind<2.1?1.0+.4*h.w:1.3+.4*h.w,y0=tall*(.34+.52*h2.x),fall=y0/vy,a=min(u,fall),down=step(fall,u),f=seed.y*6.2832+seed.x*40.,W=5.2+2.2*h2.z,free=smoothstep(0.,.5,a)*smoothstep(0.,.45,fall-a);
   p+=breath.xy*(.35+1.5*G)*(.7+.6*h2.y)*a;float swing=sin(a*W+f);p+=(kind<1.2?vec2(cos(f),sin(f))*.30*swing:.13*vec2(cos(a*9.+f),sin(a*9.+f)))*free;p+=free*.45*vec2(sin(p.y*.55+clock*1.3+f*.2),cos(p.x*.55+clock*1.1+f*.2));
   float floor_=ground_(p),y=mix(floor_+y0-vy*a+free*(kind<1.2?.10*cos(a*W*2.+f*2.):0.),floor_+.03,down);vec3 at3=vec3(p.x,max(y,floor_+.03),p.y);
   float A=down>.5?f:kind<1.2?f:f+a*(kind<2.1?15.:7.),B=down>.5?1.45+.25*sin(f*3.):kind<1.2?1.35+.95*cos(a*W+f):a*(kind<2.1?2.1:6.3)+f*2.;
   vec3 X=vec3(cos(A),0.,sin(A)),Y=vec3(-sin(A)*cos(B),sin(B),cos(A)*cos(B)),Z=cross(X,Y);
   float d=distance(at3,cameraPosition),size=.0255*(.74+.60*h2.w)*(1.+min(d,40.)*.052)*smoothstep(.7,1.8,d)*(1.-smoothstep(31.,36.,d))*smoothstep(0.,.3,u)*smoothstep(life,life-.5,u)*(gone?0.:1.);
   vec3 P=at3+(X*position.x+Y*position.y+Z*position.z)*size;p_=position.xy;tone=h2.z;vec3 N=normalize(Z+.5*(X*position.x+Y*position.y)),V=normalize(cameraPosition-at3);if(dot(N,V)<0.)N=-N;float l=dot(N,sun);face=max(0.,l);thru=max(0.,-l);
   float hole=windPatch(at3.xz*.42+sun.xz*at3.y*.42+3.)*.6+windPatch(at3.xz*1.1+sun.xz*at3.y*1.1)*.4;shade_=mix(1.,mix(.34,1.,smoothstep(.40,.54,hole)),crown.g);
   gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);if(size<=0.)gl_Position=vec4(2.,2.,2.,1.);}`,
  fragmentShader:`varying float tone,face,thru,shade_;varying vec2 p_;uniform vec3 key;uniform float fill;void main(){
   vec3 c=mix(vec3(.86,.58,.65),vec3(.92,.80,.83),tone);c=mix(c*vec3(.92,.66,.72),c,smoothstep(-1.,-.35,p_.y));
   gl_FragColor=vec4(c*.3183*(key*shade_*(face*.95+thru*vec3(.78,.50,.54))+fill*vec3(.98,1.,1.05)*1.2*mix(.80,1.,shade_)),1.);
   #include <colorspace_fragment>
  }`})
 m.userData.emitter=true;const o=new T.Mesh(g,m);o.name='Falling petals';o.frustumCulled=false;o.userData.air=o.userData.horizon=true;root.add(o)
}
