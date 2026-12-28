// The Great Stables of Chantilly as they stand along the racecourse: 187 metres of pale limestone, built from 1719 on.
// Two wings with ten arched windows each, a pavilion at either end, the dome over the portal in the middle. The walls
// lie on the plan of OpenStreetMap (ODbL), the heights and the carving were read from photographs of the front.
// Everything is counted along one line: u runs to the right as one sees it from the ring, o comes towards the ring.
import * as T from 'three'
import {rand} from '../mesh'
import {Body,type P3} from './body'
import {Face,courses} from './joinery'
import {arches,ball,parapet} from './masonry'
import type {Print} from './parts'
import {paint} from './surfaces'
import {carved,garland,herald,horse,hunt,shore,wing,type Cut} from './real/carving'

const {PI,abs,cos,floor,hypot,max,min,sin}=Math
export const front={x:-124.77,z:-42.6,yaw:1.4516}
const CORNICE=14.7,BREAK=20.2,RIDGE=22.5,bay=5.79
type M=T.MeshStandardMaterial
// Noise that is the same at the same stone.
const mark=(a:number,b:number)=>{const q=sin(a*12.9898+b*78.233)*43758.5453;return q-floor(q)}
const drift=(a:number,b:number)=>{const i=floor(a),j=floor(b),f=a-i,g=b-j,s=f*f*(3-2*f),t=g*g*(3-2*g);return (mark(i,j)*(1-s)+mark(i+1,j)*s)*(1-t)+(mark(i,j+1)*(1-s)+mark(i+1,j+1)*s)*t}

// One tall window: small panes in oak painted the red brown of dried blood, a post in the middle and two heavy cross
// bars, the lower third dark with the shade of the stable behind it.
const pane=(c:CanvasRenderingContext2D,w:number,h:number)=>{
 const r=rand(311);c.fillStyle='#1b1c1d';c.fillRect(0,0,w,h);const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba(112,126,138,.50)');g.addColorStop(.35,'rgba(80,88,94,.30)');g.addColorStop(1,'rgba(20,18,15,.2)');c.fillStyle=g;c.fillRect(0,0,w,h)
 const nx=6,ny=16;for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const v=r();c.fillStyle=v<.5?`rgba(150,164,172,${.20*r()})`:`rgba(10,9,8,${.32*r()})`;c.fillRect(i*w/nx,j*h/ny,w/nx,h/ny)}
 c.strokeStyle='#6b4339';for(let i=0;i<=nx;i++){c.lineWidth=i%3?w*.020:w*.062;c.beginPath();c.moveTo(i*w/nx,0);c.lineTo(i*w/nx,h);c.stroke()}
 for(let j=0;j<=ny;j++){c.lineWidth=j===5||j===11?h*.020:h*.0062;c.beginPath();c.moveTo(0,j*h/ny);c.lineTo(w,j*h/ny);c.stroke()}
}
// The great door: two leaves with sunk panels, the round window over them and its iron rays.
const door=(c:CanvasRenderingContext2D,w:number,h:number)=>{
 c.fillStyle='#a0705f';c.fillRect(0,0,w,h);const r=rand(77);for(let i=0;i<220;i++){c.fillStyle=`rgba(${r()<.5?'60,34,24':'190,140,112'},${.05+.10*r()})`;c.fillRect(w*r(),h*r(),2+3*r(),h*.05+h*.14*r())}
 const panel=(x:number,y:number,a:number,b:number)=>{c.fillStyle='rgba(52,30,22,.55)';c.fillRect(x,y,a,b);c.fillStyle='rgba(210,160,132,.35)';c.fillRect(x+3,y+3,a-3,b-3);c.fillStyle='#986757';c.fillRect(x+4,y+4,a-8,b-8)}
 for(const s of [0,1])for(const [y,b] of [[.36,.19],[.57,.17],[.76,.19]])panel(w*(.09+.44*s),h*y,w*.36,h*b);c.fillStyle='#4a2c20';c.fillRect(w*.492,h*.33,w*.016,h*.67);c.fillRect(0,h*.325,w,h*.012)
 c.fillStyle='#c9b48c';c.beginPath();c.arc(w/2,h*.17,w*.33,0,7);c.fill();c.fillStyle='#1b1c1d';c.beginPath();c.arc(w/2,h*.17,w*.27,0,7);c.fill();c.strokeStyle='#6d5a42';c.lineWidth=w*.018;for(let i=0;i<8;i++){const a=i*PI/4;c.beginPath();c.moveTo(w/2+w*.06*cos(a),h*.17+w*.06*sin(a));c.lineTo(w/2+w*.27*cos(a),h*.17+w*.27*sin(a));c.stroke()}
}
export function ecuries(b:Body,print:Print,low:boolean,ground:number){
 const stone=paint('stone',0xcab28f) as M,trim=paint('precast',0xd8c6a4) as M,dim=paint('precast',0xa8926f) as M,old=paint('render',0xb5a88f) as M,ashlar=paint('precast',0xd0bb97) as M,joint=paint('precast',0x8f7c5e) as M,slate=[0x4e545c,0x545a62,0x494f57].map(c=>paint('precast',c)),upper=[0x3d4249,0x434850,0x393e45].map(c=>paint('precast',c)),high=[0x6b7177,0x72787e,0x646a70].map(c=>paint('precast',c)),flat=paint('zinc',0x68727b),lead=paint('zinc',0x4d565c),glass=paint('glass',0x23292c),frame=paint('timber',0xd8cdb4)
 const f=new Face(b,front.x,ground,front.z,front.yaw),window_=print.face('stable window',128,300,pane),r=rand(1719)
 // Three hundred years of rain: dark under every ledge, grey where the wall has been washed, warm where it was mended.
 const tone=(u:number,v:number):P3=>{const s=drift(u*.23+9,v*.35),q=drift(u*1.7,v*.22+4),under=max(0,1-abs(v-13.6)/1.6),foot=max(0,1-(v-.6)/2.6),k=.90+.15*s-.13*under*(.4+q)-.16*foot*(.5+.8*q);return [k,k*(.985+.02*s),k*(.95+.05*s)]}
 // A sheet that shows its face to someone who stands at `eye`.
 const seen=(eye:P3,m:M,p:P3,q:P3,t:P3,o:P3,lay?:P3)=>{const a=[q[0]-p[0],q[1]-p[1],q[2]-p[2]],c=[t[0]-p[0],t[1]-p[1],t[2]-p[2]],n=[a[1]*c[2]-a[2]*c[1],a[2]*c[0]-a[0]*c[2],a[0]*c[1]-a[1]*c[0]];if(n[0]*(eye[0]-p[0])+n[1]*(eye[1]-p[1])+n[2]*(eye[2]-p[2])>0)b.quad(m,p,q,t,o,lay);else b.quad(m,o,t,q,p,lay)}
 // One bay of the front as Aubert cut it. Level joints run through the piers and turn into a fan of rays over a
 // shallow round niche, and in the back of the niche stands the window over a sunk panel.
 const LOW=2.82,TOP=CORNICE-1.8,ROW=(TOP-LOW)/19,SPRING=LOW+14*ROW,R=1.8,RISE=1.5
 const niche=(g:Face,u:number,W:number)=>{
  const V=SPRING,put=(m:M,l:[number,number][],o:number)=>{const turn=l.reduce((n,q,i)=>{const t=l[(i+1)%l.length];return n+q[0]*t[1]-t[0]*q[1]},0),p=turn<0?[...l].reverse():l;for(let i=2;i<p.length;i++)b.tri(m,g.at(p[0][0],p[0][1],o),g.at(p[i-1][0],p[i-1][1],o),g.at(p[i][0],p[i][1],o),g.way(1,0))}
  const block=(p:[number,number][],k=1)=>{const x=p.reduce((n,q)=>n+q[0],0)/p.length,y=p.reduce((n,q)=>n+q[1],0)/p.length,t=tone(x,y),q=k*(.93+.13*mark(x*3.1+u,y*7.7));b.hue=[t[0]*q,t[1]*q,t[2]*q*(.97+.05*mark(y,x))];put(ashlar,p,.06);b.hue=undefined}
  const edge=(t:number,q=0):[number,number]=>[u-(R+q)*cos(t),V+(RISE+q)*sin(t)],rim=(t:number):[number,number]=>{const c=-cos(t),n=sin(t),k=min(abs(c)<1e-4?99:W/2/abs(c),n<1e-4?99:(TOP-V)/n);return [u+c*k,V+n*k]}
  const N=low?6:13,j2=low?0:.024,seam=low?0:.05
  // The joints: one dark sheet behind the blocks, seen through the gaps between them.
  if(!low){for(const s of [-1,1])put(joint,[[u+s*W/2,LOW],[u+s*R,LOW],[u+s*R,V],[u+s*W/2,V]],0);for(let i=0;i<8;i++){const a=PI*i/8,e=PI*(i+1)/8;put(joint,[edge(a),edge(e),rim(e),rim(a)],0)}}
  if(low){block([[u-W/2,LOW],[u+W/2,LOW],[u+W/2,3.2],[u-W/2,3.2]]);for(const s of [-1,1])block([[u+s*W/2,3.2],[u+s*R,3.2],[u+s*R,V],[u+s*W/2,V]])}
  else{block([[u-W/2,LOW],[u+W/2,LOW],[u+W/2,3.2-seam],[u-W/2,3.2-seam]]);for(let i=0,n=14;i<n;i++){const v=max(3.2,LOW+i*ROW),t=LOW+(i+1)*ROW-seam;if(t-v<.1)continue;for(const s of [-1,1])block([[u+s*W/2,v],[u+s*R,v],[u+s*R,t],[u+s*W/2,t]])}}
  for(let i=0;i<N;i++){const a=PI*i/N+j2,e=PI*(i+1)/N-j2,p=rim(a),q=rim(e),c:[number,number][]=abs(p[0]-q[0])>.01&&abs(p[1]-q[1])>.01?[[abs(p[0]-u)>abs(q[0]-u)?p[0]:q[0],TOP]]:[];block([edge(a),p,...c,q,edge(e)],i===(N-1)/2?1.05:1)}
  // The niche: its reveal, the back with the frame of the window, the sill and the panel.
  const eye=g.at(u,V-2.4,9),D=-.36,r=1.15,U=V-.06,n=low?6:10,out=(t:number,o:number)=>{const [x,y]=edge(t);return g.at(x,y,o)},inn=(t:number,o:number,q=0)=>g.at(u-(r+q)*cos(t),U+(.62+q)*sin(t),o)
  for(const s of [-1,1]){seen(eye,dim,g.at(u+s*R,3.2,.06),g.at(u+s*R,3.2,D),g.at(u+s*R,V,D),g.at(u+s*R,V,.06),[0,1,0]);b.hue=tone(u+s,6);put(ashlar,[[u+s*r,4.25],[u+s*R,4.25],[u+s*R,V],[u+s*r,U]],D);b.hue=undefined;seen(eye,dim,g.at(u+s*r,4.25,D),g.at(u+s*r,4.25,-.92),g.at(u+s*r,U,-.92),g.at(u+s*r,U,D),[0,1,0]);if(!low)g.box(trim,u+s*(r+.10)-.10,u+s*(r+.10)+.10,4.25,U,D,D+.09,'kb')}
  for(let i=0;i<n;i++){const a=PI*i/n,e=PI*(i+1)/n;seen(eye,dim,out(a,.06),out(e,.06),out(e,D),out(a,D));{const q=(t:number):[number,number]=>[u-r*cos(t),U+.62*sin(t)];put(ashlar,[q(a),q(e),edge(e),edge(a)],D)}seen(eye,dim,inn(a,D),inn(e,D),inn(e,-.92),inn(a,-.92));if(!low){seen(eye,trim,inn(a,D+.09),inn(e,D+.09),inn(e,D+.09,.2),inn(a,D+.09,.2));seen(eye,trim,inn(a,D+.09,.2),inn(e,D+.09,.2),inn(e,D,.2),inn(a,D,.2))}}
  g.sheet(ashlar,u-R,3.2,u+R,4.25,D);g.box(trim,u-r-.34,u+r+.34,4.08,4.25,-.92,D+.20,'b');if(!low){g.box(trim,u-r-.12,u+r+.12,3.36,3.98,D,D+.07,'k')}
  print.quad(g.at(u-r,4.25,-.90),g.at(u+r,4.25,-.90),g.at(u+r,U+.62,-.90),g.at(u-r,U+.62,-.90),window_)
 }
 // A stretch of wall with n windows, its plinth, frieze and cornice, and the balusters over it.
 const wall=(g:Face,u0:number,u1:number,n:number,o:{rail?:boolean,ends?:string}={})=>{
  const W=(u1-u0)/n;for(let i=0;i<n;i++)niche(g,u0+(i+.5)*W,W);for(let i=0,m=low?1:n*2;i<m;i++){const a=u0+(u1-u0)*i/m,c=u0+(u1-u0)*(i+1)/m,q=tone(a,13.4);b.hue=q;g.sheet(ashlar,a,TOP,c,CORNICE-1,.06);b.hue=undefined}
  // Below the sills the blocks are larger and stand out by a hand.
  const k=low?2:n*3;for(let i=0;i<k;i++){const a=u0+(u1-u0)*i/k,c=u0+(u1-u0)*(i+1)/k,q=tone(a,1);b.hue=[q[0]*.95,q[1]*.94,q[2]*.92];g.box(stone,a,c,-2.6,2.82,-.1,.14,'kb'+(i?'l':'')+(i<k-1?'r':''));b.hue=undefined}
  g.box(trim,u0,u1,CORNICE-1.95,CORNICE-1.75,0,.12,'k');const top=low?1:n*2;for(let i=0;i<top;i++){const a=u0+(u1-u0)*i/top,c=u0+(u1-u0)*(i+1)/top,q=.90+.14*mark(i,u0);b.hue=[q,q*.985,q*.95];g.box(stone,a,c,CORNICE-1.0,CORNICE-.42,-.1,.06,'kbt'+(i?'l':'')+(i<top-1?'r':''));b.hue=undefined}
  g.box(trim,u0-.1,u1+.1,CORNICE-.42,CORNICE-.16,-.2,.42,'k');g.box(dim,u0-.25,u1+.25,CORNICE-.16,CORNICE+.10,-.2,.66,'k');if(!low)for(let i=0,m=Math.round((u1-u0)/.62);i<m;i++)g.box(trim,u0+(i+.3)*(u1-u0)/m,u0+(i+.75)*(u1-u0)/m,CORNICE-.62,CORNICE-.42,.0,.32,'kt')
  if(o.rail!==false)parapet(g,trim,u0,u1,CORNICE+.10,.05,1.32,low,bay/2,.40)
 }
 // A window in the slates: cheeks of stone that swell towards the foot, a flat arch, and a lid with level ears.
 const lucarne=(g:Face,u:number,v:number,o:number,s:number,deep:number,fine=false)=>{
  const eye=g.at(u,v+1,o+9),w=.85*s,B=v-.35,U=B+1.95*s,n=low?4:8,back=o-deep-.6,I=(t:number,k:number)=>g.at(u-w*cos(t),U+.52*s*sin(t),k),L=(t:number,k:number,q=0)=>g.at(u-(1.52*s+q)*cos(t),B+1.86*s+(1.32*s+q)*sin(t),k)
  const foot:[number,number][]=[[1.86,-1.1],[1.70,-.45],[1.56,.3],[1.50,1.1],[1.52,1.86]].map(([x,y])=>[x*s,B+y*s])
  for(const e of [-1,1]){const k=e<0?-1:1;b.hue=[1,.99,.97]
   for(let i=1;i<foot.length;i++){const [x0,y0]=foot[i-1],[x1,y1]=foot[i],z0=min(y0,U),z1=min(y1,U);{const f4=[g.at(u+k*w,z0,o),g.at(u+k*x0,y0,o),g.at(u+k*x1,y1,o),g.at(u+k*w,z1,o)];if(k<0)f4.reverse();b.quad(ashlar,f4[0],f4[1],f4[2],f4[3],g.way(1,0))}seen(g.at(u+k*30,v,o+4),dim,g.at(u+k*x0,y0,o),g.at(u+k*x0,y0,back),g.at(u+k*x1,y1,back),g.at(u+k*x1,y1,o))}b.hue=undefined
   g.box(trim,k>0?u+1.40*s:u-1.96*s,k>0?u+1.96*s:u-1.40*s,B+1.74*s,B+1.98*s,back,o+.24)
   seen(eye,dim,g.at(u+k*w,B,o),g.at(u+k*w,B,o-.3),g.at(u+k*w,U,o-.3),g.at(u+k*w,U,o),[0,1,0])}
  g.box(trim,u-w-.12,u+w+.12,B-.16,B,o-.3,o+.10,'b');g.sheet(ashlar,u-w,B-1.1*s,u+w,B-.16,o)
  for(let i=0;i<n;i++){const a=PI*i/n,e=PI*(i+1)/n;seen(eye,ashlar,I(a,o),I(e,o),L(e,o),L(a,o),g.way(1,0));seen(eye,dim,I(a,o),I(e,o),I(e,o-.3),I(a,o-.3));seen(eye,trim,L(a,o+.24,-.13*s),L(e,o+.24,-.13*s),L(e,o+.24,.11*s),L(a,o+.24,.11*s));if(!low)seen(eye,dim,L(a,o,-.13*s),L(e,o,-.13*s),L(e,o+.24,-.13*s),L(a,o+.24,-.13*s));seen(g.at(u,v+60,o),lead,L(a,o+.24,.11*s),L(e,o+.24,.11*s),L(e,back-1.2,.11*s),L(a,back-1.2,.11*s))}
  print.quad(g.at(u-w,B,o-.28),g.at(u+w,B,o-.28),g.at(u+w,U+.52*s,o-.28),g.at(u-w,U+.52*s,o-.28),window_)
  if(fine&&!low)chisel(g,garland(1.1),{u,v:B+3.2*s,o:o+.26,s:.72*s})
 }
 // Carving: a skin over the strokes of real/carving.ts.
 const chisel=(g:Face,list:Cut[],at:{u:number,v:number,o:number,s?:number,flip?:number,m?:T.Material})=>carved(b,g,at.m??old,list,{step:low?.30:.125,...at})
 const chimney=(g:Face,u:number,v:number,o:number,h:number,w=1.5)=>{b.hue=[1.02,1.0,.96];g.box(ashlar,u-w/2,u+w/2,v,v+h,o-.45,o+.45,'b');b.hue=undefined;g.box(trim,u-w/2-.12,u+w/2+.12,v+h-.5,v+h-.28,o-.57,o+.57);g.box(dim,u-w/2-.08,u+w/2+.08,v+h,v+h+.16,o-.53,o+.53,'b');if(!low&&mark(u,v)<.4)for(let i=0;i<2;i++){const [x,y,z]=g.at(u+(i-.5)*w*.36,v+h+.16,o);b.turn(paint('brick',0xa56a4a),x,z,[[.15,y],[.12,y+.5],[.15,y+.55]],6)}}
 const line=(m:T.Material,a:P3,c:P3,w:number)=>b.bar(m,a,c,w,w*.7,false)
 // ---- the two wings
 for(const [u0,u1,lean] of [[-72.7,-14.6,0],[15.3,74.1,1]] as const){
  wall(f,u0,u1,10);const o0=-19,s=low?1.5:.30,h0=u0+(lean?6.2:1.2),h1=u1-(lean?1.2:6.2)
  courses(b,slate,f.at(u0,CORNICE+.1,-.9),f.at(u1,CORNICE+.1,-.9),f.at(u1,BREAK,-2.7),f.at(u0,BREAK,-2.7),s);courses(b,upper,f.at(u0,BREAK+.05,-2.7),f.at(u1,BREAK+.05,-2.7),f.at(h1,RIDGE,-9.4),f.at(h0,RIDGE,-9.4),s*1.4);for(const [x,h] of [[u0,h0],[u1,h1]])seen(f.at(x+(x===u0?-50:50),60,0),upper[0] as M,f.at(x,BREAK+.05,-2.7),f.at(x,BREAK+.05,-16.2),f.at(h,RIDGE,-9.4+.01),f.at(h,RIDGE,-9.4-.01));for(const [x,h] of [[u0,h0],[u1,h1]]){seen(f.at(x+(x===u0?-50:50),20,0),slate[0] as M,f.at(x,CORNICE,-.9),f.at(x,CORNICE,o0),f.at(x,BREAK,-16.2),f.at(x,BREAK,-2.7));for(const o of [-2.7,-16.2])line(flat,f.at(x,BREAK+.05,o),f.at(h,RIDGE,-9.4),.30)}
  courses(b,upper,f.at(u1,BREAK+.05,-16.2),f.at(u0,BREAK+.05,-16.2),f.at(h0,RIDGE,-9.4),f.at(h1,RIDGE,-9.4),low?2.4:1.2);courses(b,slate,f.at(u1,CORNICE,o0),f.at(u0,CORNICE,o0),f.at(u0,BREAK,-16.2),f.at(u1,BREAK,-16.2),low?2.4:1.2);f.box(stone,u0,u1,-2,CORNICE,o0,-10,'fblrt')
  line(flat,f.at(u0,BREAK+.05,-2.62),f.at(u1,BREAK+.05,-2.62),.34);line(flat,f.at(h0,RIDGE+.05,-9.4),f.at(h1,RIDGE+.05,-9.4),.36)
  const W=(u1-u0)/10;for(let i=0;i<10;i++)lucarne(f,u0+(i+.5)*W,16.35,-1.15,.98,1.2)
  // The chimneys stand behind the ridge, one of them crooked, two gone.
  for(let i=0;i<5;i++)chimney(f,u0+(i*2+1)*W+(lean?.4:-.3)*(i%2),RIDGE-1.0,-10.6,2.5+.12*r(),1.45)
  // Pipes of lead take the rain down in the corners.
  for(const u of [u0+.5,u1-.5])b.pipe(lead,[f.at(u,CORNICE-.4,.22),f.at(u,0,.22)],.10,low?4:6)
 }
 // ---- the pavilions at both ends: a step forward, a taller roof, four chimneys
 for(const [u0,u1] of [[-94.7,-72.7],[74.1,95]] as const){
  const O=1,D=-21.5,g=new Face(b,...f.at(0,0,O),front.yaw),m=(u0+u1)/2;wall(g,u0,u1,3)
  const outer=u0<0?-1:1,side=new Face(b,...f.at(outer<0?u0:u1,0,outer<0?D+O:O),front.yaw+(outer<0?-PI/2:PI/2)),L=-D
  wall(side,0,L,3);f.box(stone,outer<0?u1-.9:u0,outer<0?u1:u0+.9,-2,CORNICE,O-2,O,'kbt');f.box(stone,u0,u1,-2,CORNICE,D+O,D+O+1,'fbt')
  const P=(u:number,v:number,o:number)=>f.at(u,v,o),a=1.1,t=24.1,q=2.9,s=low?1.6:.5,F=O-a,B=D+O+a
  courses(b,slate,P(u0+a,CORNICE+.1,F),P(u1-a,CORNICE+.1,F),P(u1-q,t,F-1.9),P(u0+q,t,F-1.9),s);courses(b,slate,P(u1-a,CORNICE+.1,F),P(u1-a,CORNICE+.1,B),P(u1-q,t,B+1.9),P(u1-q,t,F-1.9),s);courses(b,slate,P(u0+a,CORNICE+.1,B),P(u0+a,CORNICE+.1,F),P(u0+q,t,F-1.9),P(u0+q,t,B+1.9),s);courses(b,slate,P(u1-a,CORNICE+.1,B),P(u0+a,CORNICE+.1,B),P(u0+q,t,B+1.9),P(u1-q,t,B+1.9),low?2.4:1.2)
  const top=26.2,c0=P(m-1.4,top,O+D/2),c1=P(m+1.4,top,O+D/2),e=[P(u0+q-.3,t,F-1.6),P(u1-q+.3,t,F-1.6),P(u1-q+.3,t,B+1.6),P(u0+q-.3,t,B+1.6)]
  courses(b,slate,e[0],e[1],c1,c0,low?2:.8);courses(b,slate,e[2],e[3],c0,c1,low?2:1.2);b.tri(slate[1],e[1],e[2],c1);b.tri(slate[1],e[3],e[0],c0);for(let i=0;i<4;i++)line(flat,e[i],e[(i+1)%4],.42);line(flat,c0,c1,.4);for(const [p,w] of [[e[0],c0],[e[3],c0],[e[1],c1],[e[2],c1]])line(flat,p,w,.3)
  for(const [p,w] of [[P(u0+a,CORNICE+.1,F),e[0]],[P(u1-a,CORNICE+.1,F),e[1]],[P(u0+a,CORNICE+.1,B),e[3]],[P(u1-a,CORNICE+.1,B),e[2]]])line(flat,p,w,.34)
  const W=(u1-u0)/3;lucarne(f,m-W,16.5,O-1.5,1.12,1.4,true);lucarne(f,m,16.5,O-1.4,1.42,1.7,true);lucarne(f,m+W,16.5,O-1.5,1.12,1.4,true);for(let i=0;i<3;i++)lucarne(side,(i+.5)*L/3,16.5,-1.45,i===1?1.42:1.12,1.5,!low)
  for(const [x,y] of [[-3.4,-6.2],[3.4,-6.2],[-3.4,-14.6],[3.4,-14.6]])chimney(f,m+x,24.6,O+y,3.2,1.7)
 }
 // ---- the middle: eight walls, the portal before the front one, and the dome
 const HU=14.95,mid=.35,o1=5.3,cut=4.9,depth=29.9
 const ring=(a:number,k:number):[number,number][]=>{const c=cut*a/HU*k,O=o1-HU;return [[mid-a+c,O+a],[mid+a-c,O+a],[mid+a,O+a-c],[mid+a,O-a+c],[mid+a-c,O-a],[mid-a+c,O-a],[mid-a,O-a+c],[mid-a,O+a-c]]}
 {
  const base=ring(HU,1);for(let i=0;i<8;i++){const [u,o]=base[i],[x,q]=base[(i+1)%8],l=hypot(x-u,q-o),[X,Y,Z]=f.at(u,0,o),g=new Face(b,X,Y,Z,front.yaw+Math.atan2(-(q-o),x-u))
   if(i===3||i===4||i===5){g.sheet(stone,0,-2,l,CORNICE);continue}
   if(i===1||i===7){wall(g,0,l,1);continue}
   if(i){g.sheet(stone,0,-2,l,CORNICE+1.4);continue}
   // The front wall is left open where the portal stands before it.
   for(const [a,c] of [[0,l/2-7.4],[l/2+7.4,l]] as const){arches(g,stone,{u0:a,u1:c,n:1,v0:3.1,v1:CORNICE-1,w:.1,spring:9,low,tone,skip:()=>true});g.box(stone,a,c,-2.6,3.1,-.1,.14,'kb');g.box(trim,a-.1,c+.1,CORNICE-.42,CORNICE-.16,-.2,.42,'k');g.box(dim,a-.2,c+.2,CORNICE-.16,CORNICE+.1,-.2,.66,'k');g.box(stone,a,c,CORNICE-1.02,CORNICE-.4,-.1,.05,'k');parapet(g,trim,a,c,CORNICE+.1,.05,1.32,low,2.2,.4)}
  }
  // The slates of the dome: steep to a ledge of lead at twenty-five metres, then flatter to the stand of the statue.
  const rows:[number,number,number][]=[[13.7,CORNICE+.2,1],[12.9,18.5,1],[11.7,22.6,1],[11.25,25.0,1],[11.9,25.3,1],[11.7,25.75,1],[8.2,27.9,1],[4.4,29.9,1],[2.5,31.2,1]]
  for(let j=1;j<rows.length;j++){const A=ring(rows[j-1][0],1),C=ring(rows[j][0],1),v=rows[j-1][1],w=rows[j][1],led=j===4||j===5;for(let i=0;i<8;i++){const k=(i+1)%8,p=f.at(A[i][0],v,A[i][1]),q=f.at(A[k][0],v,A[k][1]),t=f.at(C[k][0],w,C[k][1]),s=f.at(C[i][0],w,C[i][1]);if(led)b.quad(flat,p,q,t,s);else courses(b,high,p,q,t,s,low?1.7:.36,undefined,.03);if(!led)line(flat,p,s,.34)}}
  // Round windows of stone look out of the slates on the slanting sides, with a garland under each.
  for(const i of [1,7]){const A=ring(13.4,1),[u,o]=A[i],[x,q]=A[(i+1)%8],g=new Face(b,...f.at((u+x)/2,0,(o+q)/2),front.yaw+(i===1?PI/4:-PI/4)),V=20.9,N=low?8:16;for(let j=0;j<N;j++){const a=2*PI*j/N,e=2*PI*(j+1)/N,P=(R:number,t:number,k:number)=>g.at(R*cos(t),V+R*1.42*sin(t),k-.62);b.quad(trim,P(1.05,a,.35),P(1.62,a,.35),P(1.62,e,.35),P(1.05,e,.35));b.quad(trim,P(1.62,a,.35),P(1.62,a,-1.6),P(1.62,e,-1.6),P(1.62,e,.35));b.tri(glass,g.at(0,V,.1-.62),P(1.05,a,.1),P(1.05,e,.1))}chisel(g,garland(1.25),{u:0,v:V+2.25,o:-.45,s:1.25});chisel(g,garland(.95),{u:0,v:V-2.7,o:-.28,s:.9});if(!low)for(const e of [-1,1])chisel(g,garland(.7),{u:e*1.7,v:V-.2,o:-.42,s:.62})}
  // The stand and the horse of lead with Fame on its back, put up again in 1989.
  const [X,Y,Z]=f.at(mid,0,o1-HU);b.turn(lead,X,Z,[[2.7,Y+31.0],[2.3,Y+31.5],[1.5,Y+31.9],[1.25,Y+32.7],[1.6,Y+33.0],[0,Y+33.1]],low?8:12);fame(b,lead,X,Y+33.05,Z,front.yaw,low)
 }
 // The portal stands before the wall: a deep round arch on groups of pilasters, the door in it, and horses in the field above.
 {
  const g=new Face(b,...f.at(mid,0,o1),front.yaw),R=6.15,V=13.9,O=1.35,N=low?10:22,big:P3=[.97,.965,.94]
  for(const s of [-1,1]){
   b.hue=big;g.box(ashlar,s>0?4.55:-7.4,s>0?7.4:-4.55,-2.6,V+.6,-.2,O,'kb');b.hue=undefined
   for(const u of [5.15,6.75]){g.box(trim,s*u-.5,s*u+.5,1.9,12.4,O,O+.22,'kb');g.box(trim,s*u-.66,s*u+.66,.4,1.9,O,O+.34,'kb');g.box(trim,s*u-.62,s*u+.62,12.4,13.3,O,O+.36,'k');if(!low){for(const y of [12.5,12.9])g.box(trim,s*u-.7,s*u+.7,y+.25,y+.38,O,O+.46,'k')}}
   g.box(trim,s>0?4.45:-7.55,s>0?7.55:-4.45,V-.5,V-.1,-.2,O+.5,'k');g.box(dim,s>0?4.35:-7.75,s>0?7.75:-4.35,V-.1,V+.35,-.2,O+.75,'k')
   // On either side of the arch, over the cornice, trophies of the hunt.
   g.box(trim,s*8.4-1.1,s*8.4+1.1,CORNICE+.1,17.3,-.4,.9,'b');chisel(g,hunt(),{u:s*8.5,v:18.35,o:.05,s:1.12,flip:s})
  }
  // The arch in three steps, each deeper than the one before.
  const P=(q:number,t:number,o:number,up=0)=>g.at(-q*cos(t),V+.35+up+q*sin(t),o)
  for(let j=0;j<N;j++){const a=PI*j/N,e=PI*(j+1)/N;for(const [q0,q1,o] of [[5.55,R+.55,O+.35],[5.0,5.55,O-.05],[4.55,5.0,O-.5]] as const){b.quad(trim,P(q0,a,o),P(q0,e,o),P(q1,e,o),P(q1,a,o));b.quad(dim,P(q0,e,o),P(q0,a,o),P(q0,a,o-.75),P(q0,e,o-.75))}
   b.quad(trim,P(R+.55,a,O+.35),P(R+.55,e,O+.35),P(R+.55,e,-2.4),P(R+.55,a,-2.4));b.tri(stone,g.at(0,V+.35,-.55),P(4.6,e,-.55),P(4.6,a,-.55));if(!low&&j%2)b.bar(dim,P(5.7,(a+e)/2,O+.4),P(6.5,(a+e)/2,O+.4),.34,.12)}
  // Under it the wall goes back, with the door in a frame of its own.
  g.box(stone,-4.6,-2.55,-2.6,V+.35,-1.4,-.55,'kbt');g.box(stone,2.55,4.6,-2.6,V+.35,-1.4,-.55,'kbt');g.box(stone,-2.55,2.55,10.2,V+.35,-1.4,-.55,'kt')
  for(const s of [-1,1]){g.box(trim,s*2.4-.3,s*2.4+.3,0,9.0,-.55,-.2,'kb');g.sheet(dim,s>0?4.55:-4.56,-2,s>0?4.56:-4.55,V)}
  const a0=print.face('stable door',220,500,door);print.quad(g.at(-2.15,-.1,-1.1),g.at(2.15,-.1,-1.1),g.at(2.15,10.0,-1.1),g.at(-2.15,10.0,-1.1),a0)
  for(let j=0;j<(low?6:10);j++){const n=low?6:10,a=PI*j/n,e=PI*(j+1)/n,Q=(q:number,t:number,o:number)=>g.at(-q*cos(t),8.9+q*.62*sin(t),o);b.quad(trim,Q(2.1,a,-.2),Q(2.1,e,-.2),Q(2.75,e,-.2),Q(2.75,a,-.2));b.quad(dim,Q(2.1,e,-.2),Q(2.1,a,-.2),Q(2.1,a,-1.1),Q(2.1,e,-1.1));b.quad(trim,Q(2.75,a,-.2),Q(2.75,e,-.2),Q(2.75,e,-.6),Q(2.75,a,-.6))}
  chisel(g,garland(1.5),{u:0,v:10.95,o:-.2,s:.95});for(const s of [-1,1])chisel(g,garland(.7),{u:s*3.0,v:11.2,o:-.25,s:.6});g.box(trim,-3.6,3.6,13.0,13.45,-.6,-.1,'k');g.box(dim,-3.8,3.8,13.45,13.7,-.6,.1,'k')
  // Three horses come out of the water in the round field.
  chisel(g,shore(4.0,low?7:16),{u:0,v:14.3,o:-.55});for(const [u,v,e,q,o] of [[-2.35,16.05,1,.2,-.62],[2.1,16.1,-1,.35,-.52],[-.35,15.8,1,0,-.42]] as const)chisel(g,horse(q),{u,v,o,s:.92,flip:e})
  chisel(g,[{p:[[0,-.6],[.1,.2],[.05,.7]],a:.26,b:.2},{p:[[.05,1.0],[.05,1.02]],a:.2},{p:[[.05,.6],[-.5,.8],[-.7,1.3]],a:.1,b:.06,z:.1},{p:[[0,-.6],[.5,-.9],[.2,-1.2]],a:.24,b:.08}],{u:3.55,v:15.6,o:-.5,s:.8})
  // A shield under a crown, held by two figures, closes the arch.
  const X=V+R+2.25;g.box(trim,-1.15,1.15,V+R-.2,X+1.6,O-1.4,O+.1,'k');chisel(g,herald(),{u:0,v:X,o:O+.15,s:1.38});for(const e of [-1,1])chisel(g,wing(),{u:e*2.5,v:X+1.35,o:O-.05,s:1.15,flip:e,m:lead})
  const [x,,z]=g.at(0,0,O+.1),y=X+2.1;b.turn(trim,x,z,[[.62,y],[.66,y+.25],[.74,y+.32],[.70,y+.42],[.82,y+.75],[.98,y+1.1],[.90,y+1.12]],low?8:16);if(!low)for(let i=0;i<8;i++){const a=i*PI/4;ball(b,trim,x+.96*cos(a),y+1.2,z+.96*sin(a),.13,5)}
 }
}
// A horse at full stretch and the figure on it with a trumpet.
function fame(b:Body,m:T.Material,x:number,y:number,z:number,yaw:number,low:boolean){
 const C=cos(yaw),S=sin(yaw),n=low?4:7,P=(u:number,v:number,o=0):P3=>[x+C*u+S*o,y+v,z-S*u+C*o],limb=(p:P3[],a:number,e:number)=>b.pipe(m,p,a,n,e,true)
 limb([P(-.95,1.1),P(-.4,1.25),P(.3,1.45),P(.75,1.75)],.40,.36);limb([P(.65,1.7),P(1.0,2.2),P(1.1,2.55)],.30,.17);limb([P(1.02,2.6),P(1.35,2.45),P(1.6,2.2)],.18,.09);limb([P(-1.05,1.15),P(-1.5,1.2),P(-1.9,.7)],.12,.05)
 for(const o of [-.18,.18]){limb([P(.7,1.55,o),P(1.2,1.6+o,o),P(1.3,1.15+o,o)],.14,.06);limb([P(-.85,1.0,o),P(-.65,.55,o),P(-1.0,.3,o),P(-.9,0,o)],.19,.07)}
 limb([P(-.05,1.6),P(-.1,2.2),P(0,2.75)],.26,.22);const [X,Y,Z]=P(.03,3.1);ball(b,m,X,Y,Z,.2,low?5:8);limb([P(0,2.65,.15),P(.45,2.85,.2),P(.7,3.1,.1)],.09,.06);limb([P(.35,3.05,.08),P(1.35,3.35,.0)],.04,.13);for(const o of [-.25,.25])limb([P(-.1,2.6,o*.4),P(-.75,3.3,o),P(-1.25,3.1,o*1.6)],.16,.03);limb([P(0,1.7,.25),P(.15,1.1,.4)],.14,.09)
}
