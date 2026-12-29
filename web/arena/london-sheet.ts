// What is printed on the fences of the South Grounds (london-gear.ts). Colours, sizes and places are those of the real ones on the
// photos of 2017 to 2025; where a firm had its name there is that of the show, of the town or of one of our own houses.
import {lantern} from './london-signs'
import {field,page,strip,type Cell} from './real/sheet'
type C=CanvasRenderingContext2D
const wide="'Saira Variable','Barlow Condensed',Arial,sans-serif",book="Besley,Georgia,'Times New Roman',serif",navy='#23386c',deep='#1c2f5c',white='#f2f1ec',{PI,sin,cos}=Math
export const say=(c:C,s:string,x:number,y:number,size:number,o:{weight?:number,colour?:string,face?:string,gap?:number,max?:number}={})=>{c.font=`${o.weight??650} ${size}px ${o.face??wide}`;c.letterSpacing=(o.gap??0)+'px';c.textAlign='center';c.textBaseline='alphabetic';c.fillStyle=o.colour??white;c.fillText(s,x,y,o.max);c.letterSpacing='0px'}
export const roll=(i:number)=>()=>(i=(i*16807)%2147483647)/2147483647
// Scratches where poles went by, sand along the foot, and here and there the paint of a pole.
export const used=(c:C,seed:number,w:number,h:number,much=1)=>{const r=roll(seed);for(let i=0;i<20*much;i++){c.globalAlpha=.08+.22*r();c.strokeStyle=r()<.6?'#efe9da':'#10131b';c.lineWidth=.6+1.8*r();const x=w*r(),y=h*(.10+.84*r()),l=w*(.03+.20*r());c.beginPath();c.moveTo(x,y);c.lineTo(x+l,y+(r()-.5)*h*.016);c.stroke()}
 c.globalAlpha=1;const g=c.createLinearGradient(0,h,0,h*.80);g.addColorStop(0,'rgba(208,180,132,.62)');g.addColorStop(.35,'rgba(208,180,132,.20)');g.addColorStop(1,'rgba(208,180,132,0)');c.fillStyle=g;c.fillRect(0,h*.78,w,h*.22)}
export const path=(c:C,p:readonly (readonly number[])[],close=true)=>{c.beginPath();p.forEach((q,i)=>q.length>4?c.bezierCurveTo(q[0],q[1],q[2],q[3],q[4],q[5]):q.length>2?c.quadraticCurveTo(q[0],q[1],q[2],q[3]):i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));if(close)c.closePath()}
export const disc=(c:C,x:number,y:number,r:number,k:string)=>{c.fillStyle=k;c.beginPath();c.arc(x,y,r,0,7);c.fill()}
// The face of the watch: silver, long thin numerals, blue hands at five to four.
export const face=(c:C,x:number,y:number,R:number)=>{
 const g=c.createRadialGradient(x-R*.3,y-R*.35,R*.1,x,y,R);g.addColorStop(0,'#fbfaf6');g.addColorStop(1,'#dddbd2');disc(c,x,y,R,'#fff');c.fillStyle=g;c.beginPath();c.arc(x,y,R,0,7);c.fill()
 for(let i=0;i<60;i++){const a=i*PI/30,q=i%5?.95:.91;c.strokeStyle='#20242e';c.lineWidth=R*(i%5?.010:.028);c.beginPath();c.moveTo(x+R*q*sin(a),y-R*q*cos(a));c.lineTo(x+R*.985*sin(a),y-R*.985*cos(a));c.stroke()}
 for(let i=1;i<=12;i++){if(i===3)continue;const a=i*PI/6;say(c,String(i),x+R*.74*sin(a),y-R*.74*cos(a)+R*.09,R*.26,{weight:500,face:book,colour:'#20242e'})}
 c.fillStyle='#fff';c.fillRect(x+R*.62,y-R*.10,R*.22,R*.20);c.strokeStyle='#8b8d92';c.lineWidth=R*.012;c.strokeRect(x+R*.62,y-R*.10,R*.22,R*.20);say(c,'9',x+R*.73,y+R*.06,R*.17,{weight:600,colour:'#20242e'})
 say(c,'LONDON',x,y-R*.36,R*.12,{weight:600,face:book,colour:'#20242e',gap:R*.012})
 for(const [a,l,k] of [[3.92*PI/6,.46,.062],[55*PI/30,.72,.044],[2.1,.80,.012]] as const){c.strokeStyle='#22408c';c.lineWidth=R*k;c.lineCap='round';c.beginPath();c.moveTo(x-R*.13*sin(a),y+R*.13*cos(a));c.lineTo(x+R*l*sin(a),y-R*l*cos(a));c.stroke()}
 disc(c,x,y,R*.05,'#22408c')
}
// A running horse out of six strokes of a brush, for the league.
export const runner=(c:C,x:number,y:number,s:number,k:string)=>{c.save();c.translate(x,y);c.scale(s/100,s/100);c.fillStyle=k
 for(const p of [[[-46,40],[-34,2,-6,-26,30,-36],[2,-16,-20,10,-28,40]],[[-20,40],[-12,14,4,-6,30,-20],[16,0,2,18,-2,40]],[[30,-36],[36,-42],[38,-30],[48,-14,50,4],[52,14,44,18],[34,12,28,6,20,8],[24,-4,30,-10,28,-20]],[[-50,14],[-40,-14,-18,-34,8,-42],[-18,-26,-34,-6,-50,14]]]){path(c,p);c.fill()}c.restore()}
// A guardsman as he is printed on the back wall of his box, measured on photograph 0072: the bearskin comes down over his eyes and is a
// fifth of him, scarlet tunic with one row of buttons, white belt and cuffs, black trousers, the rifle at the slope.
const guard=(c:C,w:number,h:number)=>{
 const g=c.createLinearGradient(0,0,w,0);g.addColorStop(0,'#9ea3a4');g.addColorStop(.3,'#cdd0cf');g.addColorStop(.7,'#d8dad8');g.addColorStop(1,'#a9adae');c.fillStyle=g;c.fillRect(-1,-1,w+2,h+2)
 const u=h/103,X=w/2,rr=roll(9),pt=(q:readonly number[][])=>q.map(v=>v.map((n,i)=>i%2?n*u:X+n*u)),P=(...q:number[][])=>path(c,pt(q)),S=(...q:number[][])=>path(c,pt(q),false)
 // What one garment is made of: its shape, light from the left on it, and folds that stay inside the shape.
 const cloth=(shape:number[][],dark:string,mid:string,light:string,x0:number,x1:number,folds:readonly (readonly [number,number,number,number,number,number,number,string])[])=>{c.save();P(...shape);const k=c.createLinearGradient(X+x0*u,0,X+x1*u,0);k.addColorStop(0,mid);k.addColorStop(.28,light);k.addColorStop(.62,mid);k.addColorStop(1,dark);c.fillStyle=k;c.fill();c.clip();c.lineCap='round'
  for(const [ax,ay,bx,by,cx,cy,wide,ink] of folds)for(const [m,al] of [[1,.10],[.62,.14],[.28,.22]] as const){c.globalAlpha=al*2;c.strokeStyle=ink;c.lineWidth=wide*m*u;S([ax,ay],[bx,by,cx,cy]);c.stroke()}
  c.globalAlpha=1;c.restore()}
 const D='#4e0913',L='#ee5a68',K='#000000',G='#4a4d58'
 c.save();c.translate(0,2.2*u);c.fillStyle='rgba(30,33,40,.12)';for(let i=0;i<7;i++){c.beginPath();c.ellipse(X+(3+i)*u,97*u,(7+i*1.1)*u,(.8+i*.3)*u,0,0,7);c.fill()}
 // Trousers with a thin red seam, a crease down the front, boots.
 for(const e of [-1,1]){cloth([[e*.2,58],[e*7.6,58],[e*7.9,64,e*7.0,80],[e*6.6,94],[e*1.7,94],[e*1.5,80,e*.4,65]],'#07080b','#14161c','#2a2d36',e<0?-8:.5,e<0?-.5:8,[[e*4.3,60,e*4.6,76,e*4.2,94,.5,G],[e*1.4,62,e*4,64,e*7,61,1.4,K],[e*2,84,e*4,86.5,e*6.6,84.5,1.2,K],[e*2,89.5,e*4.4,92,e*6.6,89,1.1,G]])
  c.strokeStyle='#8e1a26';c.lineWidth=.45*u;S([e*7.55,60],[e*7.5,72,e*6.5,93]);c.stroke();cloth([[e*1.5,93.2],[e*6.9,93.2],[e*8.2,95.4,e*7.8,97],[e*1.3,97],[e*1.0,95,e*1.5,93.2]],'#020203','#0b0b0d','#33353c',e<0?-8:1,e<0?-1:8,[[e*2.4,94.6,e*4.6,94,e*6.8,95,.6,'#8c909a']])}
 // Both arms hang; the left one bends to hold the rifle.
 cloth([[-9.2,25.5],[-11.6,28,-11.9,33],[-12.6,44,-12.1,52.6],[-8.7,52.8],[-8.3,42,-7.2,32]],'#7d0f1d','#b51c2d','#d93345',-12.6,-7.4,[[-11.8,36,-9.6,37.6,-7.8,35.4,1.3,D],[-12.2,41,-10.2,43,-8.4,41.4,1.5,D],[-12.2,42.6,-10.4,44.6,-8.6,43.2,.8,L],[-12.0,47.4,-10.4,48.8,-8.8,47.6,1.0,D],[-10.8,29,-11.2,38,-10.9,50,1.4,L]])
 cloth([[9.2,25.5],[11.6,28,12.1,34],[13.0,42,12.2,51],[8.9,52.4],[7.4,44,7.6,32]],'#6d0c18','#a81827','#c62a3b',7.6,13,[[8,35,10.2,37.4,12.2,35.4,1.4,D],[7.8,40,10.6,43.4,12.8,42,1.6,D],[8,42,10.6,45.2,12.6,44,.8,L],[8.4,47,10.4,49,12.4,47.6,1.1,D]])
 for(const [e,y] of [[-1,53],[1,51.8]] as const){cloth([[e*8.7,y],[e*12.2,y-.2],[e*12.0,y+6],[e*9.0,y+6.2]],'#a9a8a2','#d8d6ce','#f4f2ea',e<0?-12.4:8.6,e<0?-8.6:12.4,[[e*9,y+2,e*10.6,y+2.6,e*12,y+1.8,.5,'#77777a']]);cloth([[e*9.0,y+6],[e*11.8,y+5.8],[e*12.2,y+8.6,e*10.6,y+10],[e*8.6,y+9.4,e*9.0,y+6]],'#8f8d88','#c9c5bc','#efece4',e<0?-12:8.6,e<0?-8.6:12,[[e*10.2,y+7,e*10.4,y+8.6,e*10.0,y+9.6,.35,'#5d5a58']])}
 // The tunic: narrow at the belt, a skirt under it that flares.
 cloth([[-3.4,24],[-7,24.6,-9.6,26.2],[-9.6,33,-8.0,38],[-6.9,43.6],[-7.6,52,-8.9,61.4],[0,62.6,8.9,61.2],[7.6,52,6.9,43.6],[8.0,38],[9.6,33,9.6,26.2],[7,24.6,3.4,24]],'#7d0f1d','#bb1f31','#df3a4c',-9.6,9.6,
  [[-8.4,27.5,-6,33,-7.2,41,1.6,D],[8.4,27.5,5.6,33,6.8,41,2.0,D],[-6.6,40.6,-3.4,41.8,-.8,40.2,1.1,D],[6.4,40,3.4,41.6,.8,40.4,1.2,D],[-5.6,28.6,-3.6,33,-4.4,38,2.4,L],[-4.6,48,-5.2,54,-6.4,61.4,1.3,D],[-2.2,48,-2.6,55,-3.2,62,.8,L],[3.6,48,4.2,54,5.2,61.4,1.5,D],[6.6,50,7.4,56,8.2,61,1.4,D],[-8.4,58,-8.6,60,-8.7,61.4,.8,L]])
 c.strokeStyle='rgba(60,6,14,.55)';c.lineWidth=.35*u;S([.8,25],[.8,61.8]);c.stroke();c.strokeStyle='#e9e0d2';c.lineWidth=.38*u;S([.15,25],[.15,43]);c.stroke();S([.15,47],[.15,61.8]);c.stroke();for(let i=0;i<8;i++){const y=26.4+i*2.2;disc(c,X-.1*u,y*u,.66*u,'#8a6420');disc(c,X-.25*u,(y-.14)*u,.46*u,'#f0d684')}
 cloth([[-7.1,43.4],[0,44.4,7.1,43.4],[7.3,46.6],[0,47.7,-7.3,46.6]],'#aaa9a4','#dedcd4','#fbfaf4',-7.2,7.2,[[-7,46.4,0,47.5,7,46.4,.5,'#6d6d70']]);cloth([[-1.5,43.6],[1.7,43.6],[1.7,47.4],[-1.5,47.4]],'#7b5a1c','#c49b3f','#f4dd92',-1.6,1.8,[[-.8,45.5,.1,44.6,1.0,45.5,.4,'#6b4a12']])
 // Shoulder straps, the blue collar with its white edge.
 for(const e of [-1,1]){c.fillStyle='#1a2145';P([e*4.2,24.2],[e*9.3,26.1],[e*9.5,27.4],[e*4.4,25.7]);c.fill();c.strokeStyle='#e9e5da';c.lineWidth=.3*u;S([e*4.2,24.2],[e*9.3,26.1],[e*9.5,27.4],[e*4.4,25.7]);c.stroke()}
 cloth([[-3.6,21.6],[0,23.6,3.6,21.6],[4.0,24.4],[0,26.4,-4.0,24.4]],'#0b0f22','#161d3e','#2b3564',-4,4,[]);c.strokeStyle='#ece8de';c.lineWidth=.35*u;S([-3.6,21.7],[0,23.7,3.6,21.7]);c.stroke();S([0,23.4],[0,26]);c.stroke()
 // Of the face one sees the nose, the mouth and the chin; the rest is in the shade of the fur. The chain of the strap lies under the lip.
 cloth([[-4.0,15],[4.0,15],[4.1,19,3.0,21.6],[1.6,23.4,0,23.5],[-1.6,23.4,-3.0,21.6],[-4.1,19,-4.0,15]],'#7d5140','#c08f78','#e2b59d',-4.1,4.1,[[-3.8,17,0,18.2,3.8,17,2.6,'#3a221b'],[.9,17.4,1.1,19,.9,19.7,.9,'#7a4a3a'],[-2.6,22.4,0,24,2.6,22.4,1.0,'#7a4a3a'],[-2.4,19.4,-2.8,20.4,-2.2,21.4,1.0,'#f1cbb6']])
 c.fillStyle='#8b5548';P([-.85,19.55],[0,20.0,.95,19.55],[.5,19.95,0,20.0]);c.fill();c.strokeStyle='#6d3a33';c.lineWidth=.32*u;S([-1.35,20.95],[0,21.2,1.4,20.95]);c.stroke();c.strokeStyle='#c4a052';c.lineWidth=.42*u;S([-3.7,17.6],[-2.6,21.6,0,21.95],[2.6,21.6,3.7,17.6]);c.stroke()
 // The fur: every hair its own stroke, longer and greyer where the light comes from.
 c.fillStyle='#0a0a0c';P([-5.6,16.8],[-7.3,9,-6.2,3.6],[-4.4,-.6,0,-.7],[4.4,-.6,6.2,3.6],[7.3,9,5.6,16.8],[3,18.4,0,18.3],[-3,18.4,-5.6,16.8]);c.fill();c.lineCap='round'
 for(let i=0;i<900;i++){const a=rr()*2*PI,q=Math.sqrt(rr()),x=q*6.3*cos(a),y=8.4+q*9.0*sin(a),v=Math.max(0,.55-.55*(x+3.2)/7)*(1-.5*(y/18));c.strokeStyle=rr()<.35+.5*v?`rgba(${70+Math.round(70*v)},${70+Math.round(70*v)},${80+Math.round(74*v)},.5)`:'rgba(4,4,6,.8)';c.lineWidth=(.10+.14*rr())*u;const l=1.1+1.5*rr(),d=.22*x/6+(rr()-.5)*.5;S([x,y],[x+l*d*.5,y+l*.6,x+l*d,y+l]);c.stroke()}
 // The rifle on his left shoulder, short and black, the hand under its butt.
 c.fillStyle='#0e0f11';P([7.0,22.4],[7.7,22.4],[8.0,29],[9.0,31],[9.2,38],[10.0,40],[9.8,47],[9.2,49],[9.8,57.6],[7.2,58.4],[6.7,49],[6.1,46],[6.5,39],[5.9,36],[6.5,30],[7.0,28]);c.fill();c.strokeStyle='rgba(120,126,136,.6)';c.lineWidth=.3*u;S([7.2,24],[7.2,34],[6.9,46],[7.6,57]);c.stroke();c.strokeStyle='#2c2e33';c.lineWidth=.8*u;S([8.4,33],[8.6,45]);c.stroke()
 cloth([[7.0,57.6],[10.4,57.0],[11.4,59.4,10.0,61.2],[7.4,61.6],[6.4,59.6,7.0,57.6]],'#8f8d88','#cbc7be','#f0ede5',6.6,11,[[7.2,58.8,8.8,58.8,10.6,58.4,.35,'#5d5a58'],[7.2,60.1,8.8,60.2,10.4,59.8,.35,'#5d5a58']]);c.restore()
}
// The front of a black cab, seen from the kerb.
const cab=(c:C,w:number,h:number)=>{
 field(c,w,h,'#15171b');const P=(...q:number[][])=>path(c,q.map(v=>v.map((n,i)=>i%2?n*h/100:n*w/100)))
 const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#2c3037');g.addColorStop(.5,'#16181c');g.addColorStop(1,'#0c0d10');c.fillStyle=g;c.fillRect(0,0,w,h)
 c.fillStyle='#c98a22';P([36,2],[64,2],[63,9],[37,9]);c.fill();say(c,'TAXI',w*.5,h*.083,h*.066,{weight:800,colour:'#1b1408'})
 const s=c.createLinearGradient(0,h*.12,w,h*.36);s.addColorStop(0,'#8fa0ac');s.addColorStop(.45,'#dfe6ea');s.addColorStop(1,'#77858f');c.fillStyle=s;P([24,13],[76,13],[82,36],[18,36]);c.fill();c.strokeStyle='#0a0b0d';c.lineWidth=w*.012;P([40,36],[56,24]);c.stroke();P([62,36],[78,25]);c.stroke()
 c.fillStyle='#22262c';P([22,38],[78,38],[70,62],[30,62]);c.fill();c.strokeStyle='rgba(220,228,236,.55)';c.lineWidth=w*.008;P([30,40],[36,64]);c.stroke();P([70,40],[64,64]);c.stroke()
 c.fillStyle='#c9ced3';P([36,46],[64,46],[62,80],[38,80]);c.fill();c.strokeStyle='#23262b';c.lineWidth=w*.012;for(let i=0;i<9;i++){const x=39+i*2.8;P([x,49],[x,78]);c.stroke()}
 for(const e of [18,82]){disc(c,w*e/100,h*.60,w*.095,'#0c0d10');disc(c,w*e/100,h*.60,w*.078,'#cfd6db');disc(c,w*(e-1)/100,h*.59,w*.055,'#f4f7f8');disc(c,w*(e<50?e+11:e-11)/100,h*.66,w*.030,'#d98a2a')}
 c.fillStyle='#c4cad0';P([4,82],[96,82],[95,90],[5,90]);c.fill();c.fillStyle='#e9c638';c.fillRect(w*.37,h*.83,w*.26,h*.065);say(c,'SW3 4SR',w*.5,h*.882,h*.052,{weight:800,colour:'#16130a'})
 c.fillStyle='#08090b';c.fillRect(w*.08,h*.91,w*.16,h*.09);c.fillRect(w*.76,h*.91,w*.16,h*.09)
}
// A rose sawn out of board: a red one, a pale one under it, leaves between them. White lines are the bare board.
const rose=(c:C,w:number,h:number)=>{
 field(c,w,h,'#f3f1ea');const bloom=(x:number,y:number,R:number,k:string,d:string)=>{c.save();c.translate(x,y);disc(c,0,0,R,k);c.strokeStyle='#f3f1ea';c.lineCap='round';c.lineWidth=R*.075
   for(const [a,r0,r1,t] of [[-.4,.92,.80,2.2],[1.3,.88,.74,2.0],[2.9,.90,.72,2.1],[4.4,.86,.70,1.7],[.2,.66,.54,2.3],[2.2,.64,.50,2.2],[4.0,.62,.48,2.0],[1.0,.42,.30,2.4],[3.4,.40,.26,2.6]] as const){c.beginPath();for(let i=0;i<=10;i++){const q=i/10,b=a+t*q,r=R*(r0+(r1-r0)*q+.05*sin(q*PI));c.lineTo(r*cos(b),r*sin(b))}c.stroke()}
   c.fillStyle=d;c.beginPath();c.arc(0,0,R*.15,0,7);c.fill();c.restore()}
 const leaf=(x:number,y:number,a:number,l:number)=>{c.save();c.translate(x,y);c.rotate(a);c.fillStyle='#1f9a63';path(c,[[0,0],[l*.25,-l*.34,l*.8,-l*.24,l,0],[l*.8,l*.24,l*.25,l*.34,0,0]]);c.fill();c.strokeStyle='#f3f1ea';c.lineWidth=l*.045;path(c,[[l*.1,0],[l*.9,0]],false);c.stroke();c.restore()}
 c.strokeStyle='#1f9a63';c.lineWidth=w*.05;path(c,[[w*.30,h*.40],[w*.10,h*.62,w*.22,h*.97]],false);c.stroke();leaf(w*.20,h*.52,.5,w*.36);leaf(w*.16,h*.66,2.3,w*.18);leaf(w*.22,h*.88,-.5,w*.34);leaf(w*.80,h*.50,.9,w*.24);leaf(w*.20,h*.94,-1.2,w*.24)
 bloom(w*.55,h*.245,w*.42,'#cd3f45','#8c1d26');bloom(w*.62,h*.70,w*.31,'#dba0b2','#b56c85');used(c,71,w,h,.6)
}
// Roofs of the town in three flat tones under a sky from teal to orange, as on the boxes of 2018.
const sky=(c:C,w:number,h:number)=>{
 const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#0f4c55');g.addColorStop(.35,'#2a8f86');g.addColorStop(.58,'#e2a23c');g.addColorStop(.75,'#d2562c');g.addColorStop(1,'#7c1f2b');c.fillStyle=g;c.fillRect(0,0,w,h)
 const r=roll(77),line=(y0:number,k:string,n:number,q:number)=>{c.fillStyle=k;let x=-w*.1;while(x<w){const a=w*(.06+.14*r()),b=h*q*(.3+.7*r());c.fillRect(x,y0-b,a,h);if(r()<.3){c.beginPath();c.moveTo(x,y0-b);c.lineTo(x+a/2,y0-b-a*.8);c.lineTo(x+a,y0-b);c.fill()}x+=a*(.9+.2*r());n--}}
 c.save();for(let i=0;i<8;i++){c.globalAlpha=.10;c.fillStyle='#fff3c8';path(c,[[w*(r()),0],[w*r(),0],[w*r(),h],[w*r(),h]]);c.fill()}c.restore()
 line(h*.72,'rgba(20,60,72,.75)',9,.16);c.fillStyle='rgba(16,40,56,.9)';path(c,[[w*.62,h*.80],[w*.63,h*.34],[w*.69,h*.30],[w*.70,h*.24],[w*.71,h*.30],[w*.77,h*.34],[w*.78,h*.80]]);c.fill();line(h*.88,'#0d2b3c',7,.14);c.fillStyle='#0a1b28';c.fillRect(0,h*.90,w,h*.1);used(c,79,w,h,.8)
}
// The tower as it is photographed and printed on board: weathered limestone, two buttresses at the corners, three bays of paired
// lights between them, a frieze of quatrefoils under every storey, soot below each ledge.
const stone_=(c:C,w:number,h:number,seed:number)=>{
 field(c,w,h,'#b6a88a');const r=roll(seed);for(let y=0;y<h;y+=7)for(let x=-(y/7%2)*8;x<w;x+=16){c.globalAlpha=.05+.13*r();c.fillStyle=r()<.5?'#6f6148':'#dccfb0';c.fillRect(x,y,15,6)}c.globalAlpha=1
}
const light=(c:C,x:number,y:number,b:number,H:number)=>{const g=c.createLinearGradient(x,0,x+b,0);g.addColorStop(0,'#2d261b');g.addColorStop(.5,'#5a4d37');g.addColorStop(1,'#8d7d5f');c.fillStyle=g;path(c,[[x,y+H],[x,y+b*.8],[x+b*.06,y+b*.25,x+b/2,y],[x+b*.94,y+b*.25,x+b,y+b*.8],[x+b,y+H]]);c.fill();c.strokeStyle='#ddd1b2';c.lineWidth=b*.10;c.beginPath();c.moveTo(x+b,y+H);c.lineTo(x+b,y+b*.8);c.quadraticCurveTo(x+b*.94,y+b*.25,x+b/2,y);c.stroke()}
const four=(c:C,x:number,y:number,q:number,k:string)=>{for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]])disc(c,x+a*q*.45,y+b*q*.45,q*.46,k)}
const grime=(c:C,w:number,h:number,seed:number,n:number)=>{const r=roll(seed);for(let i=0;i<n;i++){const x=w*r(),y=h*r(),l=h*(.04+.12*r()),g=c.createLinearGradient(0,y,0,y+l);g.addColorStop(0,'rgba(38,32,22,.24)');g.addColorStop(1,'rgba(38,32,22,0)');c.fillStyle=g;c.fillRect(x,y,2+w*.03*r(),l)}}
const shaft=(c:C,w:number,h:number)=>{
 stone_(c,w,h,21);const S=5,top=h*.012,foot=h*.93,H=(foot-top)/S,e=w*.105,W=(w-2*e)/3
 for(let i=0;i<S;i++){const y=top+i*H;for(let j=0;j<3;j++){const x=e+j*W;for(let q=0;q<2;q++)light(c,x+W*(.13+.40*q),y+H*.07,W*.33,H*.60);c.fillStyle='#cfc2a2';c.fillRect(x+W*.10,y+H*.42,W*.80,H*.035)
   c.fillStyle='rgba(60,50,34,.55)';c.fillRect(x+W*.10,y+H*.70,W*.80,H*.19);for(let q=0;q<4;q++)four(c,x+W*(.20+.20*q),y+H*.795,W*.075,'#cabd9d')
   const g=c.createLinearGradient(x-W*.06,0,x+W*.09,0);g.addColorStop(0,'#8c7d60');g.addColorStop(.45,'#e2d7ba');g.addColorStop(1,'#5f523a');c.fillStyle=g;c.fillRect(x-W*.06,y,W*.14,H)}
  c.fillStyle='#ccbf9f';c.fillRect(0,y+H*.925,w,H*.032);c.fillStyle='rgba(34,28,18,.5)';c.fillRect(0,y+H*.957,w,H*.026)}
 for(const x of [0,w-e])for(let q=0;q<3;q++){const u=x+e*q/3,g=c.createLinearGradient(u,0,u+e/3,0);g.addColorStop(0,'#7c6e52');g.addColorStop(.4,'#e0d5b8');g.addColorStop(1,'#665940');c.fillStyle=g;c.fillRect(u,0,e/3+1,foot)}
 for(let i=0;i<S;i++)for(const x of [0,w-e]){c.fillStyle='#cfc3a4';c.fillRect(x-2,top+i*H+H*.90,e+4,H*.055);c.fillStyle='rgba(34,28,18,.5)';c.fillRect(x,top+i*H+H*.955,e,H*.03)}
 c.fillStyle='#a5977a';c.fillRect(0,foot,w,h-foot);c.fillStyle='#d8ccae';c.fillRect(0,foot,w,h*.010);grime(c,w,h,23,60)
}
// The dial: opal glass in a net of iron, a black ring for the hours, gilt in the corners.
const dial=(c:C,w:number,h:number)=>{
 stone_(c,w,h,27);const x=w/2,R=w*.405;c.fillStyle='#4a4030';c.fillRect(w*.045,w*.045,w*.91,w*.91);c.strokeStyle='#d0a640';c.lineWidth=w*.010;c.strokeRect(w*.062,w*.062,w*.876,w*.876);c.strokeRect(w*.085,w*.085,w*.83,w*.83)
 for(const [a,b] of [[.135,.135],[.865,.135],[.135,.865],[.865,.865]]){four(c,w*a,w*b,w*.036,'#caa03a');disc(c,w*a,w*b,w*.012,'#4a4030');for(const t of [-1,1]){disc(c,w*(a+(a<.5?.085:-.085)*(t<0?1:0)),w*(b+(b<.5?.085:-.085)*(t>0?1:0)),w*.014,'#b88e30')}}
 disc(c,x,x,R*1.085,'#c39a35');disc(c,x,x,R*1.05,'#2a251c');disc(c,x,x,R*1.015,'#cda545');const g=c.createRadialGradient(x,x,R*.1,x,x,R);g.addColorStop(0,'#efece0');g.addColorStop(1,'#ddd8c6');disc(c,x,x,R*.995,'#fff');c.fillStyle=g;c.beginPath();c.arc(x,x,R*.995,0,7);c.fill()
 c.strokeStyle='rgba(38,40,46,.55)';c.lineWidth=R*.007;for(let i=0;i<60;i++){const a=i*PI/30;c.beginPath();c.moveTo(x+R*(i%5?.30:.10)*sin(a),x-R*(i%5?.30:.10)*cos(a));c.lineTo(x+R*.60*sin(a),x-R*.60*cos(a));c.stroke()}
 c.strokeStyle='#23262d';for(const [q,l] of [[.985,.022],[.90,.012],[.62,.018],[.30,.012],[.10,.03]] as const){c.lineWidth=R*l;c.beginPath();c.arc(x,x,R*q,0,7);c.stroke()}for(let i=0;i<60;i++){const a=i*PI/30;c.lineWidth=R*(i%5?.012:.03);c.beginPath();c.moveTo(x+R*.90*sin(a),x-R*.90*cos(a));c.lineTo(x+R*.985*sin(a),x-R*.985*cos(a));c.stroke()}
 const N=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'];for(let i=0;i<12;i++){c.save();c.translate(x,x);c.rotate(i*PI/6);say(c,N[i],0,-R*.665,R*.235,{weight:700,face:book,colour:'#1d2027',max:R*.34});c.restore()}
 c.lineCap='round';for(const [a,l,k] of [[1.62*PI/6,.50,.085],[37*PI/30,.86,.048]] as const){c.strokeStyle='#161a26';c.lineWidth=R*k;c.beginPath();c.moveTo(x-R*.16*sin(a),x+R*.16*cos(a));c.lineTo(x+R*l*sin(a),x-R*l*cos(a));c.stroke()}disc(c,x,x,R*.06,'#161a26');grime(c,w,h,29,16)
}
// Cast iron tiles, blue-grey, with the little gilded windows in rows.
const tiles=(c:C,w:number,h:number)=>{
 field(c,w,h,'#5b5f61');const r=roll(41);for(let y=0;y<h;y+=9)for(let x=-(y/9%2)*7;x<w;x+=14){c.globalAlpha=.12+.25*r();c.fillStyle=r()<.55?'#3c4144':'#85898a';c.fillRect(x,y,13,7.5)}c.globalAlpha=1
 for(const [y,n] of [[.10,5],[.42,6],[.72,7]] as const)for(let i=0;i<n;i++){const X=w*(i+.5)/n,Y=h*y,b=w*.034,H=h*.21;c.fillStyle='#a08d5c';path(c,[[X-b,Y+H],[X-b,Y+H*.35],[X,Y],[X+b,Y+H*.35],[X+b,Y+H]]);c.fill();c.fillStyle='#20262d';path(c,[[X-b*.55,Y+H*.94],[X-b*.55,Y+H*.45],[X,Y+H*.22],[X+b*.55,Y+H*.45],[X+b*.55,Y+H*.94]]);c.fill();c.fillStyle='rgba(16,20,26,.45)';c.fillRect(X+b,Y+H*.3,b*.5,H*.7)}
 c.fillStyle='#93835a';c.fillRect(0,0,w,h*.03);c.fillRect(0,h*.965,w,h*.035)
}
// The open storey under the roof, dark between its little columns.
const louvre=(c:C,w:number,h:number)=>{stone_(c,w,h,45);for(let i=0;i<9;i++)light(c,w*(.03+i*.106),h*.16,w*.085,h*.66);c.fillStyle='#ddd1b3';c.fillRect(0,0,w,h*.09);c.fillRect(0,h*.86,w,h*.14)}
// Marbled by hand: orange, yellow, turquoise and violet that ran into each other.
const marble=(c:C,w:number,h:number)=>{
 field(c,w,h,'#e98a2b');const r=roll(5),dyes=['#e2701f','#f2b23c','#d9482a','#3fa7a3','#7a5fb0','#f3d9a2','#c23a55','#e98a2b','#f0a040'];for(let i=0;i<70;i++){const y=h*r(),a=h*(.03+.10*r()),b=6.3*r();c.strokeStyle=dyes[(r()*dyes.length)|0];c.lineWidth=h*(.012+.05*r());c.globalAlpha=.75;c.beginPath();for(let k=0;k<=16;k++){const t=k/16;c.lineTo(w*t,y+a*sin(t*5+b)+a*.5*sin(t*11+b*2))}c.stroke()}c.globalAlpha=1
}
const shield=(c:C,w:number,h:number)=>{
 field(c,w,h,'#f1efe9');const P=(q:number)=>path(c,[[w*(.5-.44*q),h*(.5-.46*q)],[w*.5,h*(.5-.40*q),w*(.5+.44*q),h*(.5-.46*q)],[w*(.5+.46*q),h*(.5+.20*q),w*.5,h*(.5+.48*q)],[w*(.5-.46*q),h*(.5+.20*q),w*(.5-.44*q),h*(.5-.46*q)]])
 const g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,'#7a5524');g.addColorStop(.35,'#d9ad58');g.addColorStop(.6,'#8a622b');g.addColorStop(1,'#c79a48');c.fillStyle=g;P(1);c.fill();c.fillStyle='#241b13';P(.84);c.fill();c.strokeStyle='#d3a650';c.lineWidth=w*.03;P(.74);c.stroke();lantern(c,w*.5,h*.74,h*.48,'#dcb262')
}
const sign=(c:C,w:number,h:number)=>{field(c,w,h,'#f3f1ec');c.fillStyle='#7c1a26';path(c,[[w*.06,h*.24],[w*.24,h*.22],[w*.5,h*.02,w*.76,h*.22],[w*.94,h*.24],[w*.94,h*.88],[w*.06,h*.88]]);c.fill();c.strokeStyle='#f0e6d8';c.lineWidth=h*.02;path(c,[[w*.09,h*.28],[w*.25,h*.265],[w*.5,h*.08,w*.75,h*.265],[w*.91,h*.28],[w*.91,h*.84],[w*.09,h*.84]]);c.stroke();say(c,'GARROD',w*.5,h*.56,h*.25,{face:book,weight:600,max:w*.76});say(c,'& SONS  FARRIERS',w*.5,h*.75,h*.13,{face:book,weight:500,max:w*.74})}
export const londonSheet:Record<string,Cell>={
 // Navy with a white ring, the lantern of the hospital in it; the town along the top.
 ring:page(0,0,1.5,2.4,960,(c,w,h)=>{field(c,w,h,navy);const g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,'rgba(130,155,210,.18)');g.addColorStop(.5,'rgba(130,155,210,0)');g.addColorStop(1,'rgba(4,8,20,.24)');c.fillStyle=g;c.fillRect(0,0,w,h);say(c,'LONDON',w/2,h*.115,h*.078,{weight:600,face:book,gap:4,max:w*.8});c.strokeStyle=white;c.lineWidth=w*.045;c.beginPath();c.arc(w/2,h*.46,w*.42,0,7);c.stroke();lantern(c,w/2,h*.58,h*.24,white);used(c,11,w,h)}),
 hex:page(1.55,0,1.3,2.4,960,(c,w,h)=>{field(c,w,h,white);c.fillStyle=navy;path(c,[[0,0],[w,0],[w,h*.25],[w/2,h*.385],[0,h*.25]]);c.fill();path(c,[[w/2,h*.50],[w,h*.62],[w,h],[0,h],[0,h*.62]]);c.fill();runner(c,w/2,h*.17,h*.20,white);say(c,'CHELSEA',w/2,h*.70,h*.052,{weight:600,face:book,max:w*.8});say(c,'SUMMER INTERNATIONAL',w/2,h*.742,h*.030,{weight:500,max:w*.84});say(c,'HORSE SHOW',w/2,h*.785,h*.026,{weight:400,gap:2});used(c,13,w,h)}),
 league:page(2.9,0,1.3,2.4,960,(c,w,h)=>{field(c,w,h,'#f5f3ee');say(c,'LONDON',w/2,h*.10,h*.050,{weight:500,colour:'#c0202f',gap:3});say(c,'LEAGUE',w/2,h*.150,h*.034,{weight:500,colour:'#c0202f',gap:3});c.fillStyle='#c0202f';path(c,[[0,h*.44],[w/2,h*.36],[w,h*.44],[w,h],[0,h]]);c.fill();c.fillStyle='#f5f3ee';path(c,[[w*.035,h*.452],[w/2,h*.378],[w*.965,h*.452],[w*.965,h*.985],[w*.035,h*.985]]);c.fill();runner(c,w*.52,h*.70,h*.36,'#c0202f');used(c,17,w,h)}),
 slab:page(4.25,0,1.0,2.4,960,(c,w,h)=>{field(c,w,h,'#c9dfe8');const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba(255,255,255,.35)');g.addColorStop(1,'rgba(120,160,180,.18)');c.fillStyle=g;c.fillRect(0,0,w,h);say(c,'SWAN WALK',w/2,h*.46,h*.040,{weight:500,face:book,colour:'#3c5a72',gap:3,max:w*.86});used(c,19,w,h)}),
 guard:page(5.3,0,1.1,2.4,960,guard),
 sky:page(6.45,0,1.35,2.4,960,sky),
 rose:page(0,2.45,1.6,2.6,960,rose),
 shaft:page(1.65,2.45,1.1,2.6,1040,shaft),
 cab:page(2.8,2.45,1.3,1.2,560,cab),
 clock:page(4.15,2.45,1.2,1.2,640,dial),
 watch:page(5.4,2.45,1.2,1.2,640,(c,w,h)=>{field(c,w,h,'#9a9da3');face(c,w/2,h/2,w*.492)}),
 marble:page(6.65,2.45,1.2,1.2,560,marble),
 shield:page(2.8,3.7,1.1,1.3,560,shield),
 // The navy disc behind the watch, and the one that has only the word on it.
 disc:page(3.95,3.7,1.3,1.3,640,(c,w,h)=>{field(c,w,h,'#1d2024');const x=w/2;disc(c,x,x,w*.49,'#26292e');say(c,'LONDON',x,h*.50,h*.115,{weight:600,face:book,gap:2,max:w*.78});lantern(c,x,h*.82,h*.24,white);const r=roll(31);c.strokeStyle='rgba(240,236,224,.35)';for(let i=0;i<14;i++){c.lineWidth=.6+r();const a=w*r(),b=h*r();c.beginPath();c.moveTo(a,b);c.lineTo(a+w*.14*r(),b+3);c.stroke()}}),
 head:page(5.3,3.7,1.2,1.3,560,(c,w,h)=>{field(c,w,h,navy);say(c,'CHELSEA',w/2,h*.80,h*.09,{weight:600,face:book,max:w*.6});say(c,'2026',w/2,h*.91,h*.07,{weight:500});runner(c,w*.5,h*.45,h*.42,white)}),
 cap:page(6.55,3.7,1.3,.4,220,(c,w,h)=>{field(c,w,h,deep);c.fillStyle='#d9dde4';for(const s of [-1,1])for(let i=0;i<3;i++)c.fillRect(w/2+s*(w*.07+i*w*.02)-(s<0?w*(.28-i*.05):0),h*(.38+i*.13),w*(.28-i*.05),h*.06);lantern(c,w/2,h*.80,h*.62,'#d9dde4')}),
 sign:page(6.55,4.15,1.3,.80,440,sign),
 arch:page(0,5.1,3.2,1.1,420,(c,w,h)=>{field(c,w,h,'#7c1a26');c.strokeStyle='#efe5d6';c.lineWidth=h*.022;path(c,[[w*.02,h*.96],[w*.02,h*.52],[w*.30,h*.48],[w*.5,h*.0,w*.70,h*.48],[w*.98,h*.52],[w*.98,h*.96]]);c.stroke();say(c,'GARROD & SONS',w/2,h*.74,h*.24,{face:book,weight:600,max:w*.86});say(c,'FARRIERS SINCE 1911',w/2,h*.90,h*.10,{weight:500,gap:5});lantern(c,w/2,h*.46,h*.26,'#efe5d6');used(c,37,w,h,.7)}),
 hedge:page(3.25,5.1,3.3,.5,200,(c,w,h)=>{field(c,w,h,'#1f3a1c');const r=roll(3);for(let i=0;i<900;i++){c.fillStyle=['#2f5a26','#3f7230','#274a20','#58853c','#1a3016'][(r()*5)|0];c.beginPath();c.ellipse(w*r(),h*r(),5+4*r(),3+2*r(),6*r(),0,7);c.fill()}say(c,'TITE STREET',w/2,h*.74,h*.62,{face:book,weight:600,colour:'#f6f4ec',max:w*.8})}),
 tel:page(3.25,5.65,1.6,.3,150,(c,w,h)=>{field(c,w,h,'#f0ede2');say(c,'TELEPHONE',w/2,h*.76,h*.70,{face:book,weight:600,colour:'#22201e',gap:4,max:w*.88})}),
 start:page(6.6,5.1,.5,1.1,440,(c,w,h)=>{field(c,w,h,navy);say(c,'START',w/2,h*.14,h*.11,{weight:700,max:w*.80});lantern(c,w/2,h*.78,h*.46,white)}),
 finish:page(7.15,5.1,.5,1.1,440,(c,w,h)=>{field(c,w,h,navy);say(c,'FINISH',w/2,h*.14,h*.11,{weight:700,max:w*.80});lantern(c,w/2,h*.78,h*.46,white)}),
 tiles:page(4.9,5.65,1.05,.55,230,tiles),
 louvre:page(6.0,5.65,.55,.17,80,louvre),
 strip:strip(7.9,0)
}
