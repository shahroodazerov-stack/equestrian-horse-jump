// The boards of the fences in Shanghai, drawn after close-ups of 2024 and 2025: the sign for luck brushed in gold, the skyline of
// Pudong as a printed photograph, the doors of the lane houses, a dial, a lattice. Marks of sponsors and of the tour are left out.
import {luck,name} from './shanghai-boards'
type Pen=CanvasRenderingContext2D
type P=[number,number]
const {PI,sin,cos,min,max,floor}=Math
const box=(c:Pen,k:string,x:number,y:number,w:number,h:number)=>{c.fillStyle=k;c.fillRect(x,y,w,h)}
const poly=(c:Pen,k:string,p:readonly P[])=>{c.fillStyle=k;c.beginPath();for(const [x,y] of p)c.lineTo(x,y);c.closePath();c.fill()}
const line=(c:Pen,k:string,w:number,p:readonly P[],cap:CanvasLineCap='butt')=>{c.strokeStyle=k;c.lineWidth=w;c.lineCap=cap;c.lineJoin='miter';c.beginPath();for(const [x,y] of p)c.lineTo(x,y);c.stroke()}
const disc=(c:Pen,k:string,x:number,y:number,a:number,b=a)=>{c.fillStyle=k;c.beginPath();c.ellipse(x,y,a,b,0,0,2*PI);c.fill()}
const mist=(c:Pen,r:()=>number,k:string,n:number,at:()=>P,s:number,a=.05)=>{c.fillStyle=k;for(let i=0;i<n;i++){const [x,y]=at();c.globalAlpha=a*(.4+r());c.beginPath();c.arc(x,y,s*(.3+r()),0,2*PI);c.fill()}c.globalAlpha=1}
// Letters stand on their feet although y runs upwards here.
const word=(c:Pen,t:string,x:number,y:number,h:number,ink:string,o:{face?:string,gap?:number,turn?:number,align?:CanvasTextAlign}={})=>{const S=200;c.save();c.translate(x,y);if(o.turn)c.rotate(o.turn);c.scale(h/S,-h/S);c.fillStyle=ink;c.font=`${o.face??'600'} ${S}px "Barlow Condensed",sans-serif`;c.textAlign=o.align??'center';c.textBaseline='middle';(c as unknown as {letterSpacing:string}).letterSpacing=(o.gap??.04)*S+'px';c.fillText(t,0,0);c.restore()}
const chinese=(c:Pen,x:number,y:number,h:number,ink:string,n:number)=>{c.save();c.translate(x,y);c.scale(1/200,-1/200);name(c,0,0,h*200,ink,n);c.restore()}
type Cell=[number,number,number,number,(c:Pen,r:()=>number,w:number,h:number)=>void]
// The sheet squeezes a cell that is wider than high into a square (fences-paint.ts).
const on=(W:number,fn:(c:Pen,r:()=>number)=>void)=>(c:Pen,r:()=>number,w:number,h:number)=>{c.save();c.scale(1/W,max(1,w/h)/W);fn(c,r);c.restore()}
// ---- the skyline, as if somebody had stood on the Bund with a camera at half past four ----
const sky=(c:Pen,r:()=>number,W:number,H:number)=>{
 const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#cfdbe3');g.addColorStop(.28,'#9fc4e6');g.addColorStop(.62,'#3f86d2');g.addColorStop(1,'#1c5fb4');c.fillStyle=g;c.fillRect(0,0,W,H)
 // Clouds are as wide on the tall slice as on the wide print: measured by the size of the sheet, not by its width.
 const m=Math.sqrt(W*H),h=.67*m;for(let i=0;i<15;i++){const x=W*r(),y=H*(.55+.42*r()),l=m*(.075+.15*r());for(let j=0;j<26;j++){const u=r()-.5;c.globalAlpha=.10+.10*r();disc(c,j%5?'#f4f7fa':'#b9cfe4',x+u*l*1.7,y+.03*h*(r()-.4)*(1-u*u*3)+u*.05*h,l*(.05+.13*r()),h*(.012+.022*r()))}}c.globalAlpha=1
}
const pudong=(c:Pen,r:()=>number,W:number,H:number,x0:number,s:number)=>{
 const y0=H*.15,tone=['#8a7f7c','#a49286','#6f7480','#7f8a98','#b3a08c','#5d6b80','#94857a','#c0b2a0']
 // Three rows of houses, the far ones pale with haze.
 for(let q=0;q<3;q++)for(let x=-.05*W;x<W;){const w=s*(.022+.03*r()),h=s*(q===2?.05+.10*r():.10+.16*r())*(1-.2*q)*(.65+.5*Math.exp(-(((x-x0)/s)**2)*2)),k=tone[floor(r()*8)];c.globalAlpha=1;box(c,k,x,y0,w,h);box(c,'#22304a',x+w*.62,y0,w*.38,h);c.globalAlpha=q?q===1?.12:0:.42;box(c,'#a9c4de',x,y0,w,h);c.globalAlpha=.5;for(let j=0;j<h/s*90;j++)for(let i=0;i<3;i++)if(r()<.5)box(c,r()<.3?'#f0d8a8':'#3c4a60',x+w*(.08+.2*i),y0+j*s*.011+.003*s,w*.11,s*.005);c.globalAlpha=1;x+=w*(1+.5*r())}
 const at=(u:number,v:number):P=>[x0+u*s,y0+v*s],shape=(k:string,p:readonly P[])=>poly(c,k,p.map(([u,v])=>at(u,v)))
 // The mast with its balls, on three legs.
 for(const [k,d] of [['#c98f8a',0],['#8a5f70',.004]] as const)shape(k,[[-.306+d,.0],[-.300+d,.13],[-.2985+d,.37],[-.2955,.37],[-.2915,.13],[-.286,.0]]);for(const [v,a] of [[.125,.022],[.255,.0165],[.315,.006]] as const){disc(c,'#b2566a',...at(-.297,v),a*s);disc(c,'#e3a0a4',...at(-.302,v+a*.35),a*.45*s)}line(c,'#b98a90',.004*s,[at(-.297,.33),at(-.297,.44)]);for(const u of [-.325,-.269])line(c,'#a5788a',.004*s,[at(u,0),at(-.297,.11)])
 // The turned one, the one with a slot at its head and the one like a pagoda, close together on the right.
 shape('#9db7cc',[[.205,0],[.209,.30],[.216,.56],[.226,.572],[.240,.55],[.247,.30],[.252,0]]);shape('#5f7f9d',[[.232,0],[.236,.30],[.238,.55],[.240,.55],[.247,.30],[.252,0]]);line(c,'#dfeaf2',.0025*s,[at(.212,.05),at(.226,.30),at(.222,.56)])
 shape('#6c89a6',[[.150,0],[.153,.33],[.163,.43],[.178,.43],[.186,.33],[.188,0]]);shape('#cfe0ee',[[.163,.385],[.165,.42],[.175,.42],[.176,.385]]);shape('#48617d',[[.174,0],[.176,.36],[.178,.43],[.186,.33],[.188,0]])
 shape('#b0a690',[[.103,0],[.103,.16],[.108,.24],[.113,.30],[.119,.345],[.1215,.38],[.124,.345],[.130,.30],[.135,.24],[.140,.16],[.140,0]]);shape('#7d7565',[[.1235,0],[.1235,.36],[.130,.30],[.135,.24],[.140,.16],[.140,0]])
 // Water with the lights of it drawn long.
 const g=c.createLinearGradient(0,0,0,y0);g.addColorStop(0,'#6f8ca6');g.addColorStop(1,'#9fb1bf');c.fillStyle=g;c.fillRect(0,0,W,y0);for(let i=0;i<240;i++){c.globalAlpha=.10+.12*r();box(c,r()<.5?'#d9e2e8':'#4f6a86',W*r(),y0*r(),W*(.01+.04*r()),y0*.02)}c.globalAlpha=1;box(c,'#4a5a5e',0,y0-.003*s,W,.008*s)
}
const brick=(c:Pen,r:()=>number,x0:number,y0:number,w:number,h:number)=>{box(c,'#8e1f24',x0,y0,w,h);for(let y=y0,j=0;y<y0+h;y+=.030,j++)for(let x=x0-(j%2)*.045;x<x0+w;x+=.09){const a=max(x0,x+.003),b=min(x0+w,x+.087);if(b>a)box(c,['#a8252b','#b02a2f','#9f2329','#b8353a'][floor(r()*4)],a,y+.002,b-a,min(.026,y0+h-y-.002))}}
export const shanghaiPrints:Record<string,Cell>={
 // Pudong over the whole width, 2.9 by 1.3 m.
 city:[0,0,6,2.7,on(2.9,(c,r)=>{sky(c,r,2.9,1.305);pudong(c,r,2.9,1.305,1.52,1.55)})],
 // A tall slice of the same photograph for the wings.
 slice:[6,0,1.6,3.4,on(.66,(c,r)=>{box(c,'#f1f2f1',0,0,.66,1.4);c.save();c.beginPath();c.rect(.035,.035,.59,1.33);c.clip();sky(c,r,.66,1.4);c.translate(0,.05);pudong(c,r,.66,1.35,.23,1.5);c.restore();word(c,'SHANGHAI',.33,1.24,.085,'#ffffff',{gap:.10})})],
 // The two pillars beside the photograph.
 pillarL:[7.6,0,.4,3.4,(c)=>{const H=8.5;box(c,'#1f7fc4',0,0,1,H);box(c,'#f2f4f4',0,0,1,.35);box(c,'#f2f4f4',0,H-.35,1,.35);[...'SHANGHAI'].forEach((t,i)=>word(c,t,.5,H-1.05-i*.92,.86,'#f5f7f8',{gap:0}))}],
 // Luck in gold on red, brushed with a broad brush.
 luck:[0,2.7,2,4,on(.70,(c,r)=>{box(c,'#d0141d',0,0,.70,1.40);mist(c,r,'#8f0c14',60,()=>[.70*r(),.5*r()*r()],.05,.05);c.save();c.translate(.13,1.20);c.scale(.44/1000,-.44/1000);c.fillStyle='#eab13c';c.fill(new Path2D(luck));c.restore();for(let i=0;i<16;i++){const y=.80+.38*r();c.globalAlpha=.5;line(c,'#d0141d',.004+.004*r(),[[.12,y],[.60,y+.03]]);c.globalAlpha=1}})],
 // Under it a red plank with the name of the city in black.
 plank:[2,2.7,4,.8,on(2.6,(c,r)=>{box(c,'#d0141d',0,0,2.6,.52);chinese(c,1.3,.26,.36,'#171415',2);for(let i=0;i<14;i++){c.globalAlpha=.45;line(c,'#d0141d',.005,[[.9+.8*r(),.10+.3*r()],[1.2+.6*r(),.12+.3*r()]]);c.globalAlpha=1}line(c,'#e24b46',.004,[[1.3,0],[1.3,.52]])})],
 // The door of a lane house: brick, a frame of grey stone, two black leaves with rings, a green number.
 door:[2,3.5,2,4,on(.76,(c,r)=>{
  brick(c,r,0,0,.76,1.52);box(c,'#8d8f90',0,0,.76,.18);for(let i=0;i<5;i++)line(c,'#77797a',.004,[[i*.19,0],[i*.19,.18]])
  for(const x of [.02,.64]){box(c,'#c04247',x,.18,.10,1.0);line(c,'#7d1a1f',.006,[[x,.18],[x,1.18]]);line(c,'#d8676a',.004,[[x+.095,.18],[x+.095,1.18]]);for(const y of [.98,1.10])box(c,'#efe3c4',x+.02,y,.06,.04)}
  // The arch over it, cream inside.
  c.fillStyle='#9c2127';c.beginPath();c.ellipse(.38,1.16,.34,.24,0,0,PI);c.fill();c.fillStyle='#f0e6cb';c.beginPath();c.ellipse(.38,1.17,.25,.165,0,0,PI);c.fill();poly(c,'#9c2127',[[.335,1.17],[.425,1.17],[.45,1.40],[.31,1.40]]);for(const q of [-1,1])line(c,'#9c2127',.018,[[.38+q*.06,1.17],[.38+q*.19,1.29]])
  box(c,'#8f9192',.155,0,.45,1.17);line(c,'#6d6f70',.006,[[.155,0],[.155,1.17],[.605,1.17],[.605,0]]);box(c,'#1c1d1e',.215,.02,.33,1.08);for(let i=0;i<9;i++)line(c,'#2a2b2c',.003,[[.215+i*.04,.02],[.215+i*.04,1.10]]);line(c,'#050506',.007,[[.38,.02],[.38,1.10]])
  for(const q of [-1,1]){c.strokeStyle='#a8895a';c.lineWidth=.007;c.beginPath();c.arc(.38+q*.035,.56,.020,0,2*PI);c.stroke()}box(c,'#1c7a52',.44,1.0,.085,.045);word(c,'17',.4825,1.022,.036,'#eef2ea',{gap:0})
  box(c,'#efe5ca',0,1.42,.76,.10);mist(c,r,'#2a1214',90,()=>[.76*r(),1.5*r()*r()],.03,.06)})],
 // A dial without a name.
 dial:[4,3.5,2,2,(c,r)=>{disc(c,'#8f979c',.5,.5,.5);disc(c,'#d3d8da',.5,.5,.47);disc(c,'#f3f4f1',.5,.5,.41);for(let i=0;i<60;i++){const a=i*PI/30;line(c,'#23282e',i%5?.004:.010,[[.5+.40*sin(a),.5+.40*cos(a)],[.5+(i%5?.385:.365)*sin(a),.5+(i%5?.385:.365)*cos(a)]])}for(let i=1;i<=12;i++){const a=i*PI/6;word(c,String(i),.5+.30*sin(a),.5+.30*cos(a),.095,'#23282e',{face:'500',gap:0})}
  for(const [a,l,w] of [[(10+9/60)/12*2*PI,.20,.020],[9/60*2*PI,.30,.014]] as const)line(c,'#1d2b52',w,[[.5-.05*sin(a),.5-.05*cos(a)],[.5+l*sin(a),.5+l*cos(a)]]);line(c,'#a03028',.005,[[.5-.08*sin(3.6),.5-.08*cos(3.6)],[.5+.33*sin(3.6),.5+.33*cos(3.6)]]);disc(c,'#1d2b52',.5,.5,.018);void r}],
 // White lines on a red disc: a window of the old town, turned into a mark.
 seal:[6,3.5,2,2,(c)=>{disc(c,'#cf2b2c',.5,.5,.5);const w=.052,k='#f4f3ee';for(const p of [[[.22,.28],[.22,.62],[.40,.62],[.40,.80]],[[.30,.20],[.30,.46],[.50,.46],[.50,.90]],[[.38,.14],[.38,.34],[.62,.34],[.62,.12]],[[.60,.88],[.60,.58],[.80,.58],[.80,.28]],[[.70,.80],[.70,.44],[.90,.44]],[[.50,.24],[.72,.24],[.72,.34]],[[.12,.52],[.12,.42],[.22,.42]]] as P[][])line(c,k,w,p,'square')}],
 // The plank that sags: red, a blue field with five stars in its middle.
 stars:[2,7.5,4,.5,on(3.0,(c)=>{box(c,'#cf2b2c',0,0,3,.375);poly(c,'#2f63b0',[[1.0,.375],[1.5,.10],[2.0,.375]]);for(let i=0;i<5;i++)poly(c,'#f5f5f2',Array.from({length:10},(_,q):P=>{const a=q*PI/5,d=q%2?.016:.038;return [1.5+(i-2)*.095+d*sin(a),.285-Math.abs(i-2)*.0+d*cos(a)]}));word(c,'SHANGHAI',.56,.17,.12,'#f5f3ee',{turn:-.05});word(c,'GRAND PRIX',2.44,.17,.12,'#f5f3ee',{turn:.05})})],
 // Dark cloth with the two words that stand on everything here.
 navy:[4,5.5,2,1,on(.8,(c)=>{box(c,'#2a3040',0,0,.8,.4);word(c,'SHANGHAI',.4,.26,.10,'#e8ecf0',{gap:.10});word(c,'GRAND PRIX',.4,.13,.065,'#c3ccd6',{gap:.14})})],
 // Black fretwork on white, for the panels in ivory.
 fret:[6,5.5,1.3,2.5,on(.52,(c)=>{box(c,'#f3efe2',0,0,.52,1.0);line(c,'#c89a3a',.012,[[.02,.02],[.50,.02],[.50,.98],[.02,.98],[.02,.02]]);for(let j=0;j<3;j++){const y=.18+j*.31,x=.26,R=.125;c.strokeStyle='#1d1a18';c.lineWidth=.018;c.beginPath();c.arc(x,y,R,0,2*PI);c.stroke();for(const q of [-1,1]){line(c,'#1d1a18',.016,[[x+q*.045,y-.10],[x+q*.045,y+.10]]);line(c,'#1d1a18',.014,[[x-.10,y+q*.045],[x+.10,y+q*.045]])}line(c,'#1d1a18',.014,[[x-.115,y],[x+.115,y]])}})]
}
