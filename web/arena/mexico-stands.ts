// What stands round the grass of Campo Marte in the week of the show: three long galleries under a striped roof that
// stands up steeply over the front and runs away flat behind, the box with the tunnel in the corner, and on the
// other side the stands of the polo field with their roofs of red sheet, which are there all year.
// The measures come from photographs of 2023 to 2026 and from the air.
import {lamp} from '../bulbs'
import {boarded} from './real/boarded'
import {laced} from './real/laced'
import * as T from 'three'
import {roofOver} from '../people/roofs'
import {flag} from '../flags'
import type {P3} from './body'
import {Face,membrane} from './joinery'
import {bleacher,deck,steps} from './real/bleacher'
import {lot} from './real/garden'
import type {Works} from './real/works'
import {clear} from './parts'
import {paint} from './surfaces'

const {PI,abs,max,min,round,floor,sin,cos,exp,hypot}=Math,mix=(a:number,b:number,t:number)=>a+(b-a)*t
export const stone=0x7f8588,navy=0x141f3b,post=0x343b4a
const navy_='#1c2848'
export const bay=5.8
export type Gallery={x:number,z:number,yaw:number,
 // The colours of its bays from the end at -u: g grey, n navy.
 cloth:string,eave:number,ridge:number,crest:number,deep:number,back:number,
 // A roof of dark net before it, that many metres deep and that high over its own posts, and how many steps the guests sit on.
 shade?:readonly [deep:number,high:number],tiers:number,
 // How many of the tables are taken, step by step from the front.
 full?:readonly number[]}
type Dine=(x:number,z:number,y:number,n?:number,full?:number)=>void
// The band under the ledge, as it was printed for the week of 2026: white on navy, standing squares with a smaller one in them, and
// between two of those a stepped fret that turns once to the left and once to the right. Every ten feet the letters of the field in a ring.
// It lies in a field of navy as wide as a hand, so that from far off nothing of it runs into the picture beside it.
export const lace=(k:Works)=>{const q=k.print.face('lace',512,160,(c,w,H)=>{
 const h=96,m=h/2,u=8.2,white='#e4e4e8',P=w/8;c.fillStyle=navy_;c.fillRect(0,0,w,H);c.save();c.translate(0,32)
 c.fillStyle='#2a3058';c.fillRect(0,4,w,h-8);c.fillStyle=white;c.fillRect(0,2,w,4.5);c.fillRect(0,h-6.5,w,4.5)
 // On a grid that stands on its corner: a along one side, b along the other.
 const at=(x:number,a:number,b:number):[number,number]=>[x+(a+b)*u,m+(b-a)*u],line=(x:number,ps:readonly (readonly [number,number])[],shut=false)=>{c.beginPath();for(const [a,b] of ps)c.lineTo(...at(x,a,b));if(shut)c.closePath();c.stroke()},block=(x:number,r:number)=>{c.beginPath();for(const [a,b] of [[-r,-r],[r,-r],[r,r],[-r,r]])c.lineTo(...at(x,a,b));c.closePath();c.fill()}
 c.strokeStyle=white;c.fillStyle=white;c.lineJoin='miter';c.lineCap='square'
 for(let i=0;i<=8;i++){const x=i*P,s=i%4===1?1:-1
  if(i%2===0){c.lineWidth=6.4;line(x,[[-1.9,-1.9],[1.9,-1.9],[1.9,1.9],[-1.9,1.9]],true);block(x,.78)}
  else{c.lineWidth=5.6;const f=(ps:[number,number][])=>line(x,ps.map(([a,b]):[number,number]=>[a*s,b*s]));f([[-2.1,1.5],[-2.1,-2.1],[1.5,-2.1],[1.5,.55],[-.65,.55],[-.65,-.75],[.25,-.75]]);f([[2.35,-.9],[2.35,2.1],[-1.2,2.1]])}
  // What is left at the edges is filled with the half of a small square.
  for(const e of [-1,1]){c.beginPath();c.moveTo(x+P/2-8,m+e*(m-10));c.lineTo(x+P/2+8,m+e*(m-10));c.lineTo(x+P/2,m+e*(m-19));c.closePath();c.fill()}}
 const x=P*4;c.fillStyle='#2a3058';c.beginPath();c.arc(x,m,37,0,2*PI);c.fill();c.strokeStyle=white;c.lineWidth=4.2;c.beginPath();c.arc(x,m,31,0,2*PI);c.stroke();c.lineWidth=1.5;c.beginPath();c.arc(x,m,25.5,0,2*PI);c.stroke();c.fillStyle=white;c.font='800 25px "Archivo Variable",Archivo,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('CM',x,m+1.5)
 // Printed cloth that has hung in the sun and the dust of a week.
 for(let i=0;i<26;i++){c.fillStyle=i%2?'rgba(196,170,130,.07)':'rgba(20,26,52,.06)';c.fillRect(w*lot(i,3,9),0,8+60*lot(i,4,9),h)}
 c.restore()}),t=(q[3]-q[1])*.2;return [q[0],q[1]+t,q[2],q[3]-t] as typeof q}
// What hangs from the edge of the roofs: white felt with the same zigzags in grey between two cords. At a glance it is a white seam.
const fringe=(k:Works)=>k.print.face('fringe',768,64,(c,w,h)=>{c.fillStyle='#e3e1da';c.fillRect(0,0,w,h);const n=56,p=w/n
 c.strokeStyle='#75748a';c.lineWidth=2.3;for(const s of [0,1]){c.beginPath();for(let i=0;i<=2*n;i++)c.lineTo(i*p/2,(i+s)%2?h*.24:h*.76);c.stroke()}
 c.fillStyle='#e3e1da';for(let i=0;i<=2*n;i++){const x=i*p/2;c.beginPath();c.moveTo(x-3,h/2);c.lineTo(x,h/2-7);c.lineTo(x+3,h/2);c.lineTo(x,h/2+7);c.fill()}
 for(const y of [h*.09,h*.86]){c.fillStyle='#a5a4b1';c.fillRect(0,y,w,3);c.fillStyle='#6c6b80';for(let x=0;x<w;x+=5)c.fillRect(x,y,1.8,3)}
 c.fillStyle='rgba(60,58,70,.14)';for(let i=0;i<40;i++)c.fillRect(w*lot(i,1,9),0,3+9*lot(i,2,9),h)})
// The folds of a length of cloth that is pulled over a bow: long soft ones across, where it gives way over the front, short ones that
// run out from the laces at its two sides. Four lengths side by side, as heights in metres: x and v from 0 to 1 over the length k.
function folds(){
 const W=512,H=256,d=new Float32Array(W*H),line=(x:number,y:number,a:number,long:number,wide:number,up:number,bow:number)=>{
  const c=cos(a),s=sin(a),r=floor(long/2+wide*3)+2;for(let j=max(0,floor(y-r*abs(s)-wide*4));j<min(H,y+r*abs(s)+wide*4);j++)for(let i=floor(x-r*abs(c)-wide*4);i<x+r*abs(c)+wide*4;i++){const u=((i-x)*c+(j-y)*s)/(long/2);if(abs(u)>=1)continue;const v=(-(i-x)*s+(j-y)*c-bow*(1-u*u))/wide;if(abs(v)>3)continue;const k=(1-u*u)**1.5;d[j*W+((i%W)+W)%W]+=up*k*(exp(-v*v)-.55*exp(-((v-1.6)**2)))}}
 for(let q=0;q<4;q++){const x0=q*W/4,r=(i:number,j:number)=>lot(q*50+i,j,17)
  for(let i=0;i<13;i++)line(x0+W/8+(r(i,1)-.5)*34,H*(.03+.94*r(i,2)**1.25),(r(i,3)-.5)*.16,60+58*r(i,4),5+5*r(i,5),.045+.05*r(i,6),(r(i,7)-.5)*9)
  for(let i=0;i<12;i++){const e=i%2?1:-1;line(x0+W/8+e*(W/8-16-10*r(i,11)),H*r(i,12),e*(r(i,13)-.5)*1.7,30+34*r(i,14),4.5+3*r(i,15),.03+.04*r(i,16),0)}}
 return (k:number,x:number,v:number)=>{const X=(k+min(.985,max(.015,x)))*W/4,Y=min(H-1.01,max(0,v*(H-1))),i=floor(X),j=floor(Y),a=X-i,b=Y-j,g=(i:number,j:number)=>d[j*W+i%W];return (g(i,j)*(1-a)+g(i+1,j)*a)*(1-b)+(g(i,j+1)*(1-a)+g(i+1,j+1)*a)*b}
}
// A roof that has stood in the rains of April: dirty water has run down it in streaks, it dried in flat stains, two lengths are welded
// together down the middle of every bay, and the cloth is woven.
function outdoors(m:T.Material){
 m.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 laid;varying vec3 vLaid;').replace('#include <begin_vertex>','#include <begin_vertex>\nvLaid=laid;')
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
   varying vec3 vLaid;float h_(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
   float n_(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h_(i),h_(i+vec2(1.,0.)),f.x),mix(h_(i+vec2(0.,1.)),h_(i+1.),f.x),f.y);}`)
  .replace('#include <color_fragment>',`#include <color_fragment>
   {vec2 a_=vLaid.xy;float o_=vLaid.z,px_=max(length(dFdx(a_)),length(dFdy(a_))),fine_=smoothstep(.05,.012,px_),near_=smoothstep(.0035,.0012,px_);
    float run_=n_(vec2(a_.x*3.1+o_,a_.y*.22))*.55+mix(.5,n_(vec2(a_.x*11.+o_*3.,a_.y*.5+o_)),fine_)*.45,stain_=n_(a_*vec2(.8,1.3)+o_)*.6+n_(a_*2.7+o_*5.)*.4,edge_=smoothstep(.07,.0,abs(stain_-.56));
    diffuseColor.rgb*=1.+.26*(run_-.5)+.16*(stain_-.5)-.04*edge_*fine_;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.150,.138,.118),.14*smoothstep(.56,.84,run_));
    float weld_=abs(a_.x-2.9);diffuseColor.rgb*=1.-(.10*smoothstep(.030,.020,weld_)+.16*smoothstep(.006,.002,abs(weld_-.027)))*fine_;
    diffuseColor.rgb*=1.+.14*near_*(sin(a_.x*1900.)*.5+sin(a_.y*1900.)*.5);}`)};m.customProgramCacheKey=()=>'gallery-cloth'
}
// The roof cloth of the galleries: grey and navy, woven, as dull as a sail. The finish of white tents is coated and gives the
// sky back, on a dark cloth that looks like tin. So it is drawn by itself, all three roofs at once.
export function sailcloth(low:boolean){
 const p:number[]=[],n:number[]=[],c:number[]=[],laid:number[]=[],index:number[]=[],hue=new T.Color(),dent=low?undefined:folds()
 return {
  // One bay after the other, so that navy ends at the seam. `slack` says how deep its folds are.
  bay(P:(u:number,v:number)=>P3,u0:number,u1:number,nu:number,nv:number,colour:number,own:number,slack=0){
   const at=p.length/3,e=.002;hue.set(colour)
   for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const u=u0+(u1-u0)*min(.9999,max(.0001,i/nu)),v=j/nv,q=[...P(u,v)],a=P(u-e*(u1-u0)*min(1,i),v),d=P(u+e*(u1-u0)*min(1,nu-i),v),f=P(u,max(0,v-e)),g=P(u,min(1,v+e)),x=[d[0]-a[0],d[1]-a[1],d[2]-a[2]],y=[g[0]-f[0],g[1]-f[1],g[2]-f[2]],m=[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]],l=hypot(...m)||1
    // A fold lifts the cloth and turns it: the normal leans by as much as the height changes in a metre.
    const k=floor(4*lot(own,6,2)),turn=lot(own,7,2)<.5,F=(i_:number,v_:number)=>dent&&slack?slack*dent(k,turn?i_/nu:1-i_/nu,v_)*min(1,3*i_/nu,3*(1-i_/nu)):0,h0=F(i,v),X=hypot(...x),Y=hypot(...y),N=[m[0]/l,m[1]/l,m[2]/l]
    if(h0||slack){const a_=.4,b_=.4/nv,wide=X/(e*(i&&i<nu?2:1)),tall=Y/((min(1,v+e)-max(0,v-e))||e),su=(F(min(nu,i+a_),v)-F(max(0,i-a_),v))/((min(nu,i+a_)-max(0,i-a_))/nu*wide),sv=(F(i,min(1,v+b_))-F(i,max(0,v-b_)))/((min(1,v+b_)-max(0,v-b_))*tall);for(let q_=0;q_<3;q_++){q[q_]+=N[q_]*h0}
     for(let q_=0;q_<3;q_++)N[q_]-=su*x[q_]/X+sv*y[q_]/Y;const L=hypot(...N);for(let q_=0;q_<3;q_++)N[q_]/=L}
    p.push(...q);n.push(...N);if(!low){laid.push(i?hypot(q[0]-p[(at+j*(nu+1))*3],q[2]-p[(at+j*(nu+1))*3+2]):0,j?laid[(at+(j-1)*(nu+1)+i)*3+1]+hypot(q[0]-p[(at+(j-1)*(nu+1)+i)*3],q[1]-p[(at+(j-1)*(nu+1)+i)*3+1],q[2]-p[(at+(j-1)*(nu+1)+i)*3+2]):0,own*3.7%61)}
    // Dust lies in the hem and beside the ribs, and each length of cloth has been out in the sun for another summer.
    const dust=max(0,-1.6*h0)+.10*exp(-v*9)+.06*exp(-min(i,nu-i)*8.4/nu)+.05*lot(own*7+round(i*6/nu),round(j*14/nv),3),t=.93+.14*lot(own,4,1);c.push(mix(hue.r*t,.16,dust),mix(hue.g*t,.15,dust),mix(hue.b*t,.14,dust))
    if(i&&j){const o=at+j*(nu+1)+i,b=o-1,h=o-nu-1,k=h-1;index.push(k,h,o,k,o,b)}}
  },
  into(root:T.Object3D){
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(index)
   const m=low?new T.MeshLambertMaterial({vertexColors:true}):new T.MeshPhysicalMaterial({vertexColors:true,roughness:.86,specularIntensity:.4,sheen:0}),o=new T.Mesh(g,m);if(!low){g.setAttribute('laid',new T.Float32BufferAttribute(laid,3));outdoors(m);o.userData.woven=true}o.name='Roof cloth of the galleries';o.receiveShadow=true;o.castShadow=!low;root.add(o);return o
  }}
}
export function gallery(k:Works,p:Gallery,dine:Dine,sail:ReturnType<typeof sailcloth>){
 const {b,low}=k,n=p.cloth.length,long=n*bay,L=long/2,f=new Face(b,p.x,0,p.z,p.yaw),grey=[0x757d84,0x6d767e,0x7d858a],blue=0x25354f,rear=grey.map(c=>paint('render',c)),/* Brown on the inside: the sun is on the other side of it. */lining=paint('canvas',0x4f443d),inner=paint('canvas',0x5e5650),M=paint('steel',post),/* A pale strip of cloth lies over every frame. */E=paint('render',0xb4b9bd)
 const [sd,sh]=p.shade??[0,0],own=(i:number)=>p.cloth[i]==='n'?blue:grey[floor(3*lot(i,p.x,2))]
 // The height of the cloth over the depth: a quarter of an egg up to the ridge and a long fall behind it.
 const R=(d:number)=>d<p.crest?p.eave+(p.ridge-p.eave)*(1-(1-d/p.crest)**2.15):p.ridge-(p.ridge-p.back)*((d-p.crest)/(p.deep-p.crest))**1.22
 {const [x,,z]=f.at(0,0,-p.deep/2);roofOver(k.stage.sc,x,z,p.yaw,L,p.deep/2,p.eave)}
 const D=(v:number)=>v<.55?p.crest*(v/.55)**1.5:p.crest+(p.deep-p.crest)*(v-.55)/.45
 // Between two frames the hem is cut in a bow, and the cloth is drawn in a little.
 const P=(drop:number)=>(u:number,v:number):P3=>{const q=u*n,e=q-floor(min(q,n-1e-6)),d=D(v),bow=4*e*(1-e);return f.at(-L+u*long,R(d)-drop+(low?0:(sd?.07:.30)*bow*max(0,1-d/1.5)-.07*sin(PI*e)*min(1,d/2)),-d)}
 const nu=low?n:n*6,nv=low?6:14;for(let i=0;i<n;i++)sail.bay(P(0),i/n,(i+1)/n,low?1:16,low?nv:40,own(i),i+p.x*3+p.z,1);membrane(b,lining,(u,v)=>P(.10)(u,1-v),nu,low?4:9,false)
 for(let i=0;i<=n;i++){
  const u=-L+i*bay+(i===0?.06:i===n?-.06:0),m=low?5:12;for(let j=0;j<m;j++){const a=D(j/m),c=D((j+1)/m);b.bar(E,f.at(u,R(a)+.03,-a),f.at(u,R(c)+.03,-c),.15,.12,false);if(!low)b.bar(M,f.at(u,R(a)-.2,-a),f.at(u,R(c)-.2,-c),.12,.22,false)}
  f.box(M,u-.11,u+.11,0,p.eave+.05,-.22,0,'b');f.box(M,u-.09,u+.09,0,p.back,-p.deep,-p.deep+.18,'b')
  if(!low){f.box(paint('zinc',0x9aa0a3),u-.2,u+.2,0,.03,-.32,.1,'b');
   // On every second post a lamp, on the others a loudspeaker hung with its face to the guests.
   const K=paint('fibre',0x1b1d20);if(i%2){f.box(K,u-.17,u+.17,p.eave-1.7,p.eave-1.42,.02,.3,'');f.box(paint('fibre',0xd9dcdc),u-.13,u+.13,p.eave-1.67,p.eave-1.45,.3,.31,'k')}else f.box(K,u-.2,u+.2,p.eave-1.25,p.eave-.55,-.75,-.3,'')}
 }
 for(const [d,y] of [[0,p.eave],[p.crest,p.ridge-.2],[p.deep-.1,p.back]] as const)b.bar(M,f.at(-L,y-.06,-d-.1),f.at(L,y-.06,-d-.1),.1,.14,false)
 // The net before it: dark, on posts of its own, a hand lower at every seam.
 if(sd){const N=paint('render',0x484d5a),V=(u:number,t:number):P3=>{const q=u*n,e=q-floor(min(q,n-1e-6));return f.at(-L+u*long,p.eave+.03+(sh-p.eave-.03)*t-(low?0:.16*sin(PI*e)*sin(PI*min(1,t*1.1))),sd*t)};const slit=low?0:.055/long;for(let i=0;i<n;i++){sail.bay((u,v)=>V(u,1-v),i/n+slit,(i+1)/n-slit,low?1:12,low?1:10,0x373c49,i+p.z+60,.5);if(!low)for(const e of [i/n+slit,(i+1)/n-slit])b.pipe(paint('canvas',0xb9b7b4),[0,.25,.5,.75,1].map(t=>{const a=V(e,t);return [a[0],a[1]+.012,a[2]] as P3}),.016,4)};membrane(b,N,(u,v)=>{const a=V(u,v);return [a[0],a[1]-.03,a[2]]},low?n:n*4,low?1:4,false)
  for(let i=0;i<=n;i++){const u=-L+i*bay;f.box(M,u-.09,u+.09,0,sh,sd-.18,sd,'b');b.bar(M,f.at(u,p.eave-.2,0),f.at(u,sh-.06,sd-.1),.07,.12,false);if(!low){for(const t of [.34,.67])if(i)b.pipe(M,[f.at(u-bay,p.eave-.36+(sh-p.eave)*t,sd*t),f.at(u,p.eave-.36+(sh-p.eave)*t,sd*t)],.025,4);if(i%2===0)f.box(paint('fibre',0x1b1d20),u-.14,u+.14,sh-.95,sh-.7,.02+sd,.26+sd,'')}}
  b.bar(M,f.at(-L,sh-.04,sd-.09),f.at(L,sh-.04,sd-.09),.1,.12,false)}
 // ---- the floor: cloth the colour of dust before the scaffold, the band of cut paper as its rail, and steps of decking with tables ----
 const o0=sd?sd-.45:-.28,W=paint('fibre',navy),T=(p.deep+o0-.5)/p.tiers,h=(i:number)=>1.24+.44*i,band=lace(k),wide=3.2,m=round(long/wide)
 // It is stretched from post to post in lengths, each a little lighter or darker from the last show, and here and there a navy board stands before it.
 for(let i=0;i<n;i++){const a=-L+i*bay,t=.94+.10*lot(i,p.z,31);b.hue=[t,t,t*.985];const boards=lot(i,p.x,33)<.22;if(!boards)laced(f,paint('canvas',0xa69e92),a+(i?.02:0),a+bay-(i<n-1?.02:0),.02,1.72,o0+.018+.012*lot(i,p.z,32),{low,slack:1.25});b.hue=undefined;if(!low)f.box(paint('steel',0x2b3348),a-.03,a+.03,0,1.72,o0-.06,o0-.005,'bt');if(boards)f.box(W,a+.14,a+bay-.14,.10,1.70,o0-.03,o0+.015,'b')}
 f.box(W,-L,L,0,1.72,o0-.12,o0-.09,'b')
 for(let i=0;i<m;i++){const a=-L+i*long/m,c=a+long/m,v0=1.72,v1=2.32;f.box(W,a,c,v0,v1,o0-.06,o0-.02,'b');k.print.quad(f.at(a,v0,o0),f.at(c,v0,o0),f.at(c,v1,o0),f.at(a,v1,o0),band)}
 // The ledge: a navy plank on edge and one laid flat, broad enough for a glass and an elbow.
 f.box(paint('timber',0x32394a),-L,L,2.30,2.46,o0-.05,o0+.03,'b');f.box(paint('timber',0x3b4252),-L,L,2.46,2.49,o0-.30,o0+.05,'')
 // White felt under the edge of the net, or under the bow of the cloth where there is none. It was put up bay by bay, and never quite level.
 if(!low){const felt=fringe(k);for(let i=0;i<n;i++)for(let j=0,m=4;j<m;j++){const v=(e:number)=>sd?f.at(-L+(i+e)*bay,sh-.03-.012*sin(PI*e)-.02*lot(i,p.z,8),sd+.02):(q=>[q[0],q[1]+.02-.02*lot(i,p.z,8),q[2]] as P3)(P(0)((i+min(.9995,e))/n,0)),a=v(j/m),c=v((j+1)/m),o=f.at(0,0,.025),z=f.at(0,0,0),x=o[0]-z[0],y=o[2]-z[2],h=sd?.24:.20,w=felt[2]-felt[0],pic=[felt[0]+w*j/m,felt[1],felt[0]+w*(j+1)/m,felt[3]] as typeof felt
  k.print.quad([a[0]+x,a[1]-h,a[2]+y],[c[0]+x,c[1]-h,c[2]+y],[c[0]+x,c[1],c[2]+y],[a[0]+x,a[1],a[2]+y],pic);k.print.quad([c[0],c[1]-h,c[2]],[a[0],a[1]-h,a[2]],[a[0],a[1],a[2]],[c[0],c[1],c[2]],pic)}}
 for(let i=0;i<p.tiers;i++){const a=o0-.08-i*T,c=i===p.tiers-1?-p.deep+.2:a-T;deck(k,f,{u0:-L+.02,u1:L-.02,o0:c,o1:a,h:h(i),wall:0x23293a,floor:0x6d6459});
  if(i&&!low)b.pipe(paint('steel',0x24272b),[f.at(-L+.2,h(i)+.9,a+.04),f.at(L-.2,h(i)+.9,a+.04)],.022,4)
  const full=p.full?.[i]??[.97,.95,.9,.84,.7][i]??.7,gap=(low?2:1)*2.95;for(let j=0,u=-L+2+1.4*(i%2);u<L-1.6;j++,u+=gap){const q=f.at(u+.4*lot(j,i,p.z),0,a-T*.55+.2*lot(i,j));if(i<p.tiers-1||lot(j,3,p.x)<.75)dine(q[0],q[2],h(i),6,full)}
  // Between the parties some are always on their feet, with a glass or a telephone in the hand, and look over the heads before them.
  for(let j=0;i&&!low&&j<long/2.4;j++)if(lot(floor(j/3),i,p.x+7)<.6){const q=f.at(-L+1+2.4*(j+.8*lot(j,i,91)),0,c+.42+.2*lot(j,i,92));k.person(q[0],h(i),q[2],false,p.yaw+(lot(j,i,93)-.5)*1.1,'loge')}}
 // They stand at the back with a glass in the hand, and lean on the rail in front.
 const top=h(p.tiers-1);for(let i=0;i<long/(low?4:1.25);i++){const q=f.at(-L+1+(long-2)*lot(i,61,p.x),0,-p.deep+.7+1.4*lot(i,62));k.person(q[0],top,q[2],false,p.yaw+(lot(i,63)-.5)*2.2)}
 for(let i=0;i<long/(low?6:.74);i++){if(!low&&lot(floor(i/6),72,p.z)>.62)continue;const q=f.at(-L+.6+(low?(long-1.2)*lot(i,71,p.z):.74*i+.3*lot(i,71)),0,o0-.40-.12*lot(i,74));k.person(q[0],h(0),q[2],false,p.yaw+(lot(i,73)-.5)*.8,'loge')}
 // Behind them dark cloth from the floor to the roof, with the doors of the kitchen in it.
 const Q=new Face(b,...(f.at(0,0,-p.deep+.2) as [number,number,number]),p.yaw);Q.sheet(paint('canvas',0x2f2b2c),-L,.02,L,p.back-.05,.01,'v');const O=new Face(b,...(f.at(0,0,-p.deep-.02) as [number,number,number]),p.yaw+PI);for(let i=0;i<n;i++)O.sheet(rear[i%3],-L+i*bay,.02,-L+(i+1)*bay,p.back-.03,.02,'v')
 // The ends: a rail in front, then cloth that is laced to the last frame.
 const cs_=cos(p.yaw),sn_=sin(p.yaw);
 for(const e of [-1,1]){const m=low?4:9,d0=3.4,/* Two layers a hand apart, the outer one in the open light. */V=(t:number,s:number,out:boolean):P3=>{const d=d0+(p.deep-d0)*t;return f.at(e*(L-(out?.01:.06)),(R(d)-.12)*s,-d)};for(let i=0;i<m;i++){const q=(o:boolean)=>[V(i/m,0,o),V((i+1)/m,0,o),V((i+1)/m,1,o),V(i/m,1,o)] as const,r=(o:boolean)=>{const a=q(o);return [a[3],a[2],a[1],a[0]] as const};b.quad(e>0?rear[1]:inner,...q(e>0),[0,1,0]);b.quad(e>0?inner:rear[1],...r(e<0),[0,1,0]);if(!low&&i){const a=V(i/m,0,true),c=V(i/m,1,true),x=e*.02*cs_,z=-e*.02*sn_;b.pipe(paint('zinc',0x9aa0a4),[[a[0]+x,.05,a[2]+z],[c[0]+x,c[1],c[2]+z]],.022,5)}}for(const y of [.012,.05]){const s=(d:number,v:number)=>f.at(e*(L-y),v,-d);b.quad(W,s(-o0,0),s(d0,0),s(d0,2.3),s(-o0,2.3));b.quad(W,s(d0,0),s(-o0,0),s(-o0,2.3),s(d0,2.3))}
  steps(k,new Face(b,...(f.at(e*(L+.02),0,-p.deep*.62) as [number,number,number]),p.yaw+e*PI/2),0,1.5,h(p.tiers-2),0)}
 // How much of the sky is left at a point under it.
 const cs=cos(p.yaw),sn=sin(p.yaw);k.shades.push((X,y,Z)=>{const u=(X-p.x)*cs-(Z-p.z)*sn,o=(X-p.x)*sn+(Z-p.z)*cs,d=-o;if(abs(u)>L-.03||o>sd||d>p.deep-.01)return undefined;if(o>0)return y<p.eave-.1?.40:undefined;return y<R(d)-.05?max(.07,.42*(1-(d+sd)/(6+sd))**2+.07):undefined})
 return {f,L,h,o0,back:new Face(b,...(f.at(0,top,-p.deep+.28) as [number,number,number]),p.yaw)}
}
// The stand of the field: benches of concrete behind a low wall, black posts, a roof of corrugated sheet that was red once,
// hipped at both ends, the flags of the nations hung under its edge and a white globe on every post. Looks to +x.
export function redRoof(k:Works,p:{x:number,z0:number,z1:number,flags:readonly string[],full?:number,seed:number}){
 const {b,low}=k,long=p.z1-p.z0,mid=(p.z0+p.z1)/2,f=new Face(b,p.x,0,mid,PI/2),L=long/2,C=paint('render',0xdfe3dc),K=paint('steel',0x222528),n=round(long/3.6),w=long/n,S=[0x7c4536,0x714032,0x854c3c].map(c=>paint('fibre',c)),rows=9,first=.95,up=.40,back=.84
 f.box(C,-L,L,0,1.02,-.16,0,'b');f.box(paint('concrete',0xb9b8b0),-L-.04,L+.04,1.02,1.1,-.2,.05,'');for(let i=0;i<=n;i+=2)f.box(C,-L+i*w-.16,-L+i*w+.16,0,1.24,-.2,.06,'b')
 bleacher(k,{x:p.x-1.25,z:mid,yaw:PI/2,long:long-1.2,rows,first,up,back,blocks:round(long/11),aisle:1.1,full:p.full??.9,rail:0x2b2e31,seat:(u:number,row:number)=>[0x9da19b,0x8f938e,0xa5a7a0,0x969a96][Math.floor(4*lot(round(u*3),row,p.seed))]})
 // The wall at the back is open under the roof, so the trees are seen through it.
 const D=1.25+rows*back,top=first+up*(rows-1);f.box(paint('render',0x9fa39b),-L,L,0,top+.95,-D-.3,-D-.12,'b')
 // Front edge, ridge, back edge.
 const e0=.55,y0=5.85,r=-4.1,yr=7.15,e1=-D-1.5,y1=5.35,hip=2.1,E=L+.8
 const m=low?n:round(2*E/1.05);for(let i=0;i<m;i++){const a=-E+2*E*i/m,c=-E+2*E*(i+1)/m,X=(u:number)=>max(-E+hip,min(E-hip,u)),q=S[floor(3*lot(i,p.seed))];const F0=(u:number,d=0)=>f.at(u,y0+d,e0),F1=(u:number,d=0)=>f.at(X(u),yr+d,r),B0=(u:number,d=0)=>f.at(u,y1+d,e1)
  b.hue=[.92+.16*lot(i,p.seed,1),.92+.14*lot(i,p.seed,2),.92+.14*lot(i,p.seed,3)];b.leaf(q,F0(a),F0(c),F1(c),F1(a),[0,1,0]);b.leaf(q,F1(a),F1(c),B0(c),B0(a),[0,1,0])
  // Seen from below it is raw sheet with forty years of dust on it.
  if(i%3===0){const e=-E+2*E*min(m,i+3)/m,U=paint('zinc',0x3b3532);b.leaf(U,F0(e,-.05),F0(a,-.05),F1(a,-.05),F1(e,-.05),[0,-1,0]);b.leaf(U,F1(e,-.05),F1(a,-.05),B0(a,-.05),B0(e,-.05),[0,-1,0])}
  // The waves of the sheet, five to a metre and drawn as three.
  if(!low)for(let j=0;j<3;j++){const u=a+(j+.5)*(c-a)/3;b.bar(q,F0(u,.02),F1(u,.02),.12,.05,false);b.bar(q,F1(u,.02),B0(u,.02),.12,.05,false)}}
 b.hue=undefined;for(const e of [-1,1]){const A=f.at(e*E,y0,e0),B=f.at(e*E,y1,e1),T=f.at(e*(E-hip),yr,r);b.tri(S[0],A,B,T);b.tri(S[0],B,A,T)}
 b.bar(S[1],f.at(-E+hip,yr+.05,r),f.at(E-hip,yr+.05,r),.5,.07,false);f.box(paint('steel',0xd4cfc6),-E,E,y0-.2,y0+.02,e0,e0+.05,'k')
 for(let i=0;i<=n;i++){const u=-L+i*w;f.box(K,u-.07,u+.07,1.1,y0-.05,-.2,-.06,'b');f.box(K,u-.07,u+.07,0,y1+.1,-D-.12,-D,'b');b.bar(K,f.at(u,y0-.1,e0),f.at(u,yr-.12,r),.09,.18,false);b.bar(K,f.at(u,yr-.12,r),f.at(u,y1-.1,e1),.09,.18,false);if(!low)b.bar(K,f.at(u,y0-1.2,-.13),f.at(u,y0+.28,-1.6),.06,.08,false)
  // The globe, and the cap of the bolt over it on the ridge.
  const g=f.at(u,0,.18);b.pipe(K,[f.at(u,y0-.62,-.06),f.at(u,y0-.62,.18)],.02,4);b.turn(paint('fibre',0xf4f2ea),g[0],g[2],low?[[.02,y0-.76],[.11,y0-.70],[.16,y0-.58],[.13,y0-.46],[.03,y0-.40]]:[[.017,y0-.749],[.087,y0-.725],[.140,y0-.672],[.163,y0-.608],[.159,y0-.540],[.123,y0-.475],[.062,y0-.432],[.045,y0-.415],[.045,y0-.385]],low?6:16);if(!low)b.slab(K,...(f.at(u,yr+.16,r) as [number,number,number]),.12,.2,.12,'b')}
 for(const o of [-.13,-1.8,r,-6.2])b.bar(K,f.at(-L,o===r?yr-.24:o>r?y0-.14+(yr-y0)*(e0-o)/(e0-r):y1+.5,o),f.at(L,o===r?yr-.24:o>r?y0-.14+(yr-y0)*(e0-o)/(e0-r):y1+.5,o),.08,.12,false)
 // The flags hang with the hoist up, each a little askew from the wind of the week.
 for(let i=0;i<n;i++){const u=-L+(i+.5)*w,t=p.flags[(i+p.seed)%p.flags.length],q=k.print.face('hung-'+t,112,168,(c,W,H)=>{c.save();c.translate(W,0);c.rotate(PI/2);c.scale(H/60,W/40);flag(c,t);c.restore()}),s=.05*(lot(i,p.seed,7)-.5),v1=y0-.18,v0=v1-1.42;k.print.quad(f.at(u-.47+s,v0,.10+s),f.at(u+.47+s,v0,.10-s),f.at(u+.47,v1,.06),f.at(u-.47,v1,.06),q);b.quad(paint('canvas',0xd8d6cf),f.at(u+.47+s,v0,.09-s),f.at(u-.47+s,v0,.09+s),f.at(u-.47,v1,.05),f.at(u+.47,v1,.05))}
 k.shades.push((X,y,Z)=>{const d=p.x-X;return d>-e0&&d<D+1.4&&abs(Z-mid)<E-.3&&y<yr-.25-(d<-r?(yr-y0)*(1-(d+e0)/(e0-r)):0)?max(.14,.55-.06*d):undefined})
}
// The box in the corner: navy boards five metres high with a tunnel through them, and on it a terrace under a pergola of brown
// steel. It looks across the ring, but the tunnel runs straight, because that is how one rides in.
export function gate(k:Works,p:{x:number,z:number,turn:number,u0:number,u1:number,deep:number,lane:number},pics:{board:(u0:number,u1:number,v0:number,v1:number,f:Face)=>void}){
 const {b,low}=k,f=new Face(b,p.x,0,p.z,PI+p.turn),W=paint('fibre',navy),H=4.9,ct=cos(p.turn),half=p.lane/ct,spring=1.75,rise=2.05,n=low?6:14,B=paint('timber',0x6b4a35),dark=paint('fibre',0x4d5875)
 // A point of the tunnel: across it and up in the plane of the front, and how far along the way in.
 const at=(u:number,v:number,d:number):P3=>{const q=f.at(u,v,0);return [q[0],q[1],q[2]+d/ct]},arch=Array.from({length:n+1},(_,i)=>{const a=PI*i/n;return [-half*cos(a),spring+rise*sin(a)] as const})
 // The front, pieced together round the opening.
 f.box(W,p.u0,-half,0,H,-.12,-.024,'bl');f.box(W,half,p.u1,0,H,-.12,-.024,'br');for(const [a,c] of [[p.u0,-half],[half,p.u1]] as const)boarded(f,'fibre',navy,a,c,0,H,{low,even:.16,foot:0x0c1120});for(let i=0;i<n;i++){const [a,v]=arch[i],[c,w]=arch[i+1];b.quad(W,f.at(a,v,0),f.at(c,w,0),f.at(c,H,0),f.at(a,H,0),[1,0,0])}
 const line=[[-half,0],...arch,[half,0]] as const;for(let i=0;i<line.length-1;i++){const [a,v]=line[i],[c,w]=line[i+1];b.leaf(dark,at(a,v,0),at(a,v,p.deep+.10),at(c,w,p.deep+.10),at(c,w,0),[0,0,1])
  // A frame of brown board round it.
  const s=(q:readonly [number,number],g:number):P3=>{const r=q[1]<=spring?[Math.sign(q[0])*(half+g),q[1]]:[q[0]*(half+g)/half,spring+(q[1]-spring)*(rise+g)/rise];return f.at(r[0],r[1],.05)};b.quad(B,s(line[i],0),s(line[i+1],0),s(line[i+1],.26),s(line[i],.26));b.quad(B,s(line[i],.26),s(line[i+1],.26),[...f.at(0,0,0)].map((_,j)=>s(line[i+1],.26)[j]-.05*[sin(PI+p.turn),0,cos(PI+p.turn)][j]) as unknown as P3,[...f.at(0,0,0)].map((_,j)=>s(line[i],.26)[j]-.05*[sin(PI+p.turn),0,cos(PI+p.turn)][j]) as unknown as P3)}
 for(const [u,e] of [[p.u0,-1],[p.u1,1]] as const){const a=f.at(u,0,0),c=f.at(u,0,-p.deep),A=(q:P3,v:number):P3=>[q[0],v,q[2]];b.leaf(W,A(a,0),A(c,0),A(c,H),A(a,H));const S=f.turned(u,0,-p.deep/2,e*PI/2);boarded(S,'fibre',navy,-p.deep/2,p.deep/2,0,H-.25,{low,out:.03,even:.16,foot:0x0c1120});for(const o of [-p.deep/2+.05,p.deep/2-.05])S.box(paint('steel',0x2b3348),o-.05,o+.05,0,H-.25,.0,.05,'b')}
 const V=paint('fibre',0x24355f),R=new Face(b,...(f.at(0,0,-p.deep) as [number,number,number]),PI+p.turn),shift=p.deep*Math.tan(p.turn);R.box(W,p.u0,shift-half-.1,0,H,-.06,.06,'b');R.box(W,shift+half+.1,p.u1,0,H,-.06,.06,'b');R.box(V,shift-half-.1,shift+half+.1,3.8,H,-.06,.06,'')
 // Whoever is called in sees the back of it: the same navy boards, closed round the mouth of the tunnel, a frame of brown board, a stair up to
 // the terrace, the box with the fuses and a lamp in a cage over the way in.
 for(const s of [-1,1])R.box(V,min(shift+s*half,shift+s*(half+.12)),max(shift+s*half,shift+s*(half+.12)),0,3.8,-.06,.06,'b');for(let i=0;i<n;i++){const [a,v]=arch[i],[c,w]=arch[i+1];b.leaf(V,R.at(shift+a,v,-.05),R.at(shift+c,w,-.05),R.at(shift+c,3.82,-.05),R.at(shift+a,3.82,-.05))}
 {const Q=new Face(b,...(R.at(0,0,-.065) as [number,number,number]),p.turn),K=paint('steel',0x2b3348),Z=paint('zinc',0x9aa0a4);for(const [a,c] of [[-p.u1,-shift-half],[half-shift,-p.u0]] as const)boarded(Q,'fibre',0x24355f,a,c,0,H-.25,{low,even:.16,foot:0x0c1120});for(const [a,v] of [[-half-shift,0],[half-shift,0]] as const)Q.box(B,a-(a<-shift?.26:0),a+(a<-shift?0:.26),v,spring,0,.05,'b')
  const e=(i:number,g:number):P3=>{const [q,v]=arch[i];return Q.at(-shift-q*(half+g)/half,spring+(v-spring)*(rise+g)/rise,.05)};for(let i=0;i<n;i++)b.quad(B,e(i+1,0),e(i,0),e(i,.26),e(i+1,.26))
  steps(k,Q.turned(8.1,0,.1,0),0,1.3,H,0,0x55504a,0x2b3348);if(!low){Q.box(paint('steel',0xb9bdbb),1.5,2.15,1.05,1.95,0,.24,'');Q.box(paint('steel',0xd8b23a),1.72,1.93,1.62,1.80,.24,.245,'k');for(const u of [1.62,1.8,1.98])b.pipe(paint('fibre',0x1c1d1f),[Q.at(u,1.06,.1),Q.at(u+.05,.3,.12),Q.at(u+.3+u*.2,.02,.5)],.018,5);Q.box(K,-shift-.13,-shift+.13,4.18,4.34,0,.22,'');for(let i=0;i<5;i++)b.pipe(Z,[Q.at(-shift-.12+.06*i,4.16,.22),Q.at(-shift-.12+.06*i,4.02,.14),Q.at(-shift-.12+.06*i,4.16,.02)],.006,4);Q.box(paint('fibre',0xa5201c),3.05,3.22,.95,1.46,0,.17,'');Q.box(Z,-p.u0-.6,-p.u0-.5,0,H-.3,0,.09,'b')}}
 // Hoops of tube carry the cloth of the tunnel, and two lamps hang on a cable under its crown.
 if(!low){for(let d=.7;d<p.deep/ct-.2;d+=1.32){for(let i=0;i<line.length-1;i++){const s=(q:readonly [number,number]):P3=>{const o=at(q[0]*.975,q[1]<=0?0:spring+(q[1]-spring)*.985,0);return [o[0],o[1],o[2]+d]};b.pipe(paint('zinc',0x8b9196),[s(line[i]),s(line[i+1])],.026,6)}}for(const d of [1.9,4.6]){const q=at(0,3.55,0);b.slab(paint('steel',0x23262a),q[0],q[1],q[2]+d,.16,.10,1.2,'');lamp(k.stage.root,q[0],q[1]-.06,q[2]+d,.11,.03,1.1)}}
 deck(k,f,{u0:p.u0,u1:p.u1,o0:-p.deep,o1:-.02,h:H+.08,foot:H-.25,wall:navy,floor:0x8a6c50});f.box(B,p.u0-.05,p.u1+.05,H-.02,H+.16,-.02,.08,'')
 // A pane as high as the hip, and the pergola: three bays, a flat grid of steel, and panels of milk glass on it that fall to the back.
 {const m=round((p.u1-p.u0)/2.2),w=(p.u1-p.u0)/m;for(let i=0;i<m;i++)clear(k.glass,...(f.at(p.u0+(i+.5)*w,H+.64,-.05) as [number,number,number]),w-.05,.95,PI+p.turn)}const G=paint('steel',0x5b4537),y=H+3.25,m=3,wide=(p.u1-p.u0)/m,back=-p.deep+.4
 for(let i=0;i<=m;i++){const u=min(p.u1-.07,max(p.u0+.07,p.u0+i*wide));for(const o of [-.2,back/2,back]){f.box(G,u-.07,u+.07,H,y-(o===-.2?0:o===back?.5:.25),o-.07,o+.07,'b')}b.bar(G,f.at(u,y,.35),f.at(u,y-.55,back-.4),.10,.2)}
 for(const [o,v] of [[.3,y],[-.2,y-.02],[back/2,y-.25],[back,y-.5]] as const)b.bar(G,f.at(p.u0-.2,v,o),f.at(p.u1+.2,v,o),.1,.18);const milk=paint('fibre',0xdfe0db);for(let i=0;i<m*(low?1:5);i++){const q=m*(low?1:5),a=p.u0+(p.u1-p.u0)*i/q,c=p.u0+(p.u1-p.u0)*(i+1)/q;b.leaf(milk,f.at(a+.04,y+.12,.2),f.at(c-.04,y+.12,.2),f.at(c-.04,y-.40,back-.2),f.at(a+.04,y-.40,back-.2));if(!low)b.bar(G,f.at(a,y+.05,.3),f.at(a,y-.47,back-.3),.05,.09,false)}
 for(let i=0;i<(low?12:46);i++){const u=p.u0+.6+(p.u1-p.u0-1.2)*lot(i,81),o=i%3?-.45-.3*lot(i,82):-1-(p.deep-2)*lot(i,83),q=f.at(u,0,o);k.person(q[0],H+.08,q[2],false,PI+p.turn+(lot(i,84)-.5)*1.2)}
 const band=lace(k);for(const [a,c] of [[p.u0,-half-.5],[half+.5,p.u1]] as const){const m=max(1,round((c-a)/3.2));for(let i=0;i<m;i++){const u=a+(c-a)*i/m,w=a+(c-a)*(i+1)/m;k.print.quad(f.at(u,.55,.012),f.at(w,.55,.012),f.at(w,1.15,.012),f.at(u,1.15,.012),band)}}
 pics.board(p.u0,p.u1,H,half,f)
 k.shades.push((X,y,Z)=>{const u=(X-p.x)*cos(PI+p.turn)-(Z-p.z)*sin(PI+p.turn),o=(X-p.x)*sin(PI+p.turn)+(Z-p.z)*cos(PI+p.turn);if(u<p.u0+.02||u>p.u1-.02||o>-.03||o<-p.deep+.02)return undefined;if(y>=H-.2)return y<H+2.7?.5:undefined;/* In the tunnel it is lighter towards both mouths. */const a=abs(X-p.x)<p.lane+.12?min(-o,p.deep+o):9;return a<9?.34+.5*Math.exp(-a/1.3):.16})
 return f
}
