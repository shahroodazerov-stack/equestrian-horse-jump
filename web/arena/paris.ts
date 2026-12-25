// Paris, in the great nave. At the far end two flights of iron curl down from
// the gallery to the sand around a tall blue vase. Opal globes burn along the
// gallery and hang in the vault, and through the glass stands the tower.
import * as T from 'three'
import type {Making} from '../tribunes'
import {canvasTexture,group} from '../mesh'
import {Body,type P3} from './body'
import {dice} from './masonry'
import {begin,type Work} from './parts'
import type {Setting} from './places'
import {aired} from './sward'
import {coarse,strips} from './glance'
import {cross,gallery as walk,nave,onSide,ring} from './palais-form'
import {hang,Iron,roofIron} from './palais-iron'
import {lanterns} from './palais-lanterns'
import {grandStair} from './palais-stair'
import {show} from './palais-show'
import {groundRooms} from './palais-rooms'
import {piers,smithwork,spared} from './palais-wall'
import {dressing,lamps as standLamps,opal as bulb} from './palais-boxes'
import {palaisInParts} from './palais-stands'
import type {Parts} from '../view/parts'
import {ends} from './palais-ends'
import {paint,settle} from './surfaces'

const {sin,cos,PI,abs,round,max,floor}=Math
const deep=()=>paint('steel',0x36544a),gilt=()=>paint('zinc',0xd3ab58),stone=()=>paint('stone',0xddd2b6),opal=()=>paint('glass',0xf7f1e0)
const gallery=walk.floor+.03,face=1.05-walk.d[0]

function newel(b:Body,x:number,y:number,z:number,low:boolean){
 const D=deep(),O=gilt();b.turn(stone(),x,z,[[.34,y],[.34,y+.3],[.26,y+.36],[.26,y+.42]],low?8:12);b.turn(D,x,z,[[.2,y+.42],[.13,y+.7],[.08,y+1.2],[.07,y+3],[.12,y+3.1],[.05,y+3.4]],low?6:10);b.turn(O,x,z,[[.1,y+1.2],[.15,y+1.27],[.1,y+1.34]],low?6:10);for(let i=0;i<3;i++){const a=i*2*PI/3+.5,u=x+.42*cos(a),v=z+.42*sin(a);b.pipe(D,[[x,y+2.7,z],[x+.25*cos(a),y+2.75,z+.25*sin(a)],[u,y+3.05,v]],.026,4);globe(b,u,y+3.25,v,.19,low)}globe(b,x,y+3.66,z,.24,low)
}
// The glass sits in a gallery of brass and has a cap where the heat goes out.
const globe=(b:Body,x:number,y:number,z:number,r:number,low:boolean)=>{bulb(x,y,z,r,low);if(!low)b.turn(gilt(),x,z,[[r*.36,y-r*1.02],[r*.44,y-r*.93],[r*.40,y-r*.88]],7)}
// Porcelain taller than a rider, deep blue with bands of gold, on the landing where the stair parts.
function vase(b:Body,low:boolean){
 const z=face+5.35,y0=6.26,B=paint('steel',0x1c3f86),W=paint('render',0xf6f2e8),O=gilt(),n=low?14:28;b.slab(stone(),0,y0+.15,z,1.5,.3,1.5,'b');b.slab(stone(),0,y0+.35,z,1.65,.1,1.65)
 const Y=y0+.4,k=.52,row=(p:number[][])=>p.map(([q,h])=>[q*k,Y+h*k]);b.turn(O,0,z,row([[.62,0],[.62,.12],[.36,.3],[.3,.46]]),n);b.turn(B,0,z,row([[.3,.46],[.62,.8],[1.05,1.5],[1.22,2.2]]),n);b.turn(W,0,z,row([[1.22,2.2],[1.24,2.6],[1.18,3.1]]),n);b.turn(B,0,z,row([[1.18,3.1],[.9,3.6],[.52,3.95],[.44,4.4],[.5,4.8]]),n);b.turn(O,0,z,row([[.5,4.8],[.74,5.05],[.76,5.12],[.6,5.12],[.42,4.7]]),n);for(const [q,h] of [[1.235,2.2],[1.2,3.1],[.47,4.1],[.68,.9]])b.turn(O,0,z,row([[q,h-.05],[q+.05,h],[q,h+.05]]),n)
 for(const s of [-1,1])b.pipe(O,Array.from({length:low?6:17},(_,i):P3=>{const a=-1.15+3.55*i/(low?5:16),r=.62-.10*sin(a*2);return [s*(1.18+r*cos(a)*1.25)*k,Y+(4.02+r*sin(a))*k,z]}),.045,low?5:9,.03);
 // Fluting at the foot, beads round the shoulder, sprays of gold on the white as a hand paints them.
 if(!low){for(let i=0;i<30;i++){const a=i*PI/15;b.turn(O,1.21*k*sin(a),z+1.21*k*cos(a),[[0,Y+3.13*k],[.026,Y+3.17*k],[0,Y+3.21*k]],5)}for(let i=0;i<9;i++){const a=i*2*PI/9+.05*sin(i*3),at=(u:number,h:number,r=1.252):P3=>[r*k*sin(a+u),Y+h*k,z+r*k*cos(a+u)];b.pipe(O,[at(-.20,2.36),at(-.10,2.62,1.262),at(.02,2.68,1.262),at(.12,2.56),at(.10,2.44)],.012,4);for(const [u,h] of [[-.16,2.55],[-.03,2.78],[.07,2.80],[.19,2.62]])b.turn(O,at(u,h,1.24)[0],at(u,h,1.24)[2],[[0,Y+(h-.05)*k],[.028,Y+h*k],[0,Y+(h+.06)*k]],5)}}
}

// ---------------------------------------------------------------- lamps, silk
function gallerylamps(b:Body,low:boolean){
 // One bracket with a pair of globes on every pier, as the arcade places them.
 for(const side of [0,1,2,3]){const half=walk.half[side],n=walk.bays[side],at=(u:number,y:number,o:number)=>onSide(side,u,y,o);for(let j=1;j<n;j++){const u=-half+j*2*half/n;if(!side&&abs(u)<6||side%2&&abs(u)<cross.pier-1||spared(side,u))continue;b.pipe(deep(),[at(u,12.7,.75),at(u,12.55,1.3),at(u,12.85,1.6)],.045,low?4:6);b.pipe(deep(),[at(u-.5,13.05,1.6),at(u-.3,12.8,1.6),at(u+.3,12.8,1.6),at(u+.5,13.05,1.6)],.03,4);for(const s of [-.5,.5]){const p=at(u+s,13.3,1.6);globe(b,...p,.27,low)}}}
}
function silk(b:Body,x:number,low:boolean){
 // Three lengths of silk from the girder to the rail, moved by the draught of the nave.
 const n=low?6:16,m=low?6:12,w=4.6,top=17.1,h=6.6,z=(u:number,v:number)=>face+1.55+.16*sin(u*9+v*2+x)*(.3+v)+.1*sin(v*5+u*3);for(let i=0;i<m;i++)for(let j=0;j<n;j++){const P=(a:number,c:number):P3=>[x-w/2+w*a,top-h*c,z(a,c)];b.leaf(paint('canvas',[0x22438f,0xf3efe4,0xc0292f][floor(3*i/m)]),P(i/m,(j+1)/n),P((i+1)/m,(j+1)/n),P((i+1)/m,j/n),P(i/m,j/n),[0,1,0])}b.pipe(gilt(),[[x-w/2-.25,top+.05,face+1.55],[x+w/2+.25,top+.05,face+1.55]],.07,6)
}

// ---------------------------------------------------------------- the clock
// The hour of the class, as a station would give it: a dial taller than two
// riders, held in the rose window by a tower of riveted iron.
function clock(k:Work,low:boolean){
 const {b}=k,G=paint('steel',0x7b9180),D=deep(),O=gilt(),y0=gallery,y1=16.9,Y=21.3,R=3.7,z0=face+.45,z1=face+2.05,zc=(z0+z1)/2
 for(const s of [-1,1]){const u=[2.7,4.3].map(x=>s*x),n=low?3:5;for(const x of u)for(const z of [z0,z1]){b.bar(G,[x,y0,z],[x,y1,z],.2,.2);b.slab(stone(),x,y0+.22,z,.44,.44,.44,'b')}
  for(let i=0;i<n;i++){const a=y0+.5+i*(y1-y0-.5)/n,c=y0+.5+(i+1)*(y1-y0-.5)/n;for(const z of [z0,z1]){b.bar(D,[u[0],a,z],[u[1],c,z],.075,.075,false);b.bar(D,[u[1],a,z],[u[0],c,z],.075,.075,false);b.bar(G,[u[0],c,z],[u[1],c,z],.1,.12,false);const m=(a+c)/2;b.slab(O,(u[0]+u[1])/2,m,z,.2,.2,.1)}for(const x of u){b.bar(D,[x,a,z0],[x,c,z1],.075,.075,false);b.bar(G,[x,c,z0],[x,c,z1],.1,.12,false)}}
  // A volute leans from the shoulder of the tower to the case of the clock.
  b.pipe(G,[[s*5.2,y1+.65,zc],[s*5.15,y1+1.7,zc],[s*4.6,y1+2.5,zc],[s*4.35,y1+3.5,zc],[s*4.6,y1+4.5,zc],[s*5.05,y1+4.6,zc],[s*5.1,y1+4.15,zc],[s*4.8,y1+4.05,zc]],.13,low?5:8,.08);b.turn(D,s*5.1,zc,[[.22,y1+.6],[.12,y1+.9],[.07,y1+1.2],[.06,y1+1.6]],8)}
 b.pipe(G,Array.from({length:low?9:17},(_,i)=>{const a=PI*i/(low?8:16);return [-2.6*cos(a),y1-2.5+2.2*sin(a),z1] as P3}),.09,low?4:7)
 b.slab(G,0,y1+.25,zc,10.6,.5,2.1);b.slab(O,0,y1+.54,zc,10.9,.1,2.4);b.slab(G,0,y1+.05,zc,9.4,.2,1.8)
 // The case: a drum of iron with a gilded moulding, glazed on the side of the ring.
 const n=low?24:48,P=(r:number,i:number,z:number):P3=>[r*cos(2*PI*i/n),Y+r*sin(2*PI*i/n),z];for(let i=0;i<n;i++){const q=(m:T.Material,a:number,za:number,c:number,zc:number)=>b.quad(m,P(a,i,za),P(a,i+1,za),P(c,i+1,zc),P(c,i,zc));q(G,R+.62,z1-.05,R+.62,z0+.3);q(G,R+.44,z1+.14,R+.62,z1-.05);q(O,R+.3,z1+.1,R+.44,z1+.14);q(D,R+.02,z1-.08,R+.3,z1+.1);b.tri(D,[0,Y,z0+.3],P(R+.62,i+1,z0+.3),P(R+.62,i,z0+.3))}
 for(let i=0;i<12;i++){const a=i*PI/6,[x,y]=[(R+.53)*cos(a),Y+(R+.53)*sin(a)];b.slab(O,x,y,z1+.06,.16,.16,.1)}
 // A lantern and a weathervane that has never felt the wind.
 b.slab(G,0,Y+R+.8,zc,2.4,.5,1.3);b.turn(G,0,zc,[[.75,Y+R+1.05],[.6,Y+R+1.3],[.6,Y+R+1.4]],8);b.turn(opal(),0,zc,[[.5,Y+R+1.4],[.5,Y+R+2.3]],8);for(let i=0;i<8;i++){const a=i*PI/4;b.bar(G,[.55*cos(a),Y+R+1.4,zc+.55*sin(a)],[.55*cos(a),Y+R+2.35,zc+.55*sin(a)],.06,.06,false)}b.turn(D,0,zc,[[.78,Y+R+2.3],[.7,Y+R+2.45],[.3,Y+R+3],[.08,Y+R+3.4],[.05,Y+R+4.6],[0,Y+R+4.9]],8);b.turn(O,0,zc,[[0,Y+R+3.5],[.14,Y+R+3.64],[0,Y+R+3.78]],8)
}
// Milk glass with the lamps burning behind it. Five minutes before the first horse.
// The hands can be put to another hour, for whoever comes in when the show is over.
export function dial(low:boolean,hour=1,minute=55){
 const S=low?256:512,map=canvasTexture(S,S,c=>{c.scale(S/512,S/512);const g=c.createRadialGradient(256,270,20,256,256,256);g.addColorStop(0,'#fff6dc');g.addColorStop(.7,'#fbe9c0');g.addColorStop(1,'#e0bd84');c.fillStyle=g;c.fillRect(0,0,512,512);c.translate(256,256);c.strokeStyle='rgba(38,54,48,.55)';c.lineWidth=2;for(const q of [92,176,244]){c.beginPath();c.arc(0,0,q,0,7);c.stroke()}for(let i=0;i<24;i++){c.save();c.rotate(i*PI/12);c.fillStyle='rgba(38,54,48,.4)';c.fillRect(-1,-244,2,152);c.restore()}
  c.fillStyle='#1d2f2b';for(let i=0;i<60;i++){c.save();c.rotate(i*PI/30);if(i%5)c.fillRect(-1.5,-240,3,12);c.restore()}c.font='600 50px Georgia,"Times New Roman",serif';c.textAlign='center';c.textBaseline='middle';['XII','I','II','III','IIII','V','VI','VII','VIII','IX','X','XI'].forEach((t,i)=>{c.save();c.rotate(i*PI/6);c.translate(0,-203);c.scale(.82,1);c.fillText(t,0,0);c.restore()})
  for(const [a,l,w] of [[(hour%12+minute/60)*PI/6,126,17],[minute*PI/30,196,11]]){c.save();c.rotate(a);c.beginPath();c.moveTo(-w*.35,40);c.lineTo(w*.35,40);c.lineTo(w/2,-l*.62);c.lineTo(0,-l);c.lineTo(-w/2,-l*.62);c.fill();c.beginPath();c.arc(0,34,w*.8,0,7);c.fill();c.restore()}c.beginPath();c.arc(0,0,13,0,7);c.fill()});map.anisotropy=8
 return map
}
function face_(low:boolean){
 const map=dial(low),e=new T.Mesh(new T.CircleGeometry(3.74,low?24:48),new T.MeshBasicMaterial({map}));e.position.set(0,21.3,face+1.96);e.name='Dial of the great clock';e.userData.noShadow=true
 // web/light/palace.ts turns the light of the hall to an hour, and the hands go with it.
 e.userData.show=(h:number)=>{const was=e.material.map;e.material.map=dial(low,floor(h),Math.round(h%1*60));was?.dispose()};return e
}
// Behind the arcade the salons are open: lustres, curtains, the shadow of a guest. Eight rooms painted once, dealt out unevenly.
function salon(low:boolean){
 const W=256,H=208,map=canvasTexture(W*4,H*2,c=>{const q=dice(77);for(let i=0;i<8;i++){c.save();c.translate((i%4)*W,(i>>2)*H);c.beginPath();c.rect(0,0,W,H);c.clip();const warm=[1,.86,.94,.5,1,.74,.9,.32][i],g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,`rgb(${150*warm},${96*warm},${46*warm})`);g.addColorStop(.42,`rgb(${255*warm},${196*warm},${116*warm})`);g.addColorStop(1,`rgb(${138*warm},${84*warm},${44*warm})`);c.fillStyle=g;c.fillRect(0,0,W,H)
   // Panelling, a door or a mirror, then the lustre.
   c.strokeStyle='rgba(90,50,22,.35)';c.lineWidth=2;for(let x=10+20*q();x<W;x+=48+18*q())c.strokeRect(x,44,38,120);if(i%3===0){c.fillStyle='rgba(52,28,16,.62)';c.fillRect(150-60*q(),70,44,138)}else{c.fillStyle='rgba(255,236,190,.5)';c.fillRect(84+50*q(),58,46,74)}
   if(i!==3&&i!==7){const x=70+110*q(),y=52+16*q(),k=c.createRadialGradient(x,y,2,x,y,74);k.addColorStop(0,'rgba(255,250,226,.95)');k.addColorStop(.25,'rgba(255,232,170,.55)');k.addColorStop(1,'rgba(255,220,150,0)');c.fillStyle=k;c.fillRect(0,0,W,H);c.strokeStyle='rgba(80,54,20,.7)';c.lineWidth=1.5;c.beginPath();c.moveTo(x,0);c.lineTo(x,y-12);c.stroke();c.fillStyle='#fffbe8';for(let j=0;j<9;j++){c.beginPath();c.arc(x-24+j*6,y+7*sin(j*PI/8),2.6,0,7);c.fill()}}
   for(let j=0,n=floor(3.6*q());j<n;j++){const x=30+196*q(),h=66+12*q(),y=H-h+14;c.fillStyle='rgba(34,20,16,.86)';c.beginPath();c.arc(x,y-9,8,0,7);c.fill();c.beginPath();c.moveTo(x-15,H);c.quadraticCurveTo(x-19,y+4,x,y);c.quadraticCurveTo(x+19,y+4,x+15,H);c.fill()}
   // Curtains: tied back, half drawn, one side let down.
   const cloth=['104,30,34','104,30,34','214,196,150','60,78,70'][floor(4*q())];for(const s of [0,1]){const w=[34,20,70,96,28,44,16,118][(i+s*3)%8],tie=q()<.6?.55:1;for(let j=0;j<8;j++){c.fillStyle=`rgba(${cloth},${.9-.3*(j%2)})`;const a=j*w/8,e=(j+1)*w/8,X=(x:number)=>s?W-x:x;c.beginPath();c.moveTo(X(a),0);c.lineTo(X(e),0);c.quadraticCurveTo(X(e),H*.5,X(e*tie),H*.62);c.lineTo(X(e*(tie+1)/2),H);c.lineTo(X(a*(tie+1)/2),H);c.lineTo(X(a*tie),H*.62);c.quadraticCurveTo(X(a),H*.5,X(a),0);c.fill()}}
   c.restore()}}),p:number[]=[],uv:number[]=[],rgb:number[]=[],ix:number[]=[],r=dice(1900)
 for(const side of [0,1,2,3]){const half=walk.half[side],n=walk.bays[side],pitch=2*half/n,w=(pitch-1.631)/2;for(let j=0;j<n;j++){const t=r();if(t<.16||side%2&&j>=cross.bays[0]&&j<=cross.bays[1])continue;const u=-half+(j+.5)*pitch,i=floor(8*r()),m=r()<.5,e=p.length/3,l=t<.3?.34:.66+.4*r();for(const [s,y,v] of [[-1,10.82,0],[1,10.82,0],[1,16.62,1],[-1,16.62,1]]){const x=u+s*w;p.push(...onSide(side,x,y,-3.405));const c=(m?-s:s)*.496+.5;uv.push((i%4+c)/4,1-((i>>2)+1-v*.99-.005)/2);rgb.push(l,l*(.94+.06*r()),l*.95)}ix.push(e,e+1,e+2,e,e+2,e+3)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setIndex(ix);g.computeVertexNormals();map.anisotropy=low?2:8;const e=new T.Mesh(g,new T.MeshBasicMaterial({map,vertexColors:true}));e.name='Light in the salons';e.userData.noShadow=true;return e
}
// ---------------------------------------------------------------- the tower
// Iron lattice, drawn from its proportions: four legs that lean together in
// the curve of the wind, three platforms, an arch between the feet.
function tower(root:T.Group,low:boolean){
 const g=group(root),b=new Body(),M=paint('steel',0x5d5040),S=.58,[X,Z]=[ring.gate+900*sin(22.6*PI/180),ring.near+6-900*cos(22.6*PI/180)],yaw=.5,H=300,half=(y:number)=>y<57?62.5-29*(y/57)**.9:y<115?33.5-14.5*((y-57)/58)**.92:max(2.4,19*Math.exp(-(y-115)/70)-.2),leg=(y:number)=>y<57?12.8-3*y/57:y<=115?9.6-3.6*(y-57)/58:0
 const at=(x:number,y:number,z:number):P3=>[X+S*(x*cos(yaw)+z*sin(yaw)),S*y,Z+S*(-x*sin(yaw)+z*cos(yaw))],bar=(a:P3,c:P3,t:number)=>{
  // Nobody ever walks round it. On the plain setting an iron is the face that looks at the hall.
  if(!low){b.bar(M,a,c,t*S,t*S,false);return}
  const d=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],l=Math.hypot(X,Z),n=[-X/l,0,-Z/l],q=[d[1]*n[2]-d[2]*n[1],d[2]*n[0]-d[0]*n[2],d[0]*n[1]-d[1]*n[0]],k=Math.hypot(...q);if(k<.05*Math.hypot(...d))return
  const w=t*S*.62/k,p=(o:P3,s:number):P3=>[o[0]+q[0]*w*s,o[1]+q[1]*w*s,o[2]+q[2]*w*s];b.quad(M,p(a,1),p(c,1),p(c,-1),p(a,-1))}
 const levels=[0,10,20,30,39,48,57,67,77,87,97,106,115];for(let i=1;i<levels.length;i++){const y=levels[i-1],Y=levels[i];for(const s of [-1,1])for(const t of [-1,1]){const c=(v:number,a:number,e:number):P3=>at(s*(half(v)-a*leg(v)*2),v,t*(half(v)-e*leg(v)*2));for(const [a,e] of [[0,0],[1,0],[0,1],[1,1]])bar(c(y,a,e),c(Y,a,e),2.4);for(const [p,q] of [[[0,0],[1,0]],[[0,0],[0,1]],[[1,1],[1,0]],[[1,1],[0,1]]]){bar(c(y,p[0],p[1]),c(Y,q[0],q[1]),1.1);bar(c(y,q[0],q[1]),c(Y,p[0],p[1]),1.1);bar(c(Y,p[0],p[1]),c(Y,q[0],q[1]),1.2)}}}
 for(let i=0,n=low?12:22;i<n;i++){const y=115+(H-24-115)*(i/n)**.96,Y=115+(H-24-115)*((i+1)/n)**.96;for(let q=0;q<4;q++){const c=(v:number,e:number):P3=>{const r=half(v),a=(q+e)*PI/2+PI/4;return at(r*1.414*sin(a),v,r*1.414*cos(a))};bar(c(y,0),c(Y,0),2.6);bar(c(y,0),c(Y,1),1.1);bar(c(y,1),c(Y,0),1.1);bar(c(Y,0),c(Y,1),1.1);bar(c(y,.5),c(Y,.5),1)}}
 for(const [y,o,h] of [[57,4,7],[115,3,5.5],[H-24,3.2,7]]){const r=(half(y)+o);for(let q=0;q<4;q++){const c=(e:number,v:number):P3=>{const a=q*PI/2,u=(e*2-1)*r;return at(u*cos(a)+r*sin(a),v,-u*sin(a)+r*cos(a))};b.leaf(M,c(0,y-h*.4),c(1,y-h*.4),c(1,y+h*.6),c(0,y+h*.6))}}
 for(let q=0;q<4;q++)for(let i=0,n=low?8:16;i<n;i++){const a=q*PI/2,p=(j:number,k:number):P3=>{const t=PI*j/n,u=-(37+k)*cos(t),v=8+(33+k)*sin(t),r=half(v)-1;return at(u*cos(a)+r*sin(a),v,-u*sin(a)+r*cos(a))};bar(p(i,0),p(i+1,0),1.8);bar(p(i,4.5),p(i+1,4.5),1.4);bar(p(i,0),p(i+1,4.5),.9)}
 b.turn(M,X,Z,[[4.2*S,(H-22)*S],[4.2*S,(H-12)*S],[2.6*S,(H-8)*S],[1.4*S,H*S],[.9*S,(H+22)*S],[.1*S,(H+30)*S]],8);b.into(g);settle(g,{cast:false});aired(g,1.3,1.2);g.name='Iron tower'
}
function* build(m:Making):Parts<T.Object3D>{
 const {k,end}=begin(m,()=>1,131),{b,r}=k,low=m.low;const iron=new Iron(),places=grandStair(k,iron,low);for(const s of [-1,1]){newel(b,s*7.25,1.63,face+13.05,low);for(const x of [15.1,18.8])newel(b,s*x,0,face+13.25,low)}vase(b,low);gallerylamps(b,low);piers(k,iron,(x,y,z,q)=>globe(b,x,y,z,q,low),low);for(const x of [-15.5,15.5])silk(b,x,low);clock(k,low);const paper=lanterns(b,low),lit=salon(low),lamps=show(k,iron,(x,y,z,q)=>globe(b,x,y,z,q,low));tower(group(m.sc),low);hang(group(m.sc),roofIron(low),'Vault iron',undefined,low);hang(group(m.sc),iron.bars,'Stair iron',[ring.far+2],low)
 // Guests on the balcony and on the steps.
 for(const p of places)k.person(p.x,p.y,p.z,false,p.turn)
 const root=end();root.add(paper,lit,lamps,face_(low),smithwork(low),groundRooms(low));root.name='Iron stair';root.traverse(o=>{if(o instanceof T.Mesh&&o.castShadow&&!(o instanceof T.InstancedMesh))strips(coarse(o,.006))})
 yield
 yield* palaisInParts(m,s=>{dressing(s);ends(s)});const small=standLamps();if(small)m.sc.add(small)
 return root
}
export const paris:Setting={build}
