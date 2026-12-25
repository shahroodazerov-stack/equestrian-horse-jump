// Barcelona, the final of the nations. Two stands of brick: tall parabolic
// arches with thin vaults behind them, a ridge of broken tile along the top.
// At the far end a terrace on leaning pillars, its parapet one long winding
// bench of mosaic, and over it the flags of every nation that rides. Behind
// stand the painted houses of the grid, the wooded hill with its church and
// the needle beside it, and in the haze a basilica of slender spires.
import * as T from 'three'
import {flag,nations} from '../flags'
import {canvasTexture,group} from '../mesh'
import type {Making} from '../tribunes'
import {ridge as hills,stand as far} from './behind'
import {Body,type P3} from './body'
import {Face,membrane,plan,towers,type Tier} from './joinery'
import {arches,ball,column,dice,parapet,sash} from './masonry'
import {P,begin,flank,type Work} from './parts'
import type {Setting} from './places'
import {aired,ripple} from './sward'
import {paint,settle,shelter} from './surfaces'
import {vista} from './vista'

const {sin,cos,PI,abs,exp,hypot,max,min,round,floor,sqrt}=Math
type M=T.Material
const brick=()=>paint('brick',0xa8664a),pale=()=>paint('brick',0xcb9a76),stone=()=>paint('stone',0xd3c09a),rubble=()=>paint('stone',0xb9a27c),cream=()=>paint('render',0xf5ecd8),iron=()=>paint('steel',0x2b3634),glass=()=>paint('glass',0x33444c)
// Glazes, from the sea up to the sun.
const glaze=[0x24506e,0x2f6f80,0x3c7f74,0x5c8a5c,0x95a05a,0xcfae58,0xc48548,0xa95740],tile=(i:number)=>paint('steel',glaze[((i%8)+8)%8])
const cam=(deg:number,d:number):[number,number]=>[-30+d*sin(deg*PI/180),66-d*cos(deg*PI/180)]

// ---------------------------------------------------------------- broken tile
// Shards of plates and cups set in pale mortar, one hand's work, no two alike.
export function shards(c:CanvasRenderingContext2D,w:number,h:number,hues:(x:number,y:number,r:()=>number)=>string,size:number,seed:number){
 const r=dice(seed),nx=round(w/size),ny=max(2,round(h/size)),p=(i:number,j:number)=>{const s=(k:number)=>{const q=sin(i*127.1+j*311.7+seed+k)*43758.5453;return q-floor(q)-.5};return [(i+(i>0&&i<nx?.75*s(1):0))*w/nx,(j+(j>0&&j<ny?.75*s(2):0))*h/ny]}
 c.fillStyle='#e9e1cd';c.fillRect(0,0,w,h);for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const q=[p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1)],x=(q[0][0]+q[2][0])/2,y=(q[0][1]+q[2][1])/2,cut=r()<.45?[[0,1,2],[0,2,3]]:[[0,1,2,3]];for(const t of cut){c.fillStyle=hues(x/w,y/h,r);c.beginPath();const mx=t.reduce((a,k)=>a+q[k][0],0)/t.length,my=t.reduce((a,k)=>a+q[k][1],0)/t.length;t.forEach(k=>c.lineTo(mx+(q[k][0]-mx)*.86,my+(q[k][1]-my)*.86));c.fill();c.fillStyle=`rgba(255,255,255,${.18*r()})`;c.fill()}}
}
const css=(n:number)=>'#'+n.toString(16).padStart(6,'0')
const garden=(x:number,y:number,r:()=>number)=>{const q=floor(x*4+.6*sin(y*5+x*9)),a=[['#1f5f8f','#4f9ac0','#f4efe0'],['#d9a92f','#f1d77a','#c9572f'],['#2f8f6c','#8cc08a','#f4efe0'],['#e3dcc8','#f7f2e4','#c94f38']][((q%4)+4)%4];return r()<.12?css(glaze[floor(r()*8)]):a[floor(r()*3)]}

// ---------------------------------------------------------------- the stands
const bay=14.4375,nose=-1.9,wall=1.05,tail=-19.3,foot=6.35,crown=12.7,spring=8.5
const crest=(x:number)=>14.35-1.25*cos(2*PI*(x+57.75)/bay)
const vault=(u:number,v:number)=>{const q=2*u-1,t=crown-.15-2.1*v;return spring+(t-spring)*(1-q*q)}
const under=(x:number,z:number)=>{const s=(x+57.75)/bay,u=s-floor(s);return vault(u,min(1,max(0,(z-nose+wall)/(tail-nose+wall))))}
const shade=(half:number)=>shelter([11.4,nose],[1.6,-3.3],-18.2,half,(x,z)=>under(x,z)-.1)
function stand(m:Making){
 const half=57.75,low=m.low,{k,end}=begin(m,shade(half),3101+m.side),{b}=k,B=brick(),V=pale(),S=stone(),N=low?12:28,z1=nose-wall,flags:Pennant[]=[]
 const band=k.print.face('band',1000,46,(c,w,h)=>shards(c,w,h,(x,y,r)=>y>.2&&y<.8?garden(x*2,y,r):r()<.7?'#f7f2e4':'#dfe6e2',11,5)),disc=[0,1,2,3].map(i=>k.print.face('disc'+i,150,150,(c,w,h)=>shards(c,w,h,(x,y,r)=>{const d=2*hypot(x-.5,y-.5),a=Math.atan2(y-.5,x-.5),s=.5+.5*sin(a*(5+i)+d*(i%2?7:-4));return d>.86?'#f4efe0':d<.24?css(glaze[(i*3+5)%8]):s>.5?css(glaze[(i*2+1)%8]):r()<.5?css(glaze[(i*2+2)%8]):'#f1e6c4'},10,11+i)))
 for(let i=0;i<8;i++){
  const c=-half+(i+.5)*bay,A=(j:number):[number,number]=>{const t=-PI/2+PI*j/N;return [c+foot*sin(t),crown*cos(t)**2]},edge=(j:number,q:number):[number,number]=>{const [x,y]=A(j),[p,g]=A(max(0,j-1)),[P2,G]=A(min(N,j+1)),l=hypot(P2-p,G-g);return [x-(G-g)/l*q,y+(P2-p)/l*q]}
  for(let j=0;j<N;j++){const [x0,y0]=A(j),[x3,y3]=A(j+1);b.quad(B,[x0,y0,nose],[x3,y3,nose],[x3,crest(x3),nose],[x0,crest(x0),nose],[1,0,0]);b.quad(B,[x3,y3,z1],[x0,y0,z1],[x0,crest(x0),z1],[x3,crest(x3),z1],[1,0,0]);b.quad(V,[x0,y0,z1],[x3,y3,z1],[x3,y3,nose],[x0,y0,nose],[0,0,1])
   // A border of glazed tile runs round the opening, each piece in its own colour.
   const [a0,h0]=edge(j,.5),[a1,h1]=edge(j+1,.5),t=tile(j%4===1?5:round(8*abs(j-N/2)/N)+i),o=nose+.1;if(y0+y3>1.4){b.quad(t,[x0,y0,o],[x3,y3,o],[a1,h1,o],[a0,h0,o]);b.quad(t,[a0,h0,o],[a1,h1,o],[a1,h1,nose],[a0,h0,nose]);b.quad(t,[x0,y0,nose],[x3,y3,nose],[x3,y3,o],[x0,y0,o])}}
  for(const s of [-1,1]){const x=c+s*(foot+bay/2)/2;b.quad(B,[x-(bay/2-foot)/2,0,nose],[x+(bay/2-foot)/2,0,nose],[x+(bay/2-foot)/2,crest(x),nose],[x-(bay/2-foot)/2,crest(x),nose],[1,0,0]);b.quad(B,[x+(bay/2-foot)/2,0,z1],[x-(bay/2-foot)/2,0,z1],[x-(bay/2-foot)/2,crest(x),z1],[x+(bay/2-foot)/2,crest(x),z1],[1,0,0])}
  // Thin shells of brick, laid without centering, ribs where one ring meets the next.
  const at=(u:number,v:number,o:number):P3=>[c-bay/2+u*bay,vault(u,v)+o,z1+(tail-z1)*v];membrane(b,V,(u,v)=>at(1-u,v,0),low?10:22,low?4:8,false,'v');membrane(b,paint('brick',0x9c5a42),(u,v)=>at(u,v,.28),low?8:16,3,false,'v')
  for(const v of low?[.5]:[.2,.4,.6,.8])b.pipe(B,Array.from({length:low?9:19},(_,j)=>at(j/(low?8:18),v,-.05)),.17,low?4:6)
  // The far lunette is a fan of coloured glass.
  const n=low?8:18,z=-18.1,tv=(z-z1)/(tail-z1);for(let j=0;j<n;j++){const u0=j/n,u1=(j+1)/n,x0=c-bay/2+u0*bay,x3=c-bay/2+u1*bay,y0=vault(u0,tv),y3=vault(u1,tv);for(const [p,q,g] of [[0,.5,0],[.5,1,3]]){const f=(y:number,t:number)=>spring-.6+(y-spring+.6)*t;if(max(f(y0,q)-f(y0,p),f(y3,q)-f(y3,p))>.02)b.quad(paint('glass',[0x2f7f9c,0xd9a63a,0x3f9a72,0xc9583c,0x5fb0c4,0xe6c768][(j+g+i)%6]),[x0,f(y0,p),z],[x3,f(y3,p),z],[x3,f(y3,q),z],[x0,f(y0,q),z])}if(j)b.bar(iron(),[x0,spring-.6,z+.05],[x0,y0,z+.05],.07,.07,false)}
  b.slab(iron(),c,spring-.6,z+.03,bay,.16,.16,'lr');b.pipe(iron(),Array.from({length:n+1},(_,j)=>[c-bay/2+j/n*bay,spring-.6+(vault(j/n,tv)-spring+.6)*.5,z+.05] as P3),.05,4)
 }
 // Two raised courses of pale brick follow the wave, and stars of brick sit between them.
 for(let j=0,q=low?56:176;j<q;j++){const x0=-half+2*half*j/q,x1=-half+2*half*(j+1)/q;for(const [o,t] of [[1.55,.12],[2.05,.12]])if(crest((x0+x1)/2)-o>crown*max(0,1-(((x0+x1)/2+half)%bay-bay/2)**2/foot**2)+.62)b.bar(V,[x0,crest(x0)-o,nose+.05],[x1,crest(x1)-o,nose+.05],.12,t,false);const c=(x0+x1)/2;if(!low&&crest(c)-1.8>crown*max(0,1-((c+half)%bay-bay/2)**2/foot**2)+.7)b.bar(V,[x0+.08,crest(c)-1.93,nose+.04],[x1-.08,crest(c)-1.67,nose+.04],.08,.09,false)}
 // Pillars between the vaults lean inwards; their heads open like a palm.
 for(let i=0;i<=8;i++){const x=min(half-.4,max(-half+.4,-half+i*bay));b.slab(S,x,spring-.12,(z1+tail)/2,.95,.5,z1-tail,'');for(const [z,y,q] of [[-11.45,5.06,-1.5],[-17.3,0,.6]]){b.pipe(B,[[x,y,z+q*.55],[x,y+(spring-y)*.72,z+q*.12],[x,spring-.5,z]],.36,low?6:10,.27);b.turn(S,x,z,[[.3,spring-1.3],[.44,spring-.9],[.86,spring-.36]],low?6:10);b.turn(S,x,z+q*.55,[[.55,y],[.55,y+.3],[.38,y+.5]],low?6:10)}
  // Battered foot of rubble under each pier, a mosaic wheel in the spandrel.
  const X=-half+i*bay,w=bay/2-foot+.16,c0=i===0?-half:X-w,c1=i===8?half:X+w;for(const [y0,y1,o] of [[0,.35,.3],[.35,1.45,.16]])b.slab(y0?rubble():S,(c0+c1)/2,(y0+y1)/2,nose-wall/2,c1-c0+o,y1-y0,wall+2*o,'b')
  if(i>0&&i<8){const f=disc[i%4],q=low?12:26,R=1.32,cy=10.35,z=nose+.13;for(let j=0;j<q;j++){const p=(a:number,r:number):P3=>[X+r*cos(a),cy+r*sin(a),z],e=(a:number,r:number):[number,number]=>[(f[0]+f[2])/2+(f[2]-f[0])*.49*r*cos(a),(f[1]+f[3])/2+(f[3]-f[1])*.49*r*sin(a)],a=2*PI*j/q,c=2*PI*(j+1)/q;k.print.poly([p(0,0),p(a,R),p(c,R)],[e(0,0),e(a,1),e(c,1)])}b.pipe(S,Array.from({length:q+1},(_,j)=>[X+1.42*cos(2*PI*j/q),cy+1.42*sin(2*PI*j/q),nose+.08] as P3),.15,low?4:6)
   // Water leaves the valley through a spout and a pipe down the pier.
   b.pipe(P.zinc(),[[X,crest(X)-.5,z1-.1],[X,spring-.4,z1-.16],[X,.2,z1-.16]],.08,6)}
  if(!low||i%2===0){const y=crest(X),x=X===-half?X+.5:X===half?X-.5:X;b.turn(S,x,nose-wall/2,[[.62,y-.1],[.62,y+.5],[.42,y+.7]],low?6:10);b.turn(tile(i),x,nose-wall/2,[[.42,y+.7],[.66,y+1.25],[.5,y+1.7],[.2,y+2]],low?6:12);b.turn(tile(i+4),x,nose-wall/2,[[.2,y+2],[.3,y+2.3],[.1,y+2.7]],low?6:10);if(i%2===0)flags.push({p:[x,y+2.6,nose-wall/2],h:5.4,w:3.6,n:i*3+m.side*5})}}
 // The ridge: glazed rounds in a run of colours like the back of a lizard, a ribbon of shards under it.
 const Q=low?88:352;for(let j=0;j<Q;j++){const x0=-half+2*half*j/Q,x1=-half+2*half*(j+1)/Q,z=nose-wall/2,y0=crest(x0),y1=crest(x1),l=x1-x0,big=(j%3===1?.5:.42)*(1+.12*sin(j*2.1));b.pipe(tile(floor(j/Q*24+1.9*sin(j*1.7))),[[x0,y0+.12,z],[(x0+x1)/2,(y0+y1)/2+.2,z],[x1+l*.04,y1+.12,z]],big,low?5:9,big*.94,!low);const s_=low?22:44,p=(j%s_)/s_,q=p+1/s_;k.print.poly([[x0,y0-.95,nose+.09],[x1,y1-.95,nose+.09],[x1,y1-.05,nose+.09],[x0,y0-.05,nose+.09]],[[band[0]+(band[2]-band[0])*p,band[1]],[band[0]+(band[2]-band[0])*q,band[1]],[band[0]+(band[2]-band[0])*q,band[3]],[band[0]+(band[2]-band[0])*p,band[3]]]);b.bar(S,[x0,y0-1.02,nose+.06],[x1,y1-1.02,nose+.06],.22,.14,false)}
 // Walk behind the last row, a brick wall with small arches at its back, the ends.
 b.slab(P.concrete(),0,6.84,-16.75,2*half,.24,2.9,'',[1,0,0]);const f=new Face(b,0,0,-18.12),o=new Face(b,0,0,-18.6,PI);f.box(B,-half,half,6.96,spring-.6,-.4,0,'b');arches(o,B,{u0:-half,u1:half,n:low?16:32,v0:0,v1:spring+.2,w:2.3,spring:4.6,rise:1.7,deep:.5,glass:glass(),trim:V,low});for(const s of [-1,1])flank(b,s*half,s,[[-3.25,2],[-3.7,2],[-15.4,7.5],[-15.41,6.96]],-18.4,B)
 for(let i=0,q=low?14:58;i<q;i++)k.person((k.r()-.5)*2*(half-2),6.96,-15.8-1.4*k.r(),false)
 for(const q of flags)pole(b,q,low);const root=end();pennants(root,flags,low,m.side);return root
}

// ---------------------------------------------------------------- the flags
type Pennant={p:P3,h:number,w:number,n:number}
function pole(b:Body,{p:[x,y,z],h}:Pennant,low:boolean){b.pipe(P.white(),[[x,y,z],[x,y+h,z]],.085,low?5:8,.05);ball(b,paint('zinc',0xd6a743),x,y+h+.1,z,.17,low?5:8)}
// All flags of one group are one mesh. They fill and fall while they are drawn.
export function pennants(root:T.Object3D,list:Pennant[],low:boolean,seed=0){
 const cw=low?90:180,ch=cw*2/3,map=canvasTexture(6*cw,4*ch,c=>nations.slice(0,24).forEach((n,i)=>{c.save();c.translate(i%6*cw,floor(i/6)*ch);c.scale(cw/60,cw/60);flag(c,n);c.restore()}));map.anisotropy=8
 const p:number[]=[],uv:number[]=[],sway:number[]=[],ix:number[]=[],nx=low?5:12,ny=low?1:4;for(const [i,q] of list.entries()){const n=q.n%nations.length,h=q.w*2/3,o=p.length/3;for(let j=0;j<=ny;j++)for(let a=0;a<=nx;a++){const u=a/nx,v=j/ny;p.push(q.p[0]+.08+u*q.w,q.p[1]+q.h-.15-h*(1-v),q.p[2]);uv.push((n%6+.01+.98*u)/6,1-(floor(n/6)+1-(.01+.98*v))/4);sway.push(u,i*1.7+seed*2.1,q.w);if(a&&j){const e=o+j*(nx+1)+a;ix.push(e-nx-2,e-nx-1,e,e-nx-2,e,e-1)}}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('sway',new T.Float32BufferAttribute(sway,3));g.setIndex(ix);g.computeVertexNormals()
 const now={value:0},m=new T.MeshStandardMaterial({map,roughness:.85,side:T.DoubleSide});m.onBeforeCompile=s=>{s.uniforms.now_=now;s.vertexShader='attribute vec3 sway;uniform float now_;\n'+s.vertexShader.replace('#include <beginnormal_vertex>',`float u_=sway.x,a_=u_*6.2-now_*4.6+sway.y,gust=.72+.28*sin(now_*.7+sway.y*3.);vec3 objectNormal=normalize(vec3(-(1.05*cos(a_)+.35*sin(a_*1.7))*sqrt(u_)*.8,.12,1.));`).replace('#include <begin_vertex>',`vec3 transformed=position;transformed.z+=sway.z*(.15*sin(a_)+.05*sin(a_*1.9+position.y*1.3))*sqrt(u_);transformed.y-=sway.z*(.10+.16*(1.-gust))*u_*u_;transformed.x-=sway.z*.07*u_;`)};m.customProgramCacheKey=()=>'pennants'
 const e=new T.Mesh(g,m);e.name='Flags of the nations';e.castShadow=true;e.onBeforeRender=()=>{now.value=performance.now()/1000%3600};root.add(e);return e
}

// ---------------------------------------------------------------- the terrace
const GATE=24
const lip=(x:number)=>-71.4+1.9*sin(x*2*PI/15.6)+.5*sin(x*2*PI/6.3+1),deck=5
function terrace(k:Work,root:T.Object3D,low:boolean){
 const {b,r}=k,S=stone(),R=rubble(),n=low?90:240,X=46,bench=k.print.face('bench',1500,78,(c,w,h)=>shards(c,w,h,(x,y,r)=>garden(x*3,y,r),12,3)),lo=k.print.face('under',1500,26,(c,w,h)=>shards(c,w,h,(_x,_y,r)=>r()<.75?'#f6f1e2':css(glaze[floor(r()*8)]),12,9)),gap=(x:number)=>abs(x+6)<5.2||abs(x-GATE)<6.1
 for(let i=0;i<n;i++){const x0=-X+2*X*i/n,x1=-X+2*X*(i+1)/n,z0=lip(x0),z1=lip(x1),p=(i%30)/30,q=p+1/30;if(gap((x0+x1)/2))continue
  // From below: cornice of stone, white shards, the parapet that leans out, its rolled head.
  const row=(y0:number,o0:number,y1:number,o1:number):[P3,P3,P3,P3]=>[[x0,y0,z0+o0],[x1,y0,z1+o0],[x1,y1,z1+o1],[x0,y1,z0+o1]],pr=(f:number[],a:[P3,P3,P3,P3])=>k.print.poly(a,[[f[0]+(f[2]-f[0])*p,f[1]],[f[0]+(f[2]-f[0])*q,f[1]],[f[0]+(f[2]-f[0])*q,f[3]],[f[0]+(f[2]-f[0])*p,f[3]]])
  b.quad(S,...row(deck-.75,-.1,deck-.45,.35),[1,0,0]);b.quad(S,...row(deck-.45,.35,deck-.2,.4),[1,0,0]);pr(lo,row(deck-.2,.4,deck+.2,.22));pr(bench,row(deck+.2,.22,deck+1.75,.5));b.pipe(tile(floor(i/n*40)),[[x0,deck+1.8,z0+.34],[x1,deck+1.8,z1+.34]],.26,low?4:7);b.quad(paint('render',0xf0e8d4),[x1,deck,z1-.5],[x0,deck,z0-.5],[x0,deck+1.8,z0+.14],[x1,deck+1.8,z1+.14]);b.quad(paint('concrete',0xd9c7a2),[x0,deck,z0+.2],[x1,deck,z1+.2],[x1,deck,-83],[x0,deck,-83],[1,0,0]);b.quad(paint('concrete',0x8a7a60),[x1,deck-.75,z1-.1],[x0,deck-.75,z0-.1],[x0,deck-.75,-79],[x1,deck-.75,-79],[1,0,0])}
 // Leaning pillars carry it, a second row stands in the shade behind them.
 for(let i=0;i<24;i++){const x=-X+1.6+i*(2*X-3.2)/23,z=lip(x)-.6;if(gap(x))continue;b.pipe(R,[[x-.5*sin(i*2),0,z+1.0],[x,2.4,z+.4],[x,deck-1.1,z]],.44,low?6:10,.36);b.turn(S,x,z,[[.4,deck-1.35],[.95,deck-.76]],low?6:10);b.turn(S,x-.5*sin(i*2),z+1.0,[[.55,-.05],[.5,.25],[.36,.4]],low?6:10);if(!low)b.pipe(R,[[x+1.8,0,z-3.6],[x+1.8,deck-.7,z-3.6]],.34,7)}
 for(const [a,c] of [[-X,GATE-5.9],[GATE+5.9,X]])b.slab(R,(a+c)/2,2.1,-79,c-a,4.6,.6,'kb',[1,0,0]);for(const s of [-1,1])b.slab(R,s*X,2.1,-77,.7,4.6,12,'b')
 // The stair in the middle, and the serpent of tile that comes down it.
 for(let i=0;i<11;i++)b.slab(S,-6,(i+.5)*deck/11,-66.4-i*.62-3,10.4,deck/11,.66+6,'kb');for(const s of [-1,1]){for(let i=0;i<8;i++){const y=deck*(i+.5)/8+.55,z=-66.3-i*.85;b.pipe(tile(i+(s>0?3:0)),[[-6+s*5.4,y,z],[-6+s*5.4,y+.41,z-.85]],.5,low?5:9,.5,true)}b.slab(R,-6+s*5.4,2,-71,.9,4,6,'b')}
 {const n=low?24:64,c=(t:number):P3=>[-6+1.35*sin(t*9)*(1-.4*t),.62+deck*t*.98+(t<.12?(.12-t)*9:0),-65.2-7.3*t],A=[0x1f5f8f,0x2f9a8c,0xe3bd3f,0x55a862,0xe59038].map(v=>paint('steel',v));for(let i=0;i<n;i++){const t=i/n,q=(i+1)/n,g=.46*(1-.75*t);b.pipe(A[(i*3+floor(i/5))%5],[c(t),c((t+q)/2),c(q)],g,low?6:10,g*.985)}const h=c(0);ball(b,A[2],h[0],h[1]+.1,h[2]+.35,.62,low?8:12);for(const s of [-1,1]){ball(b,paint('steel',0xf7f2e4),h[0]+s*.3,h[1]+.45,h[2]+.72,.16,6);ball(b,iron(),h[0]+s*.3,h[1]+.47,h[2]+.85,.09,5)}}
 for(let i=0,q=low?36:170;i<q;i++){const x=(r()-.5)*2*(X-1);if(abs(x-GATE)<6.4)continue;k.person(x,deck,lip(x)-1.1-(r()<.6?.2:7*r()),false)}
 // The parade: every nation once, from corner to corner.
 const list:Pennant[]=Array.from({length:24},(_,i)=>({p:[-55+i*110/23,deck-.1,-82.2] as P3,h:14.5,w:5.7,n:i*5+3})).filter(q=>abs(q.p[0]-GATE)>7);for(const q of list){pole(b,{...q,h:q.h},low);b.turn(S,q.p[0],q.p[2],[[.5,deck],[.5,deck+.5],[.2,deck+.8]],low?6:10)}
 for(const s of [-1,1])for(const [x,z] of [[s*51,-66],[s*51,64]] as [number,number][]){const q:Pennant={p:[x,0,z],h:12,w:4.6,n:9+s*3+(z>0?5:0)};list.push(q);pole(b,q,low)}
 const mast=group(root);pennants(mast,list,low,4)
}
// The open arch: the same brick as over the stands, but nobody sits in it. Behind it the street goes on
// with its day: planes in two rows, a kiosk, the tram that waits for the light, people who look in.
function gate(k:Work,root:T.Object3D,low:boolean){
 const {b,r}=k,B=brick(),V=pale(),S=stone(),R=rubble(),N=low?12:26,z1=-72.4,z0=-74.6,H=9.6,W=4.8,A=(j:number,o=0):[number,number]=>{const t=-PI/2+PI*j/N;return [GATE+(W+o)*sin(t),(H+o)*cos(t)**2]},top=(x:number)=>12.1-1.5*cos(2*PI*(x-GATE)/13)
 for(let j=0;j<N;j++){const [x0,y0]=A(j),[x3,y3]=A(j+1),[a0,h0]=A(j,.55),[a1,h1]=A(j+1,.55);b.quad(B,[x0,y0,z1],[x3,y3,z1],[x3,top(x3),z1],[x0,top(x0),z1],[1,0,0]);b.quad(B,[x3,y3,z0],[x0,y0,z0],[x0,top(x0),z0],[x3,top(x3),z0],[1,0,0]);b.quad(V,[x0,y0,z0],[x3,y3,z0],[x3,y3,z1],[x0,y0,z1],[0,0,1]);if(y0+y3>1.2){const t=tile(round(9*abs(j-N/2)/N)+j%2*3);b.quad(t,[x0,y0,z1+.1],[x3,y3,z1+.1],[a1,h1,z1+.1],[a0,h0,z1+.1]);b.quad(t,[a0,h0,z1+.1],[a1,h1,z1+.1],[a1,h1,z1],[a0,h0,z1])}}
 for(const s of [-1,1]){const x=GATE+s*5.6;b.slab(B,x,5.6,(z0+z1)/2,1.6,11.2,z1-z0,'b');b.slab(R,x,.8,(z0+z1)/2,2.0,1.6,z1-z0+.5,'b');b.slab(S,x,1.7,(z0+z1)/2,2.2,.2,z1-z0+.6);b.slab(R,GATE+s*6.15,2.4,-78.7,.5,4.9,8.6,'b');b.turn(S,x,(z0+z1)/2,[[.7,11.2],[.7,11.7],[.45,12]],low?6:10);b.turn(tile(s+4),x,(z0+z1)/2,[[.45,12],[.85,12.7],[.6,13.4],[.2,13.8]],low?6:12);b.turn(tile(s+7),x,(z0+z1)/2,[[.2,13.8],[.34,14.1],[.05,14.8]],6)}
 for(let j=0,Q=low?12:34;j<Q;j++){const x0=GATE-4.8+9.6*j/Q,x1=x0+9.6/Q;b.pipe(tile(floor(j/2.3)),[[x0,top(x0)+.1,(z0+z1)/2],[x1,top(x1)+.1,(z0+z1)/2]],.5,low?5:9);b.bar(V,[x0,top(x0)-.8,z1+.06],[x1,top(x1)-.8,z1+.06],.12,.14,false)}
 // Iron leaves, folded back against the piers.
 for(const s of [-1,1]){const x=GATE+s*4.35;for(let j=0;j<(low?4:11);j++)b.pipe(iron(),[[x,.15,-75.2-.36*j*(low?2.6:1)],[x,4.2+1.0*sin(j*.3),-75.2-.36*j*(low?2.6:1)]],.045,4);for(const y of [.4,2.2,4.1])b.bar(iron(),[x,y,-75],[x,y,-79],.08,.08)}
 const g=group(root),e=new Body(),P0=paint('concrete',0xb3a488),K=paint('stone',0xcfc0a2),D=paint('glass',0x27323a);e.slab(P0,GATE,-.02,-132,15,.12,122,'b',[0,0,1]);for(const s of [-1,1]){e.slab(paint('concrete',0xc6b698),GATE+s*8.7,.1,-134,5,.22,112,'b',[0,0,1]);e.slab(K,GATE+s*6.2,.12,-134,.3,.26,112,'b');e.bar(paint('steel',0x6d7274),[GATE+1.2+s*.72,.05,-84],[GATE+1.2+s*.72,.05,-190],.10,.04)}
 // Planes: bark in patches of grey and yellow, crowns that meet over the rails.
 const L=[0x6d7f3c,0x5c7034,0x83904a,0x4c5f2c].map(c=>paint('render',c)),bark=paint('render',0xa89c80);for(let i=0;i<7;i++)for(const s of [-1,1]){const x=GATE+s*(7.1+.5*sin(i*3)),z=-87-i*11.5-2*s,h=7.4+1.6*spread(i*2+s);e.pipe(bark,[[x,0,z],[x-.2*s,h*.5,z+.2],[x-.8*s,h,z]],.30,low?5:8,.17);for(let q=0;q<(low?4:17);q++){const u=spread(i*31+q+s*7),v=spread(i*17+q*3+s),w=spread(q*5+i),t=.62+.5*v;e.hue=[t,t,t*.95];ball(e,L[q%4],x-s*1.1+4.6*(u-.5),h+.2+3.4*v-.6*abs(u-.5),z+5.4*(w-.5),(low?2.0:1.05)+.5*w,low?5:7);e.hue=undefined}}
 // Kiosk with papers and flowers, a round roof of zinc on it.
 {const x=GATE-3.9,z=-93,G=paint('steel',0x2f5a48);e.turn(G,x,z,[[1.35,.1],[1.35,.9],[1.28,.95],[1.28,2.7]],8);e.turn(D,x,z,[[1.31,1.1],[1.31,2.3]],8);e.turn(paint('sheet',0x7f8c86),x,z,[[2.1,2.6],[1.9,2.85],[1.0,3.3],[.55,3.9],[.3,4.0],[.1,4.7]],low?8:14);for(let i=0;i<(low?3:9);i++){const a=.2+i*.32;ball(e,paint('render',[0xc8433a,0xe0b23a,0xd9799a,0xf0e8d8][i%4]),x+1.75*cos(a),.62+.2*(i%2),z+1.75*sin(a),.26,5)}e.slab(paint('canvas',0xc9572f),x+1.2,2.35,z+1.1,1.6,.05,1.2)}
 // The tram: cream over red, a lit sign, seven windows.
 {const x=GATE+1.2,z=-108,C=paint('steel',0xb5382c),Q=paint('steel',0xefe6cf);e.slab(C,x,1.15,z,2.35,1.3,12.5);e.slab(Q,x,2.95,z,2.35,.5,12.5);e.slab(D,x,2.25,z,2.26,.95,12.3);e.slab(Q,x,3.3,z,2.0,.24,11.6);for(let i=0;i<8;i++)for(const s of [-1,1])e.slab(Q,x+s*1.15,2.25,z-6+i*1.71,.08,.95,.12);for(const u of [-1.05,0,1.05])e.slab(Q,x+u,2.25,z+6.2,.10,.95,.08);e.slab(paint('glass',0xffd98c),x,2.98,z+6.28,1.3,.28,.05);for(const s of [-.75,.75])ball(e,paint('glass',0xfff0c8),x+s,1.0,z+6.3,.16,6);e.slab(iron(),x,.35,z,2,.4,10);e.pipe(iron(),[[x,3.4,z],[x,4.6,z-1.6],[x,5.5,z-.6]],.05,4);e.bar(iron(),[x,5.55,-84],[x,5.55,-180],.04,.04)}
 e.into(g);settle(g,{cast:false});g.name='Street behind the arch'
 for(let i=0,q=low?10:44;i<q;i++){const s=r()<.5?-1:1;k.person(GATE+s*(5+4*r()),.2,-80-46*r(),false,(r()-.5)*6)}for(let i=0;i<(low?3:9);i++)k.person(GATE-3.6+.9*i+.3*r(),.02,-77-1.6*r(),false,(r()-.5)*.6)
}
// A pavilion under a cap of scales, one tall, one small. Its walls are rubble
// below and brick above, with windows that lean together like hands.
function pavilion(b:Body,x:number,z:number,s:number,h:number,low:boolean,turn:number){
 const n=low?14:28,B=brick(),S=stone(),R=5.6*s,y1=h*.52,y2=h*.6;b.turn(rubble(),x,z,[[R*1.16,-.5],[R*1.08,h*.12],[R,h*.2]],n);b.turn(B,x,z,[[R,h*.2],[R*.94,y1]],n);b.turn(S,x,z,[[R*.96,y1-.2],[R*1.12,y1+.4*s],[R*1.24,y1+1.2*s],[R*1.24,y1+1.6*s],[R*1.02,y1+1.7*s]],n)
 for(let i=0;i<8;i++){const a=turn+i*PI/4,f=new Face(b,x+R*.955*sin(a),0,z+R*.955*cos(a),a),W=1.25*s,v0=h*.2,H=(y1-v0)*.74,q=low?6:12;for(let j=0;j<q;j++){const p=(t:number,k:number,o:number)=>{const g=-PI/2+PI*t;return f.at(W*k*sin(g),v0+.6*s+H*k*cos(g)**2,o)};b.tri(glass(),f.at(0,v0+.6*s,.12),p((j+1)/q,1,.12),p(j/q,1,.12));b.quad(tile(i+j),p(j/q,1,.24),p((j+1)/q,1,.24),p((j+1)/q,1.24,.24),p(j/q,1.24,.24));b.quad(S,p(j/q,1.24,.24),p((j+1)/q,1.24,.24),p((j+1)/q,1.24,-.1),p(j/q,1.24,-.1))}b.bar(iron(),f.at(0,v0+.6*s,.18),f.at(0,v0+.6*s+H,.18),.1*s,.06);f.box(S,-W*1.4,W*1.4,v0+.2*s,v0+.6*s,-.2,.45,'k')}
 // The cap swells before it closes. Every scale is a glazed tile that overlaps the next.
 const rows=low?7:15,m=low?14:26,rad=(t:number)=>R*(1.08+.24*sin(PI*min(1,t*1.5)))*(1-t**2.4)+.5*s*t,top=h*.92,Y=(t:number)=>y1+1.6*s+(top-y1-1.6*s)*t;for(let j=0;j<rows;j++)for(let i=0;i<m;i++){const t=j/rows,q=(j+1.35)/rows,o=(j%2)*.5,a=2*PI*(i+o)/m,c=2*PI*(i+o+1)/m,g=min(1,q),p=(e:number,t:number,w:number):P3=>[x+(rad(t)+w)*sin(e),Y(t),z+(rad(t)+w)*cos(e)],mid=(a+c)/2,M=tile(floor(j*7/rows+1.2*sin(i*1.7+j)));b.quad(M,p(a,t+.35/rows,.16*s),p(mid,t,.24*s),p(mid,g,.02),p(a,g,.02));b.quad(M,p(mid,t,.24*s),p(c,t+.35/rows,.16*s),p(c,g,.02),p(mid,g,.02))}
 b.turn(cream(),x,z,[[1.25*s,top-.6*s],[1.05*s,top+.4*s],[.8*s,top+2.6*s],[1.05*s,top+3.0*s],[1.05*s,top+3.3*s]],low?8:14);b.turn(tile(6),x,z,[[1.05*s,top+3.3*s],[.8*s,top+4.4*s],[.1*s,top+6.2*s]],low?8:14);b.pipe(iron(),[[x,top+6*s,z],[x,top+9*s,z]],.09*s,5);ball(b,paint('zinc',0xd6a743),x,top+7*s,z,.4*s,8)
 // A sun of gilded iron on the point.
 for(let i=0;i<10;i++){const a=2*PI*i/10,q=top+9.6*s,g=paint('zinc',0xd6a743);b.bar(g,[x+.5*s*cos(a),q+.5*s*sin(a),z],[x+(i%2?1:1.35)*s*cos(a),q+(i%2?1:1.35)*s*sin(a),z],.12*s,.14*s)}ball(b,paint('zinc',0xd6a743),x,top+9.6*s,z,.62*s,8)
}

// ---------------------------------------------------------------- the grid of the city
// Houses of the new town. Each builder wanted to outdo his neighbour.
function house(b:Body,x:number,z:number,yaw:number,w:number,floors:number,i:number,low:boolean){
 const f=new Face(b,x,.2,z,yaw),W=paint('render',[0xe6bd86,0xc97f62,0x9aac84,0xefdcb6,0xa9bcc4,0xd99a5c][i%6]),S=paint('stone',[0xe9dcc0,0xf4ead4,0xe0cfa8][i%3]),g=4.8,s=3.7,H=g+floors*s,D=14,h=w/2,sh=paint('timber',[0x3f6b57,0x5a3d2c,0x31597a][i%3]),n=round(w/4.4),I=iron()
 f.box(W,-h,h,0,H,-D,0,'b');arches(f.turned(0,0,.5,0),S,{u0:-h,u1:h,n,v0:0,v1:g,w:w/n*.66,spring:2.5,rise:1.1,deep:.45,glass:glass(),low});f.box(S,-h-.15,h+.15,g-.1,g+.35,0,.75,'k')
 for(let j=0;j<floors;j++)for(let a=0;a<n;a++){const u=-h+(a+.5)*w/n,v=g+j*s+.45,bulge=i%3===1&&abs(a-(n-1)/2)<=.6&&j<3;if(bulge)continue;sash(f,u,v,1.35,2.5,0,S,glass(),low,2,3,.2);if(!low)for(const q of [-1,1])f.box(sh,u+q*1.05-.3,u+q*1.05+.3,v,v+2.5,.02,.1,'k');f.box(S,u-1.35,u+1.35,v-.35,v-.15,0,.95,'k');if(!low){f.box(I,u-1.3,u+1.3,v+.78,v+.86,.86,.93,'');for(let q=0;q<9;q++)f.box(I,u-1.28+q*.32-.02,u-1.28+q*.32+.02,v-.15,v+.8,.88,.92,'tb')}}
 // A bay of stone and coloured glass that hangs over the street.
 if(i%3===1){const q=low?6:12,p=(a:number,v:number,o=1):P3=>f.at(2.6*o*sin(a),v,.1+1.5*o*cos(a));for(let e=0;e<q;e++){const a=-PI/2+PI*e/q,c=-PI/2+PI*(e+1)/q;b.quad(S,p(a,g+.2),p(c,g+.2),p(c,g+3*s),p(a,g+3*s));for(let j=0;j<3;j++)b.quad(e%4===3?tile(e+j):glass(),p(a,g+j*s+1.1,1.02),p(c,g+j*s+1.1,1.02),p(c,g+j*s+3.1,1.02),p(a,g+j*s+3.1,1.02))}b.turn(tile(i),...((p:P3)=>[p[0],p[2]] as [number,number])(f.at(0,0,.1)),[[2.8,g+3*s+.2],[2.4,g+3*s+1],[.2,g+3*s+2.6]],low?8:14)}
 f.box(S,-h-.4,h+.4,H-.2,H+.4,-D,.7,'')
 if(i%4===0)for(let e=0;e<6;e++){const q=h*(1-e/6);f.box(W,-q,q,H+.4+e*1.0,H+1.4+e*1.0,-.8,.1,'b');for(const t of [-1,1])f.box(tile(e+i),t*q-.45,t*q+.45,H+1.4+e,H+1.65+e,-.9,.25)}
 else if(i%4===1){const q=low?10:24,y=(u:number)=>H+2.6+1.5*sin(u*.55+i)+.6*sin(u*1.3);for(let e=0;e<q;e++){const u=-h+w*e/q,v=-h+w*(e+1)/q;b.quad(W,f.at(u,H+.4,.1),f.at(v,H+.4,.1),f.at(v,y(v),.1),f.at(u,y(u),.1));b.quad(W,f.at(v,H+.4,-.8),f.at(u,H+.4,-.8),f.at(u,y(u),-.8),f.at(v,y(v),-.8));b.pipe(tile(e+3),[f.at(u,y(u)+.1,-.35),f.at(v,y(v)+.1,-.35)],.55,low?5:7)}for(const u of [-.5,0,.45]){const p=f.at(u*w,0,-5);b.turn(cream(),p[0],p[2],[[.7,H],[.55,H+3.6],[.85,H+4.2],[.6,H+5],[.1,H+5.9]],low?6:10)}}
 else if(i%4===2){parapet(f,S,-h,h,H+.4,.2,1.3,low,4);const p=f.at(h-2.6,0,-2.4);b.turn(W,p[0],p[2],[[2.6,H],[2.6,H+4.6]],low?8:14);b.turn(S,p[0],p[2],[[2.9,H+4.6],[2.9,H+5]],low?8:14);b.turn(tile(2),p[0],p[2],[[2.8,H+5],[2.2,H+7],[.7,H+10.5],[.1,H+13]],low?8:14)}
 else{const q=low?8:16;for(let e=0;e<q;e++){const a=PI*e/q,c=PI*(e+1)/q,p=(t:number,o:number)=>f.at(-h*.62*cos(t),H+.4+3.6*sin(t),o);b.tri(W,f.at(0,H+.4,.1),p(c,.1),p(a,.1));b.quad(tile(5),p(c,.3),p(a,.3),p(a,-.7),p(c,-.7))}parapet(f,S,-h,h,H+.4,.2,1.1,low,3.4)}
}
// ---------------------------------------------------------------- hill, church, needle
const top:[number,number]=cam(1.5,600),mast:[number,number]=cam(9.4,640)
const heights=(x:number,z:number)=>{const g=(cx:number,cz:number,rx:number,rz:number,h:number,p=2)=>h*exp(-pow(hypot((x-cx)/rx,(z-cz)/rz),p)),pow=(a:number,b:number)=>a**b,n=ripple(x*.009+2,z*.009),q=ripple(x*.032,z*.032);return max(g(top[0],top[1],150,120,128,1.6),g(mast[0],mast[1]-10,140,120,104,1.8),g(-420,-560,260,150,104),g(-250,-600,190,140,88),g(300,-760,210,140,74))*(.8+.32*n)+13*(q-.5)-7}
function church(root:T.Object3D,low:boolean){
 const b=new Body(),[x,z]=top,y=heights(x,z)-9,W=paint('stone',0xe9dcc2),D=paint('stone',0xc9b48e),f=new Face(b,x,y,z,.12);f.box(D,-19,19,0,11,-19,19,'b');f.box(D,-20,20,11,12,-20,20);arches(f.turned(0,0,19.2,0),D,{u0:-18,u1:18,n:5,v0:0,v1:11,w:4.4,spring:5.5,deep:1,glass:glass(),low});f.box(W,-11,11,12,30,-11,11,'b');for(let s=0;s<4;s++){const g=f.turned(0,0,0,s*PI/2);b.tri(W,g.at(-8,30,11.05),g.at(8,30,11.05),g.at(0,41,11.05));g.box(glass(),-3,3,15,27,11,11.2,'k');for(const e of [-1,1])b.bar(D,g.at(e*8.5,29.6,11.2),g.at(0,41.6,11.2),1,1.2)}
 for(const [u,o,r,h] of [[-13,13,2.9,40],[13,13,2.9,40],[-13,-13,2.9,40],[13,-13,2.9,40],[0,0,5.4,60]]){const p=f.at(u,0,o),Y=(v:number)=>y+v;b.turn(W,p[0],p[2],[[r,Y(12)],[r*.92,Y(h*.66)],[r*1.12,Y(h*.68)],[r*.86,Y(h*.7)],[r*.6,Y(h*.88)],[.3,Y(h)]],8);for(let i=0;i<8;i++){const a=i*PI/4;b.bar(D,[p[0]+r*sin(a),Y(12),p[2]+r*cos(a)],[p[0]+r*.92*sin(a),Y(h*.66),p[2]+r*.92*cos(a)],.6,.6,false)}b.bar(D,[p[0],Y(h-1),p[2]],[p[0],Y(h+5),p[2]],.5,.5);b.slab(D,p[0],Y(h+3.4),p[2],2.6,.5,.5)}
 // The needle: a thin concrete shaft, a stack of decks held by three fins and stays.
 const [X,Z]=mast,g=heights(X,Z)-4,C=paint('concrete',0xc3c8c9);b.turn(C,X,Z,[[2.2,g],[2.2,g+62],[.9,g+62],[.6,g+96]],8);for(let i=0;i<8;i++)b.turn(i%2?paint('steel',0xdfe3e2):paint('glass',0x7d949d),X,Z,[[2.3,g+26+i*4],[8.4-abs(i-4)*.5,g+26.4+i*4],[8.4-abs(i-4)*.5,g+28.4+i*4],[2.3,g+28.8+i*4]],3);for(let i=0;i<3;i++){const a=i*2.094+.6;b.bar(paint('steel',0xaab3b4),[X+7*sin(a),g+29,Z+7*cos(a)],[X+42*sin(a),g-14,Z+42*cos(a)],.5,.5);b.bar(paint('steel',0xaab3b4),[X+7*sin(a),g+58,Z+7*cos(a)],[X+42*sin(a),g-14,Z+42*cos(a)],.4,.4)}
 const e=group(root);b.into(e);settle(e,{cast:false});aired(e,1.7,1.4);e.name='Church on the hill'
}
// Eighteen towers were drawn, some are still being built. Ours are thirteen:
// tall loaves of stone with slits, coloured heads, a crane that has become part of it.
function basilica(root:T.Object3D,low:boolean){
 const b=new Body(),[x,z]=cam(21,400),S=paint('stone',0xc9b08a),D=paint('stone',0xa88f6c),G=paint('render',0x5d5140),n=low?8:14,f=new Face(b,x,0,z,-.34)
 const spire=(u:number,o:number,r:number,h:number,c:number)=>{const p=f.at(u,0,o),m=low?8:18,R=(t:number)=>r*(1-t**2.3)**.78+.35;for(let j=0;j<m;j++){const t=j/m,q=(j+1)/m;b.turn(j%2||t<.25?S:D,p[0],p[2],[[R(t),h*t],[R(q),h*q]],n)}for(let i=0;i<n;i++)for(let j=0;j<(low?2:5);j++){const a=2*PI*(i+.5)/n,t=.34+j*.1,q=t+.07;b.bar(G,[p[0]+(R(t)+.05)*sin(a),h*t,p[2]+(R(t)+.05)*cos(a)],[p[0]+(R(q)+.05)*sin(a),h*q,p[2]+(R(q)+.05)*cos(a)],r*.2,r*.12)}b.turn(paint('steel',c),p[0],p[2],[[.5,h-1],[1.3,h+2],[.7,h+4],[1.5,h+6],[.1,h+9]],6)}
 for(const [u,h] of [[-13,84],[-4.6,96],[4.6,96],[13,84]])spire(u,14,4.1,h,0xe3bd3f);for(const [u,h] of [[-15,72],[-6,80],[6,80],[15,72]])spire(u,-34,4,h,0xd4573a);spire(0,-10,8.4,142,0xf4efe0);for(const [u,o] of [[-9,-1],[9,-1],[-9,-19],[9,-19]])spire(u,o,5,112,0x2a86a0)
 // Between them the porch with its steep gables, and the nave.
 f.box(S,-16,16,0,40,-40,10,'b');for(const s of [-1,0,1]){b.tri(S,f.at(s*11-6,24,19),f.at(s*11+6,24,19),f.at(s*11,s?46:60,19));f.box(S,s*11-6,s*11+6,0,24,10,19,'b');f.box(G,s*11-3,s*11+3,0,20,19,19.2,'k');b.quad(D,f.at(s*11+6,24,19),f.at(s*11+6,24,8),f.at(s*11,s?46:60,8),f.at(s*11,s?46:60,19));b.quad(D,f.at(s*11-6,24,8),f.at(s*11-6,24,19),f.at(s*11,s?46:60,19),f.at(s*11,s?46:60,8))}
 {const p=f.at(26,0,-14),I=paint('steel',0xa9a48c);b.bar(I,p,[p[0],150,p[2]],1,1);b.bar(I,[p[0]-34,148,p[2]],[p[0]+13,148,p[2]],.8,1.1);b.bar(I,[p[0],158,p[2]],[p[0]-30,149,p[2]],.3,.3);b.bar(I,[p[0],150,p[2]],[p[0],158,p[2]],.8,.8)}
 const e=group(root);b.into(e);settle(e,{cast:false});aired(e,1.9,1.9);e.name='Basilica in the haze'
}
function city():Tier[]{
 const l:Tier[]=[],r=dice(77);for(let i=0;i<150;i++){const a=11+50*r(),d=230+430*r(),[x,z]=cam(a,d);if(abs(a-21)<4&&d<430)continue;const h=15+9*r()+(d-230)*.02,w=8+7*r();l.push({p:plan(x,z,w,w*(.7+.5*r()),4,.35+.05*r()),b:-2,h,glass:0x5d6c70,wall:[0xead9ba,0xd9b48c,0xe3c7a0,0xc79878,0xf0e6d0][floor(r()*5)],way:3,storey:3.4,bay:2.6});if(i%3===0)l.push({p:plan(x,z,w*.5,w*.4,4,.35),b:h,h:h+3.5,glass:0x5d6c70,wall:0xc98a66,way:4})}
 // Two slabs at the harbour and a round one that glows like a gas flame: the far end of the diagonal street.
 for(const [a,d,w,h,g] of [[27.4,900,15,150,0x7f98a3],[29,900,15,152,0x93a4a8]])l.push({p:plan(...cam(a,d),w,w,4,.3),b:-2,h,glass:g,wall:0xc9d2d4,way:1});{const [x,z]=cam(15.6,820);for(let j=0;j<7;j++){const R=(t:number)=>19*sqrt(max(.02,1-max(0,(t-.25)/.78)**2.6)),t=j/7,q=(j+1)/7;l.push({p:plan(x,z,R(t),R(t),14),q:plan(x,z,R(q),R(q),14),b:142*t,h:142*q,glass:[0x3a6f9c,0x3f86a8,0x6a8fae,0x8a6f8c,0xb0615c,0xb0615c,0x7f86a0][j],wall:0xb9a8a4,way:2,round:true})}}
 return l
}
// Behind the gate: the palace of the great exhibition on its hill, one large
// dome between small ones, water falling down the steps before it.
function palace(root:T.Object3D,low:boolean){
 const b=new Body(),f=new Face(b,4,17,214,PI+.06),W=paint('stone',0xe2cfa6),S=paint('stone',0xf1e4c6),R=paint('sheet',0x9a7f58),G=glass();f.box(W,-54,54,-20,15,-26,0,'b');f.box(S,-55,55,14.4,15.6,-27,1);parapet(f,S,-54,54,15.6,.3,1.6,low,6);arches(f.turned(0,0,.1,0),W,{u0:-52,u1:-14,n:8,v0:0,v1:13.6,w:2.9,spring:7,deep:.8,glass:G,trim:S,low});arches(f.turned(0,0,.1,0),W,{u0:14,u1:52,n:8,v0:0,v1:13.6,w:2.9,spring:7,deep:.8,glass:G,trim:S,low})
 const dome=(u:number,o:number,r:number,v:number,h:number)=>{const p=f.at(u,0,o),n=low?12:24,y=f.y+v;b.turn(W,p[0],p[2],[[r,y],[r,y+h]],n);b.turn(S,p[0],p[2],[[r*1.1,y+h],[r*1.1,y+h+1]],n);for(let i=0;i<(low?6:12);i++){const a=2*PI*i/(low?6:12);b.bar(S,[p[0]+r*1.03*sin(a),y,p[2]+r*1.03*cos(a)],[p[0]+r*1.03*sin(a),y+h,p[2]+r*1.03*cos(a)],.7,.7,false)}b.turn(R,p[0],p[2],Array.from({length:9},(_,i)=>[r*1.02*cos(PI/2*i/8.6),y+h+1+r*1.15*sin(PI/2*i/8.6)]),n);b.turn(S,p[0],p[2],[[r*.2,y+h+r*1.1],[r*.2,y+h+r*1.45],[.1,y+h+r*1.85]],8)}
 f.box(W,-13,13,-20,20,-22,3,'b');f.box(S,-14,14,19.4,20.6,-23,4);arches(f.turned(0,0,3.1,0),W,{u0:-12,u1:12,n:3,v0:0,v1:19,w:5,spring:9,deep:1,glass:G,trim:S,low});for(const u of [-12.4,-4.2,4.2,12.4]){const p=f.at(u,0,4.4);column(b,S,p[0],p[1],p[2],18,.8,low)}dome(0,-11,10.5,20,8);for(const s of [-1,1]){dome(s*24,-9,4.6,15,4);f.box(W,s*48-4.5,s*48+4.5,-20,31,-16,-7,'b');f.box(S,s*48-5.2,s*48+5.2,30,31.4,-16.7,-6.3);dome(s*48,-11.5,3.9,31,2.5);f.box(G,s*48-1.6,s*48+1.6,20,28,-7,-6.8,'k')}
 // Terraces with cascades come down towards the street.
 for(let j=0;j<4;j++){const o=6+j*9,v=-3-j*4;f.box(paint('stone',0xcbb68d),-40+j*3,40-j*3,v-6,v,2,o+9,'kb');parapet(f,S,-40+j*3,-7,v,o+8.6,1.1,low,5);parapet(f,S,7,40-j*3,v,o+8.6,1.1,low,5);f.box(paint('glass',0xc7dde0),-5,5,v-4,v-.1,o+9,o+9.3,'k')}
 far(root,b,'Palace of the exhibition',1.2,1.1);hills(root,{name:'Hill by the harbour',dry:true,h:62,z:420,k:4,murk:1.9,low,wave:4.2,seed:83,cloth:['#66753f','#7b8448','#586a38','#8d8a55']})
}
function build(m:Making){
 const {k,end}=begin(m,()=>1,3111),low=m.low,land=group(m.sc);land.name='Barcelona';terrace(k,land,low);gate(k,land,low)
 const p=new Body();pavilion(p,-54,-88,1.35,31,low,.3);pavilion(p,57,-80,.95,20,low,-.2);const g=group(land);p.into(g);settle(g);g.name='Pavilions of tile'
 const h=new Body();[[-34,-112,.1,19,5],[-15,-116,.04,18,5],[3.5,-117,0,17,4],[10.4,-131,PI/2,24,5],[37.6,-128,-PI/2,26,5],[10.4,-158,PI/2,26,5],[37.6,-157,-PI/2,26,4],[24,-196,0,30,5],[45.5,-114,-.12,13,5],[60,-108,-.24,19,4]].forEach(([x,z,a,w,n],i)=>house(h,x,z,a,w,n,i,low));const e=group(land);h.into(e);settle(e);e.name='Houses of the new town'
 vista(land,'barcelona',{name:'Wooded hill',low,sun:[128,36],murk:2.1,k:1.9,mist:1.2,damp:40});church(land,low);basilica(land,low);towers(land,city(),{murk:2.4,k:2.2,name:'City to the sea'});palace(land,low)
 const root=end();root.name='Winding bench';return root
}
const spread=(i:number)=>{const s=sin(i*127.1+3)*43758.5453;return s-floor(s)}
const tree=(kind:'palm'|'pine'|'cypress',x:number,z:number,h:number,i:number)=>({kind,x,z,h,w:h*(kind==='palm'?.34:kind==='pine'?.66:.2),yaw:i*2.3,tint:.86+.24*spread(i)})
export const barcelona:Setting={
 roofs:{1:{build:stand,way:'brick',open:shade,full:.9},3:{build:stand,way:'brick',open:shade,full:.9}},build,
 fair:{open:[false,false,true,false],clear:[70,34,30,34],halls:2,shops:2,lorries:5,cars:16,rows:[],cameras:[[51.8,68.5,0]]},
 land:{keep:(x,z,h)=>!(z<-60&&z>-150&&abs(x)<100)&&!(h&&z<-60&&x>-300)&&!(h>16&&z<62&&x<-80)&&!(h>16&&x>70)&&!(z>140&&z<260&&abs(x)<76)&&!(h>0&&z>90&&z<330&&abs(x)<150),mark:()=>undefined,
  plants:[...[-42,-25,-5,12,30,50].map((x,i)=>tree('palm',x,-98+2*spread(i),13+4*spread(i+3),i)),...[[-70,-80],[-76,-98],[74,-92],[82,-74],[-68,-120],[88,-112]].map(([x,z],i)=>tree('pine',x,z,15+4*spread(i+9),i+10)),...[-44,-36,36,44].map((x,i)=>tree('cypress',x,176,15,i+20))]}
}
