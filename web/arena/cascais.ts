// Cascais, where the river ends and the ocean begins. The whole short side is
// one wall of blue painted tile: ships, horses in the surf, the coast. Over it
// umbrella pines, a rose-coloured palace with a tower, and the lighthouse in
// its blue bands on the rocks. The stand has a frieze of tile on green iron.
// Far behind lies the green ridge with a palace of many colours on its crest.
import * as T from 'three'
import {shutters as leaves,stack,downpipe} from './lived'
import {canvasTexture,group} from '../mesh'
import type {Making} from '../tribunes'
import {ridge as hills,stand as far} from './behind'
import {Body,type P3} from './body'
import {herd,loft,marquee_,masts,stall,tables} from './far-end'
import {Face,bracket,courses,dial,hip} from './joinery'
import {arches,ball,column,covered,dice,parapet,pool,sash,shadeOf,swell,urn,type Lift,type Shape} from './masonry'
import {P,begin,type Work} from './parts'
import type {Setting} from './places'
import {aired,massif,mound,ripple,wilds} from './sward'
import {paint,settle} from './surfaces'

const {sin,cos,PI,abs,exp,hypot,max,min,round,floor}=Math
type M=T.Material
const white=()=>paint('render',0xfaf7ef),rose=()=>paint('render',0xe3a496),stone=()=>paint('stone',0xe6dcc6),clay=()=>[0xb4613f,0xbf6d49,0xa65638].map(c=>paint('brick',c)),green=()=>paint('steel',0x2c5a48),shutter=()=>paint('timber',0x2f6350),glass=()=>paint('glass',0x33454f),cobalt=()=>paint('steel',0x2350a0),iron=()=>paint('steel',0x22302c),rock=()=>paint('stone',0x8d8270)
const cam=(deg:number,d:number):[number,number]=>[-30+d*sin(deg*PI/180),66-d*cos(deg*PI/180)]
const spot=(p:P3):[number,number]=>[p[0],p[2]]

// ---------------------------------------------------------------- blue on white
type Pen=CanvasRenderingContext2D
const ink=(a:number)=>`rgba(24,62,140,${a})`
// A horse over a fence with its rider, in three washes of one blue.
function leaper(c:Pen,x:number,y:number,s:number,flip=1,rider=true){
 c.save();c.translate(x,y);c.scale(s*flip,-s);c.lineCap=c.lineJoin='round'
 const line=(p:number[],w:number,a:number)=>{c.strokeStyle=ink(a);c.lineWidth=w;c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.stroke()}
 for(const [dx,a] of [[.05,.55],[0,.95]]){line([.36+dx,.0,.58+dx,.0],.10,a);line([.58+dx,.0,.51+dx,-.19,.43+dx,-.21],.05,a);line([-.36+dx,.02,-.47+dx,-.20],.13,a);line([-.47+dx,-.20,-.70+dx,-.30,-.79+dx,-.43],.052,a)}
 c.fillStyle=ink(.92);c.beginPath();c.moveTo(-.50,.10);for(const q of [[-.46,.26,-.28,.26],[-.05,.17,.14,.23],[.30,.32,.43,.54],[.49,.63,.55,.60]])c.quadraticCurveTo(q[0],q[1],q[2],q[3]);c.lineTo(.60,.69);c.lineTo(.63,.57);c.lineTo(.80,.40);c.quadraticCurveTo(.85,.33,.78,.31);c.lineTo(.65,.40);for(const q of [[.56,.40,.51,.26],[.50,.08,.42,-.03],[.18,-.15,-.10,-.06],[-.30,-.02,-.40,-.10],[-.56,-.04,-.50,.10]])c.quadraticCurveTo(q[0],q[1],q[2],q[3]);c.fill()
 c.strokeStyle=ink(.85);c.lineWidth=.07;c.beginPath();c.moveTo(-.49,.14);c.quadraticCurveTo(-.70,.26,-.86,.02);c.stroke();c.lineWidth=.05;for(let i=0;i<6;i++){c.beginPath();c.moveTo(.16+i*.055,.27+i*.055);c.lineTo(.06+i*.055,.35+i*.05);c.stroke()}
 c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=.03;c.beginPath();c.moveTo(-.36,.18);c.quadraticCurveTo(0,.08,.3,.22);c.stroke()
 if(rider){line([.02,.26,.10,.08,.0,-.06],.085,1);line([.0,.30,.18,.54],.15,.75);line([.17,.52,.34,.38],.05,.8);c.fillStyle=ink(1);c.beginPath();c.arc(.24,.66,.072,0,7);c.fill()}c.restore()
}
function ship(c:Pen,x:number,y:number,s:number){
 c.save();c.translate(x,y);c.scale(s,-s);c.lineJoin='round';c.fillStyle=ink(.9);c.beginPath();c.moveTo(-.62,.18);c.quadraticCurveTo(-.5,-.06,-.36,-.12);c.lineTo(.42,-.12);c.quadraticCurveTo(.60,.0,.70,.22);c.lineTo(.44,.10);c.lineTo(-.34,.08);c.lineTo(-.40,.22);c.fill();c.strokeStyle=ink(.9);c.lineWidth=.022
 for(const [m,h] of [[-.36,.78],[.02,1.05],[.38,.82]]){c.beginPath();c.moveTo(m,.08);c.lineTo(m,h);c.stroke();for(let j=0;j<2;j++){const b=.22+j*(h-.2)*.46,t=b+(h-.2)*.40,w=(.24-.05*j)*(m?1:1.25);c.fillStyle=ink(.16+.1*j);c.beginPath();c.moveTo(m-w,b);c.quadraticCurveTo(m-w*.6+.1,(b+t)/2,m-w*.8,t);c.lineTo(m+w*.8,t);c.quadraticCurveTo(m+w*1.0+.12,(b+t)/2,m+w,b);c.quadraticCurveTo(m+.05,b+.05,m-w,b);c.fill();c.stroke()}c.fillStyle=ink(.8);c.beginPath();c.moveTo(m,h);c.lineTo(m+.16,h+.03);c.lineTo(m,h+.07);c.fill()}
 c.beginPath();c.moveTo(.6,.2);c.lineTo(.92,.42);c.moveTo(-.4,.2);c.lineTo(.02,1.05);c.lineTo(.92,.42);c.lineWidth=.01;c.stroke();c.restore()
}
function surf(c:Pen,x0:number,x1:number,y:number,h:number,r:()=>number){for(let j=0;j<5;j++){c.strokeStyle=ink(.25+.12*j);c.lineWidth=1.5+j*.5;for(let x=x0-20*r();x<x1;){const w=26+30*r(),Y=y+j*h/5+4*r();c.beginPath();c.moveTo(x,Y);c.quadraticCurveTo(x+w*.5,Y-h*.13,x+w,Y);c.quadraticCurveTo(x+w*.8,Y-h*.1,x+w*.62,Y-h*.02);c.stroke();x+=w*(1.1+.5*r())}}}
// The border: a scroll of leaves that runs without an end.
function scroll(c:Pen,x0:number,x1:number,y:number,h:number){const n=round((x1-x0)/(h*1.9)),w=(x1-x0)/n;c.fillStyle=ink(.86);c.fillRect(x0,y-h/2,x1-x0,h);c.strokeStyle='#eef3f8';c.fillStyle='#eef3f8';c.lineWidth=h*.09;for(let i=0;i<n;i++){const a=x0+i*w,s=i%2?1:-1;c.beginPath();c.moveTo(a,y);c.bezierCurveTo(a+w*.3,y-s*h*.5,a+w*.7,y-s*h*.5,a+w*.72,y);c.arc(a+w*.55,y,w*.17,0,s>0?-4.4:4.4,s>0);c.stroke();for(const k of [.2,.85]){c.beginPath();c.ellipse(a+w*k,y+s*h*.22,h*.17,h*.08,s*.7,0,7);c.fill()}}for(const e of [-1,1]){c.fillStyle='#d9a93c';c.fillRect(x0,y+e*h*.5-(e>0?h*.12:0),x1-x0,h*.12)}}
const panels=7,wide=13.2,rise=[7.6,8.2,9.2,11.6,9.2,8.2,7.6],full=12
function mural(c:Pen,W:number,H:number){
 const r=dice(1755),w=W/panels,m=H/full;c.fillStyle='#f1f3ef';c.fillRect(0,0,W,H)
 for(let i=0;i<panels;i++){const x=i*w,top=H-rise[i]*m,y1=H-1.5*m;c.save();c.beginPath();c.rect(x,0,w,H);c.clip();const g=c.createLinearGradient(0,top,0,y1);g.addColorStop(0,ink(.46));g.addColorStop(.45,ink(.05));g.addColorStop(1,ink(.12));c.fillStyle=g;c.fillRect(x,0,w,H)
  // Clouds in loose strokes, birds, then what the panel tells.
  for(let k=0;k<9;k++){const X=x+w*r(),Y=top+(y1-top)*(.08+.35*r());for(let q=0;q<5;q++){c.fillStyle=`rgba(250,252,250,${.5})`;c.beginPath();c.ellipse(X+q*w*.035,Y+3*sin(q*2),w*.04,w*.016,0,0,7);c.fill()}c.strokeStyle=ink(.3);c.lineWidth=2;c.beginPath();c.moveTo(X-w*.03,Y+w*.018);c.quadraticCurveTo(X+w*.08,Y+w*.03,X+w*.18,Y+w*.016);c.stroke()}
  const base=y1-.3*m;if(i%2===0){c.fillStyle=ink(.42);c.fillRect(x,base-2.2*m,w,2.5*m);surf(c,x,x+w,base-2.0*m,2.1*m,r)}else{c.fillStyle=ink(.4);c.beginPath();c.moveTo(x,base+m);for(let k=0;k<=12;k++)c.lineTo(x+w*k/12,base-(1.0+.7*sin(k*.9+i))*m);c.lineTo(x+w,base+m);c.fill();for(let k=0;k<60;k++){c.strokeStyle=ink(.45);c.lineWidth=1.6;const X=x+w*r(),Y=base-m*.8*r();c.beginPath();c.moveTo(X,Y);c.lineTo(X+4,Y-9-8*r());c.stroke()}}
  if(i===0||i===6)ship(c,x+w*.52,base-1.6*m,3.4*m);else if(i===3){for(let k=0;k<20;k++){c.save();c.translate(x+w*.5,base-7.0*m);c.rotate(k*PI/10);c.fillStyle=k%2?'#d9a93c':ink(.7);c.beginPath();c.moveTo(-.12*m,-.9*m);c.lineTo(0,(k%2?-1.7:-1.4)*m);c.lineTo(.12*m,-.9*m);c.fill();c.restore()}c.fillStyle='#e3b64a';c.beginPath();c.arc(x+w*.5,base-7.0*m,.82*m,0,7);c.fill();leaper(c,x+w*.31,base-3.0*m,3.3*m,1);leaper(c,x+w*.72,base-2.5*m,3.0*m,-1)}
  else if(i===2||i===4){leaper(c,x+w*(i===2?.36:.64),base-1.5*m,2.9*m,i===2?1:-1,false);leaper(c,x+w*(i===2?.72:.28),base-1.9*m,2.7*m,i===2?1:-1,false);surf(c,x,x+w,base-.9*m,.9*m,r)}
  else{leaper(c,x+w*.5,base-3.3*m,3.7*m,i===1?1:-1);c.strokeStyle=ink(.9);c.lineWidth=.13*m;for(const e of [.3,.7]){c.beginPath();c.moveTo(x+w*e,base);c.lineTo(x+w*e,base-2.3*m);c.stroke()}for(const v of [.5,1.1,1.7]){c.beginPath();c.moveTo(x+w*.3,base-v*m);c.lineTo(x+w*.7,base-v*m);c.stroke()}}
  scroll(c,x,x+w,y1+.45*m,.9*m);for(const e of [0,1]){c.fillStyle=ink(.86);c.fillRect(e?x+w-.55*m:x,0,.55*m,H);c.fillStyle='#eef3f8';for(let k=0;k<26;k++){c.beginPath();c.ellipse(e?x+w-.27*m:x+.27*m,k*.5*m,.12*m,.19*m,0,0,7);c.fill()}}c.restore()}
 // Joints, and tiles that took the glaze a little differently.
 const t=.42*m;for(let y=0;y<H;y+=t)for(let x=0;x<W;x+=t){const q=r();if(q<.35){c.fillStyle=q<.17?'rgba(255,255,255,.16)':'rgba(20,50,110,.07)';c.fillRect(x,y,t,t)}}c.fillStyle='rgba(90,105,125,.34)';for(let y=0;y<H;y+=t)c.fillRect(0,y,W,1.2);for(let x=0;x<W;x+=t)c.fillRect(x,0,1.2,H)
}
function wall(k:Work,root:T.Object3D,low:boolean){
 const {b,r}=k,X0=-49,z=-70,L=panels*wide,S=stone(),y0=1.3,n=low?8:22,top=(i:number,t:number)=>{const q=2*t-1,h=rise[i];return y0+h-1.5+(abs(q)<.62?1.5*cos(q/.62*PI/2)**.7:0)}
 const map=canvasTexture(low?2048:4096,low?267:534,c=>mural(c,c.canvas.width,c.canvas.height));map.anisotropy=8;const p:number[]=[],uv:number[]=[],ix:number[]=[]
 for(let i=0;i<panels;i++)for(let j=0;j<=n;j++){const t=j/n,x=X0+(i+t)*wide,h=top(i,t);p.push(x,y0,z,x,h,z);uv.push((i+min(.9999,max(.0001,t)))/panels,0,(i+min(.9999,max(.0001,t)))/panels,(h-y0)/full);if(j){const a=p.length/3-4;ix.push(a,a+2,a+3,a,a+3,a+1)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();const e=new T.Mesh(g,new T.MeshStandardMaterial({map,roughness:.24}));e.name='Wall of painted tile';e.receiveShadow=true;root.add(e)
 // Stone round it: a plinth with a bench, piers with urns, a cap that follows every curve.
 b.slab(S,X0+L/2,y0/2,z+.1,L+1.2,y0,.7,'b',[1,0,0]);b.slab(S,X0+L/2,.42,z+.75,L+.6,.16,.8,'',[1,0,0]);for(let i=0,q=low?14:46;i<q;i++)b.slab(S,X0+1+i*(L-2)/(q-1),.18,z+.75,.34,.36,.6,'b')
 for(let i=0;i<panels;i++){for(let j=0;j<n;j++){const x=X0+(i+j/n)*wide,X=X0+(i+(j+1)/n)*wide;b.bar(S,[x,top(i,j/n)+.12,z-.1],[X,top(i,(j+1)/n)+.12,z-.1],.95,.3,false);b.quad(white(),[X,y0,z-.5],[x,y0,z-.5],[x,top(i,j/n),z-.5],[X,top(i,(j+1)/n),z-.5])}const x=X0+(i+.5)*wide;ball(b,S,x,top(i,.5)+.75,z-.1,.45,low?6:10)}
 for(let i=0;i<=panels;i++){const x=X0+i*wide,h=y0+max(rise[max(0,i-1)],rise[min(panels-1,i)])-1.0;b.slab(S,x,h/2,z-.05,1.15,h,1.2,'b');b.slab(S,x,h+.15,z-.05,1.6,.34,1.6);b.slab(S,x,.9,z-.02,1.45,1.8,1.5,'b');urn(b,S,x,h+.32,z-.05,1.5,low)}
 for(let i=0,q=low?16:76;i<q;i++){const s=r()<.55;k.person(X0+1+(L-2)*r(),s?.06:.02,s?z+.95:z+2.3+1.6*r(),s,(r()-.5)*.7)}
}

// ---------------------------------------------------------------- the stand
const shape:Shape={eave:[9.5,-1.6],ridge:[13.4,-11],tail:[9.4,-19.8]}
function stand(m:Making){
 const low=m.low,G=green(),S=stone(),W=white();return covered(m,{shape,tiles:clay(),lining:paint('timber',0xf3efe2),beam:G,trim:W,wall:W,stone:S,bays:11,seed:2901,step:.42,front:-3.05,
  post({b},x,top,z,i){b.turn(S,x,z,[[.42,0],[.42,.5],[.3,.62]],low?8:12);b.turn(G,x,z,[[.2,.6],[.24,.8],[.16,1.1],[.13,4],[.12,6.2],[.2,6.35],[.13,6.5],[.12,top-.5],[.22,top-.25],[.26,top]],low?7:12);for(const s of [-1,1])if(i+s>=0&&i+s<=11){bracket(b,G,[x,6.5,z],[x+s*2.6,top+.05,z],.07,low?4:9);b.pipe(G,Array.from({length:low?7:13},(_,j)=>{const a=2*PI*j/(low?6:12);return [x+s*3.1+.32*cos(a),top-.36+.32*sin(a),z] as P3}),.035,4)}bracket(b,G,[x,6.5,z],[x,top+.05,z-2.2],.06,low?4:8)},
  back(k,inner,outer,half,top){inner.sheet(W,-half,6.96,half,top+.3);outer.sheet(W,-half,0,half,top+.3);for(let i=0;i<22;i++){const c=-half+(i+.5)*half/11;outer.window(k,c,1.6,1.5,2.4,{frame:S,bars:[2,3]});if(i%2)inner.window(k,c,7.5,2.2,1.2,{frame:G,bars:[4,1],sill:false})}},
  dress(k,f,half){
   // A frieze of tile the whole length: waves, and a fish now and then.
   const {b}=k,pic=k.print.face('frieze',1400,200,(c,w,h)=>{const r=dice(9);c.fillStyle='#f3f5f1';c.fillRect(0,0,w,h);const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,ink(.05));g.addColorStop(1,ink(.35));c.fillStyle=g;c.fillRect(0,0,w,h);for(let j=0;j<3;j++)for(let i=-1;i<11;i++){const s=140,x=i*s+(j%2)*70,y=h*(.42+j*.2);c.strokeStyle=ink(.6+.15*j);c.lineWidth=7;c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+s*.4,y-52,x+s*.85,y-44,x+s*.86,y-14);c.arc(x+s*.74,y-14,s*.12,0,3.9);c.stroke();c.lineWidth=2.4;c.strokeStyle=ink(.4);c.beginPath();c.moveTo(x+6,y+8);c.bezierCurveTo(x+s*.4,y-38,x+s*.7,y-32,x+s*.68,y-6);c.stroke()}ship(c,330,96,64);ship(c,1030,96,64);scroll(c,0,w,14,28);scroll(c,0,w,h-14,28);c.fillStyle='rgba(80,95,120,.4)';for(let x=0;x<w;x+=20)c.fillRect(x,0,1,h);for(let y=0;y<h;y+=20)c.fillRect(0,y,w,1);void r}),z=-1.42,v0=9.05,v1=10.75
   for(let i=0;i<11;i++){const a=-half+i*2*half/11,c=a+2*half/11;k.print.quad([a,v0,z],[c,v0,z],[c,v1,z],[a,v1,z],pic)}f.box(W,-half-1,half+1,v0-.05,v1,-2.0,z-.01,'f');f.box(S,-half-1.1,half+1.1,v1,v1+.3,-2.1,z+.32,'');f.box(S,-half-1.1,half+1.1,v0-.22,v0,-2.0,z+.14,'');for(let i=0,n=low?60:190;i<n;i++)f.box(S,-half+i*2*half/n,-half+(i+.5)*2*half/n,v1-.16,v1,z,z+.2,'kt');f.valance(G,-half,half,v0-.2,z-.05,.62,.62,low)
   for(let i=0;i<=11;i+=1){const x=-half+i*2*half/11;f.box(S,x-.32,x+.32,v0-.1,v1+.9,-1.95,z+.12,'b');if(i%2)urn(b,S,x,v1+.9,-1.7,.95,low);else ball(b,S,x,v1+1.3,-1.7,.36,low?6:9)}
   for(let i=0;i<11;i++)f.balustrade(S,-half+i*2*half/11+.35,-half+(i+1)*2*half/11-.35,v1+.3,-1.65,.75,low,.3,5)
   // In the middle a gable in two curves, tile and a clock in it.
   const n=low?14:34,A=(t:number)=>{const q=abs(2*t-1);return v1+.3+4.6*(q<.42?1-.12*(q/.42)**2:.88*(1-((q-.42)/.58)**.62*.93))};for(let i=0;i<n;i++){const u0=-7.2+14.4*i/n,u1=-7.2+14.4*(i+1)/n,h0=A(i/n),h1=A((i+1)/n);b.quad(W,[u0,v1+.2,z+.1],[u1,v1+.2,z+.1],[u1,h1,z+.1],[u0,h0,z+.1]);b.quad(W,[u1,v1+.2,z-.7],[u0,v1+.2,z-.7],[u0,h0,z-.7],[u1,h1,z-.7]);b.bar(S,[u0,h0+.08,z-.3],[u1,h1+.08,z-.3],1.15,.3,false)}dial(k,new Face(b,0,0,z+.1),0,v1+2.5,1.15,low,cobalt(),'#1d3f86');for(const s of [-1,1]){k.print.quad([s*3.5-1.5,v1+.7,z+.13],[s*3.5+1.5,v1+.7,z+.13],[s*3.5+1.5,v1+2.4,z+.13],[s*3.5-1.5,v1+2.4,z+.13],pic,[.13,.34]);urn(b,S,s*7.1,v1+.4,z-.3,1.5,low)}urn(b,S,0,A(.5)+.2,z-.3,1.7,low)
   for(const s of [-1,1])house(b,s*(half+5.6),-6.5,0,4.6,9,2,s>0?1:3,low,3)
  }})
}

// ---------------------------------------------------------------- houses
// Render and stone, shutters in green, a tiled roof with its corners turned up.
function house(b:Body,x:number,z:number,yaw:number,w:number,d:number,floors:number,i:number,low:boolean,bays=5,y=0){
 const f=new Face(b,x,y,z,yaw),W=paint('render',[0xfaf7ef,0xe3a496,0xf2d9a4,0xfaf7ef,0xc9d6dc][i%5]),S=stone(),fl=4.2,H=1+floors*fl,R=clay();f.box(W,-w,w,-3,H,-2*d,0,'b');f.box(S,-w-.12,w+.12,-3,1,-2*d-.12,.12,'b');f.box(S,-w-.5,w+.5,H-.2,H+.35,-2*d-.5,.5);for(const u of [-w,w])for(const o of [0,-2*d])f.box(S,u-.38,u+.38,1,H-.2,o-.38,o+.38,'tb')
 for(const [g,W2,n] of [[f,w,bays],[f.turned(w,0,-d,PI/2),d,3],[f.turned(-w,0,-d,-PI/2),d,3]] as [Face,number,number][])for(let e=0;e<floors;e++)for(let a=0;a<n;a++){const u=-W2+(a+.5)*2*W2/n,v=1+e*fl+(e?.6:.9),h=e?2.7:2.4;if(g===f&&!e&&a===(n>>1)){g.box(S,u-1.1,u+1.1,.6,4.2,0,.2,'k');g.box(shutter(),u-.8,u+.8,.8,3.9,.2,.26,'k');continue}sash(g,u,v,1.25,h,0,S,glass(),low,2,4,.2);leaves(g,u,v,1.5,h,shutter(),.09,!low);if(e===1&&!low&&g===f){g.box(S,u-1.2,u+1.2,v-.4,v-.2,0,.9,'k');g.balustrade(iron(),u-1.15,u+1.15,v-.2,.8,.95,low,.17,2.4)}if(!low&&e===0)g.box(cobalt(),u-1.0,u+1.0,1.05,1.65,.0,.05,'k')}
 hip(f,{u0:-w-.8,u1:w+.8,o0:-2*d-.8,o1:.8,v:H+.35,rise:min(w,d)*.62,tiles:R,trim:S,step:low?1.4:.46});if(!low)for(const u of [-w-.8,w+.8]){const p=f.at(u,0,.8);b.pipe(R[0],[[p[0],y+H+.4,p[2]],[p[0]+.3*Math.sign(u)*cos(yaw),y+H+.75,p[2]]],.13,5)}const c=f.at(w*.5,0,-d*1.2);void c;stack(f,w*(.35+.3*(i%3)/2),H+.8,-d*1.2,1.2,3.6+.5*(i%3),1,W,2+i%3,S);if(!low)downpipe(f,-w+.62,-.5,H-.2,.02,paint('zinc',0x9aa5a3))
}
// The palace by the sea: loggia, two wings, a battlemented tower and a round one.
function palace(root:T.Object3D,low:boolean){
 const b=new Body(),x=-15,z=-126,y=12,yaw=.12,R=rose(),S=stone(),f=new Face(b,x,y,z,yaw),B=paint('stone',0xcdbd9c),C=clay(),H=14.5,L=20;f.box(R,-L,L,-3,H,-18,0,'b');f.box(S,-L-.2,L+.2,-3,1,-18.2,.2,'b');arches(f.turned(0,0,3.4,0),S,{u0:-L+2,u1:L-2,n:9,v0:0,v1:6,w:2.9,spring:3.4,deep:.7,low});for(let i=0;i<=9;i++){const p=f.at(-L+2+i*(2*L-4)/9,0,3.75);column(b,S,p[0],y,p[2],3.6,.24,low)}f.box(S,-L+1.6,L-1.6,6,6.5,0,3.9);parapet(f,S,-L+2,L-2,6.5,3.6,1.1,low,4.4);f.box(paint('render',0x6f5f58),-L+2,L-2,1,5.8,0,.05,'k')
 for(let i=0;i<9;i++){const u=-L+4+i*(2*L-8)/8;sash(f,u,7.4,1.5,3.6,0,S,glass(),low,2,4,.28);b.tri(S,f.at(u-1.3,11.6,.3),f.at(u+1.3,11.6,.3),f.at(u,12.5,.3));f.box(cobalt(),u-1.0,u+1.0,12.7,13.7,0,.06,'k')}f.box(S,-L-.6,L+.6,H-.3,H+.4,-18.6,.7);parapet(f,S,-L,L,H+.4,.3,1.2,low,5);hip(f,{u0:-L+.5,u1:L-.5,o0:-17.5,o1:-.8,v:H+.4,rise:5.2,tiles:C,trim:S,step:low?1.4:.5});for(const u of [-10,0,10]){const g=new Face(b,...f.at(u,H+.6,-1.4),yaw);g.box(R,-1.3,1.3,0,2.5,-3,0,'b');sash(g,0,.4,1.1,1.7,0,S,glass(),low,2,2,.2);courses(b,C,g.at(-1.7,2.4,-3),g.at(-1.7,2.4,.4),g.at(0,3.6,.4),g.at(0,3.6,-3),.6);courses(b,C,g.at(1.7,2.4,.4),g.at(1.7,2.4,-3),g.at(0,3.6,-3),g.at(0,3.6,.4),.6);b.tri(R,g.at(-1.3,2.5,0),g.at(1.3,2.5,0),g.at(0,3.45,0))}
 // Towers. The square one is old, of rough stone; tile runs round it under the battlements.
 f.box(paint('stone',0xcdbd9c),-L-9,L+13,-14,-.9,-24,9,'b');parapet(f,S,-L-9,L+13,-.9,8.6,1.2,low,4.4);for(let i=0;i<11;i++){const u=-L-6+i*5;f.box(paint('stone',0xb7a686),u-.6,u+.6,-14,-1.4,8.9,9.8,'kb')}
 const t=new Face(b,...f.at(L+4.6,0,-1),yaw),h=28;t.box(B,-4.8,4.8,-3,h,-9.6,0,'b');for(let s=0;s<4;s++){const g=t.turned(s===1?4.8:s===3?-4.8:0,0,s===0?0:s===2?-9.6:-4.8,s*PI/2);for(const v of [9,16,22])sash(g,0,v,1.5,3,0,S,glass(),low,2,3,.3);g.box(cobalt(),-4.85,4.85,h-3.4,h-1.8,0,.12,'k');g.box(S,-5.3,5.3,h-1.5,h-.9,0,.7,'k');g.box(B,-5.3,5.3,h-.9,h+.6,-.3,.7,'b');for(let i=0;i<5;i++)g.box(B,-5.3+i*2.35,-5.3+i*2.35+1.25,h+.6,h+2,-.3,.7,'b')}b.turn(C[0],...spot(t.at(0,0,-4.8)),[[4.2,y+h+.5],[2.4,y+h+3.4],[.2,y+h+7.4]],4,[0,1,0],undefined,PI/4+yaw,PI/4+yaw+2*PI)
 const p=f.at(-L-1.5,0,-2.5);b.turn(R,p[0],p[2],[[4.2,-1],[4.2,y+20]],low?10:20);b.turn(S,p[0],p[2],[[4.3,y+19.4],[4.9,y+20.2],[4.9,y+20.7],[4.3,y+20.8]],low?10:20);for(let j=0;j<8;j++)b.turn(C[j%3],p[0],p[2],[[4.8*(1-j/8)**1.1+.05,y+20.8+j*1.35],[4.8*(1-(j+1)/8)**1.1+.05,y+20.8+(j+1)*1.35]],low?10:20);b.pipe(iron(),[[p[0],y+31,p[2]],[p[0],y+34,p[2]]],.1,5);for(const v of [2.5,8.5,14.5])for(let i=0;i<8;i++){const a=i*PI/4+yaw,g=new Face(b,p[0]+4.16*sin(a),y,p[2]+4.16*cos(a),a);sash(g,0,v,1.1,2.6,0,S,glass(),true,2,3,.22)}
 const g=group(root);b.into(g);settle(g,{cast:false});aired(g,.9,1);g.name='Rose palace'
 const q=new Body();house(q,-66,-104,.42,9,7,2,0,low);house(q,16,-150,-.05,9,7,2,3,low);house(q,84,58,-1.5,9,6.6,2,0,low);house(q,101,71,-1.75,8,5.6,2,2,low);house(q,82,86,-1.3,9,7,2,3,low);const e=group(root);q.into(e);settle(e);e.name='Villas among the pines'
}
const reach:Lift=[190,1050,38],swellAt=swell(reach)
// ---------------------------------------------------------------- the light, the rocks, the fort
function light(root:T.Object3D,low:boolean){
 const b=new Body(),x=40,z=-124,y=9,W=white(),C=cobalt(),S=stone(),w=(v:number)=>4.3-1.25*v/27,Y=(v:number)=>y+v;b.slab(S,x,y-2.4,z,11.4,5.4,11.4,'b');for(let j=0;j<9;j++){const v0=j*3,v1=v0+3,m=j%2?C:W;for(let s=0;s<4;s++){const f=new Face(b,x,0,z,s*PI/2);b.quad(m,f.at(-w(v0),Y(v0),w(v0)),f.at(w(v0),Y(v0),w(v0)),f.at(w(v1),Y(v1),w(v1)),f.at(-w(v1),Y(v1),w(v1)),f.way(1,0));if(j%2===0&&j)sash(f,0,Y(v0+.7),.9,1.5,w(v1)+.1,S,glass(),low,2,2,.16)}}
 b.slab(W,x,Y(27.3),z,8.4,.7,8.4);for(let s=0;s<4;s++){const f=new Face(b,x,Y(27.6),z,s*PI/2);f.balustrade(iron(),-4.0,4.0,0,4.0,1.2,low,.3,2);for(let i=0;i<6;i++)f.box(S,-3.6+i*1.44-.2,-3.6+i*1.44+.2,-1.2,-.6,2.9,4.1,'k')}b.turn(W,x,z,[[2.4,Y(27.6)],[2.4,Y(29.4)],[2.6,Y(29.5)]],low?10:18);b.turn(paint('glass',0xbfd9e0),x,z,[[2.2,Y(29.5)],[2.2,Y(32.6)]],low?10:18);b.turn(paint('glass',0xfff2cf),x,z,[[.3,Y(29.7)],[1.1,Y(30.4)],[1.2,Y(31.2)],[.3,Y(32.2)]],8);const R=paint('steel',0xc23a2c);for(let i=0;i<8;i++){const a=i*PI/4;b.pipe(R,[[x+2.25*sin(a),Y(29.5),z+2.25*cos(a)],[x+2.25*sin(a),Y(32.6),z+2.25*cos(a)]],.08,4)}b.turn(R,x,z,[[2.8,Y(32.5)],[2.8,Y(32.8)],[2.0,Y(34)],[.7,Y(35)],[.5,Y(35.8)],[0,Y(36.2)]],low?10:18);b.pipe(R,[[x,Y(36)],[x,Y(38.4)]].map(([a,h])=>[a,h,z] as P3),.07,4)
 // The keepers' row beside it, white with one blue band.
 const f=new Face(b,x+17,y-3,z+3,-.12);f.box(W,-10,10,-3,5,-7,0,'b');f.box(C,-10.05,10.05,3.6,4.4,-7.05,.06,'tb');f.box(S,-10.4,10.4,5,5.3,-7.4,.4);for(let i=0;i<5;i++)sash(f,-8+i*4,1.2,1.2,1.9,0,S,glass(),low,2,3,.16);parapet(f,W,-10,10,5.3,.1,.8,true,4)
 // The fort: walls that lean back, a cord of stone, sentry boxes on the corners.
 const B=paint('stone',0xc9b792),F=(x0:number,z0:number,x1:number,z1:number,h:number)=>{const a=Math.atan2(-(z1-z0),x1-x0),l=hypot(x1-x0,z1-z0)/2,g=new Face(b,(x0+x1)/2,0,(z0+z1)/2,a);b.quad(B,g.at(-l-2,-2,2.4),g.at(l+2,-2,2.4),g.at(l,h,0),g.at(-l,h,0),g.way(1,0));b.pipe(S,[g.at(-l,h-.6,.35),g.at(l,h-.6,.35)],.3,6);const n=round(l/2.4);for(let i=0;i<n;i++)g.box(B,-l+i*2*l/n,-l+(i+.72)*2*l/n,h,h+1.5,-1.4,0,'b');for(const s of [-1,1]){const [X,,Z]=g.at(s*l,0,.2);b.turn(B,X,Z,[[.3,h-3.2],[1.3,h-1],[1.5,h-.8],[1.3,h-.6],[1.3,h+2.2],[1.6,h+2.4],[1.1,h+3.4],[.3,h+4]],low?8:14);ball(b,S,X,h+4.3,Z,.35,6);g.box(glass(),s*l-.3,s*l+.3,h+.6,h+1.8,1.2,1.52,'k')}}
 F(58,-108,80,-117,9);F(80,-117,91,-101,9);F(46,-120,58,-108,8);b.quad(paint('render',0xb9b08c),[58,8.8,-108],[80,8.8,-117],[91,8.8,-101],[86,8.8,-136]);b.slab(W,72,11.2,-126,17,5,7,'b');b.slab(clay()[0],72,14,-126,18,.6,8)
 b.pipe(P.white(),[[77,8.6,-115],[77,22,-115]],.14,6);b.leaf(paint('canvas',0x1f6b45),[77,19,-115],[79,19,-114.8],[79,21.8,-114.8],[77,21.8,-115]);b.leaf(paint('canvas',0xc8322f),[79,19,-114.8],[82,18.8,-115],[82,21.6,-115],[79,21.8,-114.8])
 const g=group(root);b.into(g);settle(g);g.name='Lighthouse and fort'
 // Boats: a sail or two, a freighter on the line.
 const c=new Body();for(let i=0;i<17;i++){const [X,Z]=cam(i<5?15+i*2.6:40.5+(i-5)*1.62+.9*sin(i*5),250+420*abs(sin(i*2.3))),h=11+4*sin(i),m=paint('canvas',i%5===2?0x2350a0:i%7===3?0xd8453a:0xffffff);const y=swellAt(X,Z);c.bar(P.white(),[X-3.4,y+.1,Z],[X+3.8,y+.1,Z],1.7,1);c.leaf(m,[X+.5,y+.8,Z],[X-3.7,y+1,Z+.9],[X-1.8,y+h*.62,Z+.6],[X+.8,y+h,Z]);c.leaf(m,[X+3.8,y+.4,Z],[X+.9,y+.8,Z+.7],[X+1,y+h*.7,Z+.2],[X+.95,y+h*.76,Z])}{const q=new Body();barque(q,low);far(root,q,'Barque',.5,1)}{const [X,Z]=cam(56.4,900),y=swellAt(X,Z);c.slab(paint('steel',0x3b4a5a),X,y+3,Z,96,9,14);c.slab(P.white(),X-36,y+14,Z,14,16,12);for(let i=0;i<9;i++)c.slab(paint('steel',[0xb5533c,0x3f7f9a,0xc9a24a][(i*5+(i>>1))%3]),X-20+i*7,y+9.5+(i*2%3),Z,6.6,5+2*(i*2%3),12)}far(root,c,'Sails off the point',.7,1)
}
// A white barque at anchor in the roads, half her canvas set to dry.
function barque(b:Body,low:boolean){
 const [x,z]=cam(46.6,330),f=new Face(b,x,swellAt(x,z)-1,z,.12),H=paint('steel',0x1f3a66),D=paint('steel',0x8c3a30),W=paint('timber',0xc79a5c),C=paint('canvas',0xfbf7ea),n=low?8:18,hw=(t:number)=>4.6*(1-abs(2*t-1)**3.2)**.6+.1,sheer=(t:number)=>6.2+3.2*abs(2*t-1)**2.2,U=(t:number,v:number)=>-36+72*t+(t-.5)*v*.7
 for(let i=0;i<n;i++){const t=i/n,q=(i+1)/n;for(const s of [-1,1])for(const [v0,v1,m] of [[0,.24,D],[.24,.86,H],[.86,1,W]] as [number,number,M][]){const p=(e:number,v:number)=>f.at(U(e,v*sheer(e)),v*sheer(e),s*hw(e)*(.72+.28*v));s>0?b.quad(m,p(t,v0),p(q,v0),p(q,v1),p(t,v1)):b.quad(m,p(q,v0),p(t,v0),p(t,v1),p(q,v1))}b.quad(W,f.at(U(t,5),sheer(t)-.7,hw(t)),f.at(U(q,5),sheer(q)-.7,hw(q)),f.at(U(q,5),sheer(q)-.7,-hw(q)),f.at(U(t,5),sheer(t)-.7,-hw(t)))}
 f.box(H,-20,-12,5,8.6,-2.4,2.4,'b');f.box(H,2,9,5,8.2,-2.2,2.2,'b');b.pipe(W,[f.at(36,9,0),f.at(53,15,0)],.5,6,.2);const top=[46,50,40];for(const [i,u] of [16,-3,-22].entries()){const h=top[i];b.pipe(W,[f.at(u,5,0),f.at(u-1.4,h,0)],.55,6,.2);if(i<2)for(let j=0;j<5;j++){const v=13+j*(h-15)/5,w=11-1.7*j,l=(h-15)/5*.86;b.pipe(W,[f.at(u-w,v+l,1),f.at(u+w,v+l,1)],.22,5);if(j!==3){const N=low?3:6;for(let k=0;k<N;k++){const P=(a:number,e:number)=>f.at(u-w*(1.08-.1*e)+2*w*(1.08-.1*e)*a,v+l*e,1+2.2*sin(PI*a)*sin(PI*e*.8+.3));b.leaf(C,P(k/N,0),P((k+1)/N,0),P((k+1)/N,1),P(k/N,1))}}else b.pipe(C,[f.at(u-w*.9,v+l-.5,1.2),f.at(u+w*.9,v+l-.5,1.2)],.5,5)}else{b.leaf(C,f.at(u-1,10,0),f.at(u-15,11,1),f.at(u-10,25,1),f.at(u-1.2,24,0));b.leaf(C,f.at(u-1.3,25,0),f.at(u-9.6,26.4,1),f.at(u-1.6,37,0),f.at(u-1.5,37,0).map((q,i)=>i===1?q-.4:q) as unknown as P3)}for(const s of [-1,1])for(const e of [1.4,3.6])b.pipe(iron(),[f.at(u-1,h*.72,0),f.at(u-e,7,s*4.2)],.07,3)}
 for(const [a,c] of [[52,34],[47,26],[42,19]])b.tri(C,...[f.at(a,14-(52-a)*.35,0),f.at(17.5,c+4,0),f.at(20,12,1.6)] as [P3,P3,P3]);for(const [a,c] of [[52,34],[47,26],[42,19]])b.tri(C,...[f.at(17.5,c+4,0),f.at(a,14-(52-a)*.35,0),f.at(20,12,1.6)] as [P3,P3,P3]);b.pipe(iron(),[f.at(53,15,0),f.at(14.6,46,0),f.at(-4.4,50,0),f.at(-23.4,40,0),f.at(-36,10,0)],.08,3)
}
// ---------------------------------------------------------------- the ridge
const crest=cam(35,720)
const heights=(x:number,z:number)=>{const n=ripple(x*.008+5,z*.008),q=ripple(x*.03,z*.03),e=ripple(x*.09,z*.09),g=(c:number,w:number,h:number,p=2)=>h*exp(-(abs((x-crest[0]-c)/w)**p)),back=max(g(-20,150,104,2.4),g(-210,190,86),g(-420,170,100),g(-700,220,80),g(84,88,50))+g(0,62,24,3),t=(z-crest[1])/(z>crest[1]?165:200);return back*max(0,1-abs(t)**1.7)*(.78+.42*n)+(22*(q-.5)+8*(e-.5))*max(0,1-abs(t))-6}
function pena(root:T.Object3D,low:boolean){
 const b=new Body(),[x,z]=crest,y=heights(x,z)-9,f=new Face(b,x,y,z,-.18),R=paint('render',0xa8574a),Y=paint('render',0xc9a45c),V=paint('render',0x8b8799),S=stone(),D=paint('render',0x4b403d),n=low?10:18,crown=(g:Face,w0:number,w1:number,v:number,o:number,m:M)=>{const k=round((w1-w0)/2.6);for(let i=0;i<k;i++)g.box(m,w0+(i+.15)*(w1-w0)/k,w0+(i+.7)*(w1-w0)/k,v,v+2.1,o-1,o,'b')},turn=(u:number,o:number,m:M,rows:number[][],c=n)=>b.turn(m,...spot(f.at(u,0,o)),rows.map(([r,h])=>[r,y+h]),c)
 f.box(paint('stone',0x9d9384),-44,44,-46,7,-20,10,'b');crown(f,-44,44,7,10,S);f.box(V,-40,-12,7,22,-16,4,'b');crown(f,-40,-12,22,4,V);f.box(R,-12,12,7,28,-16,2,'b');crown(f,-12,12,28,2,R);f.box(Y,12,42,7,20,-16,5,'b');crown(f,12,42,20,5,Y);for(let i=0;i<5;i++)for(const v of [11,17])f.box(D,-37+i*5-1,-37+i*5+1,v,v+3,4,4.2,'k');for(let i=0;i<6;i++)f.box(D,14.6+i*5-1.2,14.6+i*5+1.2,10,15.5,5,5.2,'k');for(let i=0;i<4;i++)f.box(D,-9+i*6-1.1,-9+i*6+1.1,16,22,2,2.2,'k')
 // The clock tower in red, the great drum in yellow, small domes and pepper pots.
 f.box(R,-7,3,20,46,-10,0,'b');f.box(S,-7.8,3.8,38,39,-10.8,.8);crown(f,-7.8,3.8,46,.6,R);turn(-2,-5,R,[[3.6,46],[3.6,54],[4.2,54.4],[3.8,55]],8);turn(-2,-5,S,[[3.6,55],[3.2,58],[1.6,60.6],[.4,62],[.1,66]],n);f.box(paint('render',0xf4efe0),-4,0,40,44,0,.3,'k');turn(28,-4,Y,[[11,10],[11,31],[12,31.8],[12,33.4],[11,33.4]]);turn(28,-4,Y,[[10,33],[9.4,37],[6.8,41],[3.2,43.6],[1,44.4]]);turn(28,-4,S,[[1.6,44],[1.4,46.4],[.2,49]],8);for(const [u,o,r,h,m] of [[42,6,3,27,Y],[14,6,2.8,26,Y],[-12,3,2.8,34,R],[-40,5,3,29,V],[-24,-14,3.4,36,R]] as [number,number,number,number,M][]){turn(u,o,m,[[r,0],[r,h-6],[r*1.25,h-5],[r*1.25,h-3.4],[r,h-3.4]],10);turn(u,o,S,[[r*1.02,h-3.4],[r*.86,h-1.2],[r*.4,h+.8],[.1,h+3]],10)}
 const g=group(root);b.into(g);settle(g,{cast:false});const c=.8;g.scale.setScalar(c);g.position.set(x*(1-c),y*(1-c),z*(1-c));aired(g,1.9,1.7);g.name='Palace on the ridge'
}
// Behind the gate: the old palace of the kings, plain and white, with two
// chimneys over its kitchen that are taller than everything else in the town.
function kitchens(root:T.Object3D,low:boolean){
 const b=new Body(),f=new Face(b,2,9,186,PI+.05),W=white(),S=stone(),C=clay(),n=low?14:28;f.box(paint('stone',0xc9b792),-52,52,-14,0,-24,9,'b');parapet(f,S,-52,52,0,8.6,1.2,low,6);for(const [u0,u1,h,o] of [[-46,-16,13,0],[-16,14,17,2.4],[14,46,12,0]]){f.box(W,u0,u1,0,h,-20,o,'b');f.box(S,u0-.4,u1+.4,h-.3,h+.3,-20.4,o+.5);hip(f,{u0:u0-.8,u1:u1+.8,o0:-20.8,o1:o+.8,v:h+.3,rise:4.4,tiles:C,trim:S,step:low?1.4:.6})}
 arches(f.turned(0,0,2.5,0),W,{u0:-15,u1:13,n:5,v0:0,v1:6.6,w:4,spring:3.2,rise:1.3,deep:1,trim:S,glass:paint('render',0x6b625a),low});for(const [u0,u1,o,k] of [[-46,-16,.05,6],[-16,14,2.45,5],[14,46,.05,6]])for(let i=0;i<k;i++){const u=u0+(i+.5)*(u1-u0)/k,g=f.turned(0,0,o,0);for(const e of [-.75,.75]){g.box(S,u+e-.8,u+e+.8,8.0,11.6,0,.12,'k');g.box(glass(),u+e-.52,u+e+.52,8.2,11.2,.12,.16,'k')}g.box(cobalt(),u-1.6,u+1.6,7.2,7.8,0,.1,'k');if(o<1)sash(g,u,2,1.4,2.6,0,S,glass(),low,2,3,.2)}
 for(const s of [-1,1]){const [x,,z]=f.at(s*8.6-1,0,-12),y=9;b.turn(W,x,z,[[7.6,y+13],[7.6,y+19],[7.3,y+20],[6.2,y+27],[4.6,y+35],[3.1,y+42],[2.3,y+46],[2.6,y+46.6],[2.6,y+47.4],[1.9,y+47.6],[1.9,y+49]],n);b.turn(S,x,z,[[7.9,y+18.7],[7.9,y+19.6],[7.4,y+19.8]],n);b.turn(paint('render',0x57504a),x,z,[[1.95,y+47.8],[1.95,y+48.7]],n)}
 far(root,b,'Palace with two chimneys',1.1,1.05);hills(root,{name:'Woods inland',h:64,z:470,k:5,murk:1.8,low,wave:3.3,seed:57,cloth:['#6d7d49','#7f8a52','#5e6f41','#93935c'],wood:['#2f4a2c','#3c5735','#29412a','#4b6538'],trees:7600})
}
// Between the rail and the sea a walk of small split stones, white walls, lamps in green iron.
function walk(k:Work,low:boolean){
 const {b,r}=k,W=white(),S=stone(),G=green(),pic=k.print.face('sea stones',900,300,(c,w,h)=>{c.fillStyle='#ece6d8';c.fillRect(0,0,w,h);c.fillStyle='#2b2c2e';for(let j=0;j<3;j++){c.beginPath();for(let i=0;i<=90;i++)c.lineTo(w*i/90,h*(j+.35)/3+16*sin(i/90*PI*6));for(let i=90;i>=0;i--)c.lineTo(w*i/90,h*(j+.35)/3+34+16*sin(i/90*PI*6-.5));c.fill()}const q=dice(4);for(let i=0;i<9000;i++){c.fillStyle=q()<.5?'rgba(255,250,240,.2)':'rgba(20,18,16,.2)';c.fillRect(q()*w,q()*h,3,3)}}),seat=k.print.face('seat',520,60,(c,w,h)=>{c.fillStyle='#f3f5f1';c.fillRect(0,0,w,h);scroll(c,0,w,h/2,h*.8)})
 for(let i=0;i<9;i++){const z0=62-i*13.8,z1=z0-13.8;k.print.quad([50.4,.06,z0],[61,.5,z0],[61,.5,z1],[50.4,.06,z1],pic)}b.slab(W,61.6,.5,0,.9,1.0,124,'b');b.slab(S,61.6,1.06,0,1.2,.14,124.4)
 for(let i=0;i<15;i++){const z=-58+i*8.2;b.slab(W,61.55,1.4,z,1.2,2.8,1.2,'b');b.slab(S,61.55,2.88,z,1.6,.2,1.6);if(i%2)urn(b,S,61.55,2.95,z,1.1,low);else{b.turn(G,61.55,z,[[.2,2.9],[.12,3.4],[.07,3.7],[.06,6.6]],low?6:9);b.turn(paint('glass',0xf6efda),61.55,z,[[.12,6.6],[.3,7.1],[.24,7.4]],6);b.turn(G,61.55,z,[[.34,7.35],[.14,7.7],[.02,8]],6)}if(i<14){b.slab(S,60.6,.75,z+4.1,.8,.12,6,'');b.slab(W,60.6,.5,z+4.1,.6,.5,5.6,'b');k.print.quad([61.12,.62,z+1.1],[61.12,.62,z+7.1],[61.12,.98,z+7.1],[61.12,.98,z+1.1],seat)}}
 for(let i=0,c=low?16:74;i<c;i++){const s=r()<.3;k.person(s?60.5:52+7*r(),s?.45:.12+.25*r(),-56+112*r(),s,-PI/2+(r()-.5)*(s?.6:1.8))}
}
// Over the painted wall one sees what it hides: the peaks of the stable tents, a deck where the
// owners take their coffee, long pennants that never hang still so close to the ocean.
function behindTheWall(k:Work,land:T.Object3D,low:boolean){
 const {b}=k;for(const [x,z,s] of [[-61,-80,1.1],[50,-79,1.3],[59.5,-82.5,1.05]])marquee_(b,x,0,z,9*s,4.4,6.2*s,s>1.2?0xf6f2e6:0xefe9da,low)
 loft(k,{x:-23.4,y:0,z:-72.4,yaw:.015,w:15,d:7,h:8.9,floor:paint('timber',0xb08a62),post:white(),front:[0xf3efe2,0x2f5f94],shade:{c1:0xf6f2e6,c2:0xf6f2e6,rise:1.1,wave:.22},seed:291,full:.85})
 loft(k,{x:22.5,y:0,z:-72.6,yaw:-.03,w:11,d:6,h:8.4,floor:paint('timber',0xb08a62),post:paint('timber',0x9a7a56),front:[0xe9e2cf],shade:{c1:0x2f5f94,c2:0xf3efe2,rise:.8},seed:292,full:.7})
 masts(b,([[-47,-76],[-27.4,-77.5],[-17.6,-75.8],[10.4,-76.4],[20.2,-78],[44.6,-75.4],[57,-77]] as number[][]).map(([x,z])=>[x,0,z] as P3),20,i=>[[0x2f5f94,0xf3efe2],[0xf3efe2],[0x2c6b45,0xb8262e],[0xe0b23e,0x2f5f94]][i%4],low,29)
 stall(k,-54.6,.05,-71.5,.35,4,0x2f5f94,0xf3efe2,0xcbb491,293);tables(k,[[52.6,-66.6],[55.4,-69.2],[-52,-67]],.05,[0xf3efe2,0x2f5f94],294)
 herd(land,[{x:48.4,y:.02,z:-71.6,yaw:-2,coat:.86,gait:'stand'},{x:-57,y:.02,z:-76,yaw:1.2,coat:.4,gait:'stand'}]);k.person(49.8,.02,-70.8,false,-2)
}
function build(m:Making){
 const {k,end}=begin(m,()=>1,2911),low=m.low,land=group(m.sc);land.name='Cascais';// The ocean comes to the foot of the walk. Between the fort and the villas nothing stands before it.
 const ocean=group(land);pool(ocean,{x0:62.2,x1:1500,z0:-1300,z1:37,y:.05,colour:0x2c6c8c,name:'Ocean',lift:reach,gleam:[49.5,7.5,1.35]});pool(ocean,{x0:-80,x1:62.2,z0:-1300,z1:-128,y:.05,colour:0x2c6c8c,name:'Ocean behind the wall',lift:reach});aired(ocean,7,1);wall(k,land,low);behindTheWall(k,land,low);walk(k,low);palace(land,low);light(land,low);kitchens(land,low)
 massif(land,wilds(1.7,1.8,{rock:0xa7a08f,rock2:0x6f6a5e,wood:0x23401f,wood2:0x4f6c38,steep:.42,crown:9}),{x0:-520,x1:1080,z0:-730,z1:-350,nx:low?90:230,nz:low?28:72,h:heights,name:'Ridge of the moon'});pena(land,low)
 // Rocks under the lighthouse, worn by the ocean.
 const h=(x:number,z:number)=>{const n=ripple(x*.12,z*.12),q=ripple(x*.4,z*.4),e=max(0,1-hypot((x-44)/30,(z+124)/15)**3),d=max(0,1-hypot((x-74)/31,(z+114)/20)**3),c=max(exp(-(((x-65.5)/2.6)**2))*(z<34?1:0),exp(-(((z-37)/3)**2)))*(z>-104?1:0);return max(max(e*8.6,d*3.6)*(.7+.5*n)+1.6*(q-.5)*max(e,d),c*(2.6*q-.35*n))-1.2};mound(land,wilds(1,1,{rock:0xa3957b,rock2:0x5f584b,wood:0x4d6034,wood2:0x7a8650,steep:.9,crown:3}),{x0:4,x1:132,z0:-146,z1:44,nx:low?50:128,nz:low?60:150,h,name:'Rocks'})
 const root=end();root.name='Walk by the sea';return root
}
const spread=(i:number)=>{const s=sin(i*127.1+9)*43758.5453;return s-floor(s)}
const pine=(x:number,z:number,h:number,i:number,w=.78)=>({kind:'pine' as const,x,z,h,w:h*w,yaw:i*2.1,tint:.84+.24*spread(i)})
export const cascais:Setting={
 roofs:{1:{build:stand,way:'white',open:shadeOf(shape),full:.86}},build,
 fair:{open:[false,false,true,false],clear:[70,34,30,640],halls:2,shops:2,lorries:4,cars:14,rows:[],cameras:[[51.8,68.5,0]]},
 land:{quay:-140,keep:(x,z,h)=>!(z<-60&&z>-560&&x>-150)&&!(x>46&&z<48)&&!(h&&x>46&&z<120)&&!(h>12&&z<60)&&!(z>90&&z<240&&abs(x)<90),mark:()=>undefined,
  plants:[...[[-60,-84,17],[-46,-92,20],[-3,-90,17],[8,-94,20],[22,-88,16],[-78,-92,18],[-84,-74,19],[-40,-116,21],[74,50,17],[95,47,15],[76,72,19],[112,60,20],[92,80,18],[-10,-150,20],[-54,-140,22],[-86,-122,21]].map(([x,z,h],i)=>pine(x,z,h,i)),...[-66,-52,62,74].map((x,i)=>pine(x,158+7*i,17,i+40))]}
}
