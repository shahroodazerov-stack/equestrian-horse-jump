// Geneva, the final under a roof. Across the far end hangs a wall of light with
// the lake, the great fountain and the last sun on the snow. Three arched light
// bridges span the ring, and a halo of light floats over the middle of it.
import * as T from 'three'
import type {Making} from '../tribunes'
import {canvasTexture,group} from '../mesh'
import {Body,type P3} from './body'
import {begin} from './parts'
import type {Setting} from './places'
import {paint} from './surfaces'

const {sin,cos,PI,abs,round,hypot,floor}=Math
const alu=()=>paint('zinc',0xb9c2c8),dark=()=>paint('steel',0x1b2430),bronze=()=>paint('steel',0xb07a48),walnut=()=>paint('timber',0x6b4430)
type C=CanvasRenderingContext2D
const tent=(x:number)=>abs(x-floor(x)-.5)*2,dice=(seed:number)=>()=>(seed=seed*16807%2147483647)/2147483647

// ---------------------------------------------------------------- pictures
// The lake at dusk: painted here stroke by stroke, no photograph behind it.
function panorama(c:C,w:number,h:number){
 const r=dice(1291),shore=h*.70,s=h/256,g=c.createLinearGradient(0,0,0,shore);g.addColorStop(0,'#0a1430');g.addColorStop(.45,'#1f3a68');g.addColorStop(.8,'#80708f');g.addColorStop(1,'#e59a86');c.fillStyle=g;c.fillRect(0,0,w,shore)
 for(let i=0;i<260;i++){c.fillStyle='rgba(235,240,255,'+(.25+.7*r())+')';const y=shore*.6*r()**1.4;c.fillRect(w*r(),y,1.6*s,1.6*s)}
 for(let i=0;i<16;i++){const x=w*r(),y=shore*(.32+.4*r()),l=w*(.04+.09*r());const q=c.createLinearGradient(0,y-4*s,0,y+5*s);q.addColorStop(0,'rgba(250,170,170,.0)');q.addColorStop(.6,'rgba(250,176,160,.55)');q.addColorStop(1,'rgba(120,100,160,.0)');c.fillStyle=q;c.beginPath();c.ellipse(x,y,l,5*s,0,0,7);c.fill()}
 // Three ranges. The highest carries the snow, and the snow the last of the sun.
 const ridge=(u:number,k:number)=>.5*tent(u*3.3+k)**1.3+.27*tent(u*7.9+k*2.1)+.14*tent(u*17+k)+.09*tent(u*41+k*3)
 const fill=(f:(u:number)=>number,style:string)=>{c.fillStyle=style;c.beginPath();c.moveTo(0,shore);for(let x=0;x<=w;x+=2)c.lineTo(x,f(x/w));c.lineTo(w,shore);c.fill()},low=(k:number,base:number,amp:number)=>(u:number)=>shore-h*(base+amp*ridge(u,k))
 // Peak by peak from the back: where it stands, how high, how wide. A broken
 // edge runs down from every summit and parts the lit face from the shade.
 const peaks:[number,number,number][]=[[.03,.27,.07],[.11,.33,.08],[.19,.29,.07],[.27,.36,.075],[.62,.34,.08],[.71,.40,.085],[.80,.33,.08],[.89,.37,.085],[.97,.29,.07],[.36,.42,.08],[.55,.44,.08],[.415,.50,.075],[.495,.57,.12],[.45,.45,.05],[.15,.22,.06],[.33,.25,.06],[.66,.24,.07],[.84,.23,.07]]
 for(const [n,[u,q,l]] of peaks.entries()){
  const x=u*w,y=shore-h*q,L=l*w,jag=(dir:number)=>Array.from({length:13},(_,i)=>{const t=i/12;return [x+dir*L*(t**.86)+(i%12?(r()-.5)*L*.07:0),y+(shore-y)*t**1.12+(i%12?(r()-.5)*h*.018:0)]}),A=jag(-1),B=jag(1),mid=Array.from({length:11},(_,i)=>{const t=i/10;return [x+L*(.10*t+.13*sin(i*2.1+n)*t+.1*(i%2?t:-t)*.6),y+(shore-y)*t]})
  const face=(side:number[][],hot:string[],shade:boolean)=>{const g=c.createLinearGradient(0,y,0,shore);hot.forEach((v,i)=>g.addColorStop(i/(hot.length-1),v));c.fillStyle=g;c.beginPath();side.forEach(([X,Y],i)=>i?c.lineTo(X,Y):c.moveTo(X,Y));for(const [X,Y] of [...mid].reverse())c.lineTo(X,Y);c.fill();c.save();c.clip()
   // Ribs of bare rock under the snow, all falling away from the edge.
   for(let i=0;i<34;i++){const t=.12+.85*r(),X=x+(shade?1:-1)*L*t*r(),Y=y+(shore-y)*t,a=(3+12*r())*s;c.fillStyle=shade?'rgba(30,38,86,.5)':'rgba(110,70,104,'+(.18+.4*t)+')';c.beginPath();c.moveTo(X,Y-a);c.lineTo(X+(shade?1:-1)*a*.75,Y+a*.7);c.lineTo(X+(shade?1:-1)*a*.2,Y+a*.35);c.fill()}c.restore()}
  face(A,['#fff0e2','#f9bfa4','#c48aa0','#6f6b9c'],false);face(B,['#a9a6cc','#6b74ad','#47548f','#3a4a82'],true)}
 fill(low(.71,.05,.10),'#25365f');fill(low(.18,.03,.065),'#15244a')
 // Lights along the quay, and the towers of the old town.
 c.fillStyle='#131d40';for(let i=0;i<120;i++){const x=w*r(),a=(4+10*r())*s;c.fillRect(x,shore-a,(5+9*r())*s,a)}for(const [u,t] of [[.735,34],[.748,30],[.757,46]]){c.fillRect(w*u,shore-t*s,7*s,t*s);c.beginPath();c.moveTo(w*u-1*s,shore-t*s);c.lineTo(w*u+3.5*s,shore-(t+(t>40?26:9))*s);c.lineTo(w*u+8*s,shore-t*s);c.fill()}
 for(let i=0;i<430;i++){c.fillStyle=['#ffd68a','#ffc46a','#fff0c8','#ff9a6a'][floor(4*r())];c.fillRect(w*r(),shore-(1+11*r()**2)*s,1.7*s,1.7*s)}
 const lake=c.createLinearGradient(0,shore,0,h);lake.addColorStop(0,'#d58f8c');lake.addColorStop(.2,'#6d6aa4');lake.addColorStop(1,'#0c1c46');c.fillStyle=lake;c.fillRect(0,shore,w,h-shore)
 for(let i=0;i<2400;i++){const t=r(),y=shore+(h-shore)*t,l=(4+26*t)*s*(.4+r());c.fillStyle=r()<.35?'rgba(255,196,150,'+(.34*(1-t)+.08)+')':'rgba(16,30,80,'+(.2+.25*t)+')';c.fillRect(w*r(),y,l,(1+1.2*t)*s)}for(let i=0;i<90;i++){const x=w*r();c.fillStyle='rgba(255,205,120,.35)';for(let j=0;j<7;j++)c.fillRect(x+(r()-.5)*4*s,shore+(3+j*4.4+2*r())*s,(2+3*r())*s,1.6*s)}
 // The fountain: a column as tall as the picture, its veil carried off to one side.
 const X=w*.3,foot=shore+5*s,top=h*.075;for(let i=0;i<5200;i++){const t=r(),fall=r(),y=top+(foot-top)*(1-t),up=r()<.42;const x=up?X+(r()-.5)*(2+7*t*t)*s:X+(6+66*fall*(1-(1-t)*.25))*s*(.25+.75*(1-abs(t-.55)))+(r()-.5)*14*s,Y=up?y:top+h*.02+(foot-top)*fall*(.35+.65*r());c.fillStyle='rgba(236,244,255,'+(up?.5:.055+.14*(1-fall))+')';c.beginPath();c.arc(x,Y,(up?1.5:2.6)*s,0,7);c.fill()}
 const beam=c.createLinearGradient(X-5*s,0,X+7*s,0);beam.addColorStop(0,'rgba(255,255,255,0)');beam.addColorStop(.45,'rgba(255,255,255,.95)');beam.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=beam;c.beginPath();c.moveTo(X-2*s,foot);c.lineTo(X-5*s,top+6*s);c.quadraticCurveTo(X,top-6*s,X+7*s,top+5*s);c.lineTo(X+2*s,foot);c.fill()
 // A paddle steamer with all its lamps lit.
 const B=w*.66,Y=shore+20*s;c.fillStyle='#f2ead8';c.beginPath();c.moveTo(B-62*s,Y-7*s);c.lineTo(B+66*s,Y-8*s);c.quadraticCurveTo(B+58*s,Y+5*s,B+44*s,Y+5*s);c.lineTo(B-48*s,Y+5*s);c.quadraticCurveTo(B-60*s,Y+3*s,B-62*s,Y-7*s);c.fill();c.fillRect(B-40*s,Y-17*s,84*s,8*s);c.fillRect(B-24*s,Y-25*s,52*s,6*s);c.fillStyle='#c8372f';c.fillRect(B-2*s,Y-46*s,9*s,22*s);c.fillStyle='#1a1a22';c.fillRect(B-2*s,Y-49*s,9*s,5*s);c.fillStyle='#8a2d2a';c.fillRect(B-55*s,Y+3*s,100*s,2.4*s);c.fillStyle='#ffd27a';for(let i=0;i<19;i++)c.fillRect(B-38*s+i*4.3*s,Y-15*s,2.4*s,3.6*s);for(let i=0;i<11;i++)c.fillRect(B-22*s+i*4.5*s,Y-23.6*s,2.4*s,2.8*s);c.strokeStyle='#f2ead8';c.lineWidth=1.2*s;c.beginPath();c.moveTo(B-44*s,Y-17*s);c.lineTo(B-44*s,Y-48*s);c.moveTo(B+48*s,Y-8*s);c.lineTo(B+48*s,Y-44*s);c.stroke()
}
// Red for the halo, with white crosses and the line of the mountains.
function ribbon(c:C,w:number,h:number){
 const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#e0242b');g.addColorStop(1,'#a80f1d');c.fillStyle=g;c.fillRect(0,0,w,h);c.fillStyle='rgba(255,255,255,.93)';c.beginPath();c.moveTo(0,h);for(let x=0;x<=w;x+=2){const u=x/w;c.lineTo(x,h*(.98-.5*(tent(u*8)*.6+tent(u*20)*.28+tent(u*48)*.12)))}c.lineTo(w,h);c.fill()
 for(let i=0;i<8;i++){const x=(i+.5)*w/8,y=h*.27,a=h*.052,b=h*.17;c.fillRect(x-a,y-b,2*a,2*b);c.fillRect(x-b,y-a,2*b,2*a)}
}

// ---------------------------------------------------------------- light
// Rows of diodes: a fine grid close to, a clean picture from the ring.
function screen(map:T.Texture,gain:number,cells:[number,number]){
 const m=new T.MeshBasicMaterial({map,toneMapped:false});m.color.setScalar(gain);m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
  {vec2 q=vMapUv*vec2(${cells[0].toFixed(1)},${cells[1].toFixed(1)}),f=abs(fract(q)-.5);float px=length(fwidth(q)),dot_=smoothstep(.5,.28,max(f.x,f.y));diffuseColor.rgb*=mix(.35+.95*dot_,1.,smoothstep(.25,.7,px));}`)};m.customProgramCacheKey=()=>'diodes'+cells;return m
}
const add=(root:T.Object3D,p:number[],uv:number[],ix:number[],m:T.Material,name:string)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();const e=new T.Mesh(g,m);e.name=name;e.userData.noShadow=true;root.add(e);return e}
const Z=-75.3,wide=43,low_=8.75,high=20.75,curve=(x:number)=>Z+3.4*(x/wide)**2
function wall(root:T.Group,b:Body,low:boolean){
 const n=low?18:44,p:number[]=[],uv:number[]=[],ix:number[]=[];for(let i=0;i<=n;i++){const x=-wide+2*wide*i/n;for(const [y,v] of [[low_,0],[high,1]]){p.push(x,y,curve(x));uv.push(i/n,v)}if(i){const a=2*i;ix.push(a-2,a,a+1,a-2,a+1,a-1)}}
 add(root,p,uv,ix,screen(canvasTexture(low?1536:3072,low?214:428,x=>panorama(x,low?1536:3072,low?214:428)),1.15,[688,96]),'Lake at dusk')
 // A frame of walnut and bronze, like the boxes on the other sides, on masts of lattice.
 for(let i=0;i<n;i++){const x0=-wide+2*wide*i/n,x1=-wide+2*wide*(i+1)/n;for(const [y,h,m,o] of [[low_-.3,.6,walnut(),.12],[high+.3,.6,walnut(),.12],[low_+.02,.08,bronze(),.3],[high-.02,.08,bronze(),.3]] as [number,number,T.Material,number][])b.bar(m,[x0,y,curve(x0)+o],[x1,y,curve(x1)+o],.34,h,false);b.quad(dark(),[x1,low_-.5,curve(x1)-.35],[x0,low_-.5,curve(x0)-.35],[x0,high+.5,curve(x0)-.35],[x1,high+.5,curve(x1)-.35])}
 for(const s of [-1,1]){b.slab(walnut(),s*(wide+.3),(low_+high)/2,curve(wide)-.05,.7,high-low_+1.2,.9);mast(b,[s*(wide+1.4),0,curve(wide)-.6],[s*(wide+1.4),22,curve(wide)-.6],.7,low)}
}
// A square lattice of tubes from a to c.
function mast(b:Body,a:P3,c:P3,w:number,low:boolean){
 const A=alu(),l=hypot(c[0]-a[0],c[1]-a[1],c[2]-a[2]),n=round(l/w),h=w/2;for(const i of [-1,1])for(const j of [-1,1])b.pipe(A,[[a[0]+i*h,a[1],a[2]+j*h],[c[0]+i*h,c[1],c[2]+j*h]],.045,low?4:6);for(let q=0;q<n;q++){const y=a[1]+(c[1]-a[1])*q/n,Y=a[1]+(c[1]-a[1])*(q+1)/n,s=q%2?1:-1;for(const j of [-1,1]){b.bar(A,[a[0]-s*h,y,a[2]+j*h],[a[0]+s*h,Y,a[2]+j*h],.04,.04,false);b.bar(A,[a[0]+j*h,y,a[2]-s*h],[a[0]+j*h,Y,a[2]+s*h],.04,.04,false)}}
}
// A truss along a curve: four chords, lacing, lamps that move, and a strip of light under it.
function truss(b:Body,at:(t:number)=>P3,out:(t:number)=>[number,number],n:number,w:number,h:number,low:boolean,heads:number,glow:(a:P3,c:P3)=>void){
 const A=alu(),P=(t:number,i:number,j:number):P3=>{const p=at(t),o=out(t);return [p[0]+o[0]*i*w/2,p[1]+j*h/2,p[2]+o[1]*i*w/2]};for(const i of [-1,1])for(const j of [-1,1])b.pipe(A,Array.from({length:n+1},(_,q)=>P(q/n,i,j)),.06,low?4:6)
 for(let q=0;q<n;q++){const s=q%2?1:-1,t=q/n,e=(q+1)/n;for(const i of [-1,1])b.bar(A,P(t,i,-s),P(e,i,s),.045,.045,false);for(const j of [-1,1])b.bar(A,P(t,-s,j),P(e,s,j),.045,.045,false);if(!low)b.bar(A,P(t,-1,-1),P(t,1,-1),.05,.05,false);glow(P(t,0,-1),P(e,0,-1))}
 for(let q=0;q<heads;q++){const p=at((q+.5)/heads),y=p[1]-h/2;b.slab(dark(),p[0],y-.16,p[2],.5,.2,.5);for(const s of [-1,1])b.slab(dark(),p[0]+s*.24,y-.48,p[2],.07,.5,.2);b.turn(dark(),p[0],p[2],[[.1,y-.9],[.24,y-.88],[.24,y-.5],[.14,y-.34],[0,y-.32]],low?6:10);b.turn(paint('glass',0xf4f7ff),p[0],p[2],[[.21,y-.885],[0,y-.9]].reverse(),low?6:10)}
}
function build(m:Making){
 const {k,end}=begin(m,()=>1,97),{b}=k,low=m.low,light=group(m.sc),A=alu();light.name='Final lights'
 wall(light,b,low)
 // Strips of light: all in one mesh.
 const p:number[]=[],uv:number[]=[],ix:number[]=[],strip=(a:P3,c:P3,w=.24)=>{const l=hypot(c[0]-a[0],c[2]-a[2])||1,x=-(c[2]-a[2])/l*w/2,z=(c[0]-a[0])/l*w/2,y=-.09,q=p.length/3;p.push(a[0]-x,a[1]+y,a[2]-z,a[0]+x,a[1]+y,a[2]+z,c[0]+x,c[1]+y,c[2]+z,c[0]-x,c[1]+y,c[2]-z);uv.push(0,0,1,0,1,1,0,1);ix.push(q,q+1,q+2,q,q+2,q+3,q+2,q+1,q,q+3,q+2,q)}
 for(const z of [-40,0,40]){const at=(t:number):P3=>{const x=-54+108*t;return [x,16.4+4.2*sin(PI*t),z]};truss(b,at,()=>[0,1],low?22:54,1.15,1.15,low,low?6:12,(a,c)=>strip(a,c));for(const x of [-54,-27,27,54])for(const s of [-.5,.5]){const y=at((x+54)/108)[1];b.pipe(dark(),[[x,y+.5,z+s],[x,23.9,z+s]],.03,4)}}
 // The halo: a ring of truss with the red ribbon outside and in.
 const rx=21,rz=31,e=low?40:96,H=14.6,ring=(t:number,k=0):P3=>[(rx+k)*sin(2*PI*t),H,(rz+k)*cos(2*PI*t)],R:number[]=[],U:number[]=[],I:number[]=[]
 truss(b,t=>[ring(t)[0],H+1.5,ring(t)[2]],t=>{const x=sin(2*PI*t)/rx,z=cos(2*PI*t)/rz,l=hypot(x,z);return [x/l,z/l]},e,1.1,.8,low,low?12:32,()=>undefined)
 for(const [k,s] of [[.72,1],[-.72,-1]]){const o=R.length/3;for(let i=0;i<=e;i++){const [x,,z]=ring(i/e,k);for(const [y,v] of [[H-1,0],[H+1.15,1]]){R.push(x,y,z);U.push(s*4*i/e,v)}if(i){const a=o+2*i;s>0?I.push(a-2,a,a+1,a-2,a+1,a-1):I.push(a-2,a+1,a,a-2,a-1,a+1)}}for(let i=0;i<e;i++){strip([ring(i/e,k)[0],H-1.02,ring(i/e,k)[2]],[ring((i+1)/e,k)[0],H-1.02,ring((i+1)/e,k)[2]],.2);for(const y of [H-1.06,H+1.2])b.bar(A,[ring(i/e,k)[0],y,ring(i/e,k)[2]],[ring((i+1)/e,k)[0],y,ring((i+1)/e,k)[2]],.24,.12,false)}}
 const map=canvasTexture(low?1024:2048,low?64:128,c=>ribbon(c,low?1024:2048,low?64:128));map.wrapS=T.RepeatWrapping;add(light,R,U,I,screen(map,1.1,[330,18]),'Halo');add(light,p,uv,ix,new T.MeshBasicMaterial({color:new T.Color(2.3,2.5,2.9)}),'Strips of light')
 for(let i=0;i<8;i++){const q=ring((i+.5)/8);b.pipe(dark(),[[q[0],H+1.9,q[2]],[q[0]*.96,23.9,q[2]*.96]],.035,4)}
 // Shafts of light from the halo down to the sand, thin as the dust that carries them.
 if(!low){const B:number[]=[],V:number[]=[],J:number[]=[];for(let i=0;i<14;i++){const a=ring((i+.5)/14),c:P3=[a[0]*(.35+.5*abs(sin(i*2.3))),.1,a[2]*(.3+.55*abs(cos(i*1.7)))],n=12,o=B.length/3;for(let j=0;j<=n;j++){const q=2*PI*j/n;for(const [P,r,v] of [[a,.2,0],[c,2.5,1]] as [P3,number,number][]){B.push(P[0]+r*cos(q),P[1]-(v?0:1),P[2]+r*sin(q));V.push(j/n,v)}if(j){const t=o+2*j;J.push(t-2,t-1,t+1,t-2,t+1,t)}}}
  const shaft=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,vertexShader:'varying vec2 at_;varying vec3 n_,e_;void main(){at_=uv;vec4 p=modelViewMatrix*vec4(position,1.);n_=normalMatrix*normal;e_=-p.xyz;gl_Position=projectionMatrix*p;}',fragmentShader:'varying vec2 at_;varying vec3 n_,e_;void main(){float f=pow(abs(dot(normalize(n_),normalize(e_))),2.2),d=pow(1.-at_.y,1.7);gl_FragColor=vec4(vec3(.62,.76,1.)*f*d*.085,1.);}'});const o=add(light,B,V,J,shaft,'Shafts');o.renderOrder=4}
 const root=end();root.name='Light bridges';return root
}
export const geneva:Setting={build}
