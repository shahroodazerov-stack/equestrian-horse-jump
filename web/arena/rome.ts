// Rome, Piazza di Siena. The little clock house of the villa looks down a stair
// of old stone at the far end, a round temple stands under the umbrella pines
// beside it, and where the pines leave a gap lie the roofs and the great dome.
import * as T from 'three'
import type {Building} from '../estate'
import type {Making} from '../tribunes'
import {group} from '../mesh'
import {Body,type P3} from './body'
import {Face,dial,hip} from './joinery'
import {begin,type Work} from './parts'
import type {Setting} from './places'
import {casina} from './rome-plan'
import {aired,ease,range} from './sward'
import {paint,settle} from './surfaces'

const {sin,cos,PI,abs,round,max,hypot,floor,sqrt,atan2}=Math
const ochre=()=>paint('render',0xd99a55),pale=()=>paint('render',0xeed9b0),stone=()=>paint('stone',0xd3c4a4),old=()=>paint('stone',0xb9ab8f),green=()=>paint('timber',0x3f5c48),dark=()=>paint('steel',0x2b2d2a),clay=()=>[0xb0704a,0xa3633f,0xbd8058,0x96583a].map(c=>paint('brick',c))
const level=4.72

// ---------------------------------------------------------------- clock house
function shutters(f:Face,u:number,v:number,w:number,h:number,low:boolean){
 // Folded back against the wall, slats and all.
 for(const s of [-1,1]){const a=u+s*(w/2+.14),c=a+s*w*.52,[p,q]=s>0?[a,c]:[c,a];f.box(green(),p,q,v-.05,v+h+.05,.02,.07,'k');for(let i=0,n=low?4:round(h/.13);i<n;i++)f.box(green(),p+.06,q-.06,v+.06+i*(h-.1)/n,v+.06+(i+.55)*(h-.1)/n,.07,.095,'k')}
}
function house(k:Work,low:boolean){
 const {b}=k,x=casina,z=-75.4,h=9.4,D=10.4,O=ochre(),S=stone(),f=new Face(b,x,level-.1,z),H=9.2,walls:[Face,number][]=[[f,h],[f.turned(h,0,-D/2,PI/2),D/2],[f.turned(0,0,-D,PI),h],[f.turned(-h,0,-D/2,-PI/2),D/2]]
 for(const [q,l] of walls){
  q.sheet(O,-l,q===f?0:-4.7,l,H);q.box(S,-l-.06,l+.06,-.0,.75,-.1,.14,'k');q.box(S,-l-.1,l+.1,4.5,4.78,-.1,.16,'k')
  // Quoins of travertine, long and short in turn.
  for(const s of [-1,1])for(let i=0;i<16;i++){const w=i%2?.55:.85,v=.8+i*.52;if(v>8.3||abs(v-4.4)<.3)continue;q.box(S,s>0?l-w:-l-.07,s>0?l+.07:-l+w,v,v+.47,0,.07,'k')}
  // The cornice throws the shadow the whole front lives by.
  q.box(S,-l-.12,l+.12,H-.75,H-.5,-.1,.16,'k');q.box(S,-l-.34,l+.34,H-.25,H-.02,-.1,.42,'k');q.box(S,-l-.5,l+.5,H-.02,H+.14,-.1,.62);for(let i=0,n=round(2*l/(low?1:.45));i<=n;i++){const u=-l+i*2*l/n;q.box(S,u-.09,u+.09,H-.5,H-.25,.0,.34,'k')}
  const n=q===f?5:q===walls[2][0]?5:2,g=2*l/n;for(let i=0;i<n;i++){const u=-l+(i+.5)*g;q.window(k,u,5.5,1.25,2.05,{frame:pale(),bars:[2,3],sill:false});q.box(S,u-.85,u+.85,5.24,5.42,0,.24,'k');q.box(S,u-.95,u+.95,7.75,7.93,0,.26,'k');q.box(S,u-.75,u+.75,7.6,7.75,0,.1,'k');shutters(q,u,5.5,1.25,2.05,low)
   if(q!==f){q.window(k,u,1.5,1.3,2.0,{frame:pale(),bars:[2,3]});shutters(q,u,1.5,1.3,2,low)}}
 }
 // Five arches on the ground floor, the middle one is the door.
 for(let i=0;i<5;i++){const u=-h+(i+.5)*2*h/5,w=i===2?1.7:1.5;if(i===2)f.box(green(),u-w/2,u+w/2,0,2.6,.02,.1,'k');else f.window(k,u,.75,w,1.85,{frame:pale(),bars:[2,3],sill:false,out:.05});f.fan(u,2.6,w/2+.02,{frame:pale(),stone:S,wide:.34,n:low?6:12,bars:5});for(const s of [-1,1])f.box(S,s>0?u+w/2+.02:u-w/2-.36,s>0?u+w/2+.36:u-w/2-.02,.6,2.6,0,.12,'k');f.box(S,u-.14,u+.14,2.6+w/2+.05,2.6+w/2+.6,.1,.24,'k')}
 hip(new Face(b,x,level-.1,z),{u0:-h-.55,u1:h+.55,o0:-D-.55,o1:.55,v:H+.16,rise:2.1,tiles:clay(),trim:S,step:low?.7:.3,flat:0})
 // The attic with the dial, a scroll on either side, a pediment, and the bell.
 const a=new Face(b,x,level-.1+H+.1,z+.1),w=2.9;for(const [q,l] of [[a,w],[a.turned(w,0,-1.5,PI/2),1.5],[a.turned(0,0,-3,PI),w],[a.turned(-w,0,-1.5,-PI/2),1.5]] as [Face,number][]){q.sheet(O,-l,0,l,4.6);q.box(S,-l-.1,l+.1,0,.35,0,.14,'k');q.box(S,-l-.22,l+.22,4.35,4.62,-.1,.3)}
 for(const s of [-1,1]){a.box(S,s*w-(s>0?.55:0),s*w+(s<0?.55:0),.35,4.35,0,.12,'k');b.pipe(S,Array.from({length:low?8:15},(_,i)=>{const t=i/(low?7:14),q=PI*1.9*(1-t);return a.at(s*(w+.25+(1-t)*1.5+.42*sin(q)*(1-t)),.55+2.6*t**1.5+.42*(1-cos(q))*(1-t)*.8,-.2)}),.2,low?4:6,.12);b.tri(O,...(s>0?[a.at(w,0,-.2),a.at(w+1.7,0,-.2),a.at(w,2.9,-.2)]:[a.at(-w-1.7,0,-.2),a.at(-w,0,-.2),a.at(-w,2.9,-.2)]) as [P3,P3,P3])}
 dial(k,a,0,2.4,1.5,low,S,'#2a2620','#f4ead2');b.pipe(S,Array.from({length:low?13:25},(_,i)=>a.at(1.72*cos(2*PI*i/(low?12:24)),2.4+1.72*sin(2*PI*i/(low?12:24)),.12)),.14,low?4:6)
 b.tri(O,a.at(-w-.1,4.6,.05),a.at(w+.1,4.6,.05),a.at(0,5.95,.05));for(const s of [-1,1])b.bar(S,a.at(s*(w+.35),4.72,-.6),a.at(0,6.2,-.6),1.9,.24);b.quad(clay()[0],a.at(-w-.3,4.85,-1.5),a.at(0,6.25,-1.5),a.at(0,6.25,-3.1),a.at(-w-.3,4.85,-3.1));b.quad(clay()[0],a.at(w+.3,4.85,-3.1),a.at(0,6.25,-3.1),a.at(0,6.25,-1.5),a.at(w+.3,4.85,-1.5))
 for(const s of [-1,1])a.box(S,s*.95-.28,s*.95+.28,5.6,8.4,-1.1,-.3);const m=low?6:12;for(let i=0;i<m;i++){const p=PI*i/m,q=PI*(i+1)/m,R=(r:number,t:number,o:number)=>a.at(-r*cos(t),8.4+r*sin(t),o);b.quad(S,R(.67,p,-.3),R(.67,q,-.3),R(1.23,q,-.3),R(1.23,p,-.3));b.quad(S,R(.67,q,-1.1),R(.67,p,-1.1),R(1.23,p,-1.1),R(1.23,q,-1.1));b.quad(S,R(1.23,p,-.3),R(1.23,q,-.3),R(1.23,q,-1.1),R(1.23,p,-1.1));b.quad(S,R(.67,q,-.3),R(.67,p,-.3),R(.67,p,-1.1),R(.67,q,-1.1))}
 const c=a.at(0,0,-.7),y=c[1];b.turn(paint('zinc',0x7c6a3e),c[0],c[2],[[.52,y+7.3],[.44,y+7.42],[.3,y+7.9],[.24,y+8.25],[0,y+8.4]],low?8:14);b.pipe(dark(),[[c[0]-.7,y+8.45,c[2]],[c[0]+.7,y+8.45,c[2]]],.05,5);b.pipe(dark(),[[c[0],y+9.6,c[2]],[c[0],y+11.3,c[2]]],.035,5);b.leaf(dark(),[c[0]-.05,y+10.9,c[2]],[c[0]+.8,y+10.85,c[2]],[c[0]+.8,y+11.2,c[2]],[c[0]-.05,y+11.1,c[2]])
}
// A stair as wide as the door front, down through the steps to the rail.
function stair(k:Work,low:boolean){
 const {b}=k,S=stone(),x=casina,n=low?10:20,y0=1.45,y1=level,z0=-63.5,z1=-71.6
 for(let i=0;i<n;i++){const y=y0+(y1-y0)*(i+1)/n,z=z0+(z1-z0)*i/n;b.slab(S,x,y-.16,z+(z1-z0)/n/2,7.2,.32,abs(z1-z0)/n+.03,'kb')}
 b.slab(S,x,level-.12,-73.6,21.5,.3,4.4,'b');for(const s of [-1,1]){for(let j=0;j<3;j++){const t=j/2,y=y0+(y1-y0)*t,z=z0+(z1-z0)*t;b.slab(S,x+s*3.9,y/2+.65,z,.9,y+1.3,.9,'b');b.slab(S,x+s*3.9,y+1.36,z,1.1,.14,1.1);urn(b,x+s*3.9,y+1.43,z,.62,low);if(j<2){const q=(v:number):[P3,P3]=>[[x+s*3.9,y0+(y1-y0)*t+v,z-.4],[x+s*3.9,y0+(y1-y0)*(t+.5)+v,z0+(z1-z0)*(t+.5)+.4]];b.bar(S,...q(.98),.34,.16);b.bar(S,...q(.12),.3,.2)
   for(let i=1,c=low?5:11;i<c;i++){const e=i/c,Y=y0+(y1-y0)*(t+.5*e),Z=z0+(z1-z0)*(t+.5*e);baluster(b,x+s*3.9,Y+.2,Z,low)}}}
  // The terrace of the house has the same rail to either side.
  for(let i=0,c=low?9:18;i<c;i++)baluster(b,x+s*(4.75+i*6/c),level+.1,-71.75,low);b.slab(S,x+s*7.6,level+.98,-71.75,6.2,.16,.36);b.slab(S,x+s*7.6,level+.06,-71.75,6.2,.14,.32);b.slab(S,x+s*10.8,level+.55,-71.75,.8,1.1,.8);urn(b,x+s*10.8,level+1.1,-71.75,.62,low)}
}
const baluster=(b:Body,x:number,y:number,z:number,low:boolean)=>b.turn(stone(),x,z,[[.1,y],[.09,y+.1],[.05,y+.16],[.115,y+.34],[.05,y+.62],[.09,y+.7],[.09,y+.8]],low?5:8)
function urn(b:Body,x:number,y:number,z:number,s:number,low:boolean,m=stone()){
 b.turn(m,x,z,[[.36,0],[.34,.1],[.12,.2],[.14,.34],[.44,.62],[.56,1.0],[.5,1.1],[.6,1.2],[.6,1.27],[.44,1.27]].map(([r,h])=>[r*s,y+h*s]),low?8:14)
}
// Lemon trees in pots of terracotta along the upper walk.
function lemons(b:Body,x:number,y:number,z:number,s:number,r:()=>number,low:boolean){
 b.turn(paint('brick',0xb9683f),x,z,[[.3,0],[.42,.5],[.46,.52],[.46,.62],[.4,.62]].map(([q,h])=>[q*s,y+h*s]),low?7:12);b.turn(paint('brick',0x4a3a2c),x,z,[[.4*s,y+.58*s],[0,y+.6*s]],low?7:12);b.pipe(paint('timber',0x6b5540),[[x,y+.55*s,z],[x+.03,y+1.3*s,z]],.035*s,5)
 const L=[0x3d5a2c,0x4a6a33,0x33502a].map(c=>paint('fibre',c)),Y=paint('fibre',0xf0c531);for(let i=0,n=low?26:120;i<n;i++){const u=2*r()-1,a=r()*6.283,q=sqrt(1-u*u)*(.42+.12*r())*s,X=x+q*cos(a),V=y+(1.62+u*.46)*s,Z=z+q*sin(a),e=(low?.2:.12)*s,t=r()*3;b.leaf(L[i%3],[X-e*cos(t),V-e*.3,Z-e*sin(t)],[X,V-e*.6,Z],[X+e*cos(t),V+e*.2,Z+e*sin(t)],[X,V+e*.7,Z]);if(i%9===0)b.turn(Y,X+.05*cos(a)*s,Z+.05*sin(a)*s,[[0,V-.07*s],[.05*s,V],[0,V+.07*s]],5)}
}
// A round temple: eight columns on three steps, a ring of stone, a shallow dome.
function temple(b:Body,x:number,y:number,z:number,low:boolean){
 const S=paint('stone',0xdccfb2),n=low?20:40;b.turn(old(),x,z,[[5.3,y-4],[5.3,y]],n);for(let i=0;i<3;i++)b.turn(S,x,z,[[5.2-i*.45,y+i*.3],[5.2-i*.45,y+.3+i*.3],[4.7-i*.45,y+.3+i*.3]],n);b.turn(S,x,z,[[4.3,y+.9],[0,y+.91]],n)
 const Y=y+.9,h=5.6;for(let i=0;i<8;i++){const a=2*PI*(i+.5)/8,X=x+3.6*sin(a),Z=z+3.6*cos(a);b.slab(S,X,Y+.08,Z,.92,.16,.92,'b');b.turn(S,X,Z,[[.44,Y+.16],[.46,Y+.24],[.36,Y+.36],[.33,Y+.5],[.335,Y+2],[.28,Y+h-.4],[.33,Y+h-.32],[.3,Y+h-.25],[.4,Y+h-.1]],low?8:16);b.slab(S,X,Y+h,Z,.86,.2,.86,'');for(const s of [-1,1])b.turn(S,X+s*.36*cos(a),Z-s*.36*sin(a),[[0,Y+h-.32],[.13,Y+h-.26],[.15,Y+h-.18],[.1,Y+h-.1]],low?5:8)}
 const T0=Y+h+.1;b.turn(S,x,z,[[3.15,T0+.9],[3.15,T0],[4.05,T0],[4.05,T0+.36],[4.12,T0+.38],[4.12,T0+.86],[4.3,T0+.95],[4.55,T0+1.08],[4.55,T0+1.26],[4.2,T0+1.3]],n);if(!low)for(let i=0;i<56;i++){const a=2*PI*i/56;b.bar(S,[x+4.2*sin(a),T0+.92,z+4.2*cos(a)],[x+4.42*sin(a),T0+.98,z+4.42*cos(a)],.16,.14)}
 b.turn(paint('zinc',0x9a9a88),x,z,[[4.2,T0+1.3],[4.1,T0+1.5],[3.6,T0+2.2],[2.6,T0+2.95],[1.3,T0+3.4],[.35,T0+3.55],[.3,T0+3.8],[.42,T0+4.05],[.22,T0+4.4],[0,T0+4.7]],n);b.turn(paint('render',0xcbb994),x,z,[[0,T0+3.2],[1.3,T0+3.05],[2.4,T0+2.6],[3.15,T0+1.7],[3.15,T0+.9]],n)
 // Marble on a pedestal inside, seen from the ring only as a pale figure.
 b.turn(S,x,z,[[.6,Y],[.6,Y+.2],[.45,Y+.3],[.45,Y+1.1],[.58,Y+1.25],[.58,Y+1.35],[0,Y+1.36]],4,[0,1,0],undefined,PI/4,PI/4+2*PI);b.turn(paint('stone',0xf0eadc),x,z,[[.36,Y+1.35],[.3,Y+1.9],[.22,Y+2.35],[.3,Y+2.75],[.2,Y+3.0],[.08,Y+3.08],[.15,Y+3.2],[.16,Y+3.34],[0,Y+3.48]],low?8:14)
}

// ---------------------------------------------------------------- the city
const gate:[number,number]=[-30,66],bearing=(deg:number,d:number):[number,number]=>[gate[0]+d*sin(deg*PI/180),gate[1]-d*cos(deg*PI/180)]
// The dome of the basilica: drum with paired columns, sixteen ribs, a lantern.
function dome(b:Body,x:number,z:number,y:number,s:number,low:boolean,ribs=16){
 const S=paint('stone',0xcdbd9d),L=paint('zinc',0x8b979b),n=low?24:48,row=(r:number,h:number)=>[r*s,y+h*s],shell:[number,number][]=Array.from({length:low?8:14},(_,i)=>{const t=i/(low?7:13),a=t*1.36;return [22.6*cos(a)**.86,40+36.5*sin(a)**1.02*1]})
 b.turn(S,x,z,[row(27,0),row(27,16),row(24.4,16.4),row(24.4,32),row(26.4,32.6),row(26.4,34.4),row(23.8,35),row(23.8,40),row(22.7,40.2)],n);b.turn(L,x,z,shell.map(([r,h])=>row(r,h)),n)
 for(let i=0;i<ribs;i++){const a=2*PI*i/ribs;for(const e of [-.05,.05]){const c=[x+26.2*s*sin(a+e),z+26.2*s*cos(a+e)];b.turn(S,c[0],c[1],[row(1.1,16.4),row(.95,31),row(1.4,32)],low?5:8)}b.slab(S,x+26*s*sin(a),y+37.6*s,z+26*s*cos(a),2.2*s,5*s,2.2*s);b.pipe(S,shell.map(([r,h])=>[x+(r+.15)*s*sin(a),y+(h+.1)*s,z+(r+.15)*s*cos(a)] as P3),.72*s,4,.4*s)
  const w=a+PI/ribs,q=new Face(b,x+24.4*s*sin(w),y,z+24.4*s*cos(w),w);q.box(paint('glass',0x3b4146),-1.5*s,1.5*s,19*s,27*s,0,.2*s,'k');q.box(S,-2.3*s,2.3*s,27.4*s,28.6*s,0,.8*s,'k')}
 b.turn(S,x,z,[row(5.2,75.4),row(5.2,77),row(3.4,77.2),row(3.4,86),row(4.4,86.4),row(4.2,87.4),row(1.5,91),row(.5,95),row(.5,96)],low?10:16);b.turn(paint('zinc',0xc9a24d),x,z,[row(0,95.6),row(1.3,96.6),row(1.3,97.4),row(0,98.6)],8);b.slab(paint('zinc',0xc9a24d),x,y+101*s,z,.5*s,5*s,.5*s);b.slab(paint('zinc',0xc9a24d),x,y+101.6*s,z,2.6*s,.5*s,.5*s)
}
function city(root:T.Group,low:boolean){
 const g=group(root),b=new Body(),S=paint('stone',0xd0bf9d),[x,z]=bearing(33,690);dome(b,x,z,44,.98,low)
 // Its body: a long front of travertine with an attic, statues along the edge.
 const f=new Face(b,...[x-6,0,z+62] as [number,number,number],-.35);f.box(S,-57,57,-6,45,-90,0,'b');f.box(S,-59,59,36,38,0,2);f.box(S,-58,58,45,46.5,-2,1.4);for(let i=0;i<10;i++){const u=-51+i*11.33;f.box(S,u-1.6,u+1.6,2,36,0,1.7,'kb');if(i<9){f.box(paint('glass',0x4a463e),u+3.4,u+7.9,3,15,0,.3,'k');f.box(paint('glass',0x4a463e),u+3.8,u+7.5,19,28,0,.3,'k');f.box(paint('glass',0x4a463e),u+4,u+7.3,39.5,43,0,.3,'k')}f.b.turn(S,...((q:P3)=>[q[0],q[2]])(f.at(u,0,-.5)) as [number,number],[[1.1,46.5],[.9,49],[1,51],[.5,52.4],[0,53]],6)}
 for(const s of [-1,1]){const c=f.at(s*34,0,-34);dome(b,c[0],c[2],44,.36,true,8)}
 // Two smaller churches of the old town, nearer.
 for(const [deg,d,q] of [[26.6,430,.34],[39.6,470,.38]]){const [u,v]=bearing(deg,d);b.slab(S,u,8,v,26,26,30,'b');dome(b,u,v,20,q,true,8);for(const s of [-1,1]){b.slab(paint('render',0xdcb27a),u+s*9.5,15,v+17,4.6,38,4.6,'b');b.turn(paint('zinc',0x8b979b),u+s*9.5,v+17,[[3.4,34],[2.6,36.5],[.4,39.5],[0,41]],4,[0,1,0],undefined,PI/4,PI/4+2*PI)}}
 b.into(g);settle(g,{cast:false});aired(g,1.6,2.1);g.name='City of domes'
 range(root,{from:[-1050,-620],to:[1150,-640],deep:220,h:(u,v)=>{const R=(34+38*(.5+.3*sin(u*8+1.6)+.18*sin(u*19+.6)))*ease(0,.08,u)*ease(1,.9,u);return R*(1-(1-v)**1.8)},foot:-6,murk:2.2,k:5,low,name:'Janiculum',size:low?[1024,128]:[2048,256],paint(c,w,H){
  const r=(n=>()=>(n=n*16807%2147483647)/2147483647)(53);c.fillStyle='#6d7446';c.fillRect(0,0,w,H);for(let i=0;i<2600;i++){const q=r();c.fillStyle=['#4b5a36','#596a3c','#3f4e30','#7a7d4c'][floor(4*r())];c.beginPath();c.ellipse(r()*w,H*r(),2+6*r(),2+4*r(),0,0,7);c.fill();if(q<.05){c.fillStyle=['#e0bf8e','#d8a870','#efe0bd'][floor(3*r())];c.fillRect(r()*w,H*(.25+.7*r()),4+9*r(),3+5*r())}}
  // Umbrella pines stand along the crest.
  for(let i=0;i<150;i++){const x=r()*w,y=H*.02+H*.1*r();c.fillStyle='#34432b';c.beginPath();c.ellipse(x,y,5+6*r(),2.4,0,0,7);c.fill()}}})
}
function build(m:Making){
 const {k,end}=begin(m,()=>1,167),{b,r}=k,low=m.low,land=group(m.sc);land.name='Villa'
 house(k,low);stair(k,low);temple(b,47,level-.2,-78,low);city(land,low)
 // A rim of worn stone runs along the top of the steps; pots of lemons stand on it.
 const rim=(x0:number,z0:number,x1:number,z1:number,n:number)=>{for(let i=0;i<=n;i++){const t=i/n,x=x0+(x1-x0)*t,z=z0+(z1-z0)*t;if(z0===z1&&abs(x-casina)<12)continue;if(i%3===1){b.slab(stone(),x,4.75,z,1,1.1,1,'b');b.slab(stone(),x,5.36,z,1.16,.14,1.16);urn(b,x,5.42,z,1,low)}else lemons(b,x,4.42,z,1.35,r,low)}}
 rim(-57.1,-52,-57.1,50,low?9:18);rim(57.1,-52,57.1,50,low?9:18);rim(-40,-71.9,42,-71.9,low?8:15)
 // Guests on the terrace of the clock house, and some who sit on its stair.
 for(let i=0,n=low?8:26;i<n;i++)k.person(casina+(r()-.5)*19,level+.03,-72.2-2.6*r(),false,(r()-.5)*1.4);for(let i=0,n=low?6:18;i<n;i++){const t=(.2+.75*r());k.person(casina+(r()<.5?-1:1)*(1.6+1.7*r()),1.45+(level-1.45)*t,-63.5-8.1*t+.1,true,(r()-.5)*.4)}
 const root=end();root.name='Clock house';return root
}
void hypot;void max;void atan2
const pine=(x:number,z:number,h:number,w=.36)=>({kind:'pine' as const,x,z,h,w:h*w,yaw:x*1.9+z,tint:.86+.26*sin(x*3+z)**2}),spire=(x:number,z:number,h:number)=>({kind:'cypress' as const,x,z,h,w:h*.19,yaw:x+z,tint:.8+.2*sin(x*5+z)**2})
// Ochre walls under tiles, street behind street down to the river.
const houses:Building[]=Array.from({length:74},(_,i)=>{const q=(n:number)=>abs(sin(i*n)*43758.5453)%1,d=250+330*(i/74)**.9,[x,z]=bearing(22+24*q(12.9898),d),w=14+20*q(78.233),e=12+10*q(39.425),a=.5*(q(4.1)-.5),c=cos(a),s=sin(a),p=[[-w/2,-e/2],[w/2,-e/2],[w/2,e/2],[-w/2,e/2]].flatMap(([u,v])=>[x+c*u+s*v,z-s*u+c*v]);return {k:1,h:13+11*q(26.1),b:0,y:-1,r:2,c:['#dfa868','#e8c792','#cf8f58','#ecd9b0','#d9b27e'][i%5],rc:'#a9683f',m:'',n:'',p}})
const gap=(x:number,z:number)=>{const a=atan2(x-gate[0],gate[1]-z)*180/PI;return z<-84&&a>26&&a<41&&hypot(x,z)<760}
export const rome:Setting={
 build,
 fair:{rows:[{kind:'pine',h:23,gap:13,off:36,sides:[1,3]},{kind:'pine',h:28,gap:17,off:52,sides:[1,3]},{kind:'pine',h:22,gap:14,off:38,sides:[2]}]},
 land:{keep:(x,z,h)=>!gap(x,z)&&!(z<-60&&z>-112&&x>-20&&x<66),built:houses,plants:[
  pine(-61,31,24,.42),pine(-63,2,26),pine(-62,-27,25,.4),pine(-60,-53,27,.4),pine(62,9,25,.42),pine(63,-19,27),pine(62,-46,24,.4),
  pine(-52,-86,28,.4),pine(-36,-92,30),pine(-21,-87,27,.4),pine(-6,-99,32,.42),pine(13,-101,31,.4),pine(29,-96,29,.42),pine(-68,-76,26,.4),pine(70,-70,24,.36),
  spire(-4.6,-80,17),spire(20.6,-80,17),spire(-7.6,-84,20),spire(23.6,-84,20),spire(39.4,-83,15),spire(55,-83,16)]}
}
