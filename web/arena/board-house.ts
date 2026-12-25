// Who carries the big screen. The screen itself and what it shows are the same
// everywhere (web/led-wall.ts), because a rider has to read it from the gate. What it
// stands on, hangs from or is built into belongs to the place: one line in `houses`,
// in the order of `stops`. Everything goes into one mesh, as the old steel legs did.
//
// Metres, seen from the ring: the middle of the screen is at x 0, y 6, its face at
// z .325, and it is 16.45 by 5.61. `g` is the ground.
import * as T from 'three'
import {stops} from '../../content/circuit'
import {rand} from '../mesh'
import {attend} from '../crowd'
import {Craft,M,craftMaterial,iron,lamp,painted,pantiles,type Mat,type P2,type P3} from './fences-craft'
import {artwork,hasArt} from './fences-paint'
const {PI,sin,cos,abs,max,min,round,sign,hypot}=Math
type Kit={k:Craft,g:number,q:()=>number,low:boolean}
type House=(b:Kit)=>void

// ---------------------------------------------------------------- parts
const black=painted(0x14181a,{rough:.62,wear:.55}),steel=M('zinc',0x9aa0a1,{rough:.5,metal:.55,wear:.6}),rubber=M('soil',0x17181a,{rough:.9,wear:.2}),rope=M('reed',0xb7a67c,{wear:.2})
const wood=(c:number,wear=.7)=>M('wood',c,{wear}),oak=(c:number,wear=.6)=>M('oak',c,{wear}),white=painted(0xd9d6cb,{wear:.7})
// The steel box round the lamps. Its rim stands a hand before the picture.
function cab({k}:Kit,rim:Mat=black){
 k.box(black,0,6,-.095,16.9,6.1,.44)
 for(const s of [-1,1]){k.box(rim,s*8.32,6,.22,.26,6.1,.19);k.box(rim,0,6+s*2.92,.22,16.38,.26,.19)}
 // Eight cabinets wide: the joints of the doors at the back, and handles on the top.
 for(let i=0;i<8;i++)k.box(steel,-7.2+2.06*i,9.10,-.10,.34,.05,.05)
}
// A cable has weight. It hangs between the points where somebody has tied it.
function cable({k}:Kit,a:P3,b:P3,sag:number,r=.022,m=rubber,n=7){
 const at=(t:number):P3=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-sag*4*t*(1-t),a[2]+(b[2]-a[2])*t]
 for(let i=0;i<n;i++)k.rod(m,at(i/n),at((i+1)/n),r,r,5)
}
function ladder({k}:Kit,x:number,z:number,y0:number,y1:number,m=steel,lean=0){
 for(const s of [-1,1])k.rod(m,[x+s*.21,y0,z+lean],[x+s*.21,y1,z],.024,.024,6)
 for(let y=y0+.3;y<y1-.1;y+=.30){const t=(y-y0)/(y1-y0),w=z+lean*(1-t);k.rod(m,[x-.21,y,w],[x+.21,y,w],.015,.015,5)}
}
// Four tubes and a lacing between them, lying or standing.
function truss({k}:Kit,a:P3,b:P3,w:number,m=steel,step=w*1.1,r=.028){
 const d=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),l=d.length();d.normalize()
 const e=abs(d.y)>.8?new T.Vector3(1,0,0):new T.Vector3(0,1,0),f=new T.Vector3().crossVectors(d,e).normalize();e.crossVectors(f,d).normalize()
 const at=(t:number,s:number,u:number):P3=>[a[0]+d.x*t+e.x*s*w/2+f.x*u*w/2,a[1]+d.y*t+e.y*s*w/2+f.y*u*w/2,a[2]+d.z*t+e.z*s*w/2+f.z*u*w/2]
 for(const s of [-1,1])for(const u of [-1,1])k.rod(m,at(0,s,u),at(l,s,u),r,r,6)
 const n=max(1,round(l/step));for(let i=0;i<n;i++){const t=l*i/n,v=l*(i+1)/n,o=i%2?1:-1;for(const s of [-1,1]){k.rod(m,at(t,s,-o),at(v,s,o),r*.6,r*.6,4);k.rod(m,at(t,o,s),at(v,-o,s),r*.6,r*.6,4)}}
}
// The sheet that is let down when it rains, rolled up and tied. One end has come loose.
function sheet({k,q}:Kit,c:number,y=9.28,z=.10,x0=-8.3,x1=8.3,loose=1){
 const m=M('canvas',c,{wear:.6,rough:.9})
 k.skin(m,26,9,(u,v)=>{const a=v*2*PI,x=x0+(x1-x0)*u,r=.135+.022*sin(x*2.7)+.014*sin(x*7.1);return [x,y+r*sin(a)-.05*abs(sin((x-x0)/1.9*PI)),z+r*cos(a)]},{t:.004,back:false,scale:[30,3]})
 for(let x=x0+.2;x<x1;x+=1.9)k.turn(rope,[[.150,-.02],[.162,0],[.150,.02]],x,y,z,{n:10,rz:PI/2})
 if(loose){const w=1.1+.5*q(),x=loose>0?x1-w:x0;k.skin(m,8,8,(u,v)=>[x+w*u,y-.1-(.55+.75*u)*v+.04*sin(u*8),z+.13+.05*sin(u*9+v*3)*v],{t:.006,scale:[4,5]})}
}
// Somebody sits here all day with a cable in his hand and a flask between his feet.
function seat({k}:Kit,x:number,y:number,z:number,c:number,ry=0,shade=0){
 k.in(x,y,z,()=>{
  for(const s of [-1,1]){k.rod(steel,[s*.25,0,.22],[s*.25,.60,-.20],.013,.013,5);k.rod(steel,[s*.25,0,-.22],[s*.25,.92,.24],.013,.013,5)}
  const m=M('canvas',c,{wear:.7});k.skin(m,4,4,(u,v)=>[(u-.5)*.48,.45-.05*sin(PI*v),(.5-v)*.42],{t:.006});k.skin(m,4,4,(u,v)=>[(u-.5)*.48,.58+.32*v,-.14-.10*v],{t:.006})
  k.box(M('zinc',0x5a5f61,{rough:.7,wear:.8}),.62,.22,.05,.52,.44,.36);k.box(black,.62,.45,.05,.50,.03,.34);k.turn(painted(0x7a2f28,{rough:.4}),[[0,0],[.045,0],[.045,.24],[.03,.27],[0,.27]],-.42,0,.20,{n:10})
  if(shade){k.rod(steel,[-.35,0,-.35],[-.35,2.2,-.35],.016,.016,6);k.turn(M('canvas',shade,{wear:.6}),[[.95,2.0],[.55,2.16],[.02,2.32]],-.35,0,-.35,{n:9})}
 },{ry})
}
const strokes:Record<string,P2[]>={0:[[0,0],[1,0],[1,2],[0,2],[0,0]],1:[[.2,1.6],[.6,2],[.6,0]],2:[[0,1.7],[.3,2],[1,2],[1,1.2],[0,0],[1,0]],3:[[0,2],[1,2],[.4,1.1],[1,.8],[1,0],[0,0]],4:[[.8,0],[.8,2],[0,.6],[1.1,.6]],5:[[1,2],[0,2],[0,1.1],[1,1.1],[1,0],[0,0]],6:[[1,2],[0,1.4],[0,0],[1,0],[1,1],[0,1]],7:[[0,2],[1,2],[.3,0]],8:[[0,0],[1,0],[1,2],[0,2],[0,0]],9:[[0,0],[1,.6],[1,2],[0,2],[0,1],[1,1]],'-':[[0,1],[1,1]]}
// Next to it the one that never fails: plates on hooks, changed by hand. `rows` are
// what hangs there now, a gap for a hook without a plate.
function flip({k,q}:Kit,x:number,y0:number,y:number,z:number,c:number,rows:readonly string[],{post=wood(0x6a5a47),s=1,ry=0,plate=0xe2ddcd,ink=0x1d1f20}:{post?:Mat,s?:number,ry?:number,plate?:number,ink?:number}={}){
 const w=max(...rows.map(r=>r.length))*.36+.34,h=rows.length*.56+.26
 k.in(x,0,z,()=>{
  for(const e of [-1,1])k.box(post,e*(w*s/2-.02),(y0+y+h*s+.12)/2,-.06,.10,y+h*s+.12-y0,.10)
  k.in(0,y,0,()=>{
   k.box(painted(c,{wear:.95,rough:.6}),0,h/2,0,w,h,.05);for(const e of [0,1])k.box(post,0,h*e,.01,w+.08,.07,.09);k.box(post,0,h+.10,.10,w+.26,.03,.34,{rx:.16})
   rows.forEach((r,j)=>{for(let i=0;i<r.length;i++){const o=r[i],px=(i-(r.length-1)/2)*.36,py=h-.40-.56*j;k.rod(steel,[px,py+.25,.02],[px,py+.25,.06],.008,.008,4);if(o===' ')continue
    k.in(px,py,.045,()=>{k.box(painted(o==='-'?0xb23a2c:plate,{wear:.8,rough:.5}),0,0,0,.31,.47,.014);const p=strokes[o];if(p)k.bar(painted(ink,{rough:.6}),p.map(([a,b])=>[(a-.5)*.15,(b-1)*.155]),.012,.040,.008)},{rz:(q()-.5)*.05})
   }})
  },{s})
 },{ry})
}
const weight=({k}:Kit,x:number,y:number,z:number,ry=0,n=1)=>k.in(x,y,z,()=>{for(let i=0;i<n;i++){k.box(M('stone',0x8d8a80,{wear:.9}),.02*i,.24+.46*i,0,1.0,.44,.62);for(const s of [-1,1])k.box(iron(0x8a4a2a,{wear:1}),s*.28,.48+.46*i,0,.05,.05,.20)}},{ry})
const beds=({k,q}:Kit,x0:number,x1:number,y:number,z:number,c:readonly number[],h=.34)=>{for(let x=x0;x<x1;x+=.30+.14*q()){k.ball(M('hedge',[0x5a7a38,0x4c6a30,0x6b8a42][Math.floor(q()*3)]),x,y+h*.35,z+.1*(q()-.5),[.24+.08*q(),h*(.6+.3*q()),.22],7);if(q()<.72)for(let i=0;i<3;i++)k.ball(M('canvas',c[Math.floor(q()*c.length)],{rough:.8,wear:0}),x+.36*(q()-.5),y+h*(.55+.45*q()),z+.10+.12*q(),[.06,.05,.06],5)}}

// ---------------------------------------------------------------- the houses
const D=2.55 // the lower edge of the box, a little under it
// White tubes that bend back over the top, as the roofs of the stands do.
const curved:House=b=>{const {k,g}=b,m=painted(0xe6e7e3,{wear:.4,rough:.35});cab(b,m)
 for(const x of [-7.4,-2.5,2.5,7.4]){const p:P3[]=Array.from({length:9},(_,i)=>{const a=i/8*1.5;return [x,8.6+1.5*sin(a),-.75-2.4+2.4*cos(a)+.75*(i/8)]});k.rod(m,[x,g,-1.25],[x,8.8,-.72],.13,.10,9);for(let i=1;i<p.length;i++)k.rod(m,p[i-1],p[i],.085,.075,7);k.rod(m,[x,g,-3.1],[x,6.4,-.85],.075,.075,7)}
 k.skin(M('canvas',0xe9ebe8,{rough:.5,wear:.5}),28,7,(u,v)=>{const a=v*1.3;return [-8.8+17.6*u,9.42+1.05*sin(a)+.05*sin(u*PI*4)**2,.55-2.1*(1-cos(a))-.45*v]},{t:.02,scale:[40,6]})
 k.box(steel,0,D+.2,-1.05,16.6,.07,.9);for(let x=-8;x<=8;x+=2)k.rod(steel,[x,D+.2,-1.45],[x,D+1.25,-1.45],.02,.02,5);ladder(b,8.0,-1.5,g,D+.25);cable(b,[-8.2,3.0,-.3],[-9.6,g,-1.8],.4,.05);seat(b,9.6,g,.2,0x2a55b8,-.4)}
// Cast iron, painted green every other summer.
const castIron:House=b=>{const {k,g}=b,m=iron(0x2f5a44,{wear:.8,rough:.45}),hi=painted(0xd8cfae,{wear:.8});cab(b,iron(0x28483a,{wear:.7,rough:.5}))
 for(const x of [-8.85,-2.9,2.9,8.85]){const o=abs(x)>5;k.turn(m,[[.30,g],[.30,g+.35],[.20,g+.5],[.16,g+.62],[.13,o?6:2.4],[.13,o?9.0:2.5],[.21,o?9.08:2.56],[.21,o?9.2:2.68]],x,0,o?-.1:-.25,{n:12});k.turn(hi,[[.17,0],[.19,.05],[.17,.10]],x,g+1.55,o?-.1:-.25,{n:12})}
 for(const x of [-5.87,0,5.87])k.bar(m,Array.from({length:13},(_,i)=>[x-2.75+5.5*i/12,D-.12-1.25*(1-(1-(i/6-1)**2)**.5)]) as P2[],-.25,.10,.06)
 for(let x=-8.4;x<8.5;x+=.56)if(abs(x-3.36)>.2){k.bar(m,[[x-.2,9.12],[x-.24,9.32],[x,9.60],[x+.24,9.32],[x+.2,9.12]],-.05,.035,.03);k.ball(m,x,9.66,-.05,[.035,.06,.035],5)}
 k.box(m,0,9.12,-.05,17.7,.10,.40);k.turn(m,[[.16,9.1],[.30,9.35],[.10,9.62],[.06,10.0],[.12,10.08],[0,10.35]],8.85,0,-.1,{n:10});k.turn(m,[[.16,9.1],[.30,9.35],[.10,9.62],[.06,10.0],[.12,10.08],[0,10.35]],-8.85,0,-.1,{n:10})
 for(const x of [-5.9,5.6]){k.rod(iron(0x222523),[x,D-1.0,-.25],[x,D-1.5,-.25],.01,.01,4);k.ball(M('hedge',0x4c6a30),x,D-1.72,-.25,[.42,.30,.42],8);for(let i=0;i<9;i++)k.ball(M('canvas',[0xb64a6a,0xd9c4d2,0x8a4a9a][i%3],{wear:0}),x+.38*cos(i*2.4),D-1.66-.10*(i%3),-.25+.38*sin(i*2.4),.07,5)}
 k.box(oak(0x6b5640),-2.2,g+.45,.9,2.2,.05,.40);for(const x of [-3.1,-1.3])k.box(m,x,g+.22,.9,.06,.45,.36);ladder(b,7.9,-.55,g,9.1,m)}
// Travertine: two pilasters and what they carry. The ladder of the electrician leans on it.
const portico:House=b=>{const {k,g,q}=b,s=M('travertine',0xc8b28c,{wear:.7}),light=M('travertine',0xd6c4a2,{wear:.6});cab(b,painted(0x4a4238,{wear:.6}))
 k.box(s,0,(g+D-.35)/2,-.35,19.6,D-.35-g,1.5);k.box(light,0,D-.24,-.30,19.9,.22,1.75);for(let i=-3;i<=3;i++)if(i!==2)k.box(M('travertine',0xb39d78,{wear:.9}),i*2.7,D-1.45,.42,2.2,1.5,.06)
 for(const e of [-1,1]){const x=e*9.15;k.box(light,x,D+.10,-.20,1.30,.42,1.25);k.box(s,x,6.05,-.25,1.02,6.7,1.0);for(let j=0;j<4;j++)k.box(M('travertine',0xa8946f,{wear:.8}),x-.33+.22*j,5.9,.262,.07,5.6,.02);k.box(light,x,9.42,-.20,1.26,.30,1.22)}
 k.box(s,0,9.85,-.25,19.7,.56,1.15);for(let x=-9.6;x<9.7;x+=.40)k.box(light,x,10.22,.28,.20,.16,.30);k.box(light,0,10.40,-.12,20.3,.22,1.75);k.box(s,-.4,10.60,-.25,18.6,.18,1.1)
 const urn=(x:number)=>{k.turn(light,[[.34,10.68],[.34,10.80],[.12,10.92],[.12,11.02],[.42,11.22],[.50,11.52],[.40,11.62],[.46,11.70],[0,11.74]],x,0,-.25,{n:14})};urn(-9.1);urn(8.9)
 for(let i=0;i<9;i++)k.ball(M('hedge',0x55652c),-9.1+.3*sin(i*2),11.86+.10*(i%3),-.25+.3*cos(i*2),.26,6)
 ladder(b,7.3,.72,g+.1,D+.4,oak(0x9b8258),.75);cable(b,[8.3,D+.3,.25],[9.9,g+.2,.6],.35);seat(b,5.6,g+.05,1.4,0x8a4636,.3);void q}
// Two masts of a yard on the quay, with stays, and a line of signal flags on one side.
const masts:House=b=>{const {k,g,q}=b,m=painted(0xe9e7df,{wear:.35,rough:.3}),ply=painted(0xc9a26a,{rough:.3,wear:.3});cab(b,white)
 for(const e of [-1,1]){const x=e*9.35,h=e>0?16.2:15.4;k.turn(m,[[.17,g],[.17,g+4],[.14,h*.7],[.07,h]],x,0,-.55,{n:12});k.box(ply,x,g+.5,-.55,.62,1.0,.62);for(const y of [9.9,13.0])k.rod(m,[x-1.1,y+.12,-.7],[x+1.1,y,-.7],.035,.03,6)
  for(const s of [-1,1]){k.rod(steel,[x+s*1.1,g,-.9],[x+s*1.08,9.95,-.7],.012,.012,4);k.rod(steel,[x+s*1.08,9.95,-.7],[x+s*.9,13.02,-.7],.012,.012,4);k.rod(steel,[x+s*.9,13.02,-.7],[x,h-.3,-.55],.012,.012,4)}
  k.rod(steel,[x,h-.2,-.55],[x+e*3.4,g,-3.2],.012,.012,4);for(const y of [3.3,5.2,7.0,8.7])for(let i=0;i<3;i++)k.turn(rope,[[.19,-.02],[.215,0],[.19,.02]],x,y+.05*i,-.55,{n:9,rx:.1*(i-1)})
  k.rod(rope,[x,8.75,-.5],[e*8.4,8.75,-.2],.02,.02,5);k.rod(rope,[x,3.3,-.5],[e*8.4,3.3,-.2],.02,.02,5)}
 for(const y of [D+.10,9.30])k.rod(ply,[-9.3,y,-.50],[9.3,y,-.50],.085,.085,8)
 const f=[0xb5342a,0x2b4d8c,0xe2c04a,0xe6e2d6,0x2b2f33,0xe6e2d6,0xb5342a,0xe2c04a,0x2b4d8c];f.forEach((c,i)=>{const t=(i+1)/11,x=9.35-t*9.2,y=15.6-6.3*t-.9*4*t*(1-t)*.6;k.skin(M('canvas',c,{wear:.4}),3,3,(u,v)=>[x-.52*u,y-.02+.36*u*.6-.42*v+.03*sin(u*4+i),-.55+.05*sin(u*5+i+v)],{t:.004})});cable(b,[9.35,15.9,-.55],[0,9.35,-.5],.55,.008,rope,9)
 for(const [x,c] of [[-6.8,0xe6e2d6],[-6.1,0xb5342a]] as const)k.ball(M('canvas',c,{rough:.5,wear:.6}),x,g+.38,.35,[.27,.40,.27],10);k.turn(rope,[[.42,0],[.44,.05],[.40,.10],[.30,.10],[.28,0]],7.2,g,.7,{n:14});cable(b,[-8.2,3.1,.1],[-9.1,g+.02,.5],.3);void q}
// Bronze, with a lattice on both sides that throws stars on the ground.
const lattice:House=b=>{const {k,g}=b,m=M('brass',0x8a6a3c,{metal:.8,rough:.5,wear:.6}),p=M('plaster',0xb89f78,{wear:.6});cab(b,m)
 k.box(p,0,(g+D-.2)/2,-.35,20.4,D-.2-g,1.3);k.box(p,0,D-.10,-.32,20.7,.18,1.45);for(let i=0;i<9;i++)k.cut(M('soil',0x2c2118,{wear:.1}),[[-8.4+i*2.1-.42,g+.35],[-8.4+i*2.1+.42,g+.35],[-8.4+i*2.1+.42,1.35],[-8.4+i*2.1,1.95],[-8.4+i*2.1-.42,1.35]],.305,.02,{b:0})
 for(const e of [-1,1]){const x=e*9.45;for(const s of [-1,1])k.box(m,x+s*.72,6,-.1,.10,6.5,.20);for(const y of [2.8,9.2])k.box(m,x,y,-.1,1.54,.10,.20)
  for(let j=0;j<5;j++){const y=3.45+j*1.275;for(let i=0;i<8;i++){const a=i*PI/4,c=(i+1)*PI/4;k.beam(m,[x+.62*cos(a),y+.62*sin(a)],[x+.26*cos((a+c)/2),y+.26*sin((a+c)/2)],-.1,.05,.06);k.beam(m,[x+.26*cos((a+c)/2),y+.26*sin((a+c)/2)],[x+.62*cos(c),y+.62*sin(c)],-.1,.05,.06)}}}
 k.box(m,0,9.30,-.12,20.5,.16,.55);for(const x of [-7.7,-2.4,3.1,7.9])k.turn(m,[[.05,9.38],[.05,9.6],[.16,9.72],[.18,9.9],[.10,10.05],[0,10.2]],x,0,-.12,{n:8});ladder(b,9.45,-.8,g,9.2,steel)}
// The box of the judges, white boards and blue window frames, and the screen on its roof.
const judges:House=b=>{const {k,g}=b,m=painted(0xe4e1d6,{wear:.7}),blue=painted(0x24375c,{wear:.7}),glass=M('glaze',0x1b252a,{rough:.08,metal:.2,wear:.1});cab(b,m)
 k.box(m,0,(g+D-.15)/2,-1.75,15.2,D-.15-g,3.1);for(let y=g+.2;y<D-.3;y+=.19)k.box(m,0,y,-.19,15.24,.165,.03,{rx:-.10})
 k.box(M('zinc',0x5b6468,{wear:.6}),0,D-.05,-1.55,16.6,.10,3.9);k.box(blue,0,D+.02,.43,16.7,.20,.06)
 for(let i=0;i<6;i++){const x=-6.4+i*2.05;k.box(blue,x,1.62,-.16,1.62,1.16,.08);k.box(glass,x,1.62,-.11,1.46,1.0,.03);if(i!==3){k.box(blue,x,1.62,-.09,.05,1.0,.03);k.box(blue,x,1.70,-.09,1.46,.04,.03)}else k.in(x,2.14,-.08,()=>k.box(blue,0,-.5,0,1.5,1.04,.05),{rx:-.85});if(i===1||i===4)k.box(M('canvas',0xcfc4a4,{wear:.5}),x,1.88,-.094,1.44,.50,.01)}
 k.box(blue,6.3,1.25,-.16,.98,2.15,.09);k.box(glass,6.3,1.72,-.10,.66,.80,.03);k.ball(M('brass',0xb08a4a,{metal:1,rough:.4}),6.66,1.2,-.08,.04,6);for(let i=0;i<3;i++)k.box(oak(0x7b6a54),6.3,.33-.16*i,.18+.28*i,1.5,.05,.30)
 for(let x=-8.1;x<8.3;x+=1.35)k.rod(m,[x,D,-3.3],[x,D+1.05,-3.3],.03,.03,5);for(const y of [D+.55,D+1.05])k.rod(m,[-8.1,y,-3.3],[8.1,y,-3.3],.022,.022,5);for(const e of [-1,1])k.rod(m,[e*8.1,D+1.05,-3.3],[e*8.1,D+1.05,-.3],.022,.022,5)
 for(const x of [-6,-2,2,6])k.rod(steel,[x,D+.05,-2.6],[x,7.4,-.35],.05,.05,6);ladder(b,-7.95,-3.4,g,D+1.0);k.box(oak(0x6b5640),3.4,.74,1.0,1.3,.05,.62);for(const x of [2.9,3.9])k.box(blue,x,.36,1.0,.06,.72,.5);k.box(M('canvas',0xe8e4d6),3.2,.775,1.0,.42,.012,.30,{ry:.3});seat(b,4.5,g+.05,1.05,0x24375c,.9)}
// Laths in squares, green, with gilded balls: a garden wall that happens to hold a screen.
const arbour:House=b=>{const {k,g}=b,m=painted(0x3f6650,{wear:.8,rough:.6}),gold=M('brass',0xc79a45,{metal:1,rough:.35,wear:.4});cab(b,m)
 for(const e of [-1,1]){const x=e*9.75;for(const s of [-1,1])k.box(m,x+s*1.05,(g+9.4)/2,-.2,.20,9.4-g,.20)
  for(let y=g+.5;y<9.2;y+=.34)k.box(m,x,y,-.22,1.95,.035,.03);for(let i=0;i<6;i++)k.box(m,x-.85+.34*i,(g+9.3)/2,-.19,.035,9.0-g,.03);for(const y of [9.45,D-.1])k.box(m,x,y,-.2,2.5,.18,.42)
  if(e>0){k.ball(gold,x,10.12,-.2,.34,12);k.turn(gold,[[.20,9.54],[.12,9.66],[.12,9.80]],x,0,-.2,{n:10})}else{k.turn(m,[[.22,9.54],[.12,9.70],[.30,9.95],[.36,10.2],[.22,10.42],[.06,10.5]],x,0,-.2,{n:12});}}
 k.box(m,0,D-.22,-.25,17.6,.22,.30);k.box(m,0,9.32,-.25,17.6,.22,.42);for(let x=-8.2;x<8.3;x+=.34)k.box(m,x,(g+D-.4)/2,-.2,.035,D-.4-g,.03);for(let y=g+.35;y<D-.4;y+=.34)k.box(m,0,y,-.23,17.0,.035,.03)
 // The climbers have got further on the side of the afternoon sun.
 const leaf=(x:number,y:number,r:number,i:number)=>k.ball(M('hedge',[0x55702f,0x48622a,0x6a8440][i%3]),x,y,-.02,[r,r*.9,.14],6);for(let i=0;i<34;i++){const t=i/34;leaf(-10.5+1.6*sin(i*2.1)*.5+.9,g+.3+6.2*t,.40-.2*t,i)}for(let i=0;i<13;i++)leaf(9.2+1.0*sin(i*1.7)*.8,g+.3+2.1*i/13,.36-.1*i/13,i)
 for(const x of [-6.4,-2.1,6.1]){k.box(painted(0xd9d6c8,{wear:.8}),x,g+.40,.75,.78,.80,.78);k.rod(wood(0x5f4e3c),[x,g+.8,.75],[x,g+1.45,.75],.04,.035,6);for(let i=0;i<9;i++)k.ball(M('hedge',0x3f6028),x+.30*sin(i*2.3),g+1.78+.24*cos(i*1.7),.75+.30*cos(i*2.9),.27,6);for(let i=0;i<5;i++)k.ball(M('canvas',0xd98a2e,{wear:0}),x+.48*sin(i*1.9+1),g+1.7+.3*cos(i*2.3),1.05,.055,5)}ladder(b,-8.0,-.7,g,9.2,wood(0x7a6850))}
// Two piers of pale stone, a roof of slate, and curtains that the wind has pulled out.
const slateRoof:House=b=>{const {k,g}=b,s=M('sandstone',0xd2c3a2,{wear:.7}),r=M('stone',0x4d5661,{wear:.6,size:.7}),red=M('canvas',0x6b2436,{wear:.6});cab(b,painted(0x4d1f2b,{wear:.6}))
 for(const e of [-1,1]){const x=e*9.4;k.box(s,x,(g+9.3)/2,-.4,1.4,9.3-g,1.4);k.box(s,x,g+.4,-.4,1.65,.8,1.65);k.box(s,x,9.1,-.4,1.7,.26,1.7);for(let j=0;j<8;j++)k.box(M('sandstone',0xbfae8c,{wear:.8}),x,g+1.15+j*1.02,.305,1.42,.05,.02)}
 k.box(s,0,(g+1.0)/2,-.45,17.4,1.0-g,.9);k.box(s,0,1.06,-.42,17.5,.14,1.1);k.box(oak(0x5a4636),0,9.42,-.4,20.2,.34,.5)
 const roof=(z0:number,z1:number,y0:number,y1:number,e:number)=>k.raw(r,[-10.6,y0,z0,10.6,y0,z0,9.2,y1,z1,-9.2,y1,z1],[0,.6,e,0,.6,e,0,.6,e,0,.6,e],e>0?[0,1,2,0,2,3]:[0,2,1,0,3,2]);roof(.75,-.35,9.55,11.25,1);roof(-1.75,-.45,9.55,11.25,-1);for(const e of [-1,1])k.raw(r,[e*10.6,9.55,.75,e*10.6,9.55,-1.75,e*9.2,11.25,-.4],[e,.6,0,e,.6,0,e,.6,0],e>0?[0,1,2]:[0,2,1]);k.box(M('zinc',0x7b8488,{wear:.6}),0,11.27,-.4,18.6,.10,.22);k.box(M('zinc',0x7b8488,{wear:.6}),0,9.56,.82,21.3,.12,.14)
 for(const e of [-1,1])for(let i=0;i<(e>0?1:2);i++)k.skin(red,12,7,(u,v)=>[e*(8.55-(e>0?.95:.55)*u*(1-.35*sin(v*PI))-.6*i),9.2-(e>0?7.9:6.1-1.6*i)*v,.52+.10*sin(u*17+v)+.04*i],{t:.01,scale:[8,30]});for(const y of [4.6])k.box(rope,8.1,y,.62,.9,.07,.12)
 for(let i=0;i<5;i++)k.rod(painted(0xb9aa8a,{wear:.6}),[-6.4+3.2*i,1.1,-.35],[-6.4+3.2*i,D+.1,-.35],.09,.09,8);flip(b,11.9,g,1.2,.2,0x4d1f2b,['124','12 ','  4'],{ry:-.18});seat(b,-5.2,g,1.2,0xcabb98,.2)}
// The cloth of the beach: stripes on white poles, with ropes to pegs in the lawn.
const awning:House=b=>{const {k,g}=b,p=painted(0xe6e2d5,{wear:.7}),c=[0x2a5f8e,0xe4dfd0];cab(b,p)
 for(const e of [-1,1])for(const z of [.35,-2.1]){const x=e*9.3,h=z>0?9.9:9.1;k.rod(p,[x,g,z],[x,h+.5,z],.07,.055,9);k.ball(painted(0x2a5f8e,{rough:.4}),x,h+.62,z,.13,8);k.rod(rope,[x,h+.3,z],[x+e*2.7,g,z+(z>0?1.4:-1.4)],.014,.014,4);k.rod(wood(0x8a7658),[x+e*2.65,g-.1,z+(z>0?1.36:-1.36)],[x+e*2.78,g+.32,z+(z>0?1.5:-1.5)],.025,.02,5)}
 const N=24,x=(i:number)=>-9.3+18.6*i/N;for(let i=0;i<N;i++){const m=M('canvas',c[i%2],{wear:.6}),w=18.6/N
  k.skin(m,2,5,(u,v)=>[x(i)+w*u,9.95-.85*v-.22*sin(v*PI)-.10*sin((x(i)+w*u)*.68),.42-2.6*v],{t:.006,scale:[4,12]});k.skin(m,3,2,(u,v)=>[x(i)+w*u,9.95-.10*sin((x(i)+w*u)*.68)-(.30+.16*sin(u*PI))*v,.44+.05*v*sin(x(i)*3)],{t:.004})
  if(i!==9&&i!==10)k.skin(m,2,3,(u,v)=>[x(i)+w*u,D+.05-(D-g-.15)*v,-.30+.06*sin((x(i)+w*u)*4)*v],{t:.006,scale:[4,10]})}
 k.skin(M('canvas',c[0],{wear:.6}),8,6,(u,v)=>[9.25+.03*sin(v*9),9.6-(9.4-g)*v,.35-1.0*u*(1-.4*sin(v*PI))+.05*sin(u*20)],{t:.008});seat(b,-3.3,g,1.3,0x2a5f8e,.5);k.box(wood(0x7d6a50),-1.6,g+.4,-.9,1.6,.8,.7);cable(b,[-2.2,D,-.35],[-1.7,g+.7,-.9],.2)}
// Not a stand at all: it hangs from the crane that put it there, held down by two ropes.
const crane:House=b=>{const {k,g}=b,y=M('paint',0xb93a2c,{rough:.5,wear:.9}),w=painted(0xd6d3c8,{wear:.8}),x0=-12.6;cab(b)
 truss(b,[x0,g+1.2,-.9],[x0,15.6,-.9],1.35,y,1.35,.07);truss(b,[x0-4.6,15.9,-.9],[9.4,15.9,-.9],1.05,y,1.2,.055);truss(b,[x0,16.4,-.9],[x0,19.4,-.9],.7,y,.8,.045);for(const [x,t] of [[9.0,.95],[1.6,.5],[x0-4.3,1]] as const){k.rod(steel,[x0,19.4,-.9],[x,16.4,-.9],.022,.022,4);void t}
 k.box(w,x0-4.0,15.1,-.9,1.5,1.5,1.5);k.box(w,x0+1.35,14.6,-.55,1.3,1.6,1.1);k.box(M('glaze',0x20292d,{rough:.1}),x0+1.75,14.8,-.50,.55,.9,1.14)
 for(const s of [-1,1])for(const t of [-1,1]){k.box(M('stone',0x8d8a80,{wear:.9}),x0+s*1.1,g+.42,-.9+t*1.1,1.5,.84,1.2);k.rod(y,[x0+s*1.3,g+.9,-.9+t*1.2],[x0,g+3.4,-.9],.06,.06,6)}
 truss(b,[-6.8,10.9,-.2],[6.8,10.9,-.2],.46,steel,.55,.026);for(const e of [-1,1]){k.box(y,e*4.9-1,15.2,-.9,.6,.36,1.2);for(const s of [-1,1])k.rod(steel,[e*4.9-1+s*.12,15.0,-.9],[e*4.9-.3+s*.05,11.2,-.2],.016,.016,4);k.box(y,e*4.9-.3,11.3,-.2,.26,.44,.22)
  for(const x of [e*3,e*6.4])k.rod(iron(0x4a4d4e),[x,10.7,-.2],[x+.1*e,9.1,-.1],.022,.022,5);k.rod(rope,[e*8.3,3.0,-.1],[e*10.4,g,1.6],.016,.016,4)}
 weight(b,10.5,g,1.7,.4);weight(b,-10.3,g,1.7,-.3);sheet(b,0x3a4a52,9.34,.05,-8.2,8.2,-1);ladder(b,x0,-.1,g+.9,14.4,y);cable(b,[-8.3,3.4,-.2],[x0+.7,g+1.4,-.3],.8,.04);seat(b,-8.6,g,.9,0x8c1f27,.5,0xb93a2c)}
// Between the towers: a hood of green copper, chains, and the cradle of the man who cleans it.
const hood:House=b=>{const {k}=b,m=M('zinc',0x6f9a86,{rough:.7,metal:.2,wear:.7}),i=iron(0x2b2f30,{wear:.8});cab(b,m)
 k.skin(m,20,6,(u,v)=>{const a=v*1.35;return [-8.8+17.6*u,9.25+.75*sin(a),.70-1.5*v]},{t:.03,scale:[17,3]});for(let x=-8.7;x<8.8;x+=1.45)k.box(m,x,9.66,.10,.05,.86,1.1,{rx:-.50});for(const e of [-1,1]){k.box(i,e*8.75,6,-.2,.14,6.7,.40);for(const y of [3.4,8.6])k.rod(i,[e*8.8,y,-.2],[e*10.6,y+.9,-.6],.05,.05,6)}
 k.box(steel,3.6,1.55,.35,3.6,.08,.75);for(const z of [0,.72])for(const y of [2.0,2.5])k.rod(steel,[1.8,y,z],[5.4,y,z],.02,.02,5);for(const x of [1.8,3.6,5.4])for(const z of [0,.72])k.rod(steel,[x,1.55,z],[x,2.55,z],.02,.02,5);for(const x of [1.8,5.4])k.rod(i,[x,2.5,.36],[x,9.6,.62],.010,.010,4);k.turn(painted(0x2f5f8a,{wear:.7}),[[0,0],[.13,0],[.16,.28],[.14,.28]],4.4,1.6,.4,{n:12});cable(b,[-8.3,3.1,-.1],[-9.9,-2.4,-.7],.3,.04)}
// Larch, carved where one sees it, under shingles with stones on them.
const chalet:House=b=>{const {k,g,q}=b,m=wood(0x6e4c30,.6),d=wood(0x4a3423,.6),s=M('shingle',0x6a5a48,{wear:.7});cab(b,d)
 for(const x of [-9.0,-3.0,3.0,9.0]){const o=abs(x)>5;k.box(m,x,(g+(o?9.7:D))/2,-.35,.34,(o?9.7:D)-g,.36);if(o)for(const y of [9.6])k.beam(m,[x-sign(x)*1.5,y],[x,y-1.5],-.35,.16,.16);k.box(M('stone',0x8a857a,{wear:.9}),x,g+.18,-.35,.6,.42,.6)}
 k.box(m,0,D-.18,-.35,18.9,.30,.38);k.box(m,0,9.62,-.35,20.4,.30,.34)
 k.cut(d,[[-9.6,9.45],...Array.from({length:49},(_,i)=>[-9.6+.4*i,9.28-.16*(i%2)] as P2),[9.6,9.45]],.32,.05,{b:0})
 for(const [z0,z1,e] of [[1.0,-.35,1],[-1.8,-.45,-1]] as const)for(let r=0;r<5;r++){const t=r/5,u=(r+1.12)/5,z=z0+(z1-z0)*(t+u)/2,y=9.55+1.35*(t+u)/2;k.box(s,.05*(q()-.5),y+.03,z,20.9+.10*q(),.05,hypot((z1-z0)*(u-t),1.35*(u-t)),{rx:e*Math.atan2(1.35,abs(z1-z0)),b:0})}
 for(let x=-9.6;x<9.8;x+=1.5+.5*q())k.ball(M('stone',0x8f8c84,{wear:.8}),x,9.98+.02*q(),.62,[.20+.08*q(),.12,.15],7)
 for(let x=-8.6;x<8.7;x+=.21)if(abs(x-4.6)>.5)k.box(M('wood',[0x6a4a30,0x5d4029,0x785536][Math.floor(q()*3)],{wear:.7}),x,(D-.35+.75)/2,-.42,.19,D-.35-.75,.04)
 for(const [a,c] of [[-8.0,-3.6],[-2.3,2.3],[5.6,8.3]] as const){k.box(m,(a+c)/2,D-.62,.05,c-a+.3,.30,.34);beds(b,a,c,D-.45,.08,[0xb5281f,0xc4392a,0xd8d2c8])}
 ladder(b,4.6,-.10,g,D-.3,m);flip(b,-11.3,g,1.25,.1,0x5a3a26,['17','0 ','4 '],{post:m,ry:.16});seat(b,2.0,g,1.1,0xa32b2b,-.2);cable(b,[8.3,3.1,-.2],[9.3,g,-.6],.2)}
// Tubes and clamps. It would blow away without the water in the tanks.
const scaffold:House=b=>{const {k,g,q}=b,t=(a:P3,c:P3,r=.03)=>k.rod(steel,a,c,r,r,5);cab(b)
 for(let i=0;i<=8;i++){const x=-8.8+2.2*i;for(const z of [-.55,-1.6,-2.9]){const h=z<-2?4.7:z<-1?9.6:10.1+(i===2?.5:0);t([x,g+.08,z],[x,h,z]);k.box(oak(0x8a7455,.9),x,g+.03,z,.50,.07,.26,{ry:.3*(q()-.5)})}for(const y of [.9,2.7,4.6,6.5,8.4])t([x,y,-.4],[x,y,y<4.8?-3.05:-1.75],.022)}
 for(const y of [.95,2.75,4.65,6.55,8.45,9.9]){t([-9.1,y,-.52],[9.2,y,-.52]);t([-9.0,y+.05,y<4.8?-2.92:-1.62],[9.1,y+.05,y<4.8?-2.92:-1.62])}
 for(const [a,c] of [[-8.8,-4.4],[4.4,8.8],[0,4.4]] as const){t([a,g+.2,-1.64],[c,9.4,-1.64],.026);t([a,g+.2,-.58],[a+2.2,2.6,-.58],.026)}
 for(const [i,x] of [-7.7,-4.6,-1.4,3.0,6.4].entries())k.in(x,g,-2.1,()=>{k.box(M('glaze',i===3?0xb9c9d2:0xd9ddd6,{rough:.5,wear:.7}),0,.74,0,1.12,1.0,.96,{b:.06});k.box(oak(0x9a8258,.9),0,.10,0,1.2,.16,1.0);for(const y of [.35,.62,.89,1.16]){k.box(steel,0,y,.51,1.2,.03,.03);k.box(steel,.60,y,0,.03,.03,1.02)}for(let j=0;j<6;j++)k.box(steel,-.55+.22*j,.76,.51,.025,1.05,.025);k.turn(rubber,[[.12,1.26],[.12,1.31],[0,1.31]],0,0,0,{n:9})})
 for(const [x,z,e] of [[-8.8,-.5,-1],[8.8,-.5,1],[-3.1,-1.6,-.2]] as const){const a:P3=[x,9.8,z],c:P3=[x+e*3.4,g+.4,z-3.0];k.rod(steel,a,c,.014,.014,4);weight(b,c[0],g,c[2],e*.5)}
 k.skin(M('canvas',0xc56a24,{wear:.8}),10,12,(u,v)=>[-8.95+.04*sin(v*20),9.9-6.9*v,-.5-1.1*u+.05*sin(u*8+v*9)],{t:.004});for(const y of [2.8,4.75])k.box(oak(0xa08a62,.9),1.2,y,-1.1,15.6,.045,.85);ladder(b,7.7,-1.0,g,4.7,steel,.35);sheet(b,0x2b4a6a,9.45,.0,-8.0,8.1,1)
 seat(b,10.4,g,.6,0xc56a24,-.5,0x23456e);cable(b,[8.2,3.2,-.4],[10.6,g+.4,.3],.45,.03);cable(b,[8.2,4.4,-.4],[10.9,g+.4,.2],.7,.03);k.in(-10.9,g,.1,()=>{k.box(painted(0x4a5a52,{wear:.8}),0,.75,0,2.1,1.25,1.0,{b:.05});for(let i=0;i<6;i++)k.box(black,-.75+.18*i,.85,.51,.10,.7,.02);k.box(steel,.5,1.5,0,.12,.35,.12)},{ry:.12})}
// On the trailer it came with. The side of the trailer is let down, and it stands on its legs.
const lorry:House=b=>{const {k,g,q}=b,c=painted(0x2d5a86,{wear:.9,rough:.5}),f=iron(0x2a2e30,{wear:.9}),w=painted(0xd9d6ca,{wear:.8});cab(b)
 k.box(f,0,1.12,-.9,14.6,.26,.9);k.box(oak(0x7d6a50,.9),0,1.30,-.9,14.8,.10,2.45);k.box(c,0,1.22,.34,14.8,.30,.05);for(let i=0;i<9;i++)k.box(i===3?painted(0xb8322a):lamp(0xd98a2e,.1),-6.6+1.65*i,1.22,.375,.16,.07,.02)
 for(const x of [4.2,5.5,6.8]){for(const z of [.05,-1.85])k.in(x,.50,z,()=>{k.turn(rubber,[[.30,-.16],[.50,-.15],[.52,0],[.50,.15],[.30,.16]],0,0,0,{n:18,rx:PI/2});k.turn(w,[[0,.06],[.20,.10],[.30,.16]],0,0,0,{n:14,rx:PI/2})});k.skin(black,8,1,(u,v)=>{const a=PI*(.1+.8*u);return [x+.62*cos(a),.50+.62*sin(a),.18-.34*v]},{t:.02})}
 for(const x of [-5.2,-4.9])k.box(f,x,.55,-.2,.10,1.1,.10);k.box(oak(0x8a7455,.9),-5.05,g+.06,-.2,.8,.10,.6)
 for(const x of [-7.9,8.0])for(const z of [.75,-2.4]){k.rod(f,[x*.92,1.15,-.9],[x,1.05,z],.07,.07,6);k.rod(steel,[x,1.2,z],[x,g+.14,z],.05,.05,7);k.box(oak(0x8a7455,.9),x,g+.07,z,.62,.12,.62,{ry:q()})}
 for(const x of [-6.6,-2.2,2.2,6.6]){k.box(f,x,2.15,-.55,.16,1.65,.16);k.rod(steel,[x,1.4,-1.9],[x,5.4,-.40],.06,.045,7)}
 k.in(-4.5,1.35,-1.1,()=>{k.box(w,0,.62,0,2.6,1.2,1.2,{b:.04});for(let i=0;i<7;i++)k.box(black,-.9+.16*i,.66,.61,.09,.8,.02);k.box(black,.75,.8,.61,.6,.5,.02)});k.box(M('canvas',0x2d5a86,{wear:.9}),3.4,2.0,-1.2,3.3,1.2,1.1,{b:.05})
 const sk=M('canvas',0x24486b,{wear:.9});k.skin(sk,18,5,(u,v)=>[-3.6+6.9*u,1.05-(.95-g*.9)*v,.33+.05*sin(u*31)*v],{t:.006,scale:[20,4]});for(let i=0;i<4;i++)k.box(steel,-7.6,.98-.26*i,.62+.24*i,.8,.04,.26);cable(b,[-3.4,1.6,-.4],[-9.6,g+.05,1.0],.3,.035,rubber,9);cable(b,[-3.4,1.5,-.4],[-9.8,g+.05,.7],.5,.035,rubber,9)
 sheet(b,0x5f6c66,9.30,.02,-8.2,7.0,1);flip(b,11.4,g,1.15,.4,0x2d5a86,['31','8 ','72'],{ry:-.2});seat(b,-9.9,g,1.3,0x9a4a32,.6)}
// Stucco, terracotta, green louvres and a hedge.
const loggia:House=b=>{const {k,g}=b,p=M('plaster',0xd9cbb0,{wear:.6}),t=M('clay',0x9a5136,{wear:.4}),green=painted(0x2f5a48,{wear:.6});cab(b,green)
 k.box(p,0,(g+D-.2)/2,-.55,20.6,D-.2-g,1.3);for(const e of [-1,1]){k.box(p,e*9.55,6,-.55,2.2,7.0,1.3);k.box(green,e*9.55,6.6,.12,1.25,3.3,.06);for(let i=0;i<14;i++)k.box(green,e*9.55,5.15+.22*i,.17,1.1,.13,.03,{rx:-.5})}
 k.box(p,0,9.55,-.55,21.6,.55,1.45);k.in(0,0,0,()=>pantiles(k,t,-11.0,11.0,10.28,-.55,1.15,.44,.30));k.in(0,0,-1.1,()=>pantiles(k,t,-11.0,11.0,10.28,.55,1.15,.44,.30),{ry:PI});k.box(t,0,10.30,-.55,22.0,.12,.22)
 for(let i=0;i<4;i++){const x=-7.2+4.8*i;k.cut(M('soil',0x231c16,{wear:.1}),[[x-.85,g+.1],[x+.85,g+.1],[x+.85,1.3],...Array.from({length:7},(_,j)=>[x+.85*cos(PI*j/6),1.3+.75*sin(PI*j/6)] as P2),[x-.85,1.3]],.10,.03,{b:0})}
 for(let x=-9.6;x<9.8;x+=.55)if(abs(x-2.4)>.9)k.box(M('hedge',0x3f6028),x,g+.36+.03*sin(x*5),.72,.62,.74+.06*sin(x*3),.62);for(let i=0;i<40;i++){const u=i/40;k.ball(i%3?M('hedge',0x4c6a30):M('canvas',0xb0326c,{wear:0}),9.0+1.5*sin(i*1.3)*.8,2.4+7.2*u,.22+.1*sin(i),[.34-.12*u,.24,.13],5)}ladder(b,-9.9,-1.3,g,9.4,green)}
// Fins with round ends and three thin lines, and a neon tube that goes all the way round.
const deco:House=b=>{const {k,g}=b,p=M('plaster',0xdfe0d2,{wear:.5}),a=M('plaster',0xd59c94,{wear:.5}),t=M('plaster',0x7fb5b0,{wear:.5}),pink=lamp(0xff6f91,1.6),blue=lamp(0x7fe0e6,1.4);cab(b,p)
 for(const [x,h,m] of [[-9.2,10.9,p],[-9.75,10.1,a],[9.2,12.4,p],[9.85,11.2,t],[10.45,9.7,a]] as const){k.box(m,x,(g+h)/2,-.5,.42,h-g,1.5);k.turn(m,[[0,h-g],[.21,h-g],[.21,0]],x,g,.25,{n:10});k.turn(m,[[.75,-.21],[.75,.21]],x,h,-.5,{n:16,rz:PI/2})}
 k.box(p,0,(g+D-.15)/2,-.5,18.4,D-.15-g,1.2);for(const y of [D-.35,D-.65,D-.95]){k.box(t,0,y,.14,18.2,.08,.18)}for(let x=-7.6;x<-1;x+=.33)for(let y=g+.3;y<1.35;y+=.33)k.box(M('glaze',0x9fbfc0,{rough:.15,wear:.2}),x,y,.12,.30,.30,.06);k.box(t,4.6,.95,.12,1.1,2.0,.06);k.turn(M('glaze',0x24303a,{rough:.1}),[[0,0],[.28,0],[.30,.03]],4.6,1.3,.16,{n:16,rx:PI/2})
 for(const e of [-1,1])k.rod(e>0?blue:pink,[e*8.72,3.0,.42],[e*8.72,9.1,.42],.035,.035,6);k.rod(pink,[-8.7,9.28,.42],[8.7,9.28,.42],.035,.035,6);k.rod(blue,[-8.9,D-.02,.42],[8.9,D-.02,.42],.03,.03,6);k.box(p,0,9.45,-.4,18.4,.24,1.1);ladder(b,8.5,-1.2,g,9.6)
 seat(b,-5.6,g,1.2,0x3d8f98,.4,0xd59c94);sheet(b,0xc9c6b6,9.75,-.3,-8.3,8.3,0)}
// Raw concrete, two limbs that open like a hand, and a slab that floats.
const limbs:House=b=>{const {k,g}=b,c=M('plaster',0xa09c90,{wear:.95,rough:.95});cab(b,painted(0x23423a,{wear:.6}))
 for(const x of [-5.4,5.0]){k.cut(c,[[x-.55,g-.2],[x+.55,g-.2],[x+3.1,D-.2],[x+2.3,D-.2],[x,.75],[x-2.3,D-.2],[x-3.1,D-.2]],-.35,.62,{b:.03});k.box(c,x,g+.05,-.35,2.6,.30,1.5)}
 k.box(c,0,D-.10,-.35,18.0,.24,1.7);k.cut(c,Array.from({length:41},(_,i)=>{const x=-10.4+20.8*i/40;return [x,9.65+.42*sin(x*.62+.8)] as P2}).concat(Array.from({length:41},(_,i)=>{const x=10.4-20.8*i/40;return [x,9.43+.42*sin(x*.62+.8)] as P2})),-.25,2.1,{b:.02})
 for(const e of [-1,1])for(const z of [.55,-1.1])k.rod(steel,[e*8.7,D,z*.6-.2],[e*8.7,9.5+.42*sin(e*8.7*.62+.8),z*.6-.2],.05,.05,7);for(let i=0;i<8;i++)k.box(c,-1.35+.5*i-.6,g+.36,.55,.42,.72,.05)
 const leaf=(x:number,s:number)=>{for(let i=0;i<9;i++){const a=i*.7+x;k.skin(M('hedge',i%3?0x3f6b2c:0x587f3a),3,5,(u,v)=>[x+(cos(a)*v*1.1+(u-.5)*.42*sin(v*PI)*-sin(a))*s,g+(.25+1.35*v-1.0*v*v)*s,1.0+(sin(a)*v*.8+(u-.5)*.42*sin(v*PI)*cos(a))*s],{t:.004})}};leaf(-8.6,1.2);leaf(-7.5,.8);leaf(8.2,1.0);ladder(b,8.3,-1.0,g,D);seat(b,2.4,g,1.4,0x136b4c,.2,0xd9c26a);cable(b,[-8.0,3.0,-.3],[-9.0,g,.3],.4,.035)}
// Red columns, brackets, green glazed tiles that turn up at the corners. One lantern has gone out.
const paifang:House=b=>{const {k,g}=b,r=painted(0x8a2a22,{wear:.7,rough:.45}),t=M('clay',0x3f6a58,{rough:.35,wear:.4}),gold=M('brass',0xb98d3e,{metal:.9,rough:.4});cab(b,r)
 for(const e of [-1,1])for(const [x,h] of [[8.95,10.3],[11.2,8.0]] as const){k.turn(r,[[.24,g+.5],[.22,h]],e*x,0,-.35,{n:12});k.turn(M('stone',0x9a978c,{wear:.8}),[[.42,g],[.44,g+.25],[.34,g+.5],[0,g+.5]],e*x,0,-.35,{n:12})}
 for(const [y,w] of [[9.55,18.6],[10.15,19.4]] as const)k.box(r,0,y,-.35,w,.30,.34);for(const e of [-1,1]){k.box(r,e*10.1,7.4,-.35,2.6,.28,.30);k.box(painted(0x2f5f7a,{wear:.6}),e*10.1,6.95,-.35,2.0,.55,.10)}
 for(let x=-8.4;x<8.5;x+=1.4)for(const j of [0,1])k.box(j?gold:painted(0x2f6a5c,{wear:.6}),x,10.42+.17*j,-.35+.05*j,.5+.42*j,.15,.5+.35*j)
 const roof=(x0:number,x1:number,y:number,d:number,rise:number)=>{const m=(x0+x1)/2,h=(x1-x0)/2,up=(u:number)=>.75*abs(u)**5;for(const s of [-1,1]){k.skin(t,22,5,(u,v)=>{const a=2*u-1;return [m+a*(h-.35*(1-v)*abs(a)),y+rise*(1-v)**1.7+up(a)*v,-.35+s*d*v]},{t:.10,scale:[h*2,1.6]});for(let i=0;i<=round(h*4);i++){const a=2*i/round(h*4)-1;k.rod(t,[m+a*(h-.3),y+rise,-.35],[m+a*h,y+.08+up(a),-.35+s*d*.98],.045,.05,4)}}k.box(t,m,y+rise+.10,-.35,h*2-.5,.30,.24);for(const e of [-1,1])k.ball(t,m+e*(h-.35),y+rise+.42,-.35,[.18,.34,.14],7)};roof(-10.4,10.4,10.72,1.45,.95);for(const e of [-1,1])roof(e>0?9.4:-12.6,e>0?12.6:-9.4,8.1,1.1,.62)
 for(const [i,x] of [-11.2,11.2].entries()){k.rod(gold,[x,7.2,.3],[x,6.75,.3],.012,.012,4);k.ball(i?lamp(0xc8371f,.8):painted(0x9a2f22),x,6.35,.3,[.34,.40,.34],10);k.rod(gold,[x,5.95,.3],[x,5.4,.3],.03,.015,5)}
 k.box(M('stone',0x9a978c,{wear:.8}),0,g+.55,-.4,17.2,1.0,.5);for(let i=0;i<9;i++)k.box(M('stone',0x86837a,{wear:.9}),-7.6+1.9*i,g+.55,-.13,1.5,.66,.03);k.box(r,0,D-.15,-.35,17.7,.28,.3);ladder(b,8.0,-.95,g,9.5,wood(0x7a5a3c));seat(b,-4.8,g,.9,0x3f6a58,.3)}
// Black timber, thin laths, a roof like a lid, and the plates that somebody turns by hand.
const teahouse:House=b=>{const {k,g}=b,m=wood(0x2f2a26,.4),l=wood(0x8a6f4c,.4),c=M('zinc',0x5f7f74,{metal:.2,rough:.7,wear:.6});cab(b,m)
 for(const x of [-9.1,-4.5,4.5,9.1]){const o=abs(x)>5;k.box(m,x,(g+(o?9.9:D))/2,-.35,.30,(o?9.9:D)-g,.30);k.box(M('stone',0x8a897f,{wear:.8}),x,g+.10,-.35,.62,.30,.62)}k.box(m,0,D-.18,-.35,18.8,.26,.28);k.box(m,0,9.75,-.35,20.2,.26,.28);k.box(m,0,1.0,-.35,18.3,.16,.18)
 for(let x=-8.7;x<8.8;x+=.20)if(abs(x+1.6)>.75)k.box(l,x,1.72,-.33,.05,1.35,.05);for(let x=-8.7;x<8.8;x+=.42)k.box(m,x,g+.55,-.40,.40,.86,.03)
 for(const s of [-1,1])k.skin(c,20,4,(u,v)=>{const a=2*u-1;return [a*10.8,9.95+.62*(1-v)**1.4+.16*a**6*v,-.35+s*1.55*v]},{t:.07,scale:[20,2]});for(let x=-10.5;x<10.6;x+=.75)for(const s of [-1,1])k.box(c,x,10.20,-.35+s*.78,.05,.05,1.62,{rx:s*.36,b:0});k.box(c,0,10.62,-.35,21.0,.14,.26);for(const e of [-1,1])k.box(c,e*10.5,10.72,-.35,.5,.30,.34)
 for(const x of [-7.9,-6.9,-5.9]){k.rod(m,[x,9.6,.45],[x,9.35,.45],.01,.01,4)}flip(b,-11.6,g,1.3,.0,0x2f2a26,['208','0  ','-  '],{post:m,ry:.14,plate:0xe6e0cd});for(let i=0;i<5;i++)k.ball(M('hedge',0x4d6a3a),5.2+.9*i+.2*sin(i*3),g+.30,.6+.15*sin(i*2),[.56,.40-.05*(i%2),.48],8);k.ball(M('stone',0x77766d,{wear:.8}),3.9,g+.22,.7,[.55,.42,.40],9);ladder(b,8.0,-.95,g,9.7,l);seat(b,-1.6,g,.75,0x2a3650,.1)}
// Rusty tin on a tank stand. The tank is still there, and so is the old board.
const tin:House=b=>{const {k,g,q}=b,m=wood(0x6b5b49,.95),r=(c:number)=>M('rust',c,{wear:.8}),z=M('zinc',0xa3a59d,{rough:.55,metal:.35,wear:.9});cab(b,z)
 for(const x of [-8.9,-4.45,0,4.45,8.9])for(const zz of [-.55,-2.1]){k.rod(m,[x+.03*q(),g-.1,zz],[x,abs(x)>5||zz<-1?9.3:D,zz],.13,.11,8)}for(const [a,c] of [[-8.9,-4.45],[4.45,8.9]] as const){k.beam(m,[a,g+.3],[c,D-.3],-.45,.12,.06);k.beam(m,[a,D-.3],[c,g+.3],-.42,.12,.06)}k.box(m,0,D-.15,-.6,18.4,.22,.24)
 for(let i=0;i<23;i++){const x=-9.5+.86*i;k.skin(i%7===2?r(0x8a4a2a):i%5===1?r(0x7a5a44):z,8,2,(u,v)=>[x+.90*u,9.55+.70*v-.02*(i%3),.62-2.9*v+.0*q()+.028*sin(u*PI*8)],{t:.01,scale:[2,3]})}
 k.in(-11.4,0,-.9,()=>{for(const [x,zz] of [[-.95,-.95],[.95,-.95],[-.95,.95],[.95,.95]])k.rod(m,[x,g-.1,zz],[x*.92,3.3,zz*.92],.10,.09,7);for(const e of [-1,1]){k.beam(m,[-.9,g+.3],[.9,3.0],e*.95,.08,.04);k.box(m,0,3.35,e*.6,2.5,.16,.14)}k.box(m,0,3.48,0,2.6,.08,2.5);k.turn(z,Array.from({length:19},(_,i)=>[1.18+.03*(i%2),3.52+.125*i]) as P2[],0,0,0,{n:20});k.turn(r(0x7a4a30),[[1.28,5.78],[.2,6.15],[0,6.15]],0,0,0,{n:16});k.rod(z,[.9,3.6,1.1],[2.2,g+.3,1.0],.035,.035,6)})
 flip(b,11.6,g,1.1,.1,0x31443a,['64','8 ','4 ','  '],{ry:-.16});seat(b,6.6,g,1.0,0x7d7a5c,-.3);k.turn(z,[[0,0],[.26,0],[.28,.85],[.27,.86]],3.1,g,.5,{n:14});cable(b,[8.2,3.1,-.3],[9.3,g,-.3],.25,.035)}
// Rammed earth in layers, with a mat of palm leaves over the top against the sun.
const rammed:House=b=>{const {k,g,q}=b,e_=[0xa8683f,0xb87a4c,0x9a5a36,0xc18d5e];cab(b,M('rust',0x7a4a30,{wear:.4}))
 const wall=(x0:number,x1:number,y1:number,d:number)=>{let y=g-.2,i=0;while(y<y1){const h=min(.34+.22*q(),y1-y+.01);k.box(M('sandstone',e_[(i++)%4],{wear:.6}),(x0+x1)/2+.03*q(),y+h/2,-.5,x1-x0-.03*i%.06,h+.004,d-.012*(i%3));y+=h}};wall(-8.6,8.6,D-.25,1.2);wall(-10.6,-8.55,10.0,1.5);wall(8.55,10.2,9.55,1.5)
 for(let i=0;i<9;i++)k.rod(wood(0x7a5a3a,.9),[-8.5+2.12*i,9.75+.04*sin(i*2),-1.6],[-8.5+2.12*i,9.62+.04*sin(i*2),1.25+.12*sin(i*3)],.065,.055,6)
 for(let i=0;i<30;i++)k.box(M('reed',[0x9a7a4a,0x8a6a3e,0xaa8c58][i%3],{wear:.5}),-8.75+.60*i+.05*q(),9.80+.02*(i%2)+.03*sin(i),-.15+.10*sin(i*1.7),.62,.035,2.6+.3*q(),{rx:.05,ry:.05*(q()-.5)})
 for(const x of [-6.2,-1.0,4.6])k.box(M('soil',0x2a1b12),x,1.1,.10,.75,1.2,.05);for(const x of [-9.6,9.4])k.turn(M('rust',0x5a3a26),[[.10,0],[.42,.22],[.55,.50],[.50,.52],[.38,.30]],x,g,1.1,{n:14});ladder(b,7.6,.25,g,D-.2,wood(0x7a5a3a,.9),.55);seat(b,2.0,g,1.2,0x7c3b25,.2);cable(b,[-8.1,3.0,.2],[-7.4,g,.6],.3)}
// Bundles of reed between white posts, tied with rope, as on the bars of the beach.
const reeds:House=b=>{const {k,g,q}=b,p=painted(0xe2ddcf,{wear:.8}),r=(i:number)=>M('reed',[0xb09566,0xa2875a,0xbfa678][i%3],{wear:.4});cab(b,wood(0x9a835f,.6))
 for(const x of [-9.0,-4.5,0,4.5,9.0])k.rod(p,[x,g-.1,-.45],[x+.04*q(),abs(x)>5?10.2+.3*q():D,-.45],.095,.085,9)
 for(let i=0;i<34;i++){const x=-8.9+.54*i;k.box(r(i),x,(g+D-.3)/2+.06*q(),-.32+.03*q(),.56,D-.3-g+.10*q(),.06,{rz:.01*(q()-.5)})}for(const y of [.7,1.9])k.rod(wood(0xa58d62,.6),[-9.2,y,-.26],[9.2,y+.04,-.26],.028,.028,6)
 for(let i=0;i<44;i++)k.box(r(i+1),-9.7+.45*i,9.72+.05*q(),.02+.05*q(),.50,.10+.05*q(),2.0+.35*q(),{rx:.17,rz:.05*(q()-.5)});for(const z of [.55,-.9])k.rod(p,[-9.6,9.60-z*.17,z],[9.7,9.60-z*.17,z],.05,.05,7)
 for(let i=0;i<9;i++)k.turn(rope,[[.11,-.05],[.135,0],[.11,.05]],-9+2.25*(i*2%9),i%2?1.9:.7,-.45,{n:8});for(const [x,c] of [[-6.8,0x1c6e9e],[-6.3,0xd9d2bf]] as const)k.in(x,g,.35,()=>k.box(painted(c,{wear:.7}),0,1.05,0,.46,2.1,.06,{b:.02}),{rx:-.18,rz:.06});k.turn(M('clay',0xa25a3a),[[.18,0],[.34,.35],[.36,.6],[.24,.78],[.28,.84]],7.0,g,.8,{n:14});for(let i=0;i<8;i++)k.ball(M('hedge',0x7a8a5a),7.0+.25*sin(i*2),g+1.0+.12*(i%3),.8+.25*cos(i*2),.22,6);ladder(b,8.0,-.95,g,9.6,wood(0x9a835f));seat(b,3.0,g,1.1,0xe2ddcf,.3,0xe2ddcf)}
// A wall with a hem of blue tiles, and a coping of stone.
const azulejo:House=b=>{const {k,g}=b,p=M('plaster',0xdcd7c8,{wear:.75}),s=M('stone',0xb8b0a0,{wear:.8}),t=M('glaze',0x3f6a9a,{rough:.2,wear:.4}),w=M('glaze',0xd6d8d4,{rough:.2,wear:.4});cab(b,s)
 k.box(p,0,(g+D-.2)/2,-.55,21.0,D-.2-g,1.1);for(const e of [-1,1]){k.box(p,e*9.6,6,-.55,1.9,7.1,1.1);k.box(s,e*9.6,9.62,-.55,2.2,.26,1.4);k.turn(s,[[.5,9.75],[.2,9.95],[.42,10.3],[.30,10.7],[.05,11.15],[0,11.15]],e*9.6,0,-.55,{n:12})}k.cut(p,[[-8.7,9.0],[8.7,9.0],[8.7,9.5],[4,9.6],[2.2,10.3],[0,10.65],[-2.2,10.3],[-4,9.6],[-8.7,9.5]],-.6,.8,{b:.02})
 for(let i=0;i<42;i++)for(let j=0;j<3;j++)if(!(i===17&&j===2||i===30&&j===0))k.box((i+j)%2?t:w,-10.25+.5*i,g+.45+.5*j,.012,.485,.485,.03);k.box(s,0,D-.16,-.5,21.2,.16,1.3);ladder(b,8.4,-1.2,g,9.4);seat(b,-3.0,g,1.0,0x1f4e6a,.2)}
// The gable of a farm, limed every spring, with one bell where there was room for two.
const espadana:House=b=>{const {k,g,q}=b,p=M('plaster',0xe6e1d4,{wear:.7,rough:.95}),t=M('clay',0x9a5a3a,{wear:.5}),d=M('soil',0x1d1712);cab(b,wood(0x5a4030,.7))
 k.box(p,0,(g+D-.2)/2,-.6,20.4,D-.2-g,1.2);for(const e of [-1,1])k.box(p,e*9.4,6,-.6,1.7,7.2,1.2)
 k.cut(p,[[-10.25,9.05],[10.25,9.05],[10.25,9.75],[5.6,9.95],[5.0,10.6],[4.2,10.6],[4.2,12.6],...Array.from({length:7},(_,i)=>[2.9+1.3*cos(PI*i/6),12.6+.9*sin(PI*i/6)] as P2),[1.6,12.6],[1.6,10.6],[.6,10.4],[-1,9.95],[-10.25,9.7]],-.6,.9,{b:.02,holes:[[[2.35,10.9],[3.45,10.9],[3.45,12.3],[3.3,12.65],[2.9,12.85],[2.5,12.65],[2.35,12.3]]]});k.turn(M('brass',0x7a6034,{metal:.9,rough:.5,wear:.8}),[[.42,0],[.40,.08],[.27,.30],[.22,.62],[.10,.72],[0,.72]],2.9,11.35,-.6,{n:14});k.rod(wood(0x4a3626),[2.3,12.15,-.6],[3.5,12.15,-.6],.06,.06,6);k.rod(rope,[2.9,11.4,-.1],[2.95,9.3,.1],.012,.012,4)
 for(let x=-10.2;x<10.3;x+=.26)if(x<.4||x>5.2)k.rod(t,[x,9.90+(x>5?.12:.0)+.02*q(),.02],[x,9.80+(x>5?.12:.0),.24],.085,.10,6)
 for(const [x,w] of [[-6.4,.8],[-.6,.62],[5.6,1.0]] as const){k.box(d,x,1.05,.01,w,1.25,.03);k.box(wood(0x3f6a7a,.8),x-w*.5-.22,1.05,.05,.42,1.3,.04,{ry:-.2})}for(const x of [-8.6,-4.2,2.4,8.0]){k.turn(t,[[.10,0],[.16,.26],[.17,.27]],x,1.35,.20,{n:9});k.ball(M('hedge',0x4c6a30),x,1.68,.22,[.20,.15,.18],6);for(let i=0;i<4;i++)k.ball(M('canvas',0xb5281f,{wear:0}),x+.14*sin(i*2),1.75+.05*(i%2),.34,.05,5)}ladder(b,8.7,.35,g,D,wood(0x7a5a3c),.55);seat(b,3.6,g,1.2,0x8a3a22,-.3)}
// Two towers of bright truss, a beam on chains, and concrete at the foot of each.
const goalpost:House=b=>{const {k,g}=b;cab(b);const m=M('zinc',0xb9bfc0,{rough:.35,metal:.7,wear:.4})
 for(const e of [-1,1]){const x=e*9.6;truss(b,[x,g+.25,-.5],[x,11.6,-.5],.52,m,.58,.03);k.box(m,x,g+.18,-.5,1.5,.12,1.5);for(const [a,c] of [[-1.2,0],[1.2,0],[0,-1.4]] as const){k.rod(m,[x,3.4,-.5],[x+a,g+.2,-.5+c],.03,.03,5)}weight(b,x,g+.15,-1.7,.04*e,2);weight(b,x+e*1.35,g,-.3,PI/2+.06*e);k.box(m,x,11.75,-.5,.8,.22,.8);k.box(iron(0x23282a),x,11.2,-.05,.34,.5,.34)}
 truss(b,[-10.6,11.25,-.5],[10.6,11.25,-.5],.52,m,.6,.028);for(const x of [-6.8,-2.3,2.3,6.8]){k.box(iron(0xc9912c,{wear:.8}),x,10.5,-.4,.26,.40,.24);k.rod(iron(0x4a4d4e),[x,10.3,-.4],[x,9.1,-.15],.018,.018,4);k.rod(iron(0x4a4d4e),[x,10.9,-.4],[x,10.7,-.4],.018,.018,4);cable(b,[x,10.6,-.45],[x+1.6,11.0,-.5],.5,.014,rubber,5)}
 for(const [x,c] of [[-8.2,0xe0a030],[-7.7,0x2a4f8a],[-7.3,0xb5342a]] as const)cable(b,[x,9.0,-.2],[-9.3,g+.4,-.2],.3,.02,painted(c),6);sheet(b,0x22262a,9.36,.1,-8.2,8.2,0);k.box(black,-7.6,g+.55,.3,.62,1.1,.7);k.box(black,-6.8,g+.42,.35,.62,.84,.7);k.box(steel,-7.6,g+1.12,.3,.64,.04,.72);seat(b,-5.7,g,.7,0x7a1f2b,.4,0x33383b);flip(b,11.9,g,1.2,.4,0x7a1f2b,['95','4 '],{ry:-.2})}
// The board has a home of its own there, only the box is ours.
const plain:House=b=>cab(b)

// One line for each arena, in the order of `stops`. No two of a country are alike.
const houses:readonly (House|undefined)[]=[
 undefined,curved,undefined,castIron,portico,undefined,masts,lattice,undefined,judges,
 plain,arbour,slateRoof,awning,crane,hood,chalet,scaffold,lorry,loggia,
 deco,undefined,undefined,limbs,paifang,teahouse,tin,rammed,reeds,azulejo,
 espadana,goalpost
]
// Where somebody stands who looks after it: metres beside the middle, and before it.
const keepers:Partial<Record<number,readonly [number,number,number,number]>>={12:[11.2,1.1,.5,27],16:[-10.6,1.1,-.4,28],17:[9.4,1.2,.3,28],18:[-8.6,1.6,.2,27],25:[-10.7,.9,-.3,27],26:[10.7,1.1,.4,28],31:[10.9,1.2,.5,28]}
// True when the place builds the box and what carries it.
export function boardHouse(sc:T.Scene,score:T.Group,site:number,low:boolean){
 const make=houses[site];if(!make)return false
 const y=score.position.y,k=new Craft(low,site+411,low?.3:.55);make({k,g:-y-.04,q:rand(site*917+31),low})
 const o=k.build(craftMaterial(site,low,!!stops[site].sand,hasArt(site)?()=>artwork(site,low):undefined),false);o.name='House of the board';score.add(o)
 const who=keepers[site];if(who)attend(sc,new T.Vector3(score.position.x+who[0],0,score.position.z+who[1]),who[2],{who:who[3],phase:site,stand:true})
 return true
}
