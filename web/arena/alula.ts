// AlUla: a ring in the sand between cliffs. A wall of red rock comes down to
// the right rail with tomb fronts cut into it, and ahead a single boulder
// carries the tallest of them. Rammed earth and palm mats shade the rows, a
// town of mud brick climbs behind, blades of mirror stand in the sand, and
// fire burns in bowls along the rail.
import * as T from 'three'
import {group} from '../mesh'
import type {Making} from '../tribunes'
import {lamp} from '../bulbs'
import {elephant} from './behind'
import {Body,type P3} from './body'
import {Face} from './joinery'
import {P,begin,type Work} from './parts'
import type {Setting} from './places'
import {ease,massif,ripple,sandstone,skins} from './sward'
import {paint,settle,shelter} from './surfaces'

const {sin,cos,PI,abs,exp,hypot,max,min,pow,round,floor,sqrt}=Math
const earths=[0xb9835a,0xc4946a,0xa8714b,0xcaa078,0xb27a53].map(c=>paint('concrete',c)),trunk=()=>paint('timber',0x6b4a30),straw=[0xc9a968,0xb8955a,0xd6ba7c,0xa98a55].map(c=>paint('canvas',c))
// Tombs are the rock itself, only dressed: the same beds run through them.
let cut:T.Material=paint('render',0xc98553),lip:T.Material=cut

// ---------------------------------------------------------------- the shade
const nose=-2.3,wall=-18.6
const top=(x:number,z:number)=>12.1+.11*(z+17)+.35*sin(x*.27)
const shade=(half:number)=>shelter([13.2,nose],[1.6,-3.3],wall,half,(x,z)=>top(x,z)-.1)
function stand(m:Making){
 const half=57.75,low=m.low,{k,end}=begin(m,shade(half),1601),{b,r}=k,T0=trunk(),n=8,step=2*half/n
 // Walls of rammed earth stand across the back like buttresses. Every lift of the formwork left its line.
 for(let i=0;i<=n;i++){const x=min(half-.75,max(-half+.75,-half+i*step)),L=low?9:23,H=12.3;for(let j=0;j<L;j++){const y0=H*j/L,y1=H*(j+1)/L,t=(y0+y1)/2/H,z0=-15.9+4.6*max(0,(t-.6)/.4)**1.5,z1=-21.6+1.7*t,w=1.55-.45*t;b.slab(earths[(j*3+i)%5],x,(y0+y1)/2,(z0+z1)/2,w,y1-y0-.012,z0-z1,j?'':'b')}
  // Twin beams of palm trunk reach out from it over the rows.
  for(const s of [-.5,.5]){b.pipe(T0,[[x+s,11.6,-20.6],[x+s,top(x,-12)-.5,-12],[x+s,top(x,nose)-.34,nose-.2]],.24,low?6:10,.13,true);b.pipe(T0,[[x+s,8.3,-14.7],[x+s,top(x,-8.6)-.52,-8.6]],.15,low?5:8,.12)}b.slab(T0,x,10.9,-13.1,1.7,.34,.34)}
 for(let j=0;j<(low?6:11);j++){const z=nose-.1-j*(low?3:1.62),N=low?8:24;b.pipe(T0,Array.from({length:N+1},(_,i)=>[-half+2*half*i/N,top(-half+2*half*i/N,z)-.12,z] as P3),.085,low?4:6)}
 // Mats of plaited palm, laid like scales with gaps for the air. The sun comes through them.
 const cols=low?16:26,rows=5,w=2*half/cols,d=(nose+20)/rows*-1;for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const x0=-half+i*w+.14,z0=nose-.05+j*d,o=.05+((i+j)%2)*.13,s=floor(r()*4),q=(u:number,v:number):P3=>{const x=x0+(w-.22)*u,z=z0+(d*1.05)*v;return [x,top(x,z)+o-.07*sin(PI*u),z]},a=q(0,0),c=q(1,0),e=q(1,1),g=q(0,1);b.leaf(straw[s],a,c,e,g,[0,0,1]);if(!low)for(const t of [.33,.66])b.bar(T0,q(t,0),q(t,1),.05,.05,false);b.bar(straw[(s+1)%4],a,c,.05,.09,false)}
 // Cut fronds hang from the edge and move the line of the shade.
 for(let i=0,c=low?120:420;i<c;i++){const x=-half+2*half*(i+r()*.8)/c,y=top(x,nose)-.05,l=.7+.9*r(),s=(r()-.5)*.5,m1=straw[floor(r()*4)];b.tri(m1,[x-.09,y,nose+.06],[x+s,y-l,nose+.1+.2*r()],[x+.1,y,nose+.06]);b.tri(m1,[x+.1,y,nose+.05],[x+s,y-l,nose+.1],[x-.09,y,nose+.05])}
 // The back wall: earth again, triangles that breathe, and a woven band of red, black and white.
 const f=new Face(b,0,0,wall);for(let j=0;j<(low?6:14);j++)f.box(earths[(j*2+1)%5],-half,half,10.2*j/(low?6:14),10.2*(j+1)/(low?6:14)-.01,-.7,0,j?'lr':'blr');for(let i=0,c=low?40:92;i<c;i++){const u=-half+(i+.5)*2*half/c,D=paint('render',0x3a2417);for(const [v,s] of [[9.2,.42],[9.75,.3]])b.tri(D,f.at(u-s,v-.24,.03),f.at(u+s,v-.24,.03),f.at(u,v+s*.9,.03))}
 const pic=k.print.face('woven',760,96,(c,W,H)=>{c.fillStyle='#8c2a1f';c.fillRect(0,0,W,H);for(const [y,h,p] of [[0,8,'#1e1512'],[11,3,'#eadfc6'],[H-8,8,'#1e1512'],[H-14,3,'#eadfc6']] as [number,number,string][]){c.fillStyle=p;c.fillRect(0,y,W,h)}for(let i=0;i<19;i++){const x=i*40+20;c.fillStyle=i%2?'#eadfc6':'#1e1512';for(let q=0;q<4;q++){c.fillStyle=['#1e1512','#eadfc6','#d08a34','#1e1512'][q];const s=26-q*7;c.beginPath();c.moveTo(x-s*.72,H/2);c.lineTo(x,H/2-s);c.lineTo(x+s*.72,H/2);c.lineTo(x,H/2+s);c.fill()}}for(let i=0;i<W;i+=3){c.fillStyle='rgba(0,0,0,.10)';c.fillRect(i,0,1,H)}});for(let i=0;i<10;i++){const u=-half+i*2*half/10,e=u+2*half/10;k.print.quad(f.at(u,7.15,.05),f.at(e,7.15,.05),f.at(e,8.55,.05),f.at(u,8.55,.05),pic)}
 b.slab(P.concrete(),0,6.83,-17,2*half,.26,3.2,'',[1,0,0]);for(const s of [-1,1]){const x=s*(half+.3),q:P3[]=[[0,0,-3.1],[0,2.3,-3.1],[0,7.9,-15.4],[0,10.4,-16.8],[0,10.4,-19.2],[0,0,-19.2]],g=(p:P3,e:number):P3=>[x+e*.35,p[1],p[2]],M=earths[1];for(let i=1;i<5;i++){b.tri(M,g(q[0],1),g(q[i+1],1),g(q[i],1));b.tri(M,g(q[0],-1),g(q[i],-1),g(q[i+1],-1));b.quad(earths[3],g(q[i],-1),g(q[i],1),g(q[i+1],1),g(q[i+1],-1))}b.quad(M,g(q[0],-1),g(q[0],1),g(q[1],1),g(q[1],-1))}
 for(let i=0;i<n;i++)for(const z of [-5.4,-11]){const x=-half+(i+.5)*step,y=top(x,z)-.2;b.pipe(P.dark(),[[x,y,z],[x,y-1.1,z]],.015,3);b.turn(paint('zinc',0xa9793f),x,z,[[.05,y-1.1],[.26,y-1.3],[.3,y-1.6],[.18,y-1.85]],low?6:10);lamp(k.glass,x,y-1.6,z,.3,.34,.3)}
 for(let i=0,c=low?14:54;i<c;i++)k.person((k.r()-.5)*2*(half-2),6.96,-15.8-1.5*k.r(),false)
 return end()
}

// ---------------------------------------------------------------- tombs
// A front as the Nabataeans cut them, in proportions of its own: steps that
// climb to both corners, a hollow cornice, pillars with horned heads, a door
// under a gable. It was cut from the top down, so the lowest part is roughest.
function tomb(b:Body,f:Face,w:number,h:number,low:boolean){
 const C=cut,L=lip,D=paint('render',0x1f100a),K=paint('render',0x5e2f1a),W=w/2,box=(m:T.Material,u0:number,u1:number,v0:number,v1:number,o0:number,o1:number,s='k')=>f.box(m,u0,u1,v0,v1,o0,o1,s),v=(t:number)=>h*t
 f.sheet(C,-W-.4,-.5,W+.4,h+.3,.0)
 // The crow steps, five to a side, meet in the middle at the lowest.
 const n=5,sv=v(.80),sh=v(.19)/n;for(const s of [-1,1])for(let i=0;i<n;i++){const u0=s*(W-.02),u1=s*(W*(.13+.17*i));box(i%2?C:L,min(u0,u1),max(u0,u1),sv+i*sh,sv+(i+1)*sh,0,.62,'kb');box(L,min(u0,u1)-(s>0?.07:0),max(u0,u1)+(s<0?.07:0),sv+(i+1)*sh-.16,sv+(i+1)*sh,.6,.76,'k')}
 // Upper cornice, a plain attic with four short pillars, the great hollow cornice below.
 const cornice=(y:number,s:number)=>{for(let i=0;i<(low?3:6);i++){const t=i/(low?3:6),e=(low?3:6);box(L,-W-.25-.55*t*t*s,W+.25+.55*t*t*s,y+s*1.0*t,y+s*1.0*(t+1/e)+.01,0,.55+.75*t*t*s,'kb')}box(L,-W-.85*s,W+.85*s,y+s,y+s*1.28,0,1.4*s,'k');box(L,-W-.2,W+.2,y-.34*s,y-.12*s,0,.62,'k');box(K,-W,W,y-.62*s,y-.36*s,0,.07,'k')}
 cornice(v(.735),.85);const pil=(u:number,y0:number,y1:number,q:number)=>{box(C,u-q,u+q,y0,y1-q*1.5,0,.5,'kb');box(L,u-q*1.25,u+q*1.25,y0,y0+q*.9,0,.62,'kb');for(let i=0;i<3;i++)box(L,u-q*(1.05+.28*i),u+q*(1.05+.28*i),y1-q*(1.5-.5*i),y1-q*(1-.5*i),0,.56+.12*i,'k');for(const s of [-1,1])b.tri(L,f.at(u+s*q*1.6,y1-q*.1,.8),f.at(u+s*q*1.6-s*q*.8,y1-q*.1,.8),f.at(u+s*q*1.75,y1+q*.55,.8))}
 for(const u of [-.86,-.3,.3,.86])pil(u*W,v(.61),v(.715),w*.032);cornice(v(.52),1.1);for(const u of [-.86,-.42,.42,.86])pil(u*W,0,v(.5),w*.047)
 // The door in its own small front, with a gable, an urn above and roses in the frieze.
 const q=w*.115,H=v(.27);box(D,-q,q,.3,H,.02,.12);for(const s of [-1,1])box(L,s*q-(s<0?.5:0),s*q+(s>0?.5:0),0,H+.1,0,.62,'kb');box(L,-q-.7,q+.7,H+.05,H+.55,0,.75);const g=H+.55;for(const [a,c] of [[f.at(-q-.95,g,.8),f.at(0,g+q*.72,.8)],[f.at(q+.95,g,.8),f.at(0,g+q*.72,.8)]] as [P3,P3][])b.bar(L,a,c,.7,.32);b.tri(C,f.at(-q-.8,g,.5),f.at(q+.8,g,.5),f.at(0,g+q*.66,.5))
 {const c=f.at(0,0,.7);b.turn(L,c[0],c[2],[[.16,g+q*.72],[.34,g+q*.72+.3],[.42,g+q*.72+.8],[.2,g+q*.72+1.15],[.3,g+q*.72+1.3],[.04,g+q*.72+1.6]],low?6:10)}
 for(let i=0;i<5;i++){const e=low?6:12;for(let j=0;j<e;j++){const a=2*PI*j/e,c=2*PI*(j+1)/e,z=(r:number,t:number,o:number)=>f.at((i-2)*w*.17+r*cos(t),v(.565)+r*sin(t),o);b.tri(L,z(0,0,.42),z(.5,a,.3),z(.5,c,.3))}}
 for(let i=0;i<3;i++)box(C,-q-1-i*.5,q+1+i*.5,-.3,.3-i*.12,.4+i*.7,1.1+i*.7,'kb')
}

// ---------------------------------------------------------------- cliffs
// The wall along the right: buttresses, clefts between them, beds that step
// back, a rounded head. Where a tomb is cut the face is dressed flat.
type Front={at:number,w:number,h:number}
const x0=72,length=196,fronts:Front[]=[{at:-66,w:12.5,h:17.5},{at:-38,w:15,h:21.5},{at:-9,w:10.5,h:14.5},{at:20,w:13.5,h:18.5}]
const flat=(z:number,y:number)=>{let q=0;for(const f of fronts)q=max(q,ease(f.w/2+1.7,f.w/2+.5,abs(z-f.at))*ease(f.h+2,f.h+.7,y));return q}
const crest=(z:number)=>28+9*sin(z*.047+1.2)+5*sin(z*.13)-15*exp(-pow((z+88)/16,2))-9*exp(-pow((z-6)/7,2))+3*ripple(z*.2,3)
const cliff=(u:number,v:number):P3=>{
 const z=-118+length*u,H=crest(z)*ease(0,.09,u)*ease(1,.93,u)+1,face=.72,t=min(1,v/face),y=H*(1-pow(1-t,1.25)*1)*(v<face?1:1)-1.5*(v===0?1:0),over=max(0,(v-face)/(1-face))
 const big=ripple(z*.06,2+y*.01),mid=ripple(z*.17,y*.05+7),fine=ripple(z*.55,y*.42),cleft=pow(abs(sin(z*.098+.9*sin(y*.045)+1.3*ripple(z*.03,y*.02))),.45),beds=ripple(1.3,y*.34)*.65+ripple(z*.02+4,y*.95)*.35
 const wild=-11*(big-.5)-5.5*(mid-.5)-1.6*(fine-.5)+5.2*(1-cleft)+2.6*beds+pow(t,3)*4.6-2*exp(-y*.5),f=flat(z,y)
 return [x0+3.2+(wild+1.5)*(1-f)+f*1.9+over*30,over?H+3.2*sin(over*PI*.62)+1.6*(mid-.5)*over:y+f*0,z]
}
// The lonely boulder: broad at the shoulder, undercut by the wind, its one dressed face to the gate.
const lone={x:-3,z:-95,w:20.5,h:31,yaw:.26}
const boulder=(u:number,v:number):P3=>{
 const a=2*PI*u,H=44,t=v,y=H*(t<.8?t/.8*.84:.84+.16*sin((t-.8)/.2*PI/2)),c=cos(a),s=sin(a),n=ripple(2.1*c+5,2.1*s+y*.05),e=ripple(5*c+1,5*s+y*.22),bed=ripple(2.2,y*.4)*.7+ripple(5.1,y*1.1)*.3
 const r=1.5*(10.6+1.9*sin(t*3)+3.6*(n-.5)*2+1.5*(e-.5)-1.1*bed)*(t<.8?1:sqrt(max(.0004,1-pow((t-.8)/.2,2.2))))+2*exp(-y*.8),X=r*1.12*s,Z=r*c,q=ease(lone.w/2+1.4,lone.w/2+.2,abs(X))*ease(lone.h+2.6,lone.h+.8,y)*(c>0?1:0),z=Z*(1-q)+12.6*q
 return [lone.x+cos(lone.yaw)*X+sin(lone.yaw)*z,y-1.4*(v===0?1:0),lone.z-sin(lone.yaw)*X+cos(lone.yaw)*z]
}
const mesas=(x:number,z:number)=>{const a=ripple(x*.006+2,z*.006+1),b=ripple(x*.02,z*.02),h=ease(.36,.50,a+.10*(b-.5)),t=ease(.60,.66,a+.08*(b-.5)),d=ease(-1300,-1180,z)*ease(-700,-800,z)*ease(-1000,-860,x)*ease(1080,900,x);return (92*h+58*t+16*b*h+13*(ripple(x*.05,z*.05)-.5)*h)*d-3}
function rocks(root:T.Group,b:Body,low:boolean){
 cut=sandstone(1.3,1.1,{bed:1.4,dressed:1,light:0xd99a63,deep:0xa85f38});lip=sandstone(1.3,1.1,{bed:1.4,dressed:1,light:0xeab27c,deep:0xc98450})
 skins(root,sandstone(1.3,1.1,{bed:1.4}),[{P:(u,v)=>cliff(1-u,v),nu:low?90:250,nv:low?22:58},{P:boulder,nu:low?40:96,nv:low?18:50,loop:true}],'Cliff with tombs')
 for(const f of fronts)tomb(b,new Face(b,x0+4.95,.2,f.at,-PI/2),f.w,f.h,low);const c=cos(lone.yaw),s=sin(lone.yaw);tomb(b,new Face(b,lone.x+s*12.85,.2,lone.z+c*12.85,lone.yaw),lone.w,lone.h,low)
 massif(root,sandstone(1.6,4.6,{bed:9,light:0xc98a62,deep:0x8a4c36}),{x0:-1000,x1:1080,z0:-1300,z1:-690,nx:low?120:300,nz:low?26:70,h:mesas,name:'Mesas'})
}

// ---------------------------------------------------------------- the town
const hill=(x:number,z:number)=>19*exp(-pow(hypot((x+46)/27,(z+128)/22),2.4))
function town(k:Work,root:T.Group,low:boolean){
 // Houses of mud brick lean on each other up to a small fort. Roof beams stick out, windows are few.
 const {b,r}=k,M=[0xc7976b,0xaf7a4e,0xd9b088,0xbb8455,0xa8714b].map(c=>paint('render',c)),D=paint('render',0x2c1a10),B=trunk()
 massif(root,sandstone(1.3,1.1,{bed:1}),{x0:-84,x1:-8,z0:-158,z1:-98,nx:low?24:48,nz:low?18:36,h:(x,z)=>hill(x,z)+2*(ripple(x*.3,z*.3)-.5)*min(1,hill(x,z)/4)-.6,foot:-.55,name:'Town rock'})
 const rugs=[0x8c2a1f,0x2d3f56,0xb5722c,0xeadfc6].map(c=>paint('canvas',c));const house=(x:number,z:number,w:number,d:number,h:number,a:number,g:number)=>{const f=new Face(b,x,g,z,a),m=M[floor(r()*5)],wet=M[4];f.box(m,-w/2,w/2,-4,h,-d,0,'b');for(const [u0,u1,o0,o1] of [[-w/2,w/2,-.35,0],[-w/2,w/2,-d,-d+.35],[-w/2,-w/2+.35,-d,0],[w/2-.35,w/2,-d,0]])f.box(m,u0,u1,h,h+.7,o0,o1,'b');for(const s of [-1,1]){const u=s*(w/2-.3);b.tri(m,f.at(u-.45,h+.7,0),f.at(u+.45,h+.7,0),f.at(u,h+1.5,-.1));b.tri(m,f.at(u+.45,h+.7,-.3),f.at(u-.45,h+.7,-.3),f.at(u,h+1.5,-.2))}
  for(let i=0,n=low?3:round(w/1.1);i<n;i++)b.bar(B,f.at(-w/2+.5+i*(w-1)/(max(1,n-1)),h-.45,-.1),f.at(-w/2+.5+i*(w-1)/(max(1,n-1)),h-.45,.55),.16,.16);for(let j=0;j<floor(h/3);j++)for(let i=0;i<2;i++)if(r()<.7){const u=(i-.5)*w*.5+(r()-.5)*.6,v=1.4+j*3;f.box(D,u-.32,u+.32,v,v+.9,0,.06,'k');f.box(B,u-.45,u+.45,v+.9,v+1.02,0,.12,'k')}if(r()<.4){const u=(r()-.5)*w*.4;f.box(B,u-.75,u+.75,0,2.45,0,.1,'k');f.box(D,u-.55,u+.55,0,2.2,.1,.13,'k')}
  if(low)return;
  // Rain washes the foot of a mud wall, runs from the spouts, and takes the edge off every corner. Some hang a rug out.
  f.box(wet,-w/2-.06,w/2+.06,-1,.55+.3*r(),-d-.06,.07,'b');for(const s of [-1,1])if(r()<.6){const u=s*w*(.18+.2*r());b.bar(B,f.at(u,h-.05,-.2),f.at(u,h-.16,.75),.2,.12);f.sheet(wet,u-.13,h-1.6-2*r(),u+.13,h-.2,.035)}
  for(const s of [-1,1])b.tri(m,f.at(s*(w/2)-.5*(s+1)*.5,-.2,.32),f.at(s*(w/2)+.5*(1-s)*.5,-.2,.32),f.at(s*(w/2-.12),h*.7,0))
  if(r()<.4){const n=3+floor(r()*3);for(let i=-n;i<=n;i++)b.tri(D,f.at(i*.42-.15,h-.95,.04),f.at(i*.42+.15,h-.95,.04),f.at(i*.42,h-.68,.04))}
  if(r()<.16){const u=(r()-.5)*w*.4,R=rugs[floor(r()*3)];f.box(R,u-.7,u+.7,h-1.5,h+.72,.02,.08,'k');f.box(rugs[3],u-.7,u+.7,h-1.3,h-1.15,.08,.1,'k');f.box(rugs[3],u-.7,u+.7,h-.3,h-.15,.08,.1,'k')}}
 for(let i=0,c=low?34:74;i<c;i++){const a=i*2.4,q=sqrt((i+.5)/c),x=-46+27*q*cos(a),z=-124+20*q*sin(a),g=hill(x,z);house(x,z+2,4.6+3.4*r(),4.6+2.6*r(),3.4+3.2*floor(2.2*r()),(r()-.5)*.6,g)}
 for(let i=0;i<9;i++)house(-84+i*8.3,-96-2.4*sin(i*2.1),6.4+2*r(),6,3.4+3.1*floor(1.8*r()),(r()-.5)*.2,0)
 // The fort: a square keep and two round towers that lean in, with a line of white along the top.
 const y=hill(-46,-128)-1,F=new Face(b,-46,y,-121,.08),W=paint('render',0xefe0c4);F.box(M[0],-9,9,-6,9.5,-14,0,'b');for(let i=0;i<8;i++){F.box(M[0],-8.8+i*2.3,-7.6+i*2.3,9.5,10.6,-.6,0,'b')}F.box(M[2],-3.4,4.2,9.5,15.5,-12,-4,'b');for(let i=0;i<4;i++)F.box(W,-3.4+i*2.1,-2.2+i*2.1,15.5,16.5,-4.6,-4,'b');for(const s of [-1,1]){const p=F.at(s*9,0,-.6);b.turn(M[1],p[0],p[2],[[3.8,y-6],[2.7,y+12],[2.9,y+12.2],[2.9,y+13],[2.5,y+13],[2.5,y+12.4],[0,y+12.4]],low?10:20);for(let i=0;i<7;i++){const a=2*PI*i/7;new Face(b,p[0]+2.9*sin(a),y,p[2]+2.9*cos(a),a).box(W,-.45,.45,13,13.9,-.45,0,'b')}}for(let i=0;i<4;i++)F.box(D,-6.5+i*4.2,-5.9+i*4.2,5.4,6.8,0,.08,'k')
}

// ---------------------------------------------------------------- mirrors and fire
// Thirty blades of polished steel in a row, each turned a little further than
// the last. A rider who goes past sees sky, then rock, then sky again.
function blades(root:T.Group,low:boolean){
 const g=new T.BufferGeometry(),p:number[]=[],n:number[]=[],N=30;for(let i=0;i<N;i++){const t=i/(N-1),x=26+40*t,z=-84-6*sin(t*PI),h=6+5*max(0,sin(t*PI))**.8,a=-.85+1.9*t,w=.95,d=.06,c=cos(a),s=sin(a),at=(u:number,v:number,o:number)=>[x+c*u+s*o,v,z-s*u+c*o]
  for(const e of [-1,1]){const q=[at(-w*e,-.2,d*e),at(w*e,-.2,d*e),at(w*e,h,d*e),at(-w*e,h,d*e)];for(const j of [0,1,2,0,2,3]){p.push(...q[j]);n.push(s*e,0,c*e)}for(const j of [[-w*e,1]]){const k=[at(j[0],-.2,d),at(j[0],-.2,-d),at(j[0],h,-d),at(j[0],h,d)];for(const m of [0,1,2,0,2,3]){p.push(...k[m]);n.push(-c*e,0,s*e)}}}}
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3))
 // The world it shows is the sky of the day; the sand and the red rock below the horizon are painted in.
 const m=new T.MeshStandardMaterial({color:0xf3efe8,metalness:1,roughness:.035,side:T.DoubleSide});m.onBeforeCompile=s=>{s.vertexShader='varying vec3 at3;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nat3=position;');s.fragmentShader='varying vec3 at3;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`{vec3 I=normalize(at3-cameraPosition),N=inverseTransformDirection(normal,viewMatrix),R=reflect(I,N);float az=atan(R.x,-R.z),line=.035+.13*(.5+.5*sin(az*5.+1.))*(.6+.4*sin(az*13.))+.02*sin(az*41.),sunny=max(0.,dot(normalize(vec3(R.x,.2,R.z)),vec3(-.93,.2,-.24)))*.7+.35;vec3 rock=mix(vec3(.30,.115,.045),vec3(.62,.29,.13),.5+.5*sin(R.y*190.+3.*sin(az*17.)))*sunny,sand=vec3(.50,.31,.17)*(.8+.4*smoothstep(0.,-.12,R.y));outgoingLight=mix(outgoingLight,rock*1.25,1.-smoothstep(line-.004,line+.004,R.y));outgoingLight=mix(outgoingLight,sand,1.-smoothstep(-.006,.002,R.y));}\n#include <opaque_fragment>`)}
 m.customProgramCacheKey=()=>'blades';const e=new T.Mesh(g,m);e.name='Mirror blades';e.castShadow=!low;root.add(e)
}
export const bowls:[number,number,number][]=[...Array.from({length:7},(_,i)=>[-45+i*15,1.5,-65.4] as [number,number,number]),...fronts.flatMap(f=>[-1,1].map(s=>[x0-1.6,1.9,f.at+s*(f.w/2+.6)] as [number,number,number])),[lone.x-9.5,2.6,lone.z+22],[lone.x+16,2.6,lone.z+15.4]]
function fires(root:T.Group,b:Body,night:boolean,low:boolean){
 const S=earths[2],K=paint('steel',0x3a2a20);for(const [x,h,z] of bowls){b.turn(S,x,z,[[.62,0],[.5,.2],[.36,h*.55],[.42,h],[.0,h]],low?6:10);b.turn(K,x,z,[[.3,h],[.95,h+.42],[1,h+.5],[.92,h+.5],[.5,h+.3],[0,h+.26]],low?8:16)}
 const p:number[]=[],uv:number[]=[],q=low?2:3;bowls.forEach(([x,h,z],i)=>{for(let j=0;j<q;j++){const a=j*PI/q+i,c=.95*cos(a),s=.95*sin(a),H=2.5;for(const [u,v] of [[-1,0],[1,0],[1,1],[-1,0],[1,1],[-1,1]]){p.push(x+c*u,h+.3+H*v,z+s*u);uv.push(u*.5+.5+i*3+j*7,v)}}})
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));const time={value:0},m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,fog:false,uniforms:{time,power:{value:night?3.4:1.9}},vertexShader:'varying vec2 at_;void main(){at_=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 at_;uniform float time,power;float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+1.),f.x),f.y);}
   void main(){float id=floor(at_.x),x=fract(at_.x)-.5,y=at_.y;x+=(n2(vec2(id*9.1,y*2.2-time*2.6))-.5)*.42*y;float w=.36*(1.-y)*(1.-.55*y)*smoothstep(-.12,.16,y),e=n2(vec2(x*7.+id*3.,y*3.4-time*4.2))*.6+n2(vec2(x*15.,y*7.-time*6.5))*.4,f=smoothstep(1.,.15,abs(x)/max(w,.001)+e*.75*y+.35*y);
   vec3 c=mix(vec3(1.,.20,.03),vec3(1.,.72,.26),f*f)*f*power;gl_FragColor=vec4(c,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
   }`});const e=new T.Mesh(g,m);e.name='Fire';e.renderOrder=3;e.userData.noShadow=true;e.onBeforeRender=()=>{time.value=performance.now()/1000%1000};root.add(e)
}
function build(m:Making){
 const {k,end}=begin(m,()=>1,1777),low=m.low,land=group(m.sc);land.name='Valley of rock';const b=new Body();rocks(land,b,low);const g=group(land);b.into(g);for(const e of g.children)e.castShadow=e.receiveShadow=true;g.name='Tomb fronts'
 town(k,land,low);blades(land,low);fires(land,k.b,m.night,low);elephant(land,low)
 for(let i=0,c=low?16:64;i<c;i++){const q=k.r()<.4;k.person(q?64+5*k.r():-40+92*k.r(),0,q?-70+110*k.r():-67-13*k.r(),false,q?-PI/2+(k.r()-.5)*2:(k.r()-.5)*2)}
 const root=end();root.name='Old town';return root
}
const palm=(x:number,z:number,h:number,i:number)=>({kind:'palm' as const,x,z,h,w:h*.44,yaw:i*2.4,tint:.8+.25*abs(sin(i*7))})
export const alula:Setting={
 roofs:{1:{build:stand,way:'stone',open:shade,full:.8}},build,
 fair:{open:[false,false,true,false],clear:[96,34,30,58],halls:2,shops:1,rows:[{kind:'palm',h:10,gap:9,off:36,sides:[1]}],cameras:[[51.8,68.5,0]]},
 land:{mark:m=>m.k==='butte'&&(m.z<-200&&m.z>-450&&m.x>-105&&m.x<75||m.z>0&&m.z<260&&abs(m.x)<70||m.x>40&&m.x<150&&m.z>-130&&m.z<200||m.x<0&&m.x>-190&&m.z>60&&m.z<210)?undefined:m,
  plants:[...Array.from({length:30},(_,i)=>palm(-88+i*2.7+2*sin(i*5),-86-6*abs(sin(i*2.7))-(i%3)*2,7+4.5*abs(sin(i*3.1)),i)),...[[60.5,-52],[63,-24],[61,-20],[64.6,4],[62,33],[66,37],[60,46],[-14,-98],[-17,-93],[24,-97],[29,-101],[62,-84],[57,-91]].map(([x,z],i)=>palm(x,z,7+3.6*abs(sin(i*2.9)),i+40))]}
}
