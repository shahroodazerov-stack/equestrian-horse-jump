// Mexico City, at the foot of the castle hill. Folded concrete umbrellas stand
// over both long sides, each on one foot. Ahead: a windowless tower clad in a
// mosaic of stone, the great flag, the castle in its wood, towers of glass
// along the avenue, and in the thin air two volcanoes under snow.
import * as T from 'three'
import {canvasTexture,group} from '../mesh'
import type {Making} from '../tribunes'
import {lamp} from '../bulbs'
import {parish} from './behind'
import {Body,type P3} from './body'
import {Face,limb,membrane,plan,towers,type Tier} from './joinery'
import {P,begin,type Work} from './parts'
import type {Setting} from './places'
import {aired,ease,massif,ripple,wilds} from './sward'
import {paint,settle,shelter} from './surfaces'

const {sin,cos,PI,abs,exp,hypot,max,min,pow,round,floor,sqrt}=Math
const shell=()=>paint('render',0xfaf5ea),raw=()=>paint('concrete',0xdcd3c2)
const spread=(i:number)=>{const s=sin(i*91.7+4.3)*43758.5453;return s-floor(s)}
const dice=(n:number)=>()=>(n=n*16807%2147483647)/2147483647

// ---------------------------------------------------------------- umbrellas
// Four sheets of a hyperbolic paraboloid, folded where they meet, level at the
// rim. The long half reaches over the rows, the short one holds it down.
const step=14.4375,mast=-16.7,front=14.4,rear=4.4
const fold=(x:number,z:number,i:number)=>{const c=-57.75+(i+.5)*step,a=min(1,abs(x-c)/(step/2-.12)),d=z-mast,q=min(1,d>0?d/front:-d/rear);return (i%2?10.5:9.5)+3*(1-(1-a)*(1-q))+.135*d}
const shade=(half:number)=>shelter([13.6,mast+front],[1.6,-3.3],-18.6,half,(x,z)=>fold(x,z,min(7,max(0,floor((x+57.75)/step))))-.1)
const stand=(wall:number,end:number)=>(m:Making)=>{
 const half=57.75,low=m.low,{k,end:done}=begin(m,shade(half),311+m.side),{b}=k,S=shell(),R=raw(),W=paint('render',wall),Q=paint('render',end)
 for(let i=0;i<8;i++){
  const c=-half+(i+.5)*step,a=step/2-.12,z0=mast+front,z1=mast-rear,at=(x:number,z:number,o=0):P3=>[x,fold(x,z,i)+o,z],n=low?3:6
  for(const s of [-1,1])for(const [u0,u1] of [[z0,mast],[mast,z1]]){const p=(u:number,v:number,o:number):P3=>{const x=c+s*a*(s>0?u:1-u);return at(x,u0+(u1-u0)*v,o)};membrane(b,S,(u,v)=>p(u,v,.09),n,u0===z0?n+2:n);membrane(b,S,(u,v)=>p(1-u,v,0),n,u0===z0?n+2:n)}
  // A rim as thin as a hand, thicker folds that lead the load to the foot.
  for(const [p,q] of [[[c-a,z0],[c+a,z0]],[[c+a,z0],[c+a,z1]],[[c+a,z1],[c-a,z1]],[[c-a,z1],[c-a,z0]]])b.bar(R,at(p[0],p[1],.06),at(q[0],q[1],.06),.16,.3)
  for(const [x,z] of [[c,z0],[c,z1],[c-a,mast],[c+a,mast]])limb(b,S,[at(c,mast,-.22),at((c+x)/2,(mast+z)/2,-.12),at(x,z,-.02)],[[.9,.5],[.5,.34],[.2,.2]],x===c?[1,0,0]:[0,0,1])
  const y=fold(c,mast,i);limb(b,R,[[c,0,mast],[c,3.6,mast],[c,y-1.5,mast],[c,y-.12,mast]],[[1.5,1.5],[1.05,1.15],[.95,1.05],[1.8,2]],[1,0,0]);b.slab(paint('stone',0x4b4643),c,.14,mast,2.2,.28,2.2,'b')
  // Rain runs down inside the foot; a strip of light sits in each long fold.
  b.pipe(P.zinc(),[[c,.5,mast-.62],[c,.14,mast-1.2]],.11,6);for(const z of [-5.6,-9.6,-13.2]){b.slab(paint('steel',0x2f2c2a),c,fold(c,z,i)-.32,z,.2,.07,1.5);lamp(k.glass,c,fold(c,z,i)-.37,z,.13,.03,1.4)}
 }
 // The wall behind the top row: one plain of colour with deep square openings.
 const f=new Face(b,0,0,-18.5),v0=7.5,o=1.15,n=28,w=2*half/n;f.box(W,-half,half,0,v0,-.9,0,'b');f.box(W,-half,half,v0+o,v0+o+.95,-.9,0);for(let i=0;i<=n;i++){const u=-half+i*w;f.box(W,max(-half,u-(w-o)/2),min(half,u+(w-o)/2),v0,v0+o,-.9,0,'tb')}
 b.slab(P.concrete(),0,6.83,-16.95,2*half,.26,3.1,'',[1,0,0])
 for(const s of [-1,1]){const x=s*(half+.35);limb(b,Q,[[x,0,-3.1],[x,0,-18.6]],[[.7,.02],[.7,.02]],[1,0,0]);const q:P3[]=[[0,0,-3.1],[0,2.3,-3.1],[0,8.2,-15.7],[0,9.6,-15.7],[0,9.6,-19.4],[0,0,-19.4]],g=(p:P3,e:number):P3=>[x+e*.35,p[1],p[2]];for(let i=1;i<5;i++){b.tri(Q,g(q[0],1),g(q[i+1],1),g(q[i],1));b.tri(Q,g(q[0],-1),g(q[i],-1),g(q[i+1],-1));b.quad(Q,g(q[i],-1),g(q[i],1),g(q[i+1],1),g(q[i+1],-1))}b.quad(Q,g(q[0],-1),g(q[0],1),g(q[1],1),g(q[1],-1))}
 for(let i=0,c=low?16:60;i<c;i++)k.person((k.r()-.5)*2*(half-2),6.96,-16-1.5*k.r(),false)
 return done()
}

// ---------------------------------------------------------------- the mosaic
// Drawn first, then broken into stones: the sun of painted clay in the middle,
// two horses that rear towards it, maize, agave, water below, stars above.
const hues={clay:'#c9502f',ochre:'#e6a83a',sand:'#e6d5ae',jade:'#3f9a80',water:'#3a86b4',night:'#2f5688',black:'#4a1f1c',rose:'#c4606a',bone:'#f0e6cc'}
function mosaic(c:CanvasRenderingContext2D,w:number,h:number,low:boolean){
 const q=document.createElement('canvas');q.width=w;q.height=h;const x=q.getContext('2d')!,X=(v:number)=>v*w/100,Y=(v:number)=>v*h/64;x.lineJoin='round'
 x.fillStyle=hues.night;x.fillRect(0,0,w,h);x.fillStyle=hues.clay;x.fillRect(0,Y(26),w,h);x.fillStyle=hues.ochre;x.beginPath();x.moveTo(0,Y(38));for(let i=0;i<=20;i++)x.lineTo(X(i*5),Y(35+(i%2?-5:1)+(i===10?-2:0)));x.lineTo(w,h);x.lineTo(0,h);x.fill()
 // Mountains in the corners, one with its smoke.
 for(const s of [0,1]){const m=(v:number)=>X(s?100-v:v);x.fillStyle=hues.jade;x.beginPath();x.moveTo(m(0),Y(12));x.lineTo(m(8),Y(8));x.lineTo(m(24),Y(35));x.lineTo(m(0),Y(35));x.fill();x.fillStyle=hues.bone;x.beginPath();x.moveTo(m(0),Y(12));x.lineTo(m(8),Y(8));x.lineTo(m(12),Y(15));x.lineTo(m(8.6),Y(13));x.lineTo(m(5),Y(17));x.lineTo(m(0),Y(14.6));x.fill()}
 // The sun.
 const cx=X(50),cy=Y(23),R=Y(11);for(let i=0;i<24;i++){const a=i*PI/12,r=i%2?1.5:1.85;x.fillStyle=i%2?hues.clay:hues.ochre;x.beginPath();x.moveTo(cx+R*1.02*cos(a-.12),cy+R*1.02*sin(a-.12));x.quadraticCurveTo(cx+R*1.4*cos(a+.13),cy+R*1.4*sin(a+.13),cx+R*r*cos(a),cy+R*r*sin(a));x.lineTo(cx+R*1.02*cos(a+.12),cy+R*1.02*sin(a+.12));x.fill()}
 for(const [r,c] of [[1.05,hues.bone],[.94,hues.clay],[.82,hues.ochre],[.5,hues.sand],[.4,hues.jade],[.2,hues.bone]] as [number,string][]){x.fillStyle=c;x.beginPath();x.arc(cx,cy,R*r,0,7);x.fill()}for(let i=0;i<16;i++){const a=i*PI/8;x.fillStyle=i%2?hues.night:hues.rose;x.beginPath();x.arc(cx+R*.66*cos(a),cy+R*.66*sin(a),R*.075,0,7);x.fill()}
 // A rearing horse, once and again in the mirror.
 for(const s of [1,-1]){x.save();x.translate(X(50+s*27),Y(37));x.scale(s*h/64,h/64);const body=(c:string,d:number)=>{x.fillStyle=c;x.beginPath();x.moveTo(-9-d,-13-d);x.bezierCurveTo(-13,-15,-14.6,-11,-13.6,-9);x.lineTo(-10.6,-9.2);x.bezierCurveTo(-9,-7,-8.4,-4,-6,-1);x.lineTo(-12,1.4);x.lineTo(-13.4,6);x.lineTo(-11.6,6.4);x.lineTo(-10,3);x.lineTo(-3.6,2.2);x.lineTo(-8,7.4);x.lineTo(-7.4,11.6);x.lineTo(-5.7,11.4);x.lineTo(-5.6,8.2);x.lineTo(0,5);x.bezierCurveTo(3,8,5,10,6,13);x.lineTo(2.6,18);x.lineTo(3.4,23);x.lineTo(6,23);x.lineTo(5.6,18.6);x.lineTo(10,13);x.lineTo(9.6,18);x.lineTo(12,23);x.lineTo(14.6,23);x.lineTo(12.6,17.4);x.bezierCurveTo(15,11,14,5,10,2);x.bezierCurveTo(5,-1,1,-4,-1,-9);x.bezierCurveTo(-2,-13,-5,-15.4,-9-d,-13-d);x.fill()};body(s>0?hues.bone:hues.black,0)
  x.strokeStyle=s>0?hues.clay:hues.ochre;x.lineWidth=1.5;for(let i=0;i<6;i++){x.beginPath();x.moveTo(-5+i*1.1,-14+i*2.4);x.quadraticCurveTo(0+i*1.2,-15+i*2.2,2.4+i*1.4,-9+i*2.2);x.stroke()}for(let i=0;i<4;i++){x.beginPath();x.moveTo(12,4+i);x.bezierCurveTo(18,1+i,20,8+i*1.6,17,17+i);x.stroke()}
  x.lineWidth=1.1;x.strokeStyle=s>0?hues.jade:hues.rose;x.beginPath();x.moveTo(-8,-5);x.quadraticCurveTo(0,2,8,3);x.stroke();x.fillStyle=s>0?hues.black:hues.bone;x.beginPath();x.arc(-9.4,-12,.6,0,7);x.fill();x.restore()}
 // Maize and agave between them, bands of water with fish below.
 for(let i=0;i<5;i++){const u=X(38+i*6),b=Y(56);x.strokeStyle=hues.jade;x.lineWidth=X(.7);x.beginPath();x.moveTo(u,b);x.lineTo(u,Y(41));x.stroke();for(const s of [-1,1])for(const v of [45,49.5]){x.beginPath();x.moveTo(u,Y(v+3));x.quadraticCurveTo(u+s*X(1.3),Y(v-2),u+s*X(3),Y(v+1.6));x.stroke()}x.fillStyle=hues.ochre;x.beginPath();x.ellipse(u,Y(40.6),X(.9),Y(2.6),0,0,7);x.fill();x.fillStyle=hues.bone;x.beginPath();x.ellipse(u,Y(38.6),X(.5),Y(1.2),0,0,7);x.fill()}
 for(const u of [8,92])for(let i=-4;i<=4;i++){x.fillStyle=i%2?hues.jade:'#4b8f6c';x.beginPath();x.moveTo(X(u-1),Y(57));x.quadraticCurveTo(X(u+i*1.6),Y(48),X(u+i*2.2),Y(43+abs(i)*2.2));x.quadraticCurveTo(X(u+i*2.3+1),Y(50),X(u+1),Y(57));x.fill()}
 for(let j=0;j<3;j++){x.fillStyle=[hues.water,hues.night,hues.water][j];x.fillRect(0,Y(56+j*3),w,Y(3)+1);x.strokeStyle=[hues.bone,hues.jade,hues.sand][j];x.lineWidth=Y(.8);x.beginPath();for(let i=0;i<=200;i++){const u=i/2;x.lineTo(X(u),Y(57.5+j*3+.8*sin(u*1.05+j)))}x.stroke()}
 for(let i=0;i<34;i++){const u=X(3+94*spread(i)),v=Y(1.5+11*spread(i+50));if(hypot(u-cx,v-cy)<R*1.9)continue;x.fillStyle=i%3?hues.bone:hues.ochre;x.beginPath();for(let a=0;a<8;a++){const r=Y(a%2?.35:1);x.lineTo(u+r*cos(a*PI/4),v+r*sin(a*PI/4))}x.fill()}
 for(const v of [0,62.6]){for(let i=0;i<50;i++){x.fillStyle=i%2?hues.black:hues.ochre;x.fillRect(X(i*2),Y(v),X(2)+1,Y(1.4))}}
 // Every stone was picked by hand out of a river or a quarry.
 const px=x.getImageData(0,0,w,h).data,r=dice(73),s=low?7:5;c.fillStyle='#5c554b';c.fillRect(0,0,w,h);for(let j=0;j*s<h;j++)for(let i=0;i*s<w;i++){const u=min(w-1,floor((i+.5+(r()-.5)*.4)*s)),v=min(h-1,floor((j+.5+(r()-.5)*.4)*s)),o=4*(v*w+u),k=.74+.46*r();c.fillStyle=`rgb(${px[o]*k|0},${px[o+1]*k|0},${px[o+2]*k|0})`;c.fillRect(i*s+r()*.9,j*s+r()*.9,s-.6-r(),s-.6-r())}
}
const block={x:-43,z:-98,w:36,h:23,foot:5.2,deep:15}
function library(k:Work,low:boolean){
 const {b}=k,f=new Face(b,block.x,0,block.z),R=raw(),V=paint('stone',0x4a4441),h=block.w/2,{foot,deep}=block,top=foot+block.h,[pw,ph]=low?[800,512]:[1500,960],pic=k.print.face('mosaic',pw,ph,(c,w,q)=>mosaic(c,w,q,low))
 f.box(R,-h,h,foot,top,-deep,0,'f');k.print.quad(f.at(-h,foot,.02),f.at(h,foot,.02),f.at(h,top,.02),f.at(-h,top,.02),pic);for(const s of [-1,1]){const g=f.turned(s*h,0,-deep/2,s*PI/2),e=deep/2;k.print.quad(g.at(-e,foot,.02),g.at(e,foot,.02),g.at(e,top,.02),g.at(-e,top,.02),pic,s>0?[.03,.44]:[.56,.97])}
 // A frame of plain stone holds the mosaic; below, a hall of glass set back behind round pillars.
 for(const [u0,u1,v0,v1] of [[-h-.35,h+.35,foot-.8,foot],[-h-.35,h+.35,top,top+.9],[-h-.35,-h,foot,top],[h,h+.35,foot,top]])f.box(R,u0,u1,v0,v1,-deep-.35,.4);f.box(V,-h+2,h-2,0,.5,-deep+1,-.6,'b');for(let i=0;i<=8;i++){const p=f.at(-h+1.4+i*(2*h-2.8)/8,0,-1);b.turn(R,p[0],p[2],[[.46,0],[.4,foot-.8]],low?8:14)}
 for(let i=0;i<8;i++)f.turned(0,0,-3.6,0).window(k,-h+3.4+i*(2*h-2.8)/8,.5,3.6,3.7,{frame:P.dark(),bars:[3,2],sill:false})
 f.box(R,-h*.55,h*.3,top+.9,top+4.2,-deep+3,-4,'b');f.box(paint('render',0xb8482f),h*.36,h*.62,top+.9,top+6,-deep+4,-5,'b')
 // A long wall of black lava with a band of relief, steps, and a mirror of water.
 const g=new Face(b,12,0,-93);g.box(V,-36,34,0,2.6,-.7,0,'b');for(let i=0;i<(low?16:46);i++){const u=-34.6+i*1.5,z=i%2;g.box(R,u,u+.95,.8+.3*z,1.9,0,.14,'k');g.box(R,u+.25,u+.7,1.1,1.5+.3*z,.14,.24,'k')}for(let i=0;i<4;i++)b.slab(paint('stone',0x8d8478),block.x,.1+i*.16,-94.6-i*.45,40-i*1.2,.2+i*.32,.46,'b')
}

// ---------------------------------------------------------------- cut paper
// Sheets of tissue cut with a chisel, on lines from umbrella to umbrella and
// from pole to pole. One call for all of them.
function papers(root:T.Group,k:Work,low:boolean){
 const p:number[]=[],uv:number[]=[],col:number[]=[],n:number[]=[],c=new T.Color(),r=dice(17),tint=[0xe23d80,0xf2b01e,0x1f9e8a,0x6d3fa0,0xe9572b,0x2f7fc1,0xf4eee0].map(v=>c.set(v).toArray())
 const line=(a:P3,d:P3,sag:number,w:number)=>{const l=hypot(d[0]-a[0],d[2]-a[2]),m=max(2,round(l/(w*1.12))),at=(t:number):P3=>[a[0]+(d[0]-a[0])*t,a[1]+(d[1]-a[1])*t-sag*4*t*(1-t),a[2]+(d[2]-a[2])*t];k.b.pipe(paint('fibre',0x3a3630),Array.from({length:9},(_,i)=>at(i/8)),.022,3)
  const ux=(d[0]-a[0])/l,uz=(d[2]-a[2])/l;for(let i=0;i<m;i++){const q=at((i+.5)/m),e=(r()-.5)*.5,h=w*.78,s=floor(r()*4),t=tint[floor(r()*7)],A=[q[0]-ux*w/2,q[1],q[2]-uz*w/2],B=[q[0]+ux*w/2,q[1],q[2]+uz*w/2],off=[-uz*e*h,-h*sqrt(1-e*e),ux*e*h],C=B.map((v,j)=>v+off[j]),D=A.map((v,j)=>v+off[j]),U=s/4+.004,V=(s+1)/4-.004
   for(const [P,x,y] of [[D,U,0],[C,V,0],[B,V,1],[D,U,0],[B,V,1],[A,U,1]] as [number[],number,number][]){p.push(...P);uv.push(x,y);col.push(...t);n.push(-uz*.6,.5,ux*.6)}}}
 const w=low?2.6:1.5;for(let i=0;i<8;i++){const z=-57.75+(i+.5)*step,o=(q:number)=>q%2?1:0;for(const s of [-1,1]){const x=s*(45+17.4-15.1),y=(q:number)=>fold(-57.75+(q+.5)*step+step/2-.2,mast+front,q)-.35;if(i<7)line([x,y(i),-z],[x,y(i+1),-z-step],1.5,w)}}
 for(let i=0;i<6;i++){const x=-44+i*17.6,z=-64.4;k.b.pipe(paint('timber',0x7a5a3a),[[x,0,z],[x,9.8,z]],.13,low?5:8,.09);k.b.turn(paint('render',0xd23d74),x,z,[[0,9.6],[.3,9.85],[0,10.15]],8);if(i<5)line([x,9.5,z],[x+17.6,9.5,z],1.5,w*1.25)}
 const g=new T.BufferGeometry();for(const [q,a,s] of [['position',p,3],['uv',uv,2],['color',col,3],['normal',n,3]] as [string,number[],number][])g.setAttribute(q,new T.Float32BufferAttribute(a,s))
 const map=canvasTexture(1024,256,c=>{c.clearRect(0,0,1024,256);for(let i=0;i<4;i++){c.save();c.translate(i*256,0);c.fillStyle='#fff';c.fillRect(6,0,244,214);for(let q=0;q<8;q++){c.beginPath();c.moveTo(6+q*30.5,213);c.lineTo(6+(q+1)*30.5,213);c.lineTo(6+(q+.5)*30.5,252);c.fill()}c.globalCompositeOperation='destination-out';c.translate(128,112)
  const petal=(m:number,a:number,b:number,s:number)=>{for(let q=0;q<m;q++){c.save();c.rotate(q*2*PI/m);c.beginPath();c.ellipse(0,-a,s,b,0,0,7);c.fill();c.restore()}};petal([8,12,6,10][i],[44,52,40,58][i],[22,17,28,14][i],[10,7,15,10][i]);petal([8,6,12,5][i],[16,20,14,22][i],[8,12,7,12][i],[5,7,3,8][i]);for(const [x,y] of [[-94,-80],[94,-80],[-94,76],[94,76]]){c.beginPath();for(let a=0;a<8;a++)c.lineTo(x+(a%2?7:18)*cos(a*PI/4),y+(a%2?7:18)*sin(a*PI/4));c.fill()}for(let q=-4;q<=4;q++){for(const y of [-98,94])c.fillRect(q*18-4,y-5,8,10);if(abs(q)<4)for(const x of [-108,108])c.fillRect(x-4,q*18-5,8,10)}c.restore()}});map.anisotropy=8
 const m=new T.Mesh(g,new T.MeshStandardMaterial({map,vertexColors:true,alphaTest:.42,side:T.DoubleSide,roughness:.9}));m.name='Cut paper';m.castShadow=!low;root.add(m)
}

// ---------------------------------------------------------------- beyond
const rise:[number,number]=[126,-318]
const knoll=(x:number,z:number)=>{const d=hypot((x-rise[0])/118,(z-rise[1])/84);return 43*exp(-pow(d,3.1))*(.93+.14*ripple(x*.04,z*.04))-2.5}
function castle(root:T.Group,low:boolean){
 const b=new Body(),S=paint('stone',0xd8c9ae),L=paint('stone',0xeee3cc),D=paint('render',0x54483c),f=new Face(b,rise[0],39.4,rise[1]+22,-.16),arch=(g:Face,u:number,v:number,w:number,h:number)=>{const n=low?4:8,q=(t:number)=>g.at(u-w/2*cos(PI*t),v+h-w/2+w/2*sin(PI*t),.55);b.quad(D,g.at(u-w/2,v,.55),g.at(u+w/2,v,.55),g.at(u+w/2,v+h-w/2,.55),g.at(u-w/2,v+h-w/2,.55));for(let i=1;i<n-1;i++)b.tri(D,q(0),q((i+1)/n+.0001),q(i/n));b.tri(D,q(0),q(1),q((n-1)/n))}
 // The terrace on its rock: a high wall with buttresses, a walk with a balustrade.
 f.box(S,-52,50,-16,6,-46,0,'b');f.box(L,-52.4,50.4,5.6,6.3,-46.4,.4);f.balustrade(L,-52,50,6.3,0,1.1,low,.8,4);for(let i=0;i<13;i++)f.box(S,-51+i*8.2,-49.4+i*8.2,-16,4.6,0,1.5,'kb');for(let i=0;i<12;i++)arch(f,-46+i*8.2,-3,2.6,5)
 // The palace: two storeys of open arcade, wings at the ends, the round keep above.
 const g=f.turned(0,6.3,-7,0);g.box(S,-40,38,0,11.6,-24,0,'b');for(const [v0,v1,o] of [[5.6,6.2,.5],[11.2,12.1,.8]])g.box(L,-40.5,38.5,v0,v1,-24.5,o);g.balustrade(L,-40,38,12.1,.3,1,low,.8,4)
 for(let i=0;i<17;i++){const u=-37.6+i*4.6;if(abs(u+1)<5.6)continue;arch(g,u,.5,2.7,4.6);arch(g,u,6.6,2.5,4.1);g.box(L,u+1.95,u+2.65,0,11.2,0,1,'kb')}
 g.box(L,-7.4,5.4,0,14.4,-3,2.2,'b');for(const u of [-4.6,-1,2.6]){arch(g.turned(0,0,2.2,0),u,.4,2.4,5);arch(g.turned(0,0,2.2,0),u,7,2.2,5)}g.box(L,-8,6,14,15,-3,2.8);b.tri(L,g.at(-8,15,2.6),g.at(6,15,2.6),g.at(-1,18.2,2.6));b.tri(L,g.at(6,15,-1),g.at(-8,15,-1),g.at(-1,18.2,-1));b.quad(L,g.at(-8,15,2.6),g.at(-1,18.2,2.6),g.at(-1,18.2,-1),g.at(-8,15,-1));b.quad(L,g.at(-1,18.2,2.6),g.at(6,15,2.6),g.at(6,15,-1),g.at(-1,18.2,-1))
 for(const u of [-36,34]){g.box(S,u-5,u+5,0,15.4,-20,1.6,'b');g.box(L,u-5.5,u+5.5,15,16.2,-20.5,2.2);const e=g.turned(u,0,1.6,0);for(const q of [-2.4,2.4]){arch(e,q,.6,2.2,4.6);arch(e,q,7.4,2,4.4)}}
 {const c=g.at(-1,0,-15),n=low?14:32,y=45.7;b.turn(S,c[0],c[2],[[7.4,y+10],[7.4,y+21],[8.1,y+21.4],[8.1,y+22.4],[7,y+22.6]],n);b.turn(L,c[0],c[2],[[7.9,y+15.6],[7.9,y+16.2],[7.4,y+16.3]],n);for(let i=0;i<14;i++){const a=2*PI*i/14,q=new Face(b,c[0]+7.4*sin(a),y,c[2]+7.4*cos(a),a);arch(q,0,16.8,1.6,3.4);q.box(L,-.3,.3,22.4,23.5,.1,.5,'b')}b.turn(L,c[0],c[2],[[3.4,y+22],[3.4,y+27],[3.9,y+27.3],[2.8,y+29],[.3,y+30.4],[.1,y+31.4]],low?8:16);b.pipe(P.white(),[[c[0],y+31,c[2]],[c[0],y+42,c[2]]],.14,5)}
 const o=group(root);b.into(o);settle(o,{cast:false});aired(o,2.2,1.6);o.name='Castle';for(const q of o.children)q.frustumCulled=true
}
// Two white mountains at the edge of the valley. One is a cone, the other lies like a sleeper.
const cone:[number,number]=[262,-1090],sleeper:[number,number]=[42,-1140]
const snows=(x:number,z:number)=>{
 const a=ripple(x*.02,z*.02),c=ripple(x*.06+5,z*.06),d=hypot(x-cone[0],(z-cone[1])*1.1),A=atanish(x-cone[0],z-cone[1]),P=250*pow(max(0,1-d/330),1.55)*(d<13?.965+.035*d/13:1)*(1+.05*sin(A*9+2*a)*ease(20,120,d))
 const u=(x-sleeper[0])/190,line=.62+.34*exp(-pow((u-.02)/.2,2))+.2*exp(-pow((u+.44)/.1,2))+.17*exp(-pow((u-.5)/.13,2))+.05*sin(u*19),I=206*line*exp(-pow(abs(u)/.98,5))*pow(max(0,1-abs(z-sleeper[1])/190),1.25)
 return max(P,I)+(12*(a-.5)+7*(c-.5))*min(1,max(P,I)/60)+26*exp(-pow((z+960)/90,2))*(.4+a)*ease(-420,-250,x)*ease(620,480,x)-4
}
const atanish=(x:number,z:number)=>Math.atan2(z,x)
const skyline=():Tier[]=>{
 const at=(deg:number,d:number):[number,number]=>[-30+d*sin(deg*PI/180),66-d*cos(deg*PI/180)],T:Tier[]=[]
 // A slim one with a leaning top, a drum in steps, a blade of white ribs, a pair in bronze, and their neighbours.
 {const [x,z]=at(39.5,640),p=plan(x,z,15,15,4,.35),q=plan(x-3,z+3,9.5,9.5,4,.35);T.push({p,b:0,h:128,glass:0x5b7f8c,wall:0xd5d2c6,way:0},{p,q,b:128,h:186,glass:0x6f939c,wall:0xe6e2d6,way:0},{p:plan(x-3,z+3,.7,.7,6),b:186,h:214,glass:0,wall:0xe9e6dc,way:4})}
 {const [x,z]=at(43.6,600);for(const [r,b,h] of [[21,0,64],[18,64,104],[14,104,134],[8,134,146]])T.push({p:plan(x,z,r,r,24),b,h,glass:0x40616b,wall:0xe7e0cf,way:1,round:true})}
 {const [x,z]=at(47.4,680);T.push({p:plan(x,z,18,10,4,-.5),b:0,h:172,glass:0x34525e,wall:0xece6d8,way:2,bay:3},{p:plan(x,z,18.6,10.6,4,-.5),b:172,h:181,glass:0,wall:0xe9e3d4,way:4})}
 for(const [a,h] of [[50.6,118],[52.8,138]]){const [x,z]=at(a,590);T.push({p:plan(x,z,11,11,4,.1),b:0,h,glass:0x6b5038,wall:0x54402f,way:0,bay:2},{p:plan(x,z,8,8,4,.1),b:h,h:h+6,glass:0,wall:0x4a3a2c,way:4})}
 for(const [a,d,r,h,g,w,k] of [[36.4,720,15,96,0x3f5c66,0xcfc6b4,1],[41.4,780,17,112,0x4c6a72,0xb9ab94,3],[45.6,820,16,150,0x5a7a85,0xdcd8cc,0],[56,620,17,104,0x46626b,0xe0d6c2,1],[33.6,800,14,70,0x4a626a,0xc49a7a,3],[59,660,15,150,0x4f7480,0xd9d6cb,0],[31.4,860,16,84,0x47616b,0xd6cdbb,2]])T.push({p:plan(...at(a,d),r,r*.8,4,a),b:0,h,glass:g,wall:w,way:k as 0|1|2|3})
 return T
}
function build(m:Making){
 const {k,end}=begin(m,()=>1,877),land=group(m.sc),low=m.low;land.name='Valley of Mexico';library(k,low);papers(land,k,low)
 massif(land,wilds(1.8,1.6,{rock:0x8a7c6b,wood:0x22391c,wood2:0x5a7232,steep:.42,crown:7}),{x0:-20,x1:272,z0:-425,z1:-212,nx:low?40:96,nz:low?26:66,h:knoll,name:'Castle hill'})
 massif(land,wilds(2.4,5.2,{rock:0x7b6a5e,rock2:0x463d3a,wood:0x2f4436,wood2:0x4f5f44,snow:128,steep:.7,crown:14}),{x0:-460,x1:650,z0:-1360,z1:-880,nx:low?110:270,nz:low?30:84,h:snows,name:'Volcanoes'})
 castle(land,low);towers(land,skyline(),{murk:2.4,k:2.3,name:'Avenue'});parish(land,low)
 for(let i=0,c=low?14:60;i<c;i++)k.person(-40+84*k.r(),0,-66-20*k.r()**1.5,false,(k.r()-.5)*1.6)
 const root=end();root.name='Mosaic tower';return root
}
export const mexico:Setting={
 roofs:{1:{build:stand(0xc9527c,0xd99a2e),way:'cast',open:shade,full:.84},3:{build:stand(0xd8883a,0xb94e74),way:'cast',open:shade,full:.84}},build,
 fair:{open:[false,false,true,false],clear:[50,34,30,34],halls:2,shops:1,rows:[{kind:'olive',h:16,gap:14,off:38,sides:[1,3]}],cameras:[[51.8,68.5,0]]},
 land:{keep:(x,z,h)=>!(h>80)&&!(z<-60&&z>-150&&abs(x)<80)&&!(z<-60&&z>-215&&x>-70&&x<115&&hash2(x,z)<.6)&&!(h&&hypot(x-rise[0],z-rise[1])<120),mark:m=>m.k==='standard'?{...m,x:-24,z:-168,yaw:.18,s:1.06}:m,
  plants:Array.from({length:70},(_,i)=>{const a=i*2.4,q=.3+.62*spread(i+7),x=rise[0]+q*100*cos(a),z=rise[1]+q*70*sin(a);return {kind:'olive' as const,x,z,up:knoll(x,z)*.7,h:10+5*spread(i),w:7.5+3*spread(i+3),yaw:i,tint:.8+.3*spread(i+9)}}).filter(p=>p.z>rise[1]+33&&p.up>2&&p.up<17)}
}
const hash2=(x:number,z:number)=>{const s=sin(x*12.99+z*78.2)*43758.5;return s-floor(s)}
