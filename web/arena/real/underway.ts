// Boats on their way: a tender back from the roads, the ferry over the harbour, day boats at speed, yachts under sail. Each follows a closed
// course of its own at the speeds of its way points and leaves a wake that lies where it has been, not where it is.
import * as T from 'three'
import {Body,type P3} from '../body'
import {paint,settle} from '../surfaces'
import type {Stage} from './stage'
import {form,gel,gliding,house,hull,kinds,mirror,navy,quay,rail,type Berth} from './boats'
import {aside} from './yard'

const {sin,cos,PI,hypot,max,min,abs,atan2,round}=Math
// Way points as x, z and the speed there in metres a second (that of the point before it if left out). `at` is where on the lap it starts, 0 to 1.
export type Course={kind:number|'sail'|'ferry',way:readonly (readonly [number,number,number?])[],size?:number,hull?:number,at?:number,crew?:number}
type Lap={x:Float32Array,z:Float32Array,v:Float32Array,t:Float32Array,n:number,all:number,long:number}
const step=1.5
function lap(way:Course['way']):Lap{
 const n=way.length,X:number[]=[],Z:number[]=[],V:number[]=[];let pace=2;const v=way.map(w=>pace=w[2]??pace)
 for(let i=0;i<n;i++){const p=[0,1,2,3].map(j=>way[(i+j+n-1)%n]),m=max(2,round(hypot(p[2][0]-p[1][0],p[2][1]-p[1][1])/step))
  for(let k=0;k<m;k++){const u=k/m,c=(a:number,b:number,q:number,d:number)=>.5*(2*b+(q-a)*u+(2*a-5*b+4*q-d)*u*u+(3*b-a-3*q+d)*u*u*u)
   X.push(c(p[0][0],p[1][0],p[2][0],p[3][0]));Z.push(c(p[0][1],p[1][1],p[2][1],p[3][1]));const e=u*u*(3-2*u);V.push(v[i]+(v[(i+1)%n]-v[i])*e)}}
 const N=X.length,t=new Float32Array(N+1);let long=0;for(let i=0;i<N;i++){const j=(i+1)%N,d=hypot(X[j]-X[i],Z[j]-Z[i]);long+=d;t[i+1]=t[i]+2*d/max(.1,V[i]+V[j])}
 return {x:Float32Array.from(X),z:Float32Array.from(Z),v:Float32Array.from(V),t,n:N,all:t[N],long}
}
// Where on the lap at a time: the number of the point with its fraction.
function when(l:Lap,seconds:number){const t=((seconds%l.all)+l.all)%l.all;let a=0,b=l.n;while(b-a>1){const m=a+b>>1;if(l.t[m]<=t)a=m;else b=m}return a+(t-l.t[a])/max(1e-6,l.t[a+1]-l.t[a])}
const pick=(a:Float32Array,n:number,at:number)=>{const f=((at%n)+n)%n,i=Math.floor(f)%n,u=f-Math.floor(f);return a[i]+(a[(i+1)%n]-a[i])*u}

// Somebody at the wheel or on a bench: at the distance of the water that is a back, a head and a shirt.
function soul(b:Body,x:number,y:number,z:number,shirt:number,o:{sit?:boolean,hair?:number}={}){
 const S=paint('canvas',shirt),L=paint('canvas',0x2a3140),K=paint('fibre',0xb98a68),h=o.sit?.48:.92,s=.21
 if(o.sit)for(const e of [-.1,.1])b.pipe(L,[[x+e,y+.48,z],[x+e,y+.48,z+.42],[x+e,y+.02,z+.46]],.075,5)
 else for(const e of [-.1,.1])b.pipe(L,[[x+e,y,z],[x+e*.9,y+h,z]],.085,5,.095)
 b.pipe(S,[[x,y+h-.04,z],[x,y+h+.30,z+.01],[x,y+h+.52,z]],.165,7,.13,true);for(const e of [-1,1]){b.pipe(S,[[x+e*s,y+h+.47,z],[x+e*(s+.05),y+h+.20,z+.04]],.055,5);b.pipe(K,[[x+e*(s+.05),y+h+.20,z+.04],[x+e*.15,y+h+.14,z+.32]],.04,4)}
 b.pipe(K,[[x,y+h+.5,z],[x,y+h+.62,z+.01]],.055,5);b.turn(K,x,z+.01,[[.05,y+h+.60],[.095,y+h+.68],[.10,y+h+.76],[.07,y+h+.84],[0,y+h+.86]],7);b.turn(paint('fibre',o.hair??0x3a2a1e),x,z-.015,[[.108,y+h+.74],[.10,y+h+.81],[.06,y+h+.875],[0,y+h+.885]],7)
}
// A sheet of sailcloth with the wind in it: three corners, how deep it bellies, and to which side. Seams run across it as they are sewn.
function sail(b:Body,tack:P3,head:P3,clew:P3,belly:number,c:number,low:boolean){
 const m=paint('canvas',c),n=low?5:11,w=low?3:6,p=(i:number,j:number):P3=>{const u=i/n,q=j/w,o=(k:0|1|2)=>{const l=tack[k]+(head[k]-tack[k])*u,e=clew[k]+(head[k]-clew[k])*u;return l+(e-l)*q}
  // The leech is cut round, the cloth is fullest a third of the way back.
  const r=sin(PI*u)*.06*abs(clew[2]-tack[2])*q,d=belly*sin(PI*min(1,q**.72))*(1-u)**.55*(.55+.9*min(1,u*3));return [o(0)+d,o(1),o(2)-r]}
 for(let i=0;i<n;i++)for(let j=0;j<w;j++)b.leaf(m,p(i,j),p(i,j+1),p(i+1,j+1),p(i+1,j))
}
// Twelve metres under main and jib; the sheets are eased to the side e.
const sloop=(b:Body,low:boolean,c:number,e:1|-1)=>{
 const s=form(12.4,3.7,1.3);hull(b,s,c,undefined,0xc9b28c,low);house(b,1.14,1.62,[-1.9,3.2,1.15],[-1.9,2.7,.92],[.30,.72],gel);const m=paint('zinc',0xc9cfd1),w=paint('steel',0x8b9294)
 b.pipe(m,[[0,1.4,1.1],[0,17.4,.8]],.085,low?4:6,.06);b.pipe(m,[[0,2.55,1.0],[e*1.75,2.62,-3.6]],.07,4);for(const y of [6.6,11.8])b.bar(m,[-.75,y,.95],[.75,y,.95],.05,.03)
 sail(b,[0,2.72,.92],[0,17.1,.78],[e*1.72,2.78,-3.5],e*.62,0xf1eee4,low);sail(b,[0,1.75,5.9],[0,15.4,1.0],[e*1.15,2.15,-.2],e*.55,0xece8dc,low)
 for(const f of [-1,1])b.pipe(w,[[0,17.2,.8],[f*.78,6.6,.95],[f*1.65,1.3,.85]],.012,3);b.pipe(w,[[0,17.3,.8],[0,1.35,-5.9]],.012,3);if(!low)rail(b,s,1.4,.6,low)
 soul(b,-e*1.05,1.0,-3.4,0xe9e7e0,{sit:true});soul(b,-e*1.1,1.0,-2.4,0x1f2d4a,{sit:true,hair:0xb79763});soul(b,.05,.75,-4.5,0xb03a34)
}
// The electric ferry over Port Hercule: a broad low boat, benches under a flat roof on eight posts.
const ferry=(b:Body,low:boolean)=>{
 const s=form(12.6,4.4,1.15);hull(b,s,gel,0x1f5fa8,0xb9bdbf,low);const m=paint('steel',gel),G=paint('glass',0x8fa6ad),R=paint('steel',0x2d6bb0)
 b.slab(m,0,3.15,-.9,4.1,.13,8.4,'');b.slab(R,0,3.05,-.9,4.14,.12,8.44,'');b.slab(paint('glass',0x18222c),0,3.28,-1.2,3.2,.04,6.6,'b');for(const e of [-1,1])for(let i=0;i<5;i++)b.bar(m,[e*1.92,1.05,-4.9+i*2.0],[e*1.92,3.1,-4.9+i*2.0],.09,.09)
 b.slab(G,0,1.3,3.25,3.5,1.7,.05,'');b.slab(m,.0,1.0,2.3,.9,.95,.5,'b');for(let i=0;i<6;i++)for(const e of [-1,1])b.slab(paint('fibre',0x6f7a80),e*1.05,1.05,-4.4+i*1.05,1.4,.42,.42,'b')
 soul(b,0,1.02,1.75,0x1d2c48);const shirts=[0xd7d2c4,0x8a2f35,0x4d6a86,0xe8e4d8,0x35604a,0x20242b];[[-1.3,0],[-.8,2],[1.1,1],[.7,3],[1.4,4],[-1.1,5]].forEach(([x,i],k)=>soul(b,x,1.05,-4.4+i*1.05,shirts[k],{sit:true,hair:k%2?0x6b4a2c:0x241b15}))
 if(!low)rail(b,s,3.4,.8,low)
}
const beam:Record<string,number>={sail:3.7,ferry:4.4,0:2.45,1:2.6,2:3.2,3:4.2,4:3.4,5:7.6,7:6,8:6.2,9:9.4},length:Record<string,number>={sail:12.4,ferry:12.6,0:6.6,1:7.6,2:9.6,3:13.4,4:11.4,5:36,7:25,8:27,9:50}

// The wake of one boat: a band laid over the last `far` metres of its course. The churned water behind the screw fades and falls apart, the
// two arms run off to the sides and stay as a light and a dark fold.
const wakes=`varying vec2 wake;varying vec3 drift;varying vec2 lies;uniform float clock;uniform vec3 white;
 float h_(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float n_(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h_(i),h_(i+vec2(1,0)),f.x),mix(h_(i+vec2(0,1)),h_(i+1.),f.x),f.y);}
 void main(){float u=wake.x,side=abs(drift.x),fast=drift.y,px=max(fwidth(lies.x),fwidth(lies.y)),near=1.-smoothstep(.25,1.6,px);
  float grain=mix(.5,.60*n_(lies*2.1+vec2(0.,clock*.12))+.40*n_(lies*6.3-clock*.2),near),coarse=n_(lies*.42+3.7);
  // The boiling strip: as wide as the boat, white behind the stern, then torn into patches.
  float strip=1.-smoothstep(.62,1.,abs(drift.z)),age=exp(-u*mix(9.,3.6,fast)),torn=smoothstep(1.02-age*1.05,1.32-age*1.05,.62*grain+.38*coarse+.30);
  float foam=strip*torn*(.30+.70*fast)*(1.-smoothstep(.86,1.,u));
  float arm=exp(-pow((side-.90)/.055,2.)),fold=exp(-pow((side-.80)/.06,2.)),live=(1.-smoothstep(.35,1.,u))*smoothstep(0.,.03,u);
  foam=max(foam,arm*live*smoothstep(.42,.72,grain+fast*.35)*(.16+.75*fast*exp(-u*4.)));
  float dark=fold*live*.20*(1.-foam),a=foam+dark;
  gl_FragColor=vec4(white*mix(.10,1.,foam/max(.001,a)),clamp(a,0.,.92));
  #include <colorspace_fragment>
 }`
export function underway(s:Stage,list:readonly Course[],level:number){
 if(!list.length)return
 const clock={value:0},hills=(s.sc.getObjectByName('Surveyed horizon') as T.Mesh<T.BufferGeometry,T.ShaderMaterial>|undefined)?.material.uniforms,sun=s.sun.clone().normalize(),white={value:new T.Vector3()}
 const wet=new T.ShaderMaterial({name:'Wakes',transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{clock,white},vertexShader:`attribute vec4 trail;varying vec2 wake;varying vec3 drift;varying vec2 lies;
  void main(){vec4 w=modelMatrix*vec4(position,1.);lies=w.xz;wake=vec2(trail.x,0.);drift=trail.yzw;w.xyz=mix(cameraPosition,w.xyz,.9982);gl_Position=projectionMatrix*viewMatrix*w;}`,fragmentShader:wakes})
 wet.userData.emitter=true
 const rows=s.low?14:30,across=[-1,-.42,0,.42,1],w=across.length,wind=.9 // where the wind blows to, from +z round to +x
 // All wakes of the place are one mesh: `first` is where the band of a boat begins in it.
 const g=new T.BufferGeometry(),P=new T.BufferAttribute(new Float32Array(list.length*rows*w*3),3),A=new T.BufferAttribute(new Float32Array(list.length*rows*w*4),4),I:number[]=[];P.setUsage(T.DynamicDrawUsage);A.setUsage(T.DynamicDrawUsage)
 for(let q=0;q<list.length;q++)for(let i=0;i<rows-1;i++)for(let j=0;j<w-1;j++){const a=(q*rows+i)*w+j;I.push(a,a+1,a+w,a+1,a+w+1,a+w)}g.setAttribute('position',P);g.setAttribute('trail',A);g.setIndex(I)
 {const e=new T.Mesh(g,wet);e.name='Wake';e.renderOrder=-3;e.frustumCulled=false;e.castShadow=e.receiveShadow=false;aside(s).add(e)}
 const crews=list.map((c,nth)=>{
  const l=lap(c.way),hold=new T.Group(),size=c.size??1,B=(beam[c.kind]??3)*size,L=(length[c.kind]??8)*size;hold.name='Boat on its way'
  // A boat under sail carries its sheets on the side away from the wind: drawn for both, and one of them shows.
  const forms=(c.kind==='sail'?[1,-1] as const:[1] as const).map(e=>{
   const b=new Body(),g=new T.Group(),draw=(b:Body,low:boolean)=>{if(c.kind==='sail')sloop(b,low,c.hull??gel,e);else if(c.kind==='ferry')ferry(b,low);else{kinds[c.kind](b,low,c.hull??gel);if(c.crew!==0&&c.kind<4){soul(b,.35,[.6,.86,1.1,3.3][c.kind],[-1.1,-1.35,-1.75,-1.0][c.kind],navy);if((c.crew??2)>1)soul(b,-.55,[.6,.9,1.1,3.3][c.kind],[-2.1,-2.3,-2.6,-1.6][c.kind],0xe6e1d4,{sit:true,hair:0x8a6a42})}}}
   draw(b,s.low);b.into(g);settle(g);for(const m of g.children)if(m instanceof T.Mesh){m.material=gliding(s.low);m.onBeforeRender=()=>{quay.value=s.night?1:0};m.castShadow=false;m.receiveShadow=false;m.frustumCulled=true}
   g.scale.setScalar(size);hold.add(g);return g
  })
  let image:T.Mesh|undefined;if(!s.low&&c.kind!=='sail'){const m=mirror(s,level,0);m.add(b=>c.kind==='ferry'?ferry(b,true):kinds[c.kind as number](b,true,c.hull??gel),[{x:0,z:0,yaw:0,kind:0,size}]);image=m.mesh();image.frustumCulled=false}
  aside(s).add(hold)
  return {c,l,hold,forms,image,first:nth*rows*w,B,L,start:(c.at??0)*l.all,size}
 })
 const draw=(t:number)=>{
  clock.value=t;const key=hills?.key?.value as T.Vector3|undefined,fill=(hills?.fill?.value as number|undefined)??1,k=.74*.3183*(.15+.85*max(0,sun.y));white.value.set((key?.x??3)*k+fill*.18,(key?.y??3)*k+fill*.18,(key?.z??3)*k+fill*.19)
  for(const q of crews){
   const {l,B,L}=q,at=when(l,t+q.start),x=pick(l.x,l.n,at),z=pick(l.z,l.n,at),v=pick(l.v,l.n,at),ax=pick(l.x,l.n,at+2)-pick(l.x,l.n,at-2),az=pick(l.z,l.n,at+2)-pick(l.z,l.n,at-2),yaw=atan2(ax,az),bx=pick(l.x,l.n,at+7)-pick(l.x,l.n,at+3),bz=pick(l.z,l.n,at+7)-pick(l.z,l.n,at+3)
   let turn=atan2(bx,bz)-yaw;turn-=2*PI*round(turn/(2*PI));const fast=min(1,max(0,(v-3)/7)),own=q.start*1.7+x*.001
   // The bow comes up with the speed and slaps on the swell; in a turn the boat leans into it, under sail away from the wind.
   const over=sin(wind-yaw),lee=max(-1,min(1,over*2.6));let roll=.018*sin(t*1.15+own)+.009*sin(t*1.9+own*2)-turn*fast*1.6,pitch=-.052*fast+(.006+.018*fast)*sin(t*(1.3+2.2*fast)+own)
   if(q.forms.length>1){roll=-lee*(.17+.035*sin(t*.55+own)+.02*sin(t*1.3));pitch=.012*sin(t*.9+own);q.forms[0].visible=over>0;q.forms[1].visible=over<=0}
   q.hold.position.set(x,level+(.03+.05*fast)*sin(t*1.05+own)+.16*fast*q.size,z);q.hold.rotation.set(pitch,yaw,roll,'YXZ')
   if(q.image){q.image.position.set(x,level,z);q.image.rotation.y=yaw}
   // The band behind it. It opens at an angle that hardly depends on the speed, and the longer the faster.
   const far=min(l.long*.7,14+v*(s.low?16:20)),spread=.30-.14*fast
   for(let i=0;i<rows;i++){
    const u=(i/(rows-1))**1.7,d=u*far+(i?0:-.02*L),back=at-(d-L*.30)/step,cx=pick(l.x,l.n,back),cz=pick(l.z,l.n,back),ex=pick(l.x,l.n,back+1)-pick(l.x,l.n,back-1),ez=pick(l.z,l.n,back+1)-pick(l.z,l.n,back-1),n=hypot(ex,ez)||1,then=pick(l.v,l.n,back),half=B*.42+min(d*spread,5+v*2.4),strong=min(1,max(0,(then-.6)/8.5))
    for(let j=0;j<w;j++){const o=across[j]*half,r=q.first+i*w+j;P.setXYZ(r,cx+ez/n*o,level+.03,cz-ex/n*o);A.setXYZW(r,u,across[j],strong*(v<.5?v*2:1),across[j]*half/(B*.46*(1+.6*u)))}
   }
  }
  P.needsUpdate=A.needsUpdate=true
 }
 draw(0);s.moves?.push(draw)
}
// What lies at anchor in the way of a course goes: berths nearer than `room` metres to one.
export const track=(c:Course)=>{const l=lap(c.way);return {x:l.x,z:l.z,n:l.n,seconds:l.all}}
export const clear=(list:readonly Berth[],ways:readonly Course[],room:number)=>{const laps=ways.map(c=>lap(c.way));return list.filter(b=>laps.every(l=>{for(let i=0;i<l.n;i++)if(hypot(l.x[i]-b.x,l.z[i]-b.z)<room+(length[b.kind]??8)*(b.size??1)*.5)return false;return true}))}
