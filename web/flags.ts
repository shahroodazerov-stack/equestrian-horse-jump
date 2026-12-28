// National flags, drawn in a 60 × 40 field for the strap, the standings and
// the saddle cloths.
type Pen=CanvasRenderingContext2D
type Draw=(c:Pen)=>void
const r=(c:Pen,k:string,x:number,y:number,w:number,h:number)=>{c.fillStyle=k;c.fillRect(x,y,w,h)}
const rows=(...k:string[]):Draw=>c=>k.forEach((q,i)=>r(c,q,0,i*40/k.length,60,40/k.length+.5))
const cols=(...k:string[]):Draw=>c=>k.forEach((q,i)=>r(c,q,i*60/k.length,0,60/k.length+.5,40))
const disc=(c:Pen,k:string,x:number,y:number,q:number)=>{c.fillStyle=k;c.beginPath();c.arc(x,y,q,0,7);c.fill()}
function star(c:Pen,k:string,x:number,y:number,q:number,n=5,inner=.4){
 c.fillStyle=k;c.beginPath()
 for(let i=0;i<n*2;i++){const a=Math.PI*(i/n-.5),d=i%2?q*inner:q;c.lineTo(x+Math.cos(a)*d,y+Math.sin(a)*d)}
 c.fill()
}
// Scandinavian crosses sit nearer the hoist.
const cross=(field:string,arm:string,edge=''):Draw=>c=>{
 r(c,field,0,0,60,40)
 if(edge){r(c,edge,16.4,0,11,40);r(c,edge,0,14.5,60,11)}
 const w=edge?5:edge===''&&field==='#c8102e'?5.8:8
 r(c,arm,21.9-w/2,0,w,40);r(c,arm,0,20-w/2,60,w)
}
function union(c:Pen){
 r(c,'#012169',0,0,60,40)
 const line=(k:string,w:number,p:number[])=>{c.strokeStyle=k;c.lineWidth=w;c.beginPath();c.moveTo(p[0],p[1]);c.lineTo(p[2],p[3]);c.stroke()}
 for(const p of [[0,0,60,40],[60,0,0,40]])line('#ffffff',8,p)
 for(const p of [[0,0,60,40],[60,0,0,40]])line('#c8102e',2.8,p)
 r(c,'#ffffff',23.5,0,13,40);r(c,'#ffffff',0,13.5,60,13);r(c,'#c8102e',26,0,8,40);r(c,'#c8102e',0,16,60,8)
}
function ensign(c:Pen,stars:[number,number,number][],red:boolean){
 r(c,'#012169',0,0,60,40)
 c.save();c.scale(.5,.5);c.beginPath();c.rect(0,0,60,40);c.clip();union(c);c.restore()
 for(const [x,y,q] of stars){if(red)star(c,'#ffffff',x,y,q*1.45);star(c,red?'#c8102e':'#ffffff',x,y,q,red?5:7,red?.4:.45)}
}
const art:Record<string,Draw>={
 GRE:c=>{for(let i=0;i<9;i++)r(c,i%2?'#ffffff':'#0d5eaf',0,i*40/9,60,4.6);r(c,'#0d5eaf',0,0,22.2,22.2);r(c,'#ffffff',8.9,0,4.4,22.2);r(c,'#ffffff',0,8.9,22.2,4.4)},
 GBR:union,ITA:cols('#008c45','#f4f5f0','#cd212a'),FRA:cols('#0a2a66','#ffffff','#d5202f'),BEL:cols('#171512','#f8d648','#d6303c'),IRL:cols('#16985d','#ffffff','#f08a3c'),
 GER:rows('#141414','#d0211c','#f6c913'),NED:rows('#a81d2c','#ffffff','#21468b'),AUT:rows('#d3222f','#ffffff','#d3222f'),
 POL:rows('#ffffff','#dc143c'),MON:rows('#ce1126','#ffffff'),
 MEX:c=>{cols('#006847','#ffffff','#ce1126')(c);disc(c,'#8a6a3a',30,19,4.6);disc(c,'#ffffff',30,17.6,2.6);c.strokeStyle='#3c7a4a';c.lineWidth=1.4;c.beginPath();c.arc(30,19,6,.35,2.8);c.stroke()},
 CHN:c=>{r(c,'#ee1c25',0,0,60,40);star(c,'#ffff00',10,10,6);for(const [x,y] of [[20,4],[24,8],[24,14],[20,18]])star(c,'#ffff00',x,y,2)},
 FIN:cross('#ffffff','#002f6c'),SWE:cross('#006aa7','#fecc02'),DEN:cross('#c8102e','#ffffff'),NOR:cross('#ba0c2f','#00205b','#ffffff'),
 ESP:c=>{r(c,'#aa151b',0,0,60,40);r(c,'#f1bf00',0,10,60,20);r(c,'#a3262b',15,15.5,6,9.5);r(c,'#c99a1c',16.4,12.6,3.2,2.6)},
 POR:c=>{r(c,'#da291c',0,0,60,40);r(c,'#046a38',0,0,24,40);disc(c,'#f3d02f',24,20,8.4);r(c,'#da291c',19.6,15,8.8,9);r(c,'#ffffff',21.4,16.4,5.2,6.2)},
 SUI:c=>{r(c,'#da291c',0,0,60,40);r(c,'#ffffff',26.2,8,7.6,24);r(c,'#ffffff',18,16.2,24,7.6)},
 USA:c=>{for(let i=0;i<13;i++)r(c,i%2?'#ffffff':'#b31942',0,i*40/13,60,3.3);r(c,'#0a3161',0,0,25,21.5);for(let j=0;j<5;j++)for(let i=0;i<6;i++)star(c,'#ffffff',2.4+i*4.05,2.4+j*4.15,1.05)},
 CAN:c=>{r(c,'#d52b1e',0,0,60,40);r(c,'#ffffff',15,0,30,40);c.fillStyle='#d52b1e';c.beginPath()
  const half=[[0,-12],[2.4,-7.6],[5,-9],[4,-3.2],[7,-6.4],[7.7,-4.6],[11,-5],[9.8,-1.8],[11,-.9],[5.6,3.6],[6.2,5.6],[.7,4.8],[.7,11]]
  for(const [x,y] of half)c.lineTo(30+x,20.5+y);for(const [x,y] of [...half].reverse())c.lineTo(30-x,20.5+y);c.fill()},
 BRA:c=>{r(c,'#009739',0,0,60,40);c.fillStyle='#fedd00';c.beginPath();c.moveTo(30,4);c.lineTo(55,20);c.lineTo(30,36);c.lineTo(5,20);c.fill();disc(c,'#012169',30,20,8.6);c.strokeStyle='#ffffff';c.lineWidth=1.5;c.beginPath();c.arc(27,34,15.2,-1.95,-.86);c.stroke()},
 JPN:c=>{r(c,'#ffffff',0,0,60,40);disc(c,'#bc002d',30,20,12)},
 QAT:c=>{r(c,'#ffffff',0,0,60,40);c.fillStyle='#8a1538';c.beginPath();c.moveTo(60,0);c.lineTo(18,0);for(let i=0;i<9;i++){c.lineTo(25,(i+.5)*40/9);c.lineTo(18,(i+1)*40/9)}c.lineTo(60,40);c.fill()},
 UAE:c=>{rows('#009639','#ffffff','#141414')(c);r(c,'#ef3340',0,0,15,40)},
 AUS:c=>ensign(c,[[15,31,5],[45,33,2.9],[37,18,2.9],[45,7,2.9],[53,15.5,2.9],[48.5,22,1.6]],false),
 NZL:c=>ensign(c,[[45,32.5,2.6],[38,17,2.4],[45,7,2.4],[52,15,2.1]],true)
}
// Nations that hang in a ring as guests. No rider of the game starts for them.
const guests:Record<string,Draw>={
 JOR:c=>{rows('#141414','#ffffff','#007a3d')(c);c.fillStyle='#ce1126';c.beginPath();c.moveTo(0,0);c.lineTo(30,20);c.lineTo(0,40);c.fill();star(c,'#ffffff',10,20,2.9,7,.45)},
 KUW:c=>{rows('#007a3d','#ffffff','#ce1126')(c);c.fillStyle='#141414';c.beginPath();c.moveTo(0,0);c.lineTo(15,13.4);c.lineTo(15,26.6);c.lineTo(0,40);c.fill()},
 EGY:c=>{rows('#ce1126','#ffffff','#141414')(c);c.fillStyle='#c09300';c.beginPath();c.moveTo(30,14.8);c.lineTo(33.4,17);c.lineTo(32.4,23);c.lineTo(30,25.4);c.lineTo(27.6,23);c.lineTo(26.6,17);c.fill()},
 MAR:c=>{r(c,'#c1272d',0,0,60,40);c.strokeStyle='#006233';c.lineWidth=1.5;c.lineJoin='miter';c.beginPath();for(let i=0;i<=5;i++){const a=i*4*Math.PI/5;c.lineTo(30+8.6*Math.sin(a),20.6-8.6*Math.cos(a))}c.closePath();c.stroke()},
 COL:c=>{r(c,'#fcd116',0,0,60,20);r(c,'#003893',0,20,60,10);r(c,'#ce1126',0,30,60,10)}
}
export function flag(c:Pen,team:string){
 c.save();c.beginPath();c.rect(0,0,60,40);c.clip()
 const draw=art[team]??guests[team];draw?.(c)
 c.restore()
}
export const nations=Object.keys(art)
export const drawn=(team:string)=>!!art[team]
