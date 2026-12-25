// Shanghai, before the red pavilion. Six courses of crimson beams lie crosswise
// on each other over the far rail, lit from inside. Long halls with swept roofs
// of grey tile shelter the rows, a dragon wall runs between ring and garden,
// red lanterns hang everywhere, and the towers of the city stand in the haze.
import * as T from 'three'
import {group} from '../mesh'
import type {Making} from '../tribunes'
import {pagoda} from './behind'
import {Body,along,type P3} from './body'
import {herd,loft,marquee_,masts,schooling,stall,tables} from './far-end'
import {Face,limb,membrane,neon,plan,towers,type Tier,type Tube} from './joinery'
import {P,begin,type Work} from './parts'
import type {Setting} from './places'
import {aired,ripple} from './sward'
import {paint,settle,shelter} from './surfaces'

const {sin,cos,PI,abs,hypot,max,min,pow,round,floor,sqrt}=Math
const lacquer=()=>paint('steel',0x8e1d18),wood=()=>paint('timber',0x6e241a),grey=()=>paint('stone',0x4b5254),lime=()=>paint('render',0xf4f1e8),gold=()=>paint('zinc',0xd9a748)

// ---------------------------------------------------------------- the halls
// Three roofs to a side. The slope sags like a rope, and the corners fly up.
const bay=38.5,eave=-2.2,ridge=-12.6,back=-20.6
const near=(x:number)=>min(2,max(0,floor((x+57.75)/bay))),fly=(x:number)=>{const i=near(x),c=-57.75+(i+.5)*bay,t=min(1,abs(x-c)/(bay/2-.25));return 2.5*pow(max(0,(t-.58)/.42),2.2)}
const roofY=(x:number,z:number)=>{const s=near(x)===1?1.3:0,front=z>ridge,t=min(1,front?(z-ridge)/(eave-ridge):(ridge-z)/(ridge-back));return s+(front?17.1-5.6*(1-pow(1-t,1.75))+fly(x)*t**1.6:17.1-5.2*(1-pow(1-t,1.7))+fly(x)*.8*t**1.6)}
const shade=(half:number)=>shelter([11.6,eave],[1.6,-3.3],-18.3,half,(x,z)=>roofY(x,z)-.2)
function stand(m:Making){
 const half=57.75,low=m.low,{k,end}=begin(m,shade(half),911+m.side),{b}=k,G=grey(),W=wood(),R=lacquer(),D=paint('stone',0x3a4042),pale=paint('timber',0x9c5a3c)
 for(let i=0;i<3;i++){
  const x0=-half+i*bay+.25,x1=x0+bay-.5,n=low?14:34,at=(x:number,z:number,o=0):P3=>[x,roofY(x,z)+o,z]
  for(const [z0,z1,q] of [[eave,ridge,low?4:9],[ridge,back,low?3:6]] as [number,number,number][]){membrane(b,D,(u,v)=>at(x0+(x1-x0)*u,z0+(z1-z0)*v),n,q,false,'v');membrane(b,pale,(u,v)=>at(x1-(x1-x0)*u,z0+(z1-z0)*v,-.22),n,q,false,'v')}
  // Rows of round tiles from ridge to eave, each closed by a disc.
  const c=round((x1-x0)/(low?1.5:.62));for(let j=0;j<=c;j++){const x=x0+(x1-x0)*j/c,N=low?3:6;b.pipe(G,Array.from({length:N+1},(_,s)=>at(x,eave+.02+(ridge-eave)*s/N,.05)),.13,low?3:5);b.turn(gold(),x,eave+.05,[[.001,at(x,eave)[1]-.11],[.15,at(x,eave)[1]-.1],[.15,at(x,eave)[1]+.13],[.001,at(x,eave)[1]+.14]],low?4:6)}
  // Rafters below, a fascia, the ridge with its two owls' tails.
  const r=round((x1-x0)/(low?2.6:1.1));for(let j=0;j<=r;j++){const x=x0+.12+(x1-x0-.24)*j/r;limb(b,W,[0,.33,.66,1].map(t=>at(x,eave-.1+(ridge-eave)*t,-.32)),[[.12,.18],[.12,.18],[.12,.18],[.12,.18]],[1,0,0])}
  for(let j=0;j<n;j++){const p=at(x0+(x1-x0)*j/n,eave,-.2),q=at(x0+(x1-x0)*(j+1)/n,eave,-.2);b.bar(R,p,q,.12,.3);b.bar(gold(),[p[0],p[1]-.19,p[2]+.02],[q[0],q[1]-.19,q[2]+.02],.1,.06,false)}
  const top=roofY((x0+x1)/2,ridge);b.slab(G,(x0+x1)/2,top+.42,ridge,x1-x0,.95,.5,'b');b.slab(D,(x0+x1)/2,top+.95,ridge,x1-x0+.2,.16,.72);for(const s of [-1,1]){const x=s>0?x1:x0;b.pipe(G,[[x-s*.9,top+.5,ridge],[x-s*.1,top+1.2,ridge],[x+s*.1,top+2,ridge],[x-s*.5,top+2.6,ridge],[x-s*1.1,top+2.35,ridge]],.32,6,.1);
   // Gable end: boards, a hip that runs out to the flying corner.
   const g:P3[]=[at(x,ridge,-.1),at(x,(eave+ridge)/2,-.1),at(x,eave,-.1)],h:P3[]=[at(x,ridge,-.1),at(x,(back+ridge)/2,-.1),at(x,back,-.1)];const f:P3=[x,11.6,ridge];for(const q of [g,h])for(let j=0;j<2;j++){b.tri(W,q[j],q[j+1],f);b.tri(W,q[j+1],q[j],f)}
   limb(b,G,Array.from({length:low?4:8},(_,j)=>{const t=j/(low?3:7);return at(x,ridge+(eave-ridge)*t,.24)}),Array.from({length:low?4:8},()=>[.44,.5] as [number,number]),[1,0,0]);const e=at(x,eave,.3);b.pipe(G,[[e[0]-s*.1,e[1],e[2]-.6],[e[0],e[1]+.1,e[2]+.1],[e[0]+s*.1,e[1]+.75,e[2]+.55]],.22,5,.07)}
 }
 // Lacquered pillars behind the rows. From each, four arms laid crosswise reach further with every course.
 for(let i=0;i<=9;i++){const x=min(half-1.2,max(-half+1.2,-half+i*2*half/9)),y=8.9;b.pipe(R,[[x,.5,-17],[x,13.6,-17]],.4,low?8:14,.36);b.turn(paint('stone',0xb9b2a2),x,-17,[[.72,0],[.76,.3],[.5,.55]],low?8:14);b.pipe(gold(),[[x,8.2,-17],[x,8.45,-17]],.42,low?8:14,.42)
  for(let j=0;j<4;j++){const v=y+j*.86,l=2.4+j*2.35,o=.9+j*.42;b.slab(j%2?R:W,x,v,-17+l/2-.5,.36,.42,l+1,'');b.slab(gold(),x,v,-17+l+.01,.3,.36,.03,'k');b.slab(j%2?W:R,x,v+.43,-17,2*o,.4,.36);for(const s of [-1,1]){b.slab(gold(),x+s*o,v+.43,-17,.03,.34,.3);b.slab(R,x+s*(o-.25),v+.74,-17,.46,.22,.46)}b.slab(R,x,v+.33,-17+l-.4,.5,.26,.5);if(j)b.slab(W,x,v+.6,-17+l-.4,1.7+j*.4,.3,.3)}}
 for(const [z,y] of [[-7.6,11.95],[-10,11.6],[-17,12.6]] as [number,number][])b.slab(W,0,y,z,2*half-1,.4,.34,'',[1,0,0]);b.slab(R,0,8,-17,2*half,.5,.26,'',[1,0,0])
 // A white wall behind the last row with moon windows of lattice.
 const f=new Face(b,0,0,-18.2),v0=6.83;f.box(lime(),-half,half,0,10.4,-.35,0,'b');for(const v of [10.4])f.box(D,-half,half,v,v+.2,-.5,.16);f.box(paint('stone',0x6e716c),-half,half,v0,v0+.55,0,.05,'k')
 for(let i=0;i<18;i++){const u=-half+(i+.5)*2*half/18,V=8.95,q=low?12:22,Q=1.05,p=(r:number,t:number,o:number)=>f.at(u+r*cos(t),V+r*sin(t),o);for(let j=0;j<q;j++){const a=2*PI*j/q,c=2*PI*(j+1)/q;b.tri(paint('glass',0x4a3b30),f.at(u,V,.02),p(Q,a,.02),p(Q,c,.02));b.quad(D,p(Q,a,.1),p(Q+.17,a,.1),p(Q+.17,c,.1),p(Q,c,.1));b.quad(D,p(Q+.17,a,.1),p(Q+.17,a,0),p(Q+.17,c,0),p(Q+.17,c,.1))}
  if(!low)for(const e of [-.6,-.2,.2,.6]){const l=sqrt(Q*Q-e*e);f.box(W,u+e-.03,u+e+.03,V-l,V+l,.02,.07,'ktb');f.box(W,u-l,u+l,V+e-.03,V+e+.03,.02,.07,'klr')}}
 b.slab(P.concrete(),0,v0,-16.8,2*half,.26,2.9,'',[1,0,0]);for(const s of [-1,1]){const x=s*(half+.3),q:P3[]=[[0,0,-3.1],[0,2.2,-3.1],[0,7.9,-15.4],[0,10.4,-16.4],[0,10.4,-18.5],[0,0,-18.5]],g=(p:P3,d:number):P3=>[x+d*.3,p[1],p[2]];for(let i=1;i<5;i++){b.tri(lime(),g(q[0],1),g(q[i+1],1),g(q[i],1));b.tri(lime(),g(q[0],-1),g(q[i],-1),g(q[i+1],-1));b.quad(D,g(q[i],-1),g(q[i],1),g(q[i+1],1),g(q[i+1],-1))}b.quad(lime(),g(q[0],-1),g(q[0],1),g(q[1],1),g(q[1],-1))}
 for(let i=0,c=low?14:56;i<c;i++)k.person((k.r()-.5)*2*(half-2),6.96,-15.7-1.2*k.r(),false)
 return end()
}

// ---------------------------------------------------------------- lanterns
type Lamp=[x:number,y:number,z:number,s:number]
function lanterns(root:T.Group,b:Body,list:Lamp[],night:boolean,low:boolean){
 const n=low?8:14,rows=[[.12,-.62],[.34,-.6],[.62,-.36],[.72,0],[.62,.36],[.34,.6],[.12,.62]],q=new Body();q.turn(paint('canvas',0xffffff),0,0,rows,n);const h=new T.Group();q.into(h);const g=(h.children[0] as T.Mesh).geometry;g.deleteAttribute('lay')
 // Oiled silk on ribs with a flame inside: brightest where the eye looks straight in.
 const m=new T.MeshStandardMaterial({color:0xb40d0a,roughness:.5});m.onBeforeCompile=s=>{s.vertexShader='varying vec3 at3;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nat3=position;');s.fragmentShader='varying vec3 at3;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',`{float a=atan(at3.x,at3.z),rib=smoothstep(.0,.12,abs(fract(a*${(n/2/PI).toFixed(3)})-.5)),core=pow(max(0.,dot(normalize(vNormal),normalize(vViewPosition))),1.6)*smoothstep(-.75,-.1,at3.y+.25);totalEmissiveRadiance+=(vec3(.50,.012,.006)+vec3(.62,.085,.012)*core)*mix(.55,1.,rib)*${night?'2.6':'.95'};}`)}
 m.customProgramCacheKey=()=>'lantern'+night+n;const e=new T.InstancedMesh(g,m,list.length),M=new T.Matrix4();list.forEach(([x,y,z,s],i)=>e.setMatrixAt(i,M.makeScale(s,s,s).setPosition(x,y,z)));e.name='Lanterns';e.computeBoundingSphere();e.castShadow=!low;root.add(e)
 // Brass caps, a cord above, a tassel below.
 for(const [x,y,z,s] of list){b.slab(gold(),x,y+.65*s,z,.34*s,.1*s,.34*s,'b');b.slab(gold(),x,y-.65*s,z,.34*s,.1*s,.34*s,'t');b.slab(paint('canvas',0xc22018),x,y-1.12*s,z,.12*s,.84*s,.12*s,'t')}
}
function hang(b:Body,low:boolean,places:Lamp[]){
 const cord=paint('fibre',0x3a1512),string=(a:P3,c:P3,sag:number,n:number,s:number)=>{const at=(t:number):P3=>{const p=along(a,c,t);return [p[0],p[1]-sag*4*t*(1-t),p[2]]};b.pipe(cord,Array.from({length:9},(_,i)=>at(i/8)),.025,3);for(let i=0;i<n;i++){const p=at((i+.5)/n);places.push([p[0],p[1]-.78*s,p[2],s])}}
 // Under the eaves of both halls, larger ones at the pillars.
 for(const s of [-1,1])for(let i=0,n=low?24:48;i<n;i++){const x=-57.75+(i+.5)*115.5/n,big=i%4===0?1.25:.8,y=roofY(x,eave)-.95-.65*big,z=eave-.35;places.push([s*(45-z),y,s<0?-x:x,big]);b.bar(cord,[s*(45-z),y+.7*big,s<0?-x:x],[s*(45-z),roofY(x,eave)-.3,s<0?-x:x],.03,.03,false)}
 // Red masts along the far rail with two strings between them.
 for(let i=0;i<7;i++){const x=-46+i*15.33,z=-64.6;b.pipe(lacquer(),[[x,0,z],[x,11.4,z]],.17,low?6:10,.13);b.turn(gold(),x,z,[[.13,11.3],[.3,11.5],[.3,11.7],[.05,12.1]],8);b.bar(lacquer(),[x-1.1,10.6,z],[x+1.1,10.6,z],.16,.2);b.slab(paint('stone',0xb9b2a2),x,.25,z,.9,.5,.9,'b');if(i<6){string([x,11,z],[x+15.33,11,z],1.5,low?5:8,.95);string([x,8.4,z],[x+15.33,8.4,z],1.1,low?4:7,.8)}}
}

// ---------------------------------------------------------------- the pavilion
// Beams laid crosswise like the bracket sets under an old roof, but as large as
// a house. Each course reaches out further. What lies deep between them is dark,
// with a line of warm light along it.
const heart={x:-7.6,z:-204}
function crown(root:T.Group,low:boolean,night:boolean){
 const b=new Body(),reds=[0x8f1c17,0x9d231c,0x84170f,0xa62a20].map(c=>paint('steel',c)),D=paint('steel',0x3b0b0a),S=paint('stone',0xcfc8ba),G=paint('glass',0x31424a),tubes:Tube[]=[],{x:cx,z:cz}=heart,N=7,tall=4.7,y0=30,H=(j:number)=>33+j*5.6
 // Three sides are seen from the ring. s names the side, u runs along it, o out of it.
 const side=(s:number)=>(u:number,y:number,o:number):P3=>s===0?[cx+u,y,cz+o]:s<0?[cx-o,y,cz+u]:[cx+o,y,cz-u]
 for(const x of [-1,1])for(const z of [-1,1]){const X=cx+x*23,Z=cz+z*23;b.slab(reds[0],X,(y0+2)/2+2,Z,17,y0+6,17,'b');for(let i=0;i<8;i++){const u=-7.4+i*2.1;b.slab(reds[2],X+u,(y0+2)/2+2,Z+8.7,.5,y0+4,.5,'k');b.slab(reds[2],X+x*8.7,(y0+2)/2+2,Z+u,.5,y0+4,.5)}b.slab(G,X-x*5.6,(y0+8)/2,Z+8.9,3.6,y0-4,.6,'k')}
 for(let j=0;j<N;j++){
  const y=y0+j*tall,h=H(j),q=h+3.6
  b.slab(D,cx,y+tall/2,cz,2*h-9,tall,2*h-9,'t');b.slab(D,cx,y+.2,cz,2*h-1,.3,2*h-1,'t')
  for(const s of [-1,0,1]){const at=side(s),bar=(m:T.Material,u0:number,u1:number,v:number,o:number,w:number,t:number)=>b.bar(m,at(u0,v,o),at(u1,v,o),w,t)
   // Two long beams, one behind the other, run past the corner; short ones cross over them.
   bar(reds[j%4],-q-1.6,q+1.6,y+1,h,1.7,1.7);bar(reds[(j+1)%4],-q,q,y+1,h-5.4,1.7,1.7);const n=6+j,g=2*h/n
   for(let i=0;i<=n;i++){const u=-h+i*g,a=at(u,y+2.75,h-8),c=at(u,y+2.75,h+2.5+(i%2?0:.8));b.bar(reds[(i+j)%4],a,c,1.45,1.6);if(!low){const e=at(u,y+2.75,h+2.56+(i%2?0:.8)),r=at(u,y+2.75,h+2.72+(i%2?0:.8));b.bar(reds[2],e,r,.9,1)}b.bar(reds[(i+1)%4],at(u-1.15,y+1.95,h),at(u+1.15,y+1.95,h),2.2,.42)}
   if(!low)for(let i=0;i<n;i++){const u=-h+(i+.5)*g;b.bar(reds[(i+2)%4],at(u-g*.36,y+3.95,h-.2),at(u+g*.36,y+3.95,h-.2),1.1,.72);b.bar(D,at(u,y+1.6,h-1.6),at(u,y+3.6,h-1.6),.5,.5)}
   tubes.push({r:.34,c:0xffa552,pts:[at(-h+6,y+tall-.75,h-4.2),at(h-6,y+tall-.75,h-4.2)]})
  }
 }
 const top=y0+N*tall,h=H(N-1)+3;for(const [w,y,t,m] of [[h+.8,top+.6,1.7,reds[1]],[h-1,top+2,1.2,reds[0]],[h-4,top+3,.9,S]] as [number,number,number,T.Material][])b.slab(m,cx,y,cz,2*w,t,2*w);for(let i=0;i<9;i++)b.slab(S,cx-44+i*11,top+4,cz+h-14,4,1.4,8,'b')
 // The hall below glows through a coffered ceiling.
 for(let i=-4;i<=4;i++)tubes.push({r:.3,c:0xffb465,pts:[[cx+i*6.4,y0-.4,cz-30],[cx+i*6.4,y0-.4,cz+31]]})
 // The base: a broad terrace with a stair as wide as the building, water on both sides.
 b.slab(S,cx,4,cz+4,150,8,120,'b');b.slab(paint('stone',0xe3ddd0),cx,8.2,cz+4,153,.5,123);for(let i=0;i<14;i++)b.slab(S,cx,.3+i*.29,cz+64+(14-i)*.95,58,.6+i*.58,1.1,'bk');for(let i=0;i<11;i++){const u=-68+i*13.6;if(abs(u)>30)b.slab(G,cx+u,4.2,cz+64.1,10.4,5.4,.3,'k')}for(const s of [-1,1])b.slab(paint('stone',0xb9b2a2),cx+s*30.6,2.6,cz+71,2.6,5.2,16,'b')
 const g=group(root);b.into(g);settle(g,{open:(x,y,z,_nx,ny,nz)=>{const j=max(0,min(N-1,floor((y-y0)/tall))),edge=max(abs(x-cx),z-cz)-H(j);return y<y0-1?(ny<0?.3:.85):ny<-.5?.24:edge<-3.2?.12:edge<-1?.45:ny>.5?.55:nz<-.5?.2:.95}});for(const o of g.children){o.userData.noShadow=true;o.castShadow=false}aired(g,3,1.1);g.name='Red pavilion'
 neon(root,tubes,night?3.2:1.5,'Light in the pavilion')
}

// ---------------------------------------------------------------- the garden
const bank=(x:number)=>4.1+1.5*sin(x*.115+.6)+.35*sin(x*.31)
function garden(k:Work,low:boolean){
 // The dragon wall: its back rises and falls, scaled with grey tiles, round doors through it.
 const {b,r}=k,W=lime(),D=paint('stone',0x3f4648),z=-79,n=low?40:110,x0=-74,x1=74,gates=[-34,30]
 const f=new Face(b,0,0,z),hole=(x:number)=>gates.some(g=>abs(x-g)<2.6)
 for(let i=0;i<n;i++){const a=x0+(x1-x0)*i/n,c=x0+(x1-x0)*(i+1)/n,p=bank(a),q=bank(c);if(!hole((a+c)/2)){b.quad(W,[a,0,z],[c,0,z],[c,q,z],[a,p,z]);b.quad(W,[c,0,z-.6],[a,0,z-.6],[a,p,z-.6],[c,q,z-.6])}
  for(const [o,h,e] of [[.55,-.12,.24],[.36,.12,.26],[.16,.34,.24]])b.bar(D,[a,p+h,z-.3],[c,q+h,z-.3],2*o+.3,e,false)}
 for(const g of gates){const R=2.05,Y=2.2,q=low?12:24,s=2.75;for(let i=0;i<q;i++){const a=2*PI*i/q,c=2*PI*(i+1)/q,p=(r:number,t:number,o:number)=>f.at(g+r*cos(t),max(0,Y+r*sin(t)),o),sq=(t:number,o:number)=>{const m=max(abs(cos(t)),abs(sin(t)));return f.at(g+s*cos(t)/m,max(0,min(bank(g)-.1,Y+s*sin(t)/m)),o)};b.quad(W,p(R,a,0),sq(a,0),sq(c,0),p(R,c,0));b.quad(D,p(R,a,.14),p(R+.26,a,.14),p(R+.26,c,.14),p(R,c,.14));b.quad(D,p(R,a,.14),p(R,c,.14),p(R,c,-.6),p(R,a,-.6))}}
 // Openwork windows between, a ledge of grey stone, scholars' rocks and lamps before it.
 for(let i=0;i<14;i++){const u=-68+i*10.4;if(gates.some(g=>abs(u-g)<5))continue;const v=1.7;f.box(D,u-1.1,u+1.1,v-.12,v+1.42,.0,.07,'k');f.box(paint('render',0x6d7a72),u-.95,u+.95,v,v+1.3,.07,.08,'k');for(let j=-2;j<=2;j++){f.box(W,u+j*.38-.045,u+j*.38+.045,v,v+1.3,.08,.14,'k');if(abs(j)<2)f.box(W,u-.95,u+.95,v+.65+j*.38-.045,v+.65+j*.38+.045,.08,.14,'k')}}
 b.slab(paint('stone',0x8d8b82),0,.2,z+.4,148,.4,1.1,'b');
 // Limestone out of a lake, worn through by water, stood on end for its shape.
 for(const [x,h,q] of [[-55,4.6,1],[-17,5.8,2.3],[14,4.2,4.1],[53,5.4,5.7],[-14.6,3.1,7],[50.6,2.7,8.4]]){const S=paint('stone',0xa9a69b),H=(u:number,v:number):P3=>{const a=2*PI*u,t=1-v,y=h*t,n=ripple(3*cos(a)+q*5,3*sin(a)+t*5+q),e=ripple(6*cos(a)+q,6*sin(a)+t*11),w=(.8+.26*sin(t*5.2+q)+.16*sin(t*11+q*2))*(.6+.8*n)*(.75+.5*e)*sqrt(max(.03,1-t**7))*(.8+.2*h/5),lean=.55*sin(t*3.1+q);return [x+lean+w*cos(a)*1.25,y,-75.2+w*sin(a)*.8]};membrane(b,S,(u,v)=>H(1-u,v),low?12:26,low?10:24)}
 b.slab(paint('stone',0xc9c2b2),0,.02,-71.6,148,.08,13,'b',[1,0,0]);for(let i=0,c=low?18:80;i<c;i++)k.person(-60+120*r(),0,-67-7*r(),false,(r()-.5)*1.8+(r()<.35?PI:0))
}
// Before the dragon wall they pour tea and lead horses; over its back look the peaks of the
// stable tents and the deck of the guests, with silk banners on bamboo.
function besideTheWall(k:Work,land:T.Object3D,low:boolean){
 const {b}=k,L=paint('timber',0x5a2a1e);stall(k,-47.5,.06,-75.6,.04,5,0xb3261c,0xf0e2c0,0x5a2a1e,241);stall(k,-22.6,.06,-75.2,-.03,3.8,0xe0b456,0xf3ead2,0x6d4a2c,242);stall(k,41.4,.06,-75.8,.05,4.4,0x2f5b52,0xf0e2c0,0x5a2a1e,243)
 tables(k,[[-43,-71.2],[-39.6,-69.6],[-51.8,-70.8],[-25.4,-70.6],[-19.8,-71.6],[37.6,-71],[45.4,-70.2]],.06,[0xc9542f,0xe6c58a,0xf0e6d0,0x55786a],244,true)
 for(const [x,z,s] of [[-55,-90,1.1],[-45,-92,1.35],[43,-91,1.3],[53.6,-89,1.05],[63,-93,1.2]])marquee_(b,x,0,z,9*s,4.6,5.4*s,0xf4efe0,low)
 loft(k,{x:-19.5,y:0,z:-82,yaw:.02,w:17,d:7,h:5.6,floor:L,post:L,front:[0xb3261c,0xf0e2c0],shade:{c1:0xf0e2c0,c2:0xf0e2c0,rise:1.3},rail:paint('timber',0x7a3a26),seed:245,full:.8})
 masts(b,([[-58,-77.4],[-40.4,-77.2],[-27.8,-77.6],[23.6,-77.2],[36.6,-77.6],[49.4,-77]] as number[][]).map(([x,z])=>[x,0,z] as P3),11.5,i=>[[0xb3261c],[0xe0b456],[0x2f5b52],[0xf0e2c0,0xb3261c]][(i*3)%4],low,24)
 herd(land,[...schooling(k,{x0:5,x1:27,z0:-78.2,z1:-68.8,y:.08,sand:0xc9b48e,edge:'pole',paint:0x6d3526,poles:[[0xb3261c,0xf0e2c0],[0x2f5b52,0xf0e2c0]],gate:14,seed:24}).slice(1,3),{x:-33.6,y:.06,z:-73.4,yaw:.6,coat:.5,gait:'stand'},{x:33.4,y:.06,z:-72.8,yaw:-1.8,coat:.9,gait:'stand'}]);k.person(-32.2,.06,-72.8,false,-1.4)
}
// Towers of an invented bank of the river: a string of lanterns in glass, a leaf
// that turns as it climbs, a slab with a round gate cut through it, a stepped mast.
const skyline=():Tier[]=>{
 const list:Tier[]=[],at=(deg:number,d:number):[number,number]=>[-30+d*sin(deg*PI/180),66-d*cos(deg*PI/180)],{sin:S,cos:C}=Math
 {const [x,z]=at(27.5,900);let y=0;for(let i=0;i<7;i++){const R=25-2.5*i,h=52-4*i,N=6;for(let s=0;s<N;s++){const r=(t:number)=>R*(.52+.48*pow(S(PI*(.08+.84*t)),.7));list.push({p:plan(x,z,r(s/N),r(s/N),20),q:plan(x,z,r((s+1)/N),r((s+1)/N),20),b:y+h*s/N,h:y+h*(s+1)/N,glass:0x6d8f9a,wall:0xd9d3c6,way:0,round:true,bay:3.4,storey:4.3,open:s<N-1})}y+=h;list.push({p:plan(x,z,R*.46,R*.46,12),b:y,h:y+5,glass:0,wall:0xb5402f,way:4,round:true});y+=5}list.push({p:plan(x,z,1.1,1.1,6),q:plan(x,z,.3,.3,6),b:y,h:y+58,glass:0,wall:0xd9d3c6,way:4})}
 {const [x,z]=at(35.5,960),N=30,H=404,leaf=(t:number)=>{const R=26*(1-.5*t**1.3),a0=t*2.1;return Array.from({length:18},(_,i)=>{const a=2*PI*i/18,r=R*(1+.17*C(3*a));return [x+r*S(a+a0),z+r*C(a+a0)]}).flat()};for(let i=0;i<N;i++)list.push({p:leaf(i/N),q:leaf((i+1)/N),b:H*i/N,h:H*(i+1)/N,glass:0x86a5ab,wall:0xe0ddd4,way:0,round:true,bay:3,storey:4.4,open:i<N-1})}
 {const [x,z]=at(31.6,840),w=21,d=9,t=-.55,c=C(t),s=S(t),pt=(u:number,v:number)=>[x+c*u+s*v,z-s*u+c*v],quad=(u0:number,u1:number,b:number,h:number)=>list.push({p:[pt(u0,-d),pt(u1,-d),pt(u1,d),pt(u0,d)].flat(),b,h,glass:0x5b7883,wall:0xcfc8ba,way:2,bay:3});quad(-w,w,0,196);const R=15,Y=214;for(let i=0;i<10;i++){const a=Y-18+i*3.6,q=(y:number)=>{const e=abs(y-Y);return e<R?sqrt(R*R-e*e):0},g=max(q(a+1.8),.4);quad(-w,-g,a,a+3.6);quad(g,w,a,a+3.6)}quad(-w,w,232,246)}
 {const [x,z]=at(42,900);let y=0;for(let i=0;i<9;i++){const R=22-1.75*i,h=42-3.2*i;list.push({p:plan(x,z,R*.92,R*.92,8),q:plan(x,z,R,R,8),b:y,h:y+h,glass:0x71807c,wall:0xc6bda6,way:2,bay:2.6});list.push({p:plan(x,z,R*1.12,R*1.12,8),b:y+h,h:y+h+1.6,glass:0,wall:0xe3d9c2,way:4});y+=h+1.6}list.push({p:plan(x,z,2.4,2.4,6),q:plan(x,z,.3,.3,6),b:y,h:y+48,glass:0,wall:0xd9d3c6,way:4})}
 for(const [a,d,r,h,g,w,k] of [[23.6,980,18,188,0x6a848c,0xc9c1b1,1],[29.8,1040,17,232,0x7d979d,0xd5cfc2,0],[33.6,1100,18,212,0x64808a,0xcbbfa9,3],[38.6,860,16,176,0x587480,0xd9d1bf,1],[40.2,1060,19,250,0x86a0a4,0xd9d6cc,0],[45,980,17,206,0x5e7983,0xc7bda9,2],[47.6,880,18,160,0x6b858c,0xd6cdba,1],[50.4,960,16,238,0x7b959b,0xdcd8ce,0],[53,900,19,170,0x5b747d,0xc9bfac,3],[56.6,940,17,214,0x79939a,0xd3ccbe,2],[60,900,18,180,0x65808a,0xd9d2c2,1],[-9.4,1040,18,214,0x74909a,0xd5cfc2,0],[-12.2,960,17,170,0x5f7a84,0xc9bfac,1],[-15.4,1020,16,236,0x86a0a6,0xdcd8ce,2],[-18.6,940,19,190,0x65808a,0xcfc6b4,3],[-22,1000,18,226,0x74909a,0xd9d6cc,0],[20.8,1080,15,206,0x74909a,0xcfc6b4,2]]){const [x,z]=at(a,d);list.push({p:plan(x,z,r,r*.82,4,a),b:0,h:h*.93,glass:g,wall:w,way:k as 0|1|2|3,storey:4.2,bay:2.4},{p:plan(x,z,r*.74,r*.6,4,a),b:h*.93,h,glass:g,wall:w,way:2,bay:3})}
 return list
}
// The river breathes: the feet of the towers stand in white air and their heads come out of it,
// one bank of it thicker than the next.
function riverAir(e:T.Mesh){
 const m=e.material as T.MeshStandardMaterial,before=m.onBeforeCompile,key=m.customProgramCacheKey()
 m.onBeforeCompile=(s,r)=>{before.call(m,s,r);s.fragmentShader=s.fragmentShader.replace('vec3 through=exp(-far_*','vec3 up_=cameraPosition-vViewPosition*mat3(viewMatrix);far_*=1.+(2.6+1.1*sin(up_.x*.011+up_.z*.004))*exp(-max(up_.y,0.)/74.);vec3 through=exp(-far_*')}
 m.customProgramCacheKey=()=>key+'river'
}
function build(m:Making){
 const {k,end}=begin(m,()=>1,1409),low=m.low,land=group(m.sc),list:Lamp[]=[];land.name='Garden of the pavilion'
 crown(land,low,m.night);garden(k,low);besideTheWall(k,land,low);hang(k.b,low,list);lanterns(land,k.b,list,m.night,low);riverAir(towers(land,skyline(),{murk:m.night?3.4:6.4,k:9,lit:m.night?.5:0,name:'City in the haze'}));pagoda(land,low)
 const root=end();root.name='Dragon wall';return root
}
export const shanghai:Setting={
 roofs:{1:{build:stand,way:'cast',open:shade,full:.82},3:{build:stand,way:'cast',open:shade,full:.82}},build,
 fair:{open:[false,false,true,false],clear:[70,34,30,34],halls:2,shops:1,rows:[{kind:'olive',h:13,gap:13,off:38,sides:[1,3]}],cameras:[[51.8,68.5,0]]},
 land:{mark:m=>m.k==='pavilion'?undefined:m,keep:(x,z,h)=>!(z<-60&&z>-132&&abs(x)<86)&&!(h&&z<-60&&z>-300&&abs(x)<130)&&!(z<-60&&z>-280&&abs(x+8)<86)&&!(h>40&&z<0),
  plants:[...[-66,-47,-9,6,40,63].map((x,i)=>({kind:'pine' as const,x,z:-84-3*abs(sin(i*3)),h:9.5+3*abs(sin(i*2.3)),w:4.4,yaw:i*2,tint:.9})),...Array.from({length:16},(_,i)=>({kind:'scrub' as const,x:-70+i*9.4,z:-76.4,h:1.5+.8*abs(sin(i*5)),w:2,yaw:i,tint:.8}))]}
}
