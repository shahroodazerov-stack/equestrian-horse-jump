// What is printed at Al Shaqab in the week of the show: the boards of light along both long sides, the violet cloths at
// the short ends, the tall hoarding beside the gate, the flags under the two bridges. Places, sizes and colours are
// those of 2024 to 2026. Where a firm had its name stands the name of the show, of a class or of one of our own houses.
import * as T from 'three'
import {flag} from '../flags'
import {canvasTexture} from '../mesh'
type C=CanvasRenderingContext2D
const wide="'Saira Variable','Barlow Condensed',Arial,sans-serif",book="Besley,Georgia,'Times New Roman',serif",arabic="'Noto Kufi Arabic','Geeza Pro','Segoe UI',Tahoma,Arial,sans-serif"
const violet='#592b70',deep='#351644',lilac='#9d8adb',white='#f3f1f6',navy='#12203f',wine='#7a1537'
type Say={weight?:number,colour?:string,align?:CanvasTextAlign,gap?:number,max?:number,face?:string,stretch?:CanvasFontStretch}
const say=(c:C,s:string,x:number,y:number,size:number,o:Say={})=>{c.font=`${o.weight??650} ${size}px ${o.face??wide}`;c.fontStretch=o.stretch??'normal';c.letterSpacing=(o.gap??0)+'px';c.textAlign=o.align??'center';c.textBaseline='alphabetic';c.fillStyle=o.colour??white;c.fillText(s,x,y,o.max)}
const rect=(c:C,f:string|CanvasGradient,x:number,y:number,w:number,h:number)=>{c.fillStyle=f;c.fillRect(x,y,w,h)}
const metres=(c:C,w:number,h:number,long:number,high:number)=>c.scale(w/long,h/high)
// The mark of the ground: the arch over the seats on its slanted pillars. x and y are its middle and its foot.
export function mark(c:C,x:number,y:number,w:number,colour=white){
 c.save();c.translate(x,y);c.scale(w/100,w/100);c.strokeStyle=colour;c.lineWidth=5.5;c.lineJoin='miter'
 c.beginPath();c.moveTo(-50,-15);c.quadraticCurveTo(0,-62,50,-15);c.stroke();c.lineWidth=3.6;c.beginPath();for(const [k,t] of [[-26,-25],[0,-32],[26,-25]]){c.moveTo(k-11,0);c.lineTo(k,t);c.lineTo(k+11,0)}c.stroke();c.restore()
}
// A lattice of eight-pointed stars, cut into the walls and printed pale on the hoardings.
function stars(c:C,x0:number,y0:number,w:number,h:number,s:number,colour:string){
 c.save();c.beginPath();c.rect(x0,y0,w,h);c.clip();c.strokeStyle=colour;c.lineWidth=s*.035;for(let x=x0+s/2;x<x0+w+s;x+=s)for(let y=y0+s/2;y<y0+h+s;y+=s)for(const t of [0,Math.PI/4]){c.beginPath();for(let k=0;k<4;k++){const a=t+k*Math.PI/2;c.lineTo(x+s*.5*Math.cos(a),y+s*.5*Math.sin(a))}c.closePath();c.stroke()}c.restore()
}
// The boards of light, 24 m: violet that runs into lilac and back, and little on it.
export const rail=(c:C,w:number,h:number)=>{
 metres(c,w,h,24,.92);const g=c.createLinearGradient(0,0,24,0);for(const [t,k] of [[0,'#6c50bf'],[.16,lilac],[.34,'#7f67cd'],[.52,'#b3a3ea'],[.70,'#7355c4'],[.86,'#a08ce0'],[1,'#6c50bf']] as const)g.addColorStop(t,k);rect(c,g,0,0,24,.92)
 mark(c,1.0,.66,.86);say(c,'AL SHAQAB',1.62,.60,.40,{align:'left',weight:700,gap:.02});say(c,'الشقب',6.6,.62,.46,{face:arabic,weight:600})
 say(c,'GRAND PRIX  1.60 M',11.4,.59,.34,{weight:600,gap:.015});say(c,'DOHA 2026',18.4,.60,.38,{weight:700,gap:.03});mark(c,21.9,.66,.86)
}
// Violet cloths of four metres each at the short ends. They were hung by hand: none has the same colour as the next.
export const cloth=(c:C,w:number,h:number)=>{
 metres(c,w,h,32,1.02);const l:[string,(x:number)=>void][]=[
  [violet,x=>{mark(c,x+.85,.70,.9);say(c,'AL SHAQAB',x+1.5,.52,.34,{align:'left',weight:700});say(c,'INTERNATIONAL EQUESTRIAN',x+1.5,.74,.13,{align:'left',weight:550,gap:.006})}],
  ['#502566',x=>say(c,'DAR AL NAJIM',x+2,.64,.34,{face:book,weight:500,max:3.2})],
  [violet,x=>{say(c,'الشقب',x+2,.70,.52,{face:arabic,weight:600})}],
  [navy,x=>{say(c,'BIN JABER',x+2,.52,.30,{face:book,weight:600,gap:.03});say(c,'SADDLERS · SOUQ WAQIF',x+2,.76,.13,{weight:500,gap:.012})}],
  ['#552a6c',x=>{say(c,'GRAND PRIX',x+2,.50,.30,{weight:700,gap:.02});say(c,'21 FEBRUARY  21:15',x+2,.78,.17,{weight:500})}],
  ['#48205a',x=>say(c,'AL WAJBA HAY & DATES',x+2,.62,.25,{weight:650,max:3.4})],
  [violet,x=>{mark(c,x+2,.80,1.45)}],
  [wine,x=>{say(c,'VISIT THE SOUQ',x+2,.50,.24,{weight:600,gap:.02});say(c,'MUSHEIREB · DOHA',x+2,.76,.14,{weight:500,gap:.012})}]]
 l.forEach(([k,f],i)=>{rect(c,k,4*i,0,4,1.02);rect(c,'rgba(0,0,0,.20)',4*i,0,4,.05);rect(c,'rgba(0,0,0,.16)',4*i,.94,4,.08);f(4*i);rect(c,'rgba(8,4,16,.55)',4*i,0,.03,1.02)
  for(let e=0;e<=4;e+=.5)rect(c,'rgba(230,228,238,.7)',4*i+e-.012,.025,.024,.024)})
}
// The hoarding beside the gate: 2.3 m high, 20 m long before it begins again.
export const wall=(c:C,w:number,h:number)=>{
 metres(c,w,h,20,2.3);rect(c,deep,0,0,20,2.3);stars(c,0,0,20,2.3,.92,'rgba(150,124,214,.22)');rect(c,deep,.7,.45,8.4,1.4);rect(c,deep,11.2,.5,7.6,1.3)
 mark(c,2.0,1.52,1.9);say(c,'AL SHAQAB',3.3,1.18,.80,{align:'left',weight:700,gap:.02});say(c,'INTERNATIONAL EQUESTRIAN COMPETITION',3.34,1.60,.24,{align:'left',weight:550,gap:.004,max:5.6})
 say(c,'بطولة الشقب الدولية للفروسية',15,1.34,.62,{face:arabic,weight:600,max:7})
}
// Flags hang upright under the bridges, 1.75 by 3.7 m: turned by a quarter.
export const nations=['QAT','NED','ESP','BRA','GER','DEN','ITA','GBR','CAN','SUI','JPN','IRL','FRA','EGY','NOR','POL','GRE','BEL','JOR','SWE','AUT','UAE','USA','POR','MAR','FIN','KUW','COL']
export const flags=(c:C,w:number,h:number)=>{const n=nations.length,k=w/n;rect(c,'#0b0b0c',0,0,w,h);nations.forEach((q,i)=>{c.save();c.beginPath();c.rect(i*k,0,k,h);c.clip();c.translate(i*k+k,0);c.rotate(Math.PI/2);c.scale(h/60,k/40);flag(c,q);c.restore()})}
// Single pieces, over 32 m by 4 m: two signs under the roof, the head of the gate, the faces of the clocks, the letters
// on the long house, the violet front of the boxes, the wall with holes in it.
const pieces=(c:C,w:number,h:number)=>{
 metres(c,w,h,32,4);rect(c,deep,0,0,32,4)
 rect(c,'#1a2444',0,0,8,4);mark(c,4,1.95,2.6);say(c,'AL SHAQAB',4,2.95,.92,{weight:600,gap:.05,face:book});say(c,'DOHA · QATAR',4,3.5,.34,{weight:500,gap:.05})
 rect(c,'#592b70',8,0,6,1.1);mark(c,8.75,.80,.95);say(c,'AL SHAQAB',11.3,.76,.56,{weight:700,gap:.03})
 // The feet of the gate.
 rect(c,'#592b70',8,1.2,.9,2.8);stars(c,8,1.2,.9,2.8,.9,'rgba(200,184,244,.55)')
 // The clock: a white face, twelve strokes, quarter past nine.
 {const X=10.6,Y=2.6,R=1.25;rect(c,'#0d1018',9.2,1.2,2.8,2.8);c.fillStyle='#f4f3ee';c.beginPath();c.arc(X,Y,R,0,7);c.fill();c.strokeStyle='#17191f';for(let i=0;i<12;i++){const a=i*Math.PI/6;c.lineWidth=i%3?.05:.11;c.beginPath();c.moveTo(X+R*.80*Math.sin(a),Y-R*.80*Math.cos(a));c.lineTo(X+R*.93*Math.sin(a),Y-R*.93*Math.cos(a));c.stroke()}for(const [t,l,b] of [[9.25/12,.52,.11],[.25,.78,.075]]){c.lineWidth=b;c.beginPath();c.moveTo(X,Y);c.lineTo(X+R*l*Math.sin(t*2*Math.PI),Y-R*l*Math.cos(t*2*Math.PI));c.stroke()}}
 // The front of the boxes: violet with the word in it, small.
 rect(c,'#4b2a86',14,0,10,1.0);say(c,'AL SHAQAB',16.2,.62,.34,{weight:650,gap:.04});say(c,'الشقب',21.4,.66,.42,{face:arabic,weight:600})
 // Letters and mark fixed straight on the white front: nothing between them, so one sees the wall there.
 c.clearRect(14,1.1,10,1.4);say(c,'AL SHAQAB',19.6,2.02,.60,{weight:650,gap:.09,colour:'#4a3b32'});mark(c,16.1,2.10,1.15,'#7a1537')
 // The white wall between the tables and the walk: stars cut out of it, with the light behind them.
 rect(c,'#dcd9d2',14,2.6,10,1.4);{c.fillStyle='#8d8579';for(let i=0;i<13;i++)for(let j=0;j<2;j++){const t=Math.abs(i-6)/6,s=.23*(1-.55*t);if((i*3+j*5)%7===2)continue;const x=14.55+i*.74+(j?.37:0),y=3.0+j*.52;for(const q of [0,Math.PI/4]){c.save();c.translate(x,y);c.rotate(q);c.fillRect(-s/2,-s/2,s,s);c.restore()}}}
 // A cold case of cakes, and what is written up over the bar.
 rect(c,'#1c1a1d',24,0,8,4);say(c,'QAHWA',28,1.0,.7,{weight:600,face:book,colour:'#e8d9b8'});['karak  10','espresso  18','flat white  22','luqaimat  25','saffron cake  30'].forEach((t,i)=>say(c,t,28,1.8+i*.46,.32,{weight:450,colour:'#d9d2c6'}))
}
export function crest(c:C,w:number,h:number){const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#5a3799');g.addColorStop(1,deep);rect(c,g,0,0,w,h);mark(c,w/2,h*.46,w*.52);say(c,'AL SHAQAB',w/2,h*.62,h*.115,{weight:700,max:w*.82});say(c,'DOHA 2026',w/2,h*.73,h*.066,{weight:500,max:w*.7})}
// Where each of them stands in that sheet, in metres: top, left, width, height.
const windows={sign:[0,0,8,4],head:[0,8,6,1.1],foot:[1.2,8,.9,2.8],clock:[1.2,9.2,2.8,2.8],front:[0,14,10,1],letters:[1.1,14,10,1.4],mark:[1.1,14.9,2.4,1.4],stars:[2.6,14,10,1.4],menu:[0,24,8,4],cloth:[0,18,2,1]} as const
type P2=readonly [number,number]
export type Sign={p:readonly P2[],y:number,h:number,what:keyof typeof windows,gain:number}
export type Put=(p:readonly P2[],y:number,h:number,what:keyof typeof windows,gain?:number)=>unknown
// A line on the ground, left end first as one reads it, a height and what is on it. All of them are one draw.
export function pictures(list:readonly Sign[]){
 const p:number[]=[],uv:number[]=[],c:number[]=[]
 for(const {p:[a,q],y,h,what,gain} of list){const [top,left,long,high]=windows[what],u0=left/32,u1=(left+long)/32,v1=1-top/4,v0=1-(top+high)/4
  for(const [i,j] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){p.push(a[0]+(q[0]-a[0])*i,y+h*j,a[1]+(q[1]-a[1])*i);uv.push(u0+(u1-u0)*i,v0+(v1-v0)*j);c.push(gain,gain,gain)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(c,3))
 const map=canvasTexture(2048,256,x=>pieces(x,2048,256));map.anisotropy=8
 const m=new T.Mesh(g,new T.MeshBasicMaterial({map,vertexColors:true,side:T.DoubleSide,fog:false,alphaTest:.45}));m.name='Signs';m.material.userData.emitter=true;m.userData.whole=true;return m
}
