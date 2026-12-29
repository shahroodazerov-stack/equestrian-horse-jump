// The Great Stables of Chantilly as they stand along the racecourse: 187 metres of pale limestone, built from 1719 on.
// Two wings with ten arched windows each, a pavilion at either end, the dome over the portal in the middle. The walls
// lie on the plan of OpenStreetMap (ODbL), the heights and the carving were read from photographs of the front.
// Everything is counted along one line: u runs to the right as one sees it from the ring, o comes towards the ring.
import * as T from 'three'
import {rand} from '../mesh'
import {Body,type P3} from './body'
import {Face} from './joinery'
import {ball,parapet} from './masonry'
import type {Print} from './parts'
import {statue} from './real/statues'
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
 const r=rand(311);c.fillStyle='#121314';c.fillRect(0,0,w,h);const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba(112,126,138,.50)');g.addColorStop(.35,'rgba(80,88,94,.30)');g.addColorStop(1,'rgba(20,18,15,.2)');c.fillStyle=g;c.fillRect(0,0,w,h)
 const nx=6,ny=16;for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const v=r();c.fillStyle=v<.5?`rgba(168,170,164,${.46*r()*r()})`:`rgba(10,9,8,${.32*r()})`;c.fillRect(i*w/nx,j*h/ny,w/nx,h/ny)}
 c.strokeStyle='#694836';for(let i=0;i<=nx;i++){c.lineWidth=i%3?w*.036:w*.078;c.beginPath();c.moveTo(i*w/nx,0);c.lineTo(i*w/nx,h);c.stroke()}
 for(let j=0;j<=ny;j++){c.lineWidth=j===5||j===11?h*.026:h*.0100;c.beginPath();c.moveTo(0,j*h/ny);c.lineTo(w,j*h/ny);c.stroke()}
}
// The great door, painted in a red brown that has gone chalky: a wheel of iron in the field above it with foliage carved
// round its foot, a carved rail, and two leaves with a trophy, a rosette and swags over a long plain panel. At its foot
// the paint has come off in flakes.
const door=(c:CanvasRenderingContext2D,w:number,h:number)=>{
 const r=rand(77),base='#c08f76';c.fillStyle=base;c.fillRect(0,0,w,h);for(let i=0;i<260;i++){c.fillStyle=`rgba(${r()<.55?'72,40,30':'222,178,156'},${.03+.08*r()})`;c.fillRect(w*r(),h*r(),1+2*r(),h*.04+h*.14*r())}
 // Everything that is carved: its shade, its lit edge, and the wood itself.
 const cut=(p:(d:CanvasRenderingContext2D)=>void,o=1.3)=>{for(const [x,y,q] of [[o,o*1.3,'rgba(46,22,14,.85)'],[-o*.6,-o*.7,'rgba(240,206,186,.75)'],[0,0,'#c99b82']] as const){c.save();c.translate(x,y);c.fillStyle=q;c.beginPath();p(c);c.fill();c.restore()}}
 const leaf=(d:CanvasRenderingContext2D,x:number,y:number,a:number,l:number,b=l*.36)=>{d.moveTo(x,y);d.ellipse(x+l*.5*cos(a),y+l*.5*sin(a),l*.5,b*.5,a,0,7)}
 const frame=(x:number,y:number,a:number,b:number)=>{for(const [d,q] of [[0,'rgba(58,28,20,.75)'],[1.6,'rgba(234,196,176,.55)'],[3.2,'rgba(58,28,20,.55)']] as const){c.strokeStyle=q;c.lineWidth=1.5;c.strokeRect(x+d,y+d,a-2*d,b-2*d)}}
 // The field over the leaves.
 const X=w*.5,Y=h*.165,R=w*.265;cut(d=>{for(const s of [-1,1])for(let i=0;i<15;i++){const t=i/14,x=X+s*w*(.14+.31*t),y=h*(.285-.085*t*t)+4*sin(i*2);leaf(d,x,y,(s>0?0:PI)+s*(-1.5+2.3*mark(i,s)),w*.085*(1.1-.4*t))}},1.5)
 c.fillStyle='#8f6350';c.beginPath();c.arc(X,Y,R*1.12,0,7);c.fill();c.fillStyle='#131414';c.beginPath();c.arc(X,Y,R,0,7);c.fill();c.fillStyle='rgba(120,134,144,.22)';c.beginPath();c.arc(X,Y,R*.96,PI*1.05,PI*1.7);c.lineTo(X,Y);c.fill()
 for(const [o,q] of [[1.4,'#1c0f0a'],[0,'#a3745f']] as const){c.strokeStyle=q;c.lineWidth=w*.020;for(let i=0;i<8;i++){const a=i*PI/4;c.beginPath();c.moveTo(X+o,Y+o);c.lineTo(X+o+R*cos(a),Y+o+R*sin(a));c.stroke()}for(const k of [.52,1.04]){c.beginPath();c.arc(X+o,Y+o,R*k,0,7);c.stroke()}}cut(d=>{for(let i=0;i<8;i++)leaf(d,X,Y,i*PI/4+.4,w*.045)},.8)
 // The rail: a row of small leaves between two mouldings.
 c.fillStyle='rgba(46,24,16,.8)';c.fillRect(0,h*.322,w,h*.006);c.fillStyle='#a87864';c.fillRect(0,h*.328,w,h*.036);cut(d=>{for(let i=0;i<30;i++)leaf(d,w*(i+.2)/30,h*(.346+(i%2?.006:-.006)),i%2?-.6:.6,w*.034)},.7);c.fillStyle='rgba(238,204,184,.7)';c.fillRect(0,h*.364,w,h*.003);c.fillStyle='rgba(40,20,13,.85)';c.fillRect(0,h*.367,w,h*.009)
 for(const s of [0,1]){
  const x=w*(.045+.49*s),a=w*.42,m=x+a/2;frame(x,h*.392,a,h*.262);frame(x+a*.07,h*.715,a*.86,h*.262)
  cut(d=>{// a trophy under the arch of the panel, with leaves that hang down at its sides
   for(let i=0;i<9;i++){const t=(i-4)/4;leaf(d,m+t*a*.36,h*(.432+.022*t*t),-PI/2+t*1.2,a*.20);leaf(d,m+t*a*.40,h*(.440+.030*t*t),PI/2-t*.7,a*.15)}
   for(const e of [-1,1])for(let i=0;i<6;i++)leaf(d,m+e*a*(.40-.012*i),h*(.462+.016*i),PI/2+e*(i%2?.8:-.5),a*.12)
   d.moveTo(m+a*.09,h*.418);d.ellipse(m,h*.418,a*.09,h*.015,0,0,7)})
  cut(d=>{for(let i=0;i<8;i++)leaf(d,m,h*.548,i*PI/4+.2,a*.10)},.9)
  cut(d=>{for(const e of [-1,1]){for(let i=0;i<7;i++){const t=i/6;leaf(d,m+e*a*(.05+.36*t),h*(.632-.030*t*t),e>0?-.5*t:PI+.5*t,a*.13)}}leaf(d,m,h*.640,-PI/2,a*.20)})
  cut(d=>{for(const e of [-1,1])for(let i=0;i<7;i++){const t=i/6;leaf(d,m+e*a*(.04+.34*t),h*(.690-.012*sin(t*PI)),e>0?.4-.9*t:PI-.4+.9*t,a*.12)}leaf(d,m,h*.700,-PI/2,a*.16)})
 }
 c.fillStyle='rgba(30,14,9,.9)';c.fillRect(w*.494,h*.376,w*.012,h*.624);c.fillStyle='rgba(232,196,176,.5)';c.fillRect(w*.507,h*.376,w*.005,h*.624)
 for(let i=0;i<170;i++){const y=1-.22*r()*r(),x=r();c.fillStyle=`rgba(236,214,200,${.35+.5*r()})`;c.fillRect(w*x,h*y,1+2.4*r()*r(),1+2.2*r())}c.fillStyle='rgba(60,36,26,.35)';c.fillRect(0,h*.975,w,h*.025)
}
export function ecuries(b:Body,print:Print,low:boolean,ground:number){
 const stone=paint('ashlar',0xd6bf9a) as M,trim=paint('ashlar',0xe3d1b2) as M,dim=paint('ashlar',0x7b6d5e) as M,old=paint('render',0x9c907c) as M,ashlar=paint('ashlar',0xe2cca8) as M,joint=paint('precast',0x3b2f25) as M,slate=paint('slate',0x66625c) as M,upper=paint('slate',0x1d1b19) as M,high=paint('slate',0x625e57) as M,flat=paint('zinc',0x83827e),lead=paint('zinc',0x5d5c58),edgeLead=paint('zinc',0x706d67),pale=paint('zinc',0x7f8280),ridgeLead=paint('zinc',0x89847c),cap=paint('zinc',0x77756f),timber=paint('timber',0x4a3029),glass=paint('glass',0x23292c),frame=paint('timber',0xd8cdb4)
 const f=new Face(b,front.x,ground,front.z,front.yaw),window_=print.face('stable window',128,300,pane),r=rand(1719)
 // Three hundred years of rain: dark under every ledge, grey where the wall has been washed, warm where it was mended.
 const tone=(u:number,v:number):P3=>{const s=drift(u*.23+9,v*.35),q=drift(u*1.7,v*.22+4),under=max(0,1-abs(v-13.6)/1.6),foot=max(0,1-(v-.6)/2.6),k=.95+.30*(s-.12)-.66*under*(.30+1.1*q*q)-.36*foot*(.3+1.0*q),wash=max(0,q-.45)*1.1,k_=max(.58,k);return [k_*(1-.05*wash),k_*(.985+.02*s),k_*(.93+.07*s+.10*wash)]}
 // The slates: long pale runs under the lead, moss where it stays damp, and blue where a storm took the old ones.
 const wet=(p:P3):P3=>{const [x,y,z]=p,s=drift(x*.55+z*.55,y*.10+3),q=drift(x*.13+z*.17+7,y*.21),e=mark(x*2.3+z,y*3.1),k=.60+.56*s+.26*q+.12*(e-.5);return [k*(1.02-.05*q),k,k*(1.03-.10*s)]}
 // One slope of the roof. The finish draws every slate, the faces only carry what the rain has done to them.
 const slope=(m:M,a:P3,c:P3,d:P3,e:P3)=>{const mix=(p:P3,q:P3,t:number):P3=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t,p[2]+(q[2]-p[2])*t],w=hypot(c[0]-a[0],c[1]-a[1],c[2]-a[2]),l=hypot(e[0]-a[0],e[1]-a[1],e[2]-a[2]),run=m===upper&&!low,n=low?1:max(1,Math.round(w/(run?.85:2.4))),k=low?1:max(1,Math.round(l/1.7))
  for(let i=0;i<k;i++)for(let j=0;j<n;j++){const A=mix(a,e,i/k),B=mix(c,d,i/k),D=mix(a,e,(i+1)/k),C=mix(c,d,(i+1)/k),p=mix(A,B,(j+.5)/n);b.hue=wet(p);if(run){const z=max(0,drift((p[0]+p[2])*1.15,7)*.62+drift((p[0]-p[2])*2.9+5,3)*.38-.40)*(.35+1.5*i/k)*(1.25-.5*mark(j*2.1,i)),q=1+4.2*z;b.hue=[b.hue[0]*q,b.hue[1]*q*1.01,b.hue[2]*q*1.03]}b.quad(m,mix(A,B,j/n),mix(A,B,(j+1)/n),mix(D,C,(j+1)/n),mix(D,C,j/n))}b.hue=undefined}
 // A sheet that shows its face to someone who stands at `eye`.
 const seen=(eye:P3,m:M,p:P3,q:P3,t:P3,o:P3,lay?:P3)=>{const a=[q[0]-p[0],q[1]-p[1],q[2]-p[2]],c=[t[0]-p[0],t[1]-p[1],t[2]-p[2]],n=[a[1]*c[2]-a[2]*c[1],a[2]*c[0]-a[0]*c[2],a[0]*c[1]-a[1]*c[0]];if(n[0]*(eye[0]-p[0])+n[1]*(eye[1]-p[1])+n[2]*(eye[2]-p[2])>0)b.quad(m,p,q,t,o,lay);else b.quad(m,o,t,q,p,lay)}
 // One bay of the front as Aubert cut it. Level joints run through the piers and turn into a fan of rays over a
 // shallow round niche, and in the back of the niche stands the window over a sunk panel.
 const LOW=2.82,TOP=CORNICE-1.8,ROW=(TOP-LOW)/22,SPRING=LOW+16*ROW,R=1.8,RISE=1.5
 const niche=(g:Face,u:number,W:number)=>{
  const V=SPRING,put=(m:M,l:[number,number][],o:number)=>{const turn=l.reduce((n,q,i)=>{const t=l[(i+1)%l.length];return n+q[0]*t[1]-t[0]*q[1]},0),p=turn<0?[...l].reverse():l;for(let i=2;i<p.length;i++)b.tri(m,g.at(p[0][0],p[0][1],o),g.at(p[i-1][0],p[i-1][1],o),g.at(p[i][0],p[i][1],o),g.way(1,0))}
  const block=(p:[number,number][],k=1)=>{const x=p.reduce((n,q)=>n+q[0],0)/p.length,y=p.reduce((n,q)=>n+q[1],0)/p.length,t=tone(x,y),q=k*(.93+.13*mark(x*3.1+u,y*7.7));b.hue=[t[0]*q,t[1]*q,t[2]*q*(.97+.05*mark(y,x))];put(ashlar,p,.06);b.hue=undefined}
  const edge=(t:number,q=0):[number,number]=>[u-(R+q)*cos(t),V+(RISE+q)*sin(t)],rim=(t:number):[number,number]=>{const c=-cos(t),n=sin(t),k=min(abs(c)<1e-4?99:W/2/abs(c),n<1e-4?99:(TOP-V)/n);return [u+c*k,V+n*k]}
  const N=low?6:13,j2=low?0:.012,seam=low?0:.055
  // The joints lie between the blocks and in one plane with them. A dark sheet behind them came through at this distance.
  if(!low){put(joint,[[u-W/2,3.2-seam],[u+W/2,3.2-seam],[u+W/2,3.2],[u-W/2,3.2]],.06);for(let i=0;i<=N;i++){const a=max(0,PI*i/N-j2),e=min(PI,PI*i/N+j2);put(joint,[edge(a),edge(e),rim(e),rim(a)],.06)}}
  if(low){block([[u-W/2,LOW],[u+W/2,LOW],[u+W/2,3.2],[u-W/2,3.2]]);for(const s of [-1,1])block([[u+s*W/2,3.2],[u+s*R,3.2],[u+s*R,V],[u+s*W/2,V]])}
  else{block([[u-W/2,LOW],[u+W/2,LOW],[u+W/2,3.2-seam],[u-W/2,3.2-seam]]);for(let i=0,n=16;i<n;i++){const v=max(3.2,LOW+i*ROW),t=LOW+(i+1)*ROW-seam;if(t-v<.1){if(t+seam>3.2)for(const s of [-1,1])put(joint,[[u+s*W/2,3.2],[u+s*R,3.2],[u+s*R,t+seam],[u+s*W/2,t+seam]],.06);continue}for(const s of [-1,1]){block([[u+s*W/2,v],[u+s*R,v],[u+s*R,t],[u+s*W/2,t]]);put(joint,[[u+s*W/2,t],[u+s*R,t],[u+s*R,t+seam],[u+s*W/2,t+seam]],.06)}}}
  for(let i=0;i<N;i++){const a=PI*i/N+j2,e=PI*(i+1)/N-j2,p=rim(a),q=rim(e),c:[number,number][]=abs(p[0]-q[0])>.01&&abs(p[1]-q[1])>.01?[[abs(p[0]-u)>abs(q[0]-u)?p[0]:q[0],TOP]]:[];block([edge(a),p,...c,q,edge(e)],i===(N-1)/2?1.05:1)}
  // The niche: its reveal, the back with the frame of the window, the sill and the panel.
  const eye=g.at(u,V-2.4,9),D=-.36,r=1.15,U=V-.06,n=low?6:10,out=(t:number,o:number)=>{const [x,y]=edge(t);return g.at(x,y,o)},inn=(t:number,o:number,q=0)=>g.at(u-(r+q)*cos(t),U+(.62+q)*sin(t),o)
  for(const s of [-1,1]){seen(eye,dim,g.at(u+s*R,3.2,.06),g.at(u+s*R,3.2,D),g.at(u+s*R,V,D),g.at(u+s*R,V,.06),[0,1,0]);b.hue=tone(u+s,6);put(ashlar,[[u+s*r,4.25],[u+s*R,4.25],[u+s*R,V],[u+s*r,U]],D);b.hue=undefined;seen(eye,dim,g.at(u+s*r,4.25,D),g.at(u+s*r,4.25,-.92),g.at(u+s*r,U,-.92),g.at(u+s*r,U,D),[0,1,0]);if(!low)g.box(trim,u+s*(r+.10)-.10,u+s*(r+.10)+.10,4.25,U,D,D+.09,'kb')}
  for(let i=0;i<n;i++){const a=PI*i/n,e=PI*(i+1)/n;seen(eye,dim,out(a,.06),out(e,.06),out(e,D),out(a,D));{const q=(t:number):[number,number]=>[u-r*cos(t),U+.62*sin(t)];put(ashlar,[q(a),q(e),edge(e),edge(a)],D)}seen(eye,dim,inn(a,D),inn(e,D),inn(e,-.92),inn(a,-.92));if(!low){seen(eye,trim,inn(a,D+.09),inn(e,D+.09),inn(e,D+.09,.2),inn(a,D+.09,.2));seen(eye,trim,inn(a,D+.09,.2),inn(e,D+.09,.2),inn(e,D,.2),inn(a,D,.2))}}
  g.sheet(ashlar,u-R,3.2,u+R,4.25,D);g.box(trim,u-r-.34,u+r+.34,4.08,4.25,-.92,D+.20,'b');if(!low){g.box(trim,u-r-.12,u+r+.12,3.36,3.98,D,D+.07,'k')}
  print.quad(g.at(u-r,4.25,-.90),g.at(u+r,4.25,-.90),g.at(u+r,U+.62,-.90),g.at(u-r,U+.62,-.90),window_)
 }
 // A pier or a strip of wall without a window: the same level joints, cut into one flat face.
 const level=(g:Face,a:number,c:number,v0:number,v1:number,o:number,k0=1)=>{
  if(low){g.sheet(ashlar,a,v0,c,v1,o);return}
  const n=max(1,Math.round((v1-v0)/ROW)),h=(v1-v0)/n,parts=c-a>5?5:c-a>2.4?3:2
  for(let i=0;i<n;i++)for(let j=0;j<parts;j++){const x=a+(c-a)*j/parts,X=a+(c-a)*(j+1)/parts,v=v0+i*h,t=tone((x+X)/2+a*.3,v),q=k0*(.86+.24*mark(x*3.1,v*7.7+a));b.hue=[t[0]*q,t[1]*q,t[2]*q*(.97+.05*mark(v,x))];g.sheet(ashlar,x,v,X,v+h-.045,o);b.hue=undefined;if(!j)g.sheet(joint,a,v+h-.045,c,v+h,o)}b.hue=undefined
 }
 // A stretch of wall with n windows, its plinth, frieze and cornice, and the balusters over it.
 const wall=(g:Face,u0:number,u1:number,n:number,o:{rail?:boolean,ends?:string}={})=>{
  const W=(u1-u0)/n;for(let i=0;i<n;i++)niche(g,u0+(i+.5)*W,W);for(let i=0,m=low?1:n*7;i<m;i++){const a=u0+(u1-u0)*i/m,c=u0+(u1-u0)*(i+1)/m,q=tone(a,12.9);b.hue=q;g.sheet(ashlar,a,TOP,c,CORNICE-1,.06);b.hue=undefined}
  // Below the sills the blocks are larger and stand out by a hand.
  const block_=(a:number,c:number,v0:number,v1:number,o:number,at_:string)=>{const q=tone((a+c)/2,v0+.6),t=.74+.40*mark(a*3.7,v0*5.1);b.hue=[q[0]*t,q[1]*t*.985,q[2]*t*(.92+.08*mark(v0,a))];g.box(stone,a,c,v0,v1,-.1,o,at_);b.hue=undefined}
  if(low)for(let i=0;i<2;i++)block_(u0+(u1-u0)*i/2,u0+(u1-u0)*(i+1)/2,-2.6,2.82,.14,'kb'+(i?'l':'r'))
  else{g.sheet(joint,u0,-2.6,u1,2.78,.095);for(let j=0;j<6;j++){const v=-.42+.54*j;let x=u0;while(x<u1-.01){let w=.62+1.15*mark(x*2.3,j*4.1);if(u1-x-w<.5)w=u1-x;const o=.12+.035*mark(x,j);block_(x+.014,x+w-.014,v+.016,min(2.82,v+.524),o,'kb');x+=w}}}
  g.box(trim,u0,u1,CORNICE-1.95,CORNICE-1.75,0,.20,'k');const top=low?1:n*2;for(let i=0;i<top;i++){const a=u0+(u1-u0)*i/top,c=u0+(u1-u0)*(i+1)/top,q=.90+.14*mark(i,u0);b.hue=[q,q*.985,q*.95];g.box(stone,a,c,CORNICE-1.0,CORNICE-.42,-.1,.06,'kbt'+(i?'l':'')+(i<top-1?'r':''));b.hue=undefined}
  g.box(trim,u0-.1,u1+.1,CORNICE-.42,CORNICE-.16,-.2,.42,'k');g.box(dim,u0-.25,u1+.25,CORNICE-.16,CORNICE+.10,-.2,.66,'k');if(!low)for(let i=0,m=Math.round((u1-u0)/.62);i<m;i++)g.box(trim,u0+(i+.3)*(u1-u0)/m,u0+(i+.75)*(u1-u0)/m,CORNICE-.62,CORNICE-.42,.0,.32,'kt')
  if(o.rail!==false)for(let i=0;i<n;i++){const c=u0+(i+.5)*W,l=c-W*.335,e=c+W*.335;parapet(g,trim,l,e,CORNICE+.10,.05,1.32,low,W*.67,.38)
   for(const [p,q] of [[c-W/2,l],[e,c+W/2]] as const){const t=.88+.16*mark(p,3.1);b.hue=[t,t*.985,t*.95];g.box(ashlar,p,q,CORNICE+.10,CORNICE+1.26,-.20,.24,'blr');g.box(trim,p,q,CORNICE+1.26,CORNICE+1.42,-.26,.31,'blr');b.hue=undefined}}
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
 const chimney=(g:Face,u:number,v:number,o:number,h:number,w=1.5)=>{b.hue=[1.02,1.0,.96];g.box(ashlar,u-w/2,u+w/2,v,v+h,o-.45,o+.45,'b');b.hue=undefined;g.box(trim,u-w/2-.12,u+w/2+.12,v+h-.5,v+h-.28,o-.57,o+.57);g.box(dim,u-w/2-.08,u+w/2+.08,v+h,v+h+.16,o-.53,o+.53,'b');if(!low&&mark(u,v)<.75)for(let i=0;i<2;i++){const [x,y,z]=g.at(u+(i-.5)*w*.36,v+h+.16,o);b.turn(paint('brick',0xb9683f),x,z,[[.15,y],[.12,y+.5],[.15,y+.55]],6)}}
 const line=(m:T.Material,a:P3,c:P3,w:number)=>b.bar(m,a,c,w,w*.7,false)
 // ---- the two wings
 for(const [u0,u1,lean] of [[-72.7,-14.6,0],[15.3,74.1,1]] as const){
  wall(f,u0,u1,10);const o0=-19,s=low?1.5:.30,h0=u0+(lean?6.2:1.2),h1=u1-(lean?1.2:6.2)
  slope(slate,f.at(u0,CORNICE+.1,-.9),f.at(u1,CORNICE+.1,-.9),f.at(u1,BREAK,-2.7),f.at(u0,BREAK,-2.7));slope(upper,f.at(u0,BREAK+.05,-2.7),f.at(u1,BREAK+.05,-2.7),f.at(h1,RIDGE,-9.4),f.at(h0,RIDGE,-9.4));for(const [x,h] of [[u0,h0],[u1,h1]])seen(f.at(x+(x===u0?-50:50),60,0),upper,f.at(x,BREAK+.05,-2.7),f.at(x,BREAK+.05,-16.2),f.at(h,RIDGE,-9.4+.01),f.at(h,RIDGE,-9.4-.01));for(const [x,h] of [[u0,h0],[u1,h1]]){seen(f.at(x+(x===u0?-50:50),20,0),slate,f.at(x,CORNICE,-.9),f.at(x,CORNICE,o0),f.at(x,BREAK,-16.2),f.at(x,BREAK,-2.7));for(const o of [-2.7,-16.2])line(flat,f.at(x,BREAK+.05,o),f.at(h,RIDGE,-9.4),.30)}
  slope(upper,f.at(u1,BREAK+.05,-16.2),f.at(u0,BREAK+.05,-16.2),f.at(h0,RIDGE,-9.4),f.at(h1,RIDGE,-9.4));slope(slate,f.at(u1,CORNICE,o0),f.at(u0,CORNICE,o0),f.at(u0,BREAK,-16.2),f.at(u1,BREAK,-16.2));f.box(stone,u0,u1,-2,CORNICE,o0,-10,'fblrt')
  line(flat,f.at(u0,BREAK+.05,-2.62),f.at(u1,BREAK+.05,-2.62),.34);line(flat,f.at(h0,RIDGE+.05,-9.4),f.at(h1,RIDGE+.05,-9.4),.36)
  const W=(u1-u0)/10;for(let i=0;i<10;i++)lucarne(f,u0+(i+.5)*W,16.62,-1.05,1.07,1.2)
  // The chimneys stand behind the ridge, one of them crooked, two gone.
  for(let i=0;i<5;i++)chimney(f,u0+(i*2+1)*W+(lean?.4:-.3)*(i%2),RIDGE-1.0,-10.6,2.5+.12*r(),1.45)
  {const u=lean?u0+13.4:u1-13.4,[X,Y,Z]=f.at(u,RIDGE,-9.4);b.turn(lead,X,Z,[[.34,Y-.2],[.30,Y+.35],[.16,Y+.55],[.20,Y+.8],[.42,Y+1.15],[.46,Y+1.6],[.22,Y+1.85],[.30,Y+2.1],[.20,Y+2.5],[.06,Y+2.95],[0,Y+3.05]],low?6:10)}
  // Pipes of lead take the rain down in the corners.
  for(const u of [u0+.5,u1-.5])b.pipe(lead,[f.at(u,CORNICE-.4,.22),f.at(u,0,.22)],.10,low?4:6)
 }
 // ---- the pavilions at both ends: a step forward, a taller roof, four chimneys
 for(const [u0,u1] of [[-94.7,-72.7],[74.1,95]] as const){
  const O=1,D=-21.5,g=new Face(b,...f.at(0,0,O),front.yaw),m=(u0+u1)/2;wall(g,u0,u1,3)
  const outer=u0<0?-1:1,side=new Face(b,...f.at(outer<0?u0:u1,0,outer<0?D+O:O),front.yaw+(outer<0?-PI/2:PI/2)),L=-D
  wall(side,0,L,3);f.box(stone,outer<0?u1-.9:u0,outer<0?u1:u0+.9,-2,CORNICE,O-2,O,'kbt');f.box(stone,u0,u1,-2,CORNICE,D+O,D+O+1,'fbt')
  const P=(u:number,v:number,o:number)=>f.at(u,v,o),a=1.1,t=24.1,q=2.9,s=low?1.6:.5,F=O-a,B=D+O+a
  slope(slate,P(u0+a,CORNICE+.1,F),P(u1-a,CORNICE+.1,F),P(u1-q,t,F-1.9),P(u0+q,t,F-1.9));slope(slate,P(u1-a,CORNICE+.1,F),P(u1-a,CORNICE+.1,B),P(u1-q,t,B+1.9),P(u1-q,t,F-1.9));slope(slate,P(u0+a,CORNICE+.1,B),P(u0+a,CORNICE+.1,F),P(u0+q,t,F-1.9),P(u0+q,t,B+1.9));slope(slate,P(u1-a,CORNICE+.1,B),P(u0+a,CORNICE+.1,B),P(u0+q,t,B+1.9),P(u1-q,t,B+1.9))
  const top=26.2,c0=P(m-1.4,top,O+D/2),c1=P(m+1.4,top,O+D/2),e=[P(u0+q-.3,t,F-1.6),P(u1-q+.3,t,F-1.6),P(u1-q+.3,t,B+1.6),P(u0+q-.3,t,B+1.6)]
  slope(slate,e[0],e[1],c1,c0);slope(slate,e[2],e[3],c0,c1);b.tri(slate,e[1],e[2],c1);b.tri(slate,e[3],e[0],c0);for(let i=0;i<4;i++)line(flat,e[i],e[(i+1)%4],.42);line(flat,c0,c1,.4);for(const [p,w] of [[e[0],c0],[e[3],c0],[e[1],c1],[e[2],c1]])line(flat,p,w,.3)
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
   for(const [a,c] of [[0,l/2-7.4],[l/2+7.4,l]] as const){level(g,a,c,3.1,CORNICE-1,.04);g.box(stone,a,c,-2.6,3.1,-.1,.14,'kb');g.box(trim,a-.1,c+.1,CORNICE-.42,CORNICE-.16,-.2,.42,'k');g.box(dim,a-.2,c+.2,CORNICE-.16,CORNICE+.1,-.2,.66,'k');g.box(stone,a,c,CORNICE-1.02,CORNICE-.4,-.1,.05,'k');parapet(g,trim,a,c,CORNICE+.1,.05,1.32,low,2.2,.4)}
  }
  // The slates of the dome: steep to a gutter of lead at twenty-five metres, then flatter to the crown of lead that carries the statue.
  const mix=(p:P3,q:P3,t:number):P3=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t,p[2]+(q[2]-p[2])*t]
  const zone=(m:M|null,r0:number,v0:number,r1:number,v1:number,each?:(p:P3,q:P3,t:P3,s:P3,i:number)=>void)=>{const A=ring(r0,1),C=ring(r1,1);for(let i=0;i<8;i++){const k=(i+1)%8,p=f.at(A[i][0],v0,A[i][1]),q=f.at(A[k][0],v0,A[k][1]),t=f.at(C[k][0],v1,C[k][1]),s=f.at(C[i][0],v1,C[i][1]);if(m){if(m===high||m===upper)slope(m,p,q,t,s);else b.quad(m,p,q,t,s)}each?.(p,q,t,s,i)}}
  // The face that p, q and s span, pushed out by d.
  const off=(p:P3,q:P3,s:P3,d:number)=>{const n:P3=[(q[1]-p[1])*(s[2]-p[2])-(q[2]-p[2])*(s[1]-p[1]),(q[2]-p[2])*(s[0]-p[0])-(q[0]-p[0])*(s[2]-p[2]),(q[0]-p[0])*(s[1]-p[1])-(q[1]-p[1])*(s[0]-p[0])],l=hypot(...n)||1;return (o:P3,k=d):P3=>[o[0]+n[0]/l*k,o[1]+n[1]/l*k,o[2]+n[2]/l*k]}
  // A small vent of zinc between the slates, a triangle that stands up like a tent.
  const vent=(P:P3,U:P3,V:P3,out:(o:P3,k?:number)=>P3)=>{const l:P3=[P[0]-U[0]*.21,P[1]-U[1]*.21,P[2]-U[2]*.21],r_:P3=[P[0]+U[0]*.21,P[1]+U[1]*.21,P[2]+U[2]*.21],T_:P3=[P[0]+V[0]*.36,P[1]+V[1]*.36,P[2]+V[2]*.36];b.tri(pale,out(l,.22),out(r_,.22),out(T_,.03));b.tri(lead,out(l,.02),out(l,.22),out(T_,.03));b.tri(lead,out(r_,.22),out(r_,.02),out(T_,.03))}
  const unit=(p:P3,q:P3):P3=>{const l=hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2])||1;return [(q[0]-p[0])/l,(q[1]-p[1])/l,(q[2]-p[2])/l]}
  const steep:[number,number][]=[[14.2,CORNICE+.2],[13.75,18.5],[13.05,22.9],[12.8,24.35]]
  for(let j=1;j<steep.length;j++)zone(high,steep[j-1][0],steep[j-1][1],steep[j][0],steep[j][1],(p,q,t,s,i)=>{
   if(low||i>2&&i<6)return
   // Cushions of lead over the corners, one on the other like the stones at the edge of a house.
   const out=off(p,q,s,.15),h=hypot(s[0]-p[0],s[1]-p[1],s[2]-p[2]),n=Math.round(h/.47),W_=hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2])
   for(let m=0;m<n;m++){const a0=(m+.06)/n,a1=(m+.80)/n,k=(m%2?1.02:1.16)/W_,h_=.80+.30*mark(m*3.3+j,i),l0=mix(p,s,a0),l1=mix(p,s,a1),r0=mix(q,t,a0),r1=mix(q,t,a1);b.hue=[h_,h_*1.01,h_*1.02]
    for(const [A,B,C,D] of [[l0,mix(l0,r0,k),mix(l1,r1,k),l1],[mix(l0,r0,1-k),r0,r1,mix(l1,r1,1-k)]] as const){b.quad(edgeLead,out(A),out(B),out(C),out(D));b.quad(pale,out(D),out(C),C,D);b.quad(lead,A,B,out(B),out(A));b.quad(edgeLead,out(A),out(D),D,A);b.quad(edgeLead,B,C,out(C),out(B))}}
   b.hue=undefined
   const U=unit(p,q),V=unit(p,s),flat_=off(p,q,s,0),cols=i?2:7;for(let c=0;c<cols;c++)if(mark(c*5.1+j,i*3+1)<(i?.45:.72)&&!(i&&j===2)&&!(!i&&c>1&&c<5&&j<3))vent(mix(mix(p,q,.13+.74*(c+.5*(j%2))/cols),mix(s,t,.13+.74*(c+.5*(j%2))/cols),.35+.3*mark(c,j)),U,V,flat_)
  })
  // Under the edge a band of lead, a strip in the shade, and the roll of the gutter with its nosing.
  zone(edgeLead,12.80,24.35,12.97,24.40);zone(edgeLead,12.97,24.40,12.95,24.68);zone(edgeLead,12.95,24.68,12.71,24.74);zone(high,12.71,24.74,12.63,25.18);zone(lead,12.63,25.18,13.30,25.30);zone(pale,13.30,25.30,13.47,25.52);zone(pale,13.47,25.52,13.37,25.78);zone(edgeLead,13.37,25.78,12.90,25.95)
  const flats:[number,number][]=[[12.95,25.9],[8.3,28.55],[3.70,31.2]]
  for(let j=1;j<flats.length;j++)zone(upper,flats[j-1][0],flats[j-1][1],flats[j][0],flats[j][1],(p,q,t,s,i)=>{
   const out=off(p,q,s,.10),W0=hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2]),W1=hypot(t[0]-s[0],t[1]-s[1],t[2]-s[2]);
   // The hips lie under two rolls of lead, wide enough to walk on.
   for(const [w0,w1,m] of [[.50,.40,ridgeLead],[.17,.14,pale]] as const){const o=m===pale?.17:.10;b.quad(m,out(p,o),out(mix(p,q,w0/W0),o-.05),out(mix(s,t,w1/W1),o-.05),out(s,o));b.quad(m,out(mix(p,q,1-w0/W0),o-.05),out(q,o),out(t,o),out(mix(s,t,1-w1/W1),o-.05))}
   if(low||i>2&&i<6)return
   const U=unit(p,q),V=unit(p,s),flat_=off(p,q,s,0),cols=i?2:5;if(j===1)for(let c=0;c<cols;c++)vent(mix(mix(p,q,.16+.68*(c+.5)/cols),mix(s,t,.16+.68*(c+.5)/cols),.10+.03*mark(c,i)),U,V,flat_);else if(!i)for(const c of [.3,.7])vent(mix(mix(p,q,c),mix(s,t,c),.35),U,V,flat_)
   // Where it meets the crown the middle slope has a sheet of lead with a shell on it.
   if(j===2&&i<3&&i!==1){const a_=mix(p,s,.46),c_=mix(q,t,.46),k=i?.30:.34;b.quad(pale,out(mix(a_,c_,k+.05)),out(mix(a_,c_,1-k-.05)),out(mix(s,t,1-k+.16)),out(mix(s,t,k-.16)))}
  })
  // The crown: a drum of lead that swells and draws in under the plinth, ribbed at its eight corners.
  const crown:[number,number,M][]=[[3.72,31.05,ridgeLead],[3.98,31.22,pale],[3.98,31.50,ridgeLead],[3.62,31.66,cap],[3.30,31.95,cap],[2.72,32.42,cap],[1.98,32.82,cap],[1.62,33.12,pale],[1.58,33.26,cap]]
  for(let j=1;j<crown.length;j++)zone(crown[j][2],crown[j-1][0],crown[j-1][1],crown[j][0],crown[j][1],(p,_q,_t,s)=>{if(j>3&&j<8)line(ridgeLead,p,s,.22)});{const T_=ring(1.58,1),C=f.at(mid,33.3,o1-HU);for(let i=0;i<8;i++){const k=(i+1)%8;b.tri(cap,f.at(T_[i][0],33.26,T_[i][1]),f.at(T_[k][0],33.26,T_[k][1]),C)}}
  const O_=o1-HU;f.box(lead,mid-1.36,mid+1.36,33.2,33.4,O_-1.1,O_+1.1,'bk');f.box(cap,mid-1.25,mid+1.25,33.4,33.92,O_-1.0,O_+1.0,'bk');f.box(pale,mid-1.33,mid+1.33,33.92,34.05,O_-1.08,O_+1.08,'k')
  const [X,Y,Z]=f.at(mid,0,O_)
  // The Fame of Coysevox, whose copy in lead the town put back up there in 1989.
  const top=new Face(b,X,Y,Z,front.yaw);if(!statue(b,top,lead,'fame',{u:0,v:34.05,o:0,h:3.75,flip:1,low,dirt:.9}))fame(b,lead,X,Y+34.05,Z,front.yaw,low)
  // Scrolls of lead at the corners of the crown, and leaves that run out from them down the hips.
  if(!low){const A=ring(3.95,1),C=ring(7.0,1);for(const i of [7,0,1,2]){const [u,o]=A[i],[x,q]=C[i],l=hypot(x-u,q-o),e=(x-u)/l,c=(q-o)/l;
    for(const k of [-1,1]){const S=(t:number,R:number):P3=>f.at(u-c*k*.34+e*(R*cos(t)-.02),31.55+R*sin(t),o+e*k*.34+c*(R*cos(t)-.02));b.pipe(edgeLead,Array.from({length:9},(_,n)=>S(n*.72-.6,.34-.03*n)),.13,5,.07)}
    for(let k=0;k<6;k++){const t=.10+k*.15,h=31.2-(l*t)*.60,w=.40-.045*k;for(const [d,z] of [[0,.10],[-.24,.03],[.24,.03]] as const){const p=f.at(u+e*l*t-c*d*w*1.6,h+z+.06,o+c*l*t+e*d*w*1.6),n=f.at(u+e*l*(t+.12)-c*d*w*2.6,h-l*.12*.6+z*.4+.05,o+c*l*(t+.12)+e*d*w*2.6);b.pipe(k%2?ridgeLead:edgeLead,[p,n],w*.36,5,w*.10)}}}
   const g=new Face(b,...f.at(mid,0,O_+5.10),front.yaw);chisel(g,garland(1.1),{u:0,v:30.55,o:-.10,s:.78,m:edgeLead})}
  // Round windows of stone look out of the slates on the slanting sides, with a garland under each.
  for(const i of [1,7]){const A=ring(14.35,1),[u,o]=A[i],[x,q]=A[(i+1)%8],g=new Face(b,...f.at((u+x)/2,0,(o+q)/2),front.yaw+(i===1?PI/4:-PI/4)),V=20.9,N=low?8:16;for(let j=0;j<N;j++){const a=2*PI*j/N,e=2*PI*(j+1)/N,P=(R:number,t:number,k:number)=>g.at(R*cos(t),V+R*1.42*sin(t),k-.62);b.quad(trim,P(1.05,a,.35),P(1.62,a,.35),P(1.62,e,.35),P(1.05,e,.35));b.quad(trim,P(1.62,a,.35),P(1.62,a,.0),P(1.62,e,.0),P(1.62,e,.35));b.quad(lead,P(1.60,a,.02),P(1.60,a,-1.8),P(1.60,e,-1.8),P(1.60,e,.02));b.quad(dim,P(1.05,e,.35),P(1.05,a,.35),P(1.05,a,.08),P(1.05,e,.08));if(!low){b.quad(timber,P(.50,a,.14),P(.58,a,.14),P(.58,e,.14),P(.50,e,.14));b.quad(timber,P(.96,a,.14),P(1.06,a,.14),P(1.06,e,.14),P(.96,e,.14));if(!(j%2)){const c=.035;b.quad(timber,P(.12,a-c*3,.13),P(1.05,a-c*.8,.13),P(1.05,a+c*.8,.13),P(.12,a+c*3,.13))}};b.tri(glass,g.at(0,V,.1-.62),P(1.05,a,.1),P(1.05,e,.1))}chisel(g,garland(1.25),{u:0,v:V+2.25,o:-.45,s:1.25});chisel(g,garland(.95),{u:0,v:V-2.7,o:-.28,s:.9});if(!low)for(const e of [-1,1])for(const [y,q] of [[1.1,.55],[.05,.62],[-1.0,.55]] as const)chisel(g,garland(.62),{u:e*(1.78-.18*abs(y)),v:V-.2+y,o:-.42,s:q})}
 }
 // The portal stands before the wall: a deep round arch on groups of pilasters, the door in it, and horses in the field above.
 {
  const g=new Face(b,...f.at(mid,0,o1),front.yaw),R=6.15,V=13.9,D=.95,I=V-D,O=1.35,N=low?10:45,big:P3=[.97,.965,.94]
  for(const s of [-1,1]){
   b.hue=big;g.box(ashlar,s>0?4.55:-7.4,s>0?7.4:-4.55,-2.6,I+.6,-.2,O,'kb');b.hue=undefined;if(!low)level(g,s>0?4.57:-7.38,s>0?7.38:-4.57,.4,12.4-D,O+.12,.97)
   for(const u of [5.15,6.75]){g.box(trim,s*u-.5,s*u+.5,1.9,12.4-D,O,O+.28,low?'kb':'kbf');if(!low)level(g,s*u-.5,s*u+.5,1.9,12.4-D,O+.28,1.03);g.box(trim,s*u-.66,s*u+.66,.4,1.9,O,O+.42,'kb');g.box(trim,s*u-.62,s*u+.62,12.4-D,13.3-D,O,O+.44,'k');if(!low){for(const y of [12.5-D,12.9-D])g.box(trim,s*u-.7,s*u+.7,y+.25,y+.38,O,O+.56,'k');for(const e of [-1,1])for(const [R_,o] of [[.26,.50],[.15,.56],[.06,.61]] as const){const C=(t:number):P3=>g.at(s*u+e*.60+R_*cos(t),12.42-D+R_*sin(t),O+o);for(let q=0;q<10;q++){const a=q*PI/5,c=a+PI/5;b.tri(trim,g.at(s*u+e*.60,12.42-D,O+o),C(a),C(c));b.quad(dim,C(a),g.at(s*u+e*.60+R_*cos(a),12.42-D+R_*sin(a),O+.26),g.at(s*u+e*.60+R_*cos(c),12.42-D+R_*sin(c),O+.26),C(c))}}chisel(g,garland(.62),{u:s*u,v:12.0-D,o:O+.27,s:.58})}}
   g.box(trim,s>0?4.45:-7.55,s>0?7.55:-4.45,I-.5,I-.1,-.2,O+.5,'k');g.box(dim,s>0?4.35:-7.75,s>0?7.75:-4.35,I-.1,I+.35,-.2,O+.75,'k');g.box(ashlar,s>0?6.5:-7.4,s>0?7.4:-6.5,I+.3,V+.05,-2.6,.35,'kb');g.box(trim,s>0?6.5:-7.55,s>0?7.55:-6.5,V+.05,V+.6,-2.6,.75,'k');for(const [q0,q1,o] of [[6.0,R+.55,O+.35],[5.05,6.0,O-.02],[4.55,5.05,O-.5]] as const)g.box(trim,s>0?q0:-q1,s>0?q1:-q0,I+.3,V+.36,-2.4,o,'kbt')
   // On either side of the arch, over the cornice, trophies of the hunt.
   g.box(trim,s*8.7-1.25,s*8.7+1.25,CORNICE+.1,15.75,-.4,.9,'b');g.box(dim,s*8.7-1.35,s*8.7+1.35,15.75,15.92,-.5,1.0,'b');if(!statue(b,g,old,'boar',{u:s*8.8,v:15.9,o:.25,h:3.25,flip:s,deep:.8,low,dirt:1.25}))chisel(g,hunt(),{u:s*8.75,v:16.8,o:.05,s:.98,flip:s})
  }
  // The arch in three steps, each deeper than the one before.
  const P=(q:number,t:number,o:number,up=0)=>g.at(-q*cos(t),V+.35+up+q*sin(t),o)
  for(let j=0;j<N;j++){const a=PI*j/N,e=PI*(j+1)/N;for(const [q0,q1,o] of [[6.0,R+.55,O+.35],[5.05,6.0,O-.02],[4.55,5.05,O-.5]] as const){const cut_=low||q1>R?0:.085*(e-a),t_=.80+.30*mark(j*1.7,q0);b.hue=[t_,t_*.99,t_*.96];b.quad(trim,P(q0,a+cut_,o),P(q0,e-cut_,o),P(q1,e-cut_,o),P(q1,a+cut_,o));b.hue=undefined;if(cut_){b.quad(joint,P(q0,a,o),P(q0,a+cut_,o),P(q1,a+cut_,o),P(q1,a,o));b.quad(joint,P(q0,e-cut_,o),P(q0,e,o),P(q1,e,o),P(q1,e-cut_,o))}b.quad(dim,P(q0,e,o),P(q0,a,o),P(q0,a,o-.75),P(q0,e,o-.75))}
   b.quad(trim,P(R+.55,a,O+.35),P(R+.55,e,O+.35),P(R+.55,e,-2.4),P(R+.55,a,-2.4));b.tri(stone,g.at(0,V+.35,-.55),P(4.6,e,-.55),P(4.6,a,-.55))}
  // Under it the wall goes back, with the door in a frame of its own.
  g.box(stone,-4.6,-2.55,-2.6,V+.35,-1.4,-.55,'kbt');g.box(stone,2.55,4.6,-2.6,V+.35,-1.4,-.55,'kbt');g.box(stone,-2.55,2.55,10.2,V+.35,-1.4,-.55,'kt');g.box(stone,-2.55,2.55,8.7,10.3,-1.5,-1.16,'kb');if(!low)for(const [a,c,v] of [[-4.55,-2.75,0],[2.75,4.55,0],[-2.75,2.75,10.8]] as const)level(g,a,c,v,13.0,-.44,.98)
  for(const s of [-1,1]){g.box(trim,s*2.4-.3,s*2.4+.3,0,9.0,-.55,-.2,'kb');g.sheet(dim,s>0?4.55:-4.56,-2,s>0?4.56:-4.55,V)}
  const a0=print.face('stable door',220,500,door);print.quad(g.at(-2.15,-.1,-1.1),g.at(2.15,-.1,-1.1),g.at(2.15,10.0,-1.1),g.at(-2.15,10.0,-1.1),a0)
  for(let j=0;j<(low?6:10);j++){const n=low?6:10,a=PI*j/n,e=PI*(j+1)/n,Q=(q:number,t:number,o:number)=>g.at(-q*cos(t),8.9+q*.62*sin(t),o);b.quad(trim,Q(2.1,a,-.2),Q(2.1,e,-.2),Q(2.75,e,-.2),Q(2.75,a,-.2));b.quad(dim,Q(2.1,e,-.2),Q(2.1,a,-.2),Q(2.1,a,-1.1),Q(2.1,e,-1.1));b.quad(trim,Q(2.75,a,-.2),Q(2.75,e,-.2),Q(2.75,e,-.6),Q(2.75,a,-.6))}
  chisel(g,garland(1.5),{u:0,v:10.55,o:-.2,s:.90});for(const s of [-1,1])chisel(g,garland(.7),{u:s*3.0,v:10.7,o:-.25,s:.6});g.box(trim,-3.9,3.9,13.0-D,13.45-D,-.6,-.1,'k');g.box(dim,-4.15,4.15,13.45-D,13.7-D,-.6,.1,'k')
  // Three horses come out of the water in the round field.
  const wet_=statue(b,g,trim,'marly',{u:-2.35,v:13.2,o:-.42,h:4.1,flip:-1,deep:.42,low,dirt:1.1})
  if(wet_){statue(b,g,trim,'marly',{u:2.25,v:13.15,o:-.44,h:3.85,deep:.40,low,dirt:1.1});statue(b,g,trim,'marly',{u:.1,v:13.3,o:-.50,h:3.4,turn:PI,deep:.34,low,dirt:1.2});chisel(g,shore(4.2,low?7:16),{u:0,v:13.1,o:-.40})}
  else{
   chisel(g,shore(4.0,low?7:16),{u:0,v:14.3,o:-.55});for(const [u,v,e,q,o] of [[-2.35,16.05,1,.2,-.62],[2.1,16.1,-1,.35,-.52],[-.35,15.8,1,0,-.42]] as const)chisel(g,horse(q),{u,v,o,s:.92,flip:e})
   chisel(g,[{p:[[0,-.6],[.1,.2],[.05,.7]],a:.26,b:.2},{p:[[.05,1.0],[.05,1.02]],a:.2},{p:[[.05,.6],[-.5,.8],[-.7,1.3]],a:.1,b:.06,z:.1},{p:[[0,-.6],[.5,-.9],[.2,-1.2]],a:.24,b:.08}],{u:3.55,v:15.6,o:-.5,s:.8})
  }
  // A shield under a crown, held by two figures, closes the arch.
  const X=V+R+2.0;g.box(trim,-.95,.95,V+R-.2,X+1.3,O-1.4,O+.1,'k');const crest=statue(b,g,old,'arms',{u:0,v:X-1.8,o:O+.42,h:4.1,deep:1.5,low,dirt:1.3})
  if(crest)for(const e of [-1,1]){statue(b,g,old,'nymph',{u:e*2.45,v:X-1.75-.12*e,o:O+.10,h:3.65+.1*e,flip:-e,deep:.85,low,dirt:1.3});chisel(g,wing(),{u:e*2.7,v:X+.95,o:O-.35,s:1.3,flip:e,m:lead});for(const [u,v,q] of [[3.85,-2.05,1.15],[4.75,-2.75,.95],[5.45,-3.5,.7]] as const)chisel(g,garland(q),{u:e*u+.1*e*mark(u,e),v:X+v+.15*mark(e,u),o:O+.08,s:q*.95})}
  else{chisel(g,herald(),{u:0,v:X,o:O+.15,s:1.12});for(const e of [-1,1])chisel(g,wing(),{u:e*2.0,v:X+1.1,o:O-.05,s:1.05,flip:e,m:lead})}
  const [x,,z]=g.at(0,0,O+.1),y=X+1.75;b.turn(trim,x,z,[[.62,y],[.66,y+.25],[.74,y+.32],[.70,y+.42],[.82,y+.75],[.98,y+1.1],[.90,y+1.12]],low?8:16);if(!low)for(let i=0;i<8;i++){const a=i*PI/4;ball(b,trim,x+.96*cos(a),y+1.2,z+.96*sin(a),.13,5)}
 }
}
// A horse at full stretch and the figure on it with a trumpet.
function fame(b:Body,m:T.Material,x:number,y:number,z:number,yaw:number,low:boolean){
 const C=cos(yaw),S=sin(yaw),n=low?4:7,P=(u:number,v:number,o=0):P3=>[x+C*u+S*o,y+v,z-S*u+C*o],limb=(p:P3[],a:number,e:number)=>b.pipe(m,p,a,n,e,true)
 limb([P(-.95,1.1),P(-.4,1.25),P(.3,1.45),P(.75,1.75)],.40,.36);limb([P(.65,1.7),P(1.0,2.2),P(1.1,2.55)],.30,.17);limb([P(1.02,2.6),P(1.35,2.45),P(1.6,2.2)],.18,.09);limb([P(-1.05,1.15),P(-1.5,1.2),P(-1.9,.7)],.12,.05)
 for(const o of [-.18,.18]){limb([P(.7,1.55,o),P(1.2,1.6+o,o),P(1.3,1.15+o,o)],.14,.06);limb([P(-.85,1.0,o),P(-.65,.55,o),P(-1.0,.3,o),P(-.9,0,o)],.19,.07)}
 limb([P(-.05,1.6),P(-.1,2.2),P(0,2.75)],.26,.22);const [X,Y,Z]=P(.03,3.1);ball(b,m,X,Y,Z,.2,low?5:8);limb([P(0,2.65,.15),P(.45,2.85,.2),P(.7,3.1,.1)],.09,.06);limb([P(.35,3.05,.08),P(1.35,3.35,.0)],.04,.13);for(const o of [-.25,.25])limb([P(-.1,2.6,o*.4),P(-.75,3.3,o),P(-1.25,3.1,o*1.6)],.16,.03);limb([P(0,1.7,.25),P(.15,1.1,.4)],.14,.09)
}
