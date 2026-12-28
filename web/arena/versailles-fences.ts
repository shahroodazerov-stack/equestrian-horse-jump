// The fences of the summer of 2024 at Versailles, each a small piece of France in painted wood: the rose window, the iron
// lattice, cabins from a beach in Normandy, columns for bills with green domes, a field of lavender, the arch at the end
// of the avenue, a balloon over the palace, the arm with the torch, a pillar from the gallery of mirrors, macarons on
// their stands, a bed of the parterre in green and yellow, the club and the diamond from the king's card table.
// Drawn by hand after the photographs; the signs of the Games are left out.
import {M,painted,type Craft,type Mat,type P2,type P3} from './fences-craft'
import {arc,cos,feet,max,min,PI,rect,round,sin,tube,type Job} from './fences-parts'

type Pen=CanvasRenderingContext2D
export type Cell=[number,number,number,number,(c:Pen,r:()=>number,w:number,h:number)=>void]
export type Pic=(name:string,part?:readonly [number,number,number,number])=>readonly [number,number,number,number]
export const coat=(c:number,wear=.12)=>painted(c,{wear}),art=(a:readonly [number,number,number,number],rough=.45)=>M('paint',0xffffff,{art:a as [number,number,number,number],rough,wear:.06})
export const turned=(k:Craft)=>k.m.determinant()<0
// A picture on the front and on the back, never in a mirror.
export const both=(k:Craft,m:Mat,x:number,y:number,z:number,w:number,h:number)=>{for(const q of [z,-z])k.in(x,y,q,()=>k.face(m,0,0,0,w,h),{ry:q<0?PI:0,flip:turned(k)})}

// ---- the pictures. Every one is painted in dots of its own, the first line at the top.
export const on=(W:number,H:number,f:(c:Pen,r:()=>number)=>void)=>(c:Pen,r:()=>number)=>{c.save();c.translate(0,1);c.scale(1/W,-1/H);f(c,r);c.restore()}
export const disc=(c:Pen,x:number,y:number,r:number,f?:string,s?:string,w=2)=>{c.beginPath();c.arc(x,y,r,0,7);if(f){c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke()}}
// Half a rose window over the whole width: petals of glass between ribs of cream stone.
const rose=on(1024,512,(c,r)=>{
 c.fillStyle='#d8c6a6';c.fillRect(0,0,1024,512);const X=512,Y=560,ink='#e6d8bd',blues=['#2b3f9c','#3a55b8','#5d6fd0','#7a63b8','#23307a','#8f86d8']
 disc(c,X,Y,500,'#efe3cc');disc(c,X,Y,478,'#29357f')
 const petals=(n:number,a:number,b:number,w:number)=>{for(let i=0;i<n;i++){const t=PI+PI*(i+.5)/n;c.save();c.translate(X,Y);c.rotate(t);c.fillStyle=blues[Math.floor(r()*6)];c.beginPath();c.moveTo(a,-w*.35);c.lineTo(b-w,-w);c.arc(b-w,0,w,-PI/2,PI/2);c.lineTo(a,w*.35);c.fill();c.strokeStyle=ink;c.lineWidth=7;c.stroke();for(let k=0;k<4;k++){const u=a+(b-a)*(.2+.2*k);disc(c,u,0,w*(.18+.12*k),blues[(i+k)%6],'#c9d3f4',2)}disc(c,b-w,0,w*.42,k_(i),'#f1e6cf',4);c.restore()}}
 const k_=(i:number)=>['#a8b8f0','#c8a6d8','#6f8ae0'][i%3];petals(24,318,470,29);petals(12,116,312,38);disc(c,X,Y,108,'#efe3cc');disc(c,X,Y,88,'#3a55b8')
 for(const x of [92,932]){disc(c,x,100,74,'#cbb793','#9c8763',5);for(let i=0;i<4;i++)disc(c,x+30*cos(i*PI/2+.78),100+30*sin(i*PI/2+.78),25,'#3a3f7c','#efe3cc',5);disc(c,x,100,12,'#efe3cc')}
 c.fillStyle='rgba(90,66,36,.10)';for(let i=0;i<60;i++)c.fillRect(1024*r(),512*r(),60*r(),2+4*r())
})
// Rows of lavender that run to a far line of hills in the evening.
const field=on(1024,512,(c,r)=>{
 const g=c.createLinearGradient(0,0,0,210);g.addColorStop(0,'#8f9fd6');g.addColorStop(.55,'#d9b6d2');g.addColorStop(1,'#f2d3b4');c.fillStyle=g;c.fillRect(0,0,1024,512)
 for(const [y,h,t] of [[150,60,'#8f86bf'],[172,44,'#6b63a3'],[190,30,'#4f4a86']] as const){c.fillStyle=t;c.beginPath();c.moveTo(0,240);for(let x=0;x<=1024;x+=16)c.lineTo(x,y+h*(.5+.35*sin(x*.006+h)+.15*sin(x*.021+y)));c.lineTo(1024,240);c.fill()}
 c.fillStyle='#4b3a86';c.fillRect(0,215,1024,300);for(let i=-26;i<=26;i++){const x0=512+i*9,x1=512+i*78,w0=2.2,w1=30;for(const [q,t] of [[1,'#7d5fc0'],[.62,'#9c80d8'],[.28,'#c0a8ec']] as const){c.fillStyle=t;c.beginPath();c.moveTo(x0-w0*q,216);c.lineTo(x0+w0*q,216);c.lineTo(x1+w1*q,512);c.lineTo(x1-w1*q,512);c.fill()}}
 for(let i=0;i<2600;i++){const v=r(),y=222+290*v*v,x=1024*r();c.fillStyle=r()<.5?'rgba(205,188,245,.65)':'rgba(48,32,98,.55)';c.fillRect(x,y,1+3*v,2+6*v)}
 for(const [x,s] of [[250,1],[760,1.25]] as const){c.fillStyle='#3b2f4a';c.fillRect(x-4*s,170,8*s,62);for(let i=0;i<46;i++)disc(c,x+(r()-.5)*92*s,128+(r()-.5)*68*s,9+11*r(),['#4a3b6e','#5d4a86','#3a2f58'][i%3])}
})
// A bill for the fables: the crow has the cheese still, the fox sits under the branch.
const poster=on(400,750,(c,r)=>{
 c.fillStyle='#d8261e';c.fillRect(0,0,400,750);c.fillStyle='#f2b51c';c.fillRect(16,16,368,718);c.fillStyle='#f6ecd2';c.beginPath();c.moveTo(46,120);c.quadraticCurveTo(200,20,354,120);c.lineTo(354,600);c.quadraticCurveTo(200,720,46,600);c.fill()
 // Scrolls in the four corners and along the sides.
 c.strokeStyle='#c42019';c.lineWidth=9;for(const [x,y,a,b] of [[62,72,1,1],[338,72,-1,1],[62,678,1,-1],[338,678,-1,-1]] as const){c.beginPath();for(let i=0;i<=30;i++){const t=i/30,R=38*(1-.8*t),q=t*10;c.lineTo(x+a*R*cos(q),y+b*R*sin(q))}c.stroke()}
 c.strokeStyle='#1d7a3c';c.lineWidth=7;for(const x of [32,368]){c.beginPath();for(let y=130;y<=620;y+=6)c.lineTo(x+7*sin(y*.045),y);c.stroke()}
 c.save();c.translate(200,132);c.fillStyle='#1c6b38';c.beginPath();c.moveTo(-128,-24);c.quadraticCurveTo(0,-58,128,-24);c.lineTo(112,8);c.lineTo(128,34);c.quadraticCurveTo(0,0,-128,34);c.lineTo(-112,8);c.fill();c.fillStyle='#f8e9b8';c.font='700 52px "Barlow Condensed",Georgia,serif';c.textAlign='center';c.fillText('FABLES',0,8);c.restore()
 // Branch and leaves.
 c.strokeStyle='#5b3a1e';c.lineWidth=16;c.beginPath();c.moveTo(354,330);c.quadraticCurveTo(240,300,96,344);c.stroke();for(let i=0;i<26;i++){c.save();c.translate(100+250*r(),318+(r()-.5)*70);c.rotate(6*r());c.fillStyle=['#2f8a3e','#56a43a','#1f6b34'][i%3];c.beginPath();c.ellipse(0,0,17,7,0,0,7);c.fill();c.restore()}
 // The crow.
 c.fillStyle='#16181d';c.beginPath();c.moveTo(118,222);c.lineTo(160,208);c.quadraticCurveTo(178,186,204,200);c.quadraticCurveTo(262,226,300,300);c.lineTo(336,340);c.lineTo(286,330);c.quadraticCurveTo(214,336,186,286);c.quadraticCurveTo(168,250,160,228);c.lineTo(122,232);c.fill();c.strokeStyle='#3a4a66';c.lineWidth=4;for(const d of [0,14,28]){c.beginPath();c.moveTo(214+d,250+d*.6);c.quadraticCurveTo(258+d*.6,272+d,292,316);c.stroke()}disc(c,180,212,4.5,'#f2f0e6');c.fillStyle='#f3c632';c.beginPath();c.moveTo(82,216);c.lineTo(124,214);c.lineTo(122,246);c.lineTo(80,240);c.fill()
 // The fox.
 c.fillStyle='#d9641c';c.beginPath();c.moveTo(120,470);c.lineTo(134,430);c.lineTo(154,458);c.lineTo(182,452);c.lineTo(196,424);c.lineTo(206,470);c.quadraticCurveTo(262,520,262,610);c.quadraticCurveTo(330,600,322,520);c.quadraticCurveTo(356,590,310,634);c.quadraticCurveTo(230,660,150,634);c.quadraticCurveTo(172,560,150,520);c.lineTo(112,500);c.fill();c.fillStyle='#fbf1dc';c.beginPath();c.moveTo(112,500);c.lineTo(160,500);c.quadraticCurveTo(190,540,176,632);c.lineTo(152,634);c.quadraticCurveTo(172,560,150,520);c.fill();disc(c,152,476,5,'#1c1a18');disc(c,113,500,7,'#1c1a18');c.fillStyle='#fbf1dc';c.beginPath();c.moveTo(322,520);c.quadraticCurveTo(346,570,316,574);c.fill()
})
// The front of the palace towards the court of marble, on a blue afternoon.
const palace=on(640,500,(c,r)=>{
 c.fillStyle='#d9c69a';c.fillRect(0,0,640,500);c.fillStyle='#4e6b86';for(const [x,w,h] of [[0,220,86],[220,200,120],[420,220,86]] as const){c.beginPath();c.moveTo(x,150);c.lineTo(x+18,150-h);c.lineTo(x+w-18,150-h);c.lineTo(x+w,150);c.fill()}
 c.fillStyle='#caa94c';for(const [x,w,y] of [[14,196,62],[234,172,28],[430,196,62]] as const)c.fillRect(x,y,w,7)
 for(const [y,h] of [[176,78],[284,104]] as const)for(let i=0;i<13;i++){const x=20+i*47.5;c.fillStyle='#f3e7c6';c.fillRect(x-4,y-8,36,h+14);c.fillStyle='#35506e';c.fillRect(x,y,28,h);c.strokeStyle='#e9eef0';c.lineWidth=2;c.beginPath();c.moveTo(x+14,y);c.lineTo(x+14,y+h);for(let k=1;k<4;k++){c.moveTo(x,y+h*k/4);c.lineTo(x+28,y+h*k/4)}c.stroke()}
 for(let i=0;i<9;i++){const x=40+i*68;c.fillStyle='#6b8196';c.beginPath();c.arc(x+10,112,13,PI,0);c.lineTo(x+23,138);c.lineTo(x-3,138);c.fill();c.fillStyle='#f1e6c4';c.fillRect(x+2,112,16,24)}
 c.fillStyle='#b9a06a';for(const y of [152,266,396])c.fillRect(0,y,640,9);c.fillStyle='#4f7d46';c.fillRect(0,406,640,94)
 // The people who came to see it rise.
 for(let i=0;i<64;i++){const x=10+620*r(),y=430+50*r(),t=['#c8372c','#e8c24a','#2c4f8a','#f2ede0','#7a3a68','#d9803a'][i%6];c.fillStyle=t;c.beginPath();c.moveTo(x-7,y+26);c.lineTo(x-4,y);c.lineTo(x+4,y);c.lineTo(x+8,y+26);c.fill();disc(c,x,y-4,4.4,'#e3b48e');if(i%3)disc(c,x,y-8,4,i%2?'#2a2420':'#e9e4d6')}
})
const balloon=on(420,420,c=>{
 c.fillStyle='#2f78b4';c.fillRect(0,0,420,420);const X=210,Y=200,gold='#e6b63a'
 for(let i=0;i<12;i++){c.save();c.translate(X,Y);c.rotate(i*PI/6);c.fillStyle=i%2?'#3a8ac4':'#2767a4';c.beginPath();c.moveTo(0,0);c.arc(0,0,220,-PI/12,PI/12);c.fill();c.restore()}
 for(const [y,h] of [[96,30],[250,44]] as const){c.fillStyle='#b8342a';c.beginPath();c.moveTo(0,y);c.quadraticCurveTo(X,y+44,420,y);c.lineTo(420,y+h);c.quadraticCurveTo(X,y+h+44,0,y+h);c.fill();c.strokeStyle=gold;c.lineWidth=7;for(const q of [y,y+h]){c.beginPath();c.moveTo(0,q);c.quadraticCurveTo(X,q+44,420,q);c.stroke()}}
 for(let i=0;i<5;i++){const x=42+i*84,y=196-14*((i-2)**2)*.25;disc(c,x,y,27,gold,'#a87c1c',4);for(let k=0;k<12;k++){const a=k*PI/6;c.strokeStyle=gold;c.lineWidth=4;c.beginPath();c.moveTo(x+30*cos(a),y+30*sin(a));c.lineTo(x+39*cos(a),y+39*sin(a));c.stroke()}disc(c,x,y,17,'#f3d67c')}
 for(let i=0;i<9;i++){c.strokeStyle='#d9a42c';c.lineWidth=9;c.beginPath();c.arc(23+i*47,318,24,0,PI);c.stroke()}
})
// Paper on a column: quarter circles and slanting fields in petrol, sky and cream.
const bill=on(512,512,(c,r)=>{const t=['#0e6f9a','#2aa3cf','#f1e3c0','#12506f','#7cc7dd','#e2c47e'];for(let i=0;i<4;i++)for(let j=0;j<4;j++){const x=i*128,y=j*128,a=t[Math.floor(r()*6)];let b=t[Math.floor(r()*6)];if(b===a)b=t[(t.indexOf(a)+2)%6];c.fillStyle=a;c.fillRect(x,y,129,129);c.save();c.translate(x+64,y+64);c.rotate(Math.floor(r()*4)*PI/2);c.fillStyle=b;c.beginPath();if(r()<.6){c.moveTo(-64,-64);c.arc(-64,-64,128,0,PI/2)}else{c.moveTo(-64,64);c.lineTo(64,-64);c.lineTo(64,64)}c.fill();c.restore()}})
// Letters a hand high, each in a pattern of its own, as they stood under the poles of the last fence.
const line=on(1024,256,c=>{
 c.fillStyle='#f6f5f1';c.fillRect(0,0,1024,256);const t=['#5a2a8c','#e2702c','#e3c23c','#d98ac2','#7a3f9e','#c9402e'],face='"Barlow Condensed","Arial Narrow",Arial,sans-serif'
 const s=[...'VERSAILLES'],gap=14,wide=(size:number)=>{c.font=`800 ${size}px ${face}`;return s.map(q=>c.measureText(q).width+gap)}
 let w=wide(236);const size=min(236,236*980/w.reduce((a,b)=>a+b,0));w=wide(size);c.textBaseline='alphabetic'
 const foot=128+size*.36;let x=512-w.reduce((a,b)=>a+b,0)/2
 s.forEach((q,i)=>{
  c.fillStyle=t[i%6];c.fillText(q,x+gap/2,foot)
  if(i%3===1){c.save();c.beginPath();c.rect(x,0,w[i],256);c.clip();c.fillStyle='rgba(255,255,255,.55)';for(let a=0;a<9;a++)for(let b=0;b<14;b++)disc(c,x+8+a*13,foot-size*.74+b*14,2.6,'rgba(255,255,255,.55)');c.restore()}
  x+=w[i]
 })
})
const plate=on(512,512,c=>{c.fillStyle='#f7f6f2';c.fillRect(0,0,512,512);c.fillStyle='#16324e';c.textAlign='center';c.font='600 92px "Barlow Condensed",Arial,sans-serif';c.letterSpacing='9px';c.fillText('VERSAILLES',262,250);c.fillStyle='#b8892e';c.fillRect(96,286,320,8);c.fillStyle='#16324e';c.font='500 52px "Barlow Condensed",Arial,sans-serif';c.letterSpacing='7px';c.fillText('ÉTOILE ROYALE',259,364)})
// Fields of colour for the heart and the wheel.
const patch=on(512,512,(c,r)=>{const t=['#f2ede6','#e2702c','#e3cf5a','#d9a0cf','#6a3494','#f5f2ec'];for(let i=0;i<3;i++)for(let j=0;j<3;j++){const x=i*171,y=j*171,a=t[(i*2+j*3)%6];c.fillStyle=a;c.fillRect(x,y,172,172);c.fillStyle=t[(i*2+j*3+1+Math.floor(r()*3))%6];if((i+j)%3===0){c.beginPath();c.moveTo(x,y);c.lineTo(x+171,y);c.lineTo(x,y+171);c.fill()}else if((i+j)%3===1)for(let u=0;u<7;u++)for(let v=0;v<7;v++)disc(c,x+14+u*24,y+14+v*24,5.5,'#5a2a8c');else{c.beginPath();c.moveTo(x,y);c.arc(x,y,171,0,PI/2);c.fill()}}})
export const pictures:Record<string,Cell>={rose:[0,6,4,2,rose],field:[4,6,4,2,field],poster:[0,3,1.6,3,poster],palace:[1.6,4,2.56,2,palace],balloon:[4.2,4.1,1.8,1.8,balloon],bill:[6,4,2,2,bill],'line Versailles':[4,3,4,1,line],'mark Versailles':[1.6,2,2,2,plate],patch:[4,1,2,2,patch]}

// ---- the wings. Each is drawn as the right one, outwards from the post.
export type French='oval'|'poster'|'stone'|'trellis'|'cabins'|'kiosk'|'field'|'triomphe'|'balloon'|'torch'|'baroque'|'heart'|'sweets'|'parterre'|'cards'
export type Wing=(j:Job,seed:number,pic:Pic)=>void
const iron=()=>M('iron',0x6a5646,{rough:.55,metal:.15,wear:.35}),blue=()=>coat(0x1c3f94),limestone=()=>M('stone',0xd9cdb2,{wear:.35,rough:.85})
export const ellipse=(x:number,y:number,a:number,b:number,n:number):P2[]=>arc(x,y,a,b,0,2*PI,n).slice(0,-1)
export const scroll=(x:number,y:number,r:number,turns:number,start:number,dir=1,n=18):P2[]=>Array.from({length:n+1},(_,i)=>{const t=i/n,q=r*(1-.84*t),a=start+dir*2*PI*turns*t;return [x+q*cos(a),y+q*sin(a)]})
// Four legs that lean together, tied by crosses: a storey of the tower.
function truss(k:Craft,m:Mat,p:(t:number)=>number,q:(t:number)=>number,y0:number,y1:number,n:number,z:number,t=.018){
 for(let i=0;i<n;i++){const a=i/n,b=(i+1)/n,ya=y0+(y1-y0)*a,yb=y0+(y1-y0)*b;k.beam(m,[p(a),ya],[p(b),yb],z,t*1.5,.03,0);k.beam(m,[q(a),ya],[q(b),yb],z,t*1.5,.03,0);k.beam(m,[p(a),ya],[q(b),yb],z,t*.7,.014,0);k.beam(m,[q(a),ya],[p(b),yb],z,t*.7,.014,0);k.beam(m,[p(b),yb],[q(b),yb],z,t,.02,0)}
}
const macaron=(k:Craft,m:Mat,cream:Mat,x:number,y:number,z:number,r:number,o={rx:0,rz:0})=>k.in(x,y,z,()=>{const n=k.low?7:12;k.turn(m,[[0,.0],[r*.86,.0],[r,r*.18],[r*.94,r*.30],[r*.80,r*.34]],0,0,0,{n});k.turn(cream,[[r*.84,r*.32],[r*.84,r*.50]],0,0,0,{n});k.turn(m,[[r*.80,r*.48],[r*.94,r*.52],[r,r*.64],[r*.80,r*.84],[r*.4,r*.94],[0,r*.96]],0,0,0,{n})},o)
export const french:Record<French,Wing>={
 oval({k,H},seed,pic){
  const n=k.low?12:28,c=.74,h=H+.34,w=.45,o:P2[]=[[c-w*.92,.09],[c+w*.92,.09],[c+w,.4],...arc(c,h-.52,w,.52,0,PI,n),[c-w,.4]]
  k.cut(coat(0xf5f4ef),o,0,.075,{b:.008,holes:[ellipse(c,h-.50,.33,.39,n)]});k.bar(coat(0xffffff),[...ellipse(c,h-.50,.335,.395,n)],0,.03,.10,true)
  // Gilded plate in the opening, held at its foot, with a sun in low relief.
  const g=M('brass',0xe0b04a,{rough:.34,metal:.85,wear:.12});k.cut(g,ellipse(c,h-.52,.205,.255,n),0,.035,{b:.010});for(const z of [.020,-.020])k.in(c,h-.52,z,()=>{k.turn(g,[[.085,0],[.080,.012],[.05,.020],[0,.022]],0,0,0,{n:k.low?8:20,rx:z>0?PI/2:-PI/2});if(!k.low)for(let i=0;i<16;i++){const a=i*PI/8,l=i%2?.155:.185;k.beam(g,[.095*cos(a),.095*sin(a)],[l*cos(a),l*1.15*sin(a)],0,.014,.012,.003)}});k.box(g,c,h-.84,0,.05,.12,.03,{b:.004})
  both(k,art(pic('mark Versailles')),c,.62,.0385,.70,.70);feet(k,blue(),[c-.30,c+.30],.80,.09,.09);k.box(blue(),c,.075,0,2*w-.02,.07,.13,{b:.006});void seed
 },
 poster({k,H},seed,pic){
  const g=coat(0x1a8a34),x0=.24,x1=1.02,c=(x0+x1)/2,h=H+.04;for(const x of [x0,x1])k.box(g,x,h/2,0,.075,h,.085,{b:.006});for(const y of [.10,h-.05])k.box(g,c,y,0,x1-x0,.075,.075,{b:.005});k.box(coat(0xb8241c),c,(h+.05)/2,0,x1-x0-.06,h-.20,.03,{b:0});both(k,art(pic('poster')),c,(h+.05)/2,.0165,x1-x0-.08,h-.21);feet(k,g,[x0,x1],.72,.07,.075);void seed
 },
 stone({k,H},seed){
  // Pier of a cathedral: a stepped foot, a blind arch with a trefoil, a gablet on its head.
  const m=limestone(),d=M('stone',0xb9a886,{wear:.4,rough:.9}),c=.60,w=.27,h=H-.04,s=h-.30,n=k.low?5:9;k.box(m,c,.07,0,2*w+.16,.14,.46,{b:.012});k.box(m,c,.18,0,2*w+.08,.08,.38,{b:.02})
  k.cut(m,[[c-w,.2],[c+w,.2],[c+w,s],[c-w,s]],0,.28,{b:.008,holes:[[[c-.13,.36],[c+.13,.36],[c+.13,s-.36],...arc(c+.02,s-.36,.11,.24,0,PI*.44,n),...arc(c-.02,s-.36,.11,.24,PI*.56,PI,n),[c-.13,s-.36]]]});k.box(d,c,(.36+s-.2)/2,0,.25,s-.5,.10,{b:0})
  for(const x of [c-w-.03,c+w+.03])k.turn(m,[[.042,.2],[.042,.24],[.028,.27],[.028,s-.10],[.04,s-.07],[.05,s-.02]],x,0,.10,{n:k.low?6:12});k.box(m,c,s+.02,0,2*w+.18,.05,.36,{b:.010});k.cut(m,[[c-w-.04,s+.04],[c+w+.04,s+.04],[c,h+.10]],0,.24,{b:.006,holes:[ellipse(c,s+.13,.06,.06,k.low?6:12)]});for(const x of [-.6,-.2,.2,.6])k.ball(m,c+x*w,s+.06+(1-Math.abs(x))*.24,0,.026,6);void seed
 },
 trellis({k,H},seed){
  const m=iron(),n=k.low?3:7,h=H+.06;for(const z of k.low?[.0]:[.13,-.13]){truss(k,m,t=>.30+.22*(1-t)**1.8*0,t=>.60+.52*(1-t)**1.7,.10,h-.34,n,z*(1),.020)}if(!k.low)for(const y of [.10,.55,1.0,h-.34])for(const x of [.31,.60+.52*(1-min(1,(y-.10)/(h-.44)))**1.7])k.box(m,x,y,0,.022,.022,.26,{b:0})
  // Its platform with a rail, and the four stone feet.
  k.box(m,.47,h-.30,0,.46,.05,.40,{b:.004});for(const z of [.18,-.18]){k.box(m,.47,h-.18,z,.44,.016,.016,{b:0});for(let i=0,q=k.low?3:9;i<q;i++)k.box(m,.26+.42*i/(q-1),h-.23,z,.010,.10,.010,{b:0})}k.box(M('stone',0x9c948a,{wear:.4}),.68,.05,0,.96,.10,.44,{b:.012});void seed
 },
 cabins({k,H},seed){
  const sets:[number,number][]=[[0x6d62b5,0x7a5fae],[0x6cc4b4,0xd8467f],[0xe88aa6,0xc03a68]],n=k.low?5:9
  for(const [i,[x,z,h]] of ([[.42,.05,H-.02],[.955,-.12,H-.22]] as const).entries()){
   const [a,roof]=sets[(seed+i)%3],w=.235,s=h-.24,wall=coat(0xf4f1ea),A=coat(a);k.box(wall,x,s/2+.04,z,2*w,s-.06,.34,{b:.004});k.cut(wall,[[x-w,s],[x+w,s],[x,h-.03]],z,.335,{b:0})
   for(let q=0;q<n;q+=2){const u=x-w+2*w*(q+.5)/n,t=s+(h-.03-s)*(1-Math.abs(u-x)/w)-.03;k.box(A,u,(t+.06)/2,z,2*w/n,t-.06,.350,{b:0})}
   k.box(coat(0x3a3f5e),x,.34,z+.001,.21,.58,.356,{b:0});for(let q=0;q<4;q++)k.box(wall,x,.13+q*.14,z+.001,.20,.045,.360,{b:0})
   for(const e of [-1,1])k.beam(coat(roof),[x,h],[x+e*(w+.05),s-.05],z,.035,.42,.004);k.box(coat(0xc8a878),x,.03,z,2*w+.06,.06,.42,{b:.006})
  }
  // A swimming ring leans on the wall.
  const ring=(m:Mat,a0:number,a1:number)=>k.skin(m,k.low?5:9,k.low?4:7,(u,v)=>{const a=a0+(a1-a0)*u,b=2*PI*v,R=.155+.045*cos(b);return [.80+R*cos(a),.20+R*sin(a),.26+.045*sin(b)]},{back:false});for(let i=0;i<6;i++)ring(coat(i%2?0xf6f4ee:0x6cc4b4),i*PI/3,(i+1)*PI/3)
 },
 kiosk({k,H},seed,pic){
  const g=M('iron',0x1f4d4a,{rough:.4,metal:.2,wear:.25}),n=k.low?10:22,h=H-.05
  for(const [i,[x,z,s]] of ([[.50,.04,1],[1.005,-.10,.90]] as const).entries())k.in(x,0,z,()=>{
   const r=.205,t=h-.56;k.turn(g,[[r+.045,0],[r+.045,.05],[r+.02,.08],[r+.02,.15],[r+.004,.17]],0,0,0,{n});k.skin(art(pic('bill',[.0,.0,1,1])),n,1,(u,v)=>[r*sin(2*PI*(u+i*.3+seed*.17)),.17+(t-.17)*v,r*cos(2*PI*(u+i*.3+seed*.17))],{back:false})
   k.turn(g,[[r+.01,t],[r+.05,t+.02],[r+.06,t+.07],[r+.02,t+.09],[r+.01,t+.14],[r+.045,t+.16],[r+.05,t+.19],[r*.96,t+.23],[r*.80,t+.33],[r*.44,t+.41],[.05,t+.44],[.035,t+.48],[.05,t+.50],[.02,t+.54],[0,t+.60]],0,0,0,{n});if(!k.low)for(let q=0;q<12;q++){const a=q*PI/6;k.turn(g,[[0,0],[.020,.004],[.024,.03],[.012,.055],[0,.06]],(r+.045)*sin(a),t+.18,(r+.045)*cos(a),{n:5})}
  },{s:s})
 },
 field({k,H},seed,pic){
  const c=.695,w=.55,h=H-.02,o:P2[]=[[c-w,.06],[c+w,.06],[c+w,.62],[c+w*.55,.92],[c-w*.1,h-.10],[c-w*.55,h],[c-w,h]];k.cut(coat(0x5d4a9a),o,0,.05,{b:.004});k.bar(coat(0xe9e4f2),o,0,.018,.062,true)
  // The panorama follows the slope of the board in strips.
  const N=k.low?4:9;for(let i=0;i<N;i++){const a=i/N,b=(i+1)/N,x=c-w+2*w*a+.012,q=2*w/N-.004,top=(u:number)=>u<.225?h:u<.45?h-.10*(u-.225)/.225:u<.775?h-.10-(h-.10-.92)*(u-.45)/.325:.92-.30*(u-.775)/.225,H1=min(top(a),top(b))-.02;for(const s of [1,-1])k.in(x+q/2,(H1+.08)/2,.0265*s,()=>k.face(art(pic('field',[turned(k)!==(s<0)?1-b:a,0,1/N,(H1-.08)/(h-.08)])),0,0,0,q,H1-.08),{ry:s<0?PI:0,flip:turned(k)})}
  feet(k,coat(0x5d4a9a),[c-w+.10,c+w-.12],.66,.07,.07);void seed
 },
 triomphe({k,H},seed){
  const m=M('stone',0xc6b79a,{wear:.45,rough:.88}),d=M('stone',0xa39475,{wear:.5,rough:.9}),c=.72,w=.44,h=H-.02,a=h-.30,r=.155,N=k.low?6:14,D=.42;
  k.cut(m,[[c-w,.05],[c-r,.05],[c-r,a-.36-r],...arc(c,a-.36-r,r,r,PI,0,N),[c+r,.05],[c+w,.05],[c+w,a],[c-w,a]],0,D,{b:.006});for(const s of [-1,1])k.box(d,c+s*(w-.145),.05,0,.31,.10,D+.05,{b:.008})
  k.box(m,c,a+.015,0,2*w+.10,.045,D+.12,{b:.010});k.box(m,c,a+.13,0,2*w,.20,D,{b:.006});k.box(m,c,h-.02,0,2*w+.07,.045,D+.08,{b:.010});k.box(d,c,a-.10,0,2*w+.02,.075,D+.012,{b:.002})
  // Shields along the attic, the groups on the piers, the frieze: chisel work, seen from ten metres.
  for(const z of [D/2,-D/2]){const e=z>0?1:-1;for(let i=0,n=k.low?5:9;i<n;i++)k.in(c-w+.06+(2*w-.12)*i/(n-1),a+.13,z,()=>k.turn(d,[[.032,0],[.030,.008],[0,.014]],0,0,0,{n:k.low?6:10,rx:e*PI/2}));for(const s of [-1,1]){const x=c+s*(w-.145);k.box(d,x,.33,z,.20,.40,.05,{b:.012});if(!k.low){for(let i=0;i<7;i++)k.ball(m,x+.07*sin(i*2.3),.22+.055*i,z+e*.026,[.030,.055,.024],7);for(const q of [-1,1])k.in(x+q*.05,.52,z+e*.028,()=>k.ball(m,0,0,0,[.022,.09,.014],7),{rz:-q*.6})}k.box(d,x,.80,z,.21,.16,.022,{b:.004})}if(!k.low)for(let i=0;i<30;i++)k.box(m,c-w+.03+i*.0283,a-.10+.008*sin(i*2.1),z+e*.006,.013,.05,.012,{b:.003})}
  // The keystone.
  k.cut(m,[[c-.035,a-.38],[c+.035,a-.38],[c+.05,a-.20],[c-.05,a-.20]],0,D+.05,{b:.004});void seed
 },
 balloon({k,H},seed,pic){
  // The palace is a board cut along its roofs. On the right-hand side the balloon stands over it on two canes.
  const c=.685,w=.57,h=1.02,t=coat(0xcdb98a),o:P2[]=[[c-w,.07],[c+w,.07],[c+w,h-.20],[c+w-.05,h-.10],[c+w*.40,h-.10],[c+w*.33,h-.16],[c+w*.28,h],[c-w*.28,h],[c-w*.33,h-.16],[c-w*.40,h-.10],[c-w+.05,h-.10],[c-w,h-.20]];k.cut(t,o,0,.045,{b:.003})
  const N=k.low?5:12;for(let i=0;i<N;i++){const a=i/N,b=(i+1)/N,m=(a+b)/2,e=Math.abs(m-.5)*2,top=e<.30?h-.01:h-.115-(e>.9?.05:0),H1=top-.08;for(const s of [1,-1])k.in(c-w+2*w*m,.08+H1/2,.0240*s,()=>k.face(art(pic('palace',[turned(k)!==(s<0)?1-b:a,0,1/N,H1/(h-.09)])),0,0,0,2*w/N,H1),{ry:s<0?PI:0,flip:turned(k)})}
  feet(k,coat(0xd8c9a0),[c-w+.10,c+w-.10],.70,.07,.07)
  if(!turned(k)){const y=H+.36,R=.335,n=k.low?10:26,q=.915;for(const s of [-1,1])k.rod(M('wood',0x8a6a44,{wear:.4}),[q+s*.10,.10,-.05],[q+s*.10,y-.2,-.05],.014,.014,6);k.cut(coat(0x2767a4),ellipse(q,y,R,R*1.04,n),0,.05,{b:.006});const a=art(pic('balloon',[.03,.03,.94,.94]));for(const s of [1,-1])k.skin(a,k.low?8:16,k.low?3:6,(u,v)=>{const g=2*PI*u*s,e=v*.985;return [q+R*e*cos(g),y+R*1.04*e*sin(g),s*(.026+.09*Math.sqrt(max(0,1-e*e)))]},{back:false})
   for(const s of [-1,1])k.rod(coat(0xcaa04a),[q+s*.19,y-.30,0],[q+s*.09,y-.56,0],.006,.006,4);k.box(coat(0xb8342a),q,y-.62,0,.24,.13,.10,{b:.01});k.box(coat(0xe6b63a),q,y-.56,0,.27,.025,.13,{b:.006})}
  void seed
 },
 torch({k,H},seed){
  // An arm that comes out of the ground in verdigris: a sleeve in heavy folds, wrist, hand, and the fire is gilded.
  const g=M('plaster',0x4fa08c,{rough:.62,wear:.55}),d=M('plaster',0x3b8574,{rough:.7,wear:.6}),x=.62,h=H+.12,n=k.low?10:26,a=.62
  k.skin(d,n,k.low?4:9,(u,v)=>{const t=2*PI*u,y=.02+a*v,r=(.235-.075*v)*(1+.16*(1-.6*v)*sin(t*7+2.2*v)+.05*sin(t*13)),e=v>.94?.92:1;return [x+r*e*cos(t),y,r*e*sin(t)*.86]},{back:false});k.turn(g,[[.115,a-.02],[.105,a+.06],[.090,a+.20],[.084,a+.34],[.098,a+.44],[.090,a+.50],[0,a+.52]],x,0,0,{n:k.low?8:16})
  const y=a+.44;k.ball(g,x,y,0,[.120,.115,.105],k.low?8:16);for(let i=0;i<4;i++)tube(k,g,t=>[x-.02+.125*cos(-.5+3.6*t),y-.072+i*.048,.115*sin(-.5+3.6*t)],()=>.027,k.low?4:9,k.low?4:7);tube(k,g,t=>[x-.10+.10*t,y+.10-.04*t+.03*sin(3*t),.10+.02*sin(PI*t)],()=>.028,k.low?3:7,k.low?4:7)
  k.turn(g,[[.045,y-.17],[.055,y-.14],[.050,y+.02],[.058,y+.16],[.075,y+.20],[.13,y+.26],[.165,y+.33],[.175,y+.36],[.16,y+.38],[.10,y+.37],[0,y+.37]],x,0,0,{n:k.low?8:18});if(!k.low)for(let i=0;i<12;i++){const t=i*PI/6;k.box(g,x+.155*cos(t),y+.41,.155*sin(t),.018,.06,.018,{b:.003})}
  const f=M('brass',0xe6b043,{rough:.28,metal:.95,wear:.08});for(const [r,t,dx,q] of [[.115,.33,0,0],[.075,.26,.05,1.1],[.068,.24,-.055,2.4],[.055,.20,.0,4]] as const)k.skin(f,k.low?6:12,k.low?4:8,(u,v)=>{const s=2*PI*u,R=r*(1-v)**.75*(1+.9*v*(1-v)*2)*(1+.12*sin(3*s+6*v+q));return [x+dx+R*cos(s+1.4*v)+.05*sin(3*v+q)*v,y+.36+t*v,R*sin(s+1.4*v)*.9]},{back:false});void seed;void h
 },
 baroque({k,H},seed){
  const m=M('plaster',0xe9e1cd,{wear:.4,rough:.6}),g=M('brass',0xc89a3c,{rough:.38,metal:.8,wear:.3}),n=k.low?8:16,h=H-.02
  for(const [x,q] of [[.40,h-.06],[.98,h-.30]] as const){
   k.box(m,x,.10,0,.36,.20,.36,{b:.014});k.box(g,x,.215,0,.33,.022,.33,{b:.004});k.cut(m,[[x-.15,.23],[x+.15,.23],[x+.115,.60],[x+.135,q-.24],[x-.135,q-.24],[x-.115,.60]],0,.27,{b:.012});k.box(m,x,q-.20,0,.34,.06,.34,{b:.014});k.box(g,x,q-.16,0,.36,.022,.36,{b:.004});k.turn(m,[[.12,q-.15],[.13,q-.12],[.07,q-.09],[.10,q-.04],[.12,q+.01],[.09,q+.06],[.03,q+.09],[0,q+.12]],x,0,0,{n})
   // Leaves, shells and scrolls, half of their gold rubbed off.
   for(const z of [.138,-.138])for(const s of [-1,1]){k.bar(g,scroll(x+s*.055,q-.42,.052,1.3,s>0?PI:0,s,k.low?7:16),z,.012,.014);k.bar(g,scroll(x+s*.045,.42,.045,1.2,s>0?-.4:PI+.4,-s,k.low?7:16),z,.011,.014);if(!k.low)for(let i=0;i<5;i++)k.in(x+s*(.02+.012*i),.56+.085*i,z,()=>k.ball(g,0,0,0,[.012,.040,.010],6),{rz:-s*.55});k.ball(g,x,q-.33,z,[.034,.045,.018],k.low?6:10)}
  }
  // A garland hangs between the two.
  tube(k,g,t=>[.52+.34*t,h-.36-.24*t-.12*sin(PI*t),.02],()=>.018,k.low?5:12,k.low?4:7);if(!k.low)for(let i=0;i<9;i++)k.ball(m,.54+.30*i/8,h-.36-.24*i/8-.12*sin(PI*i/8)-.012,.03,.026,7);void seed
 },
 heart({k,H},seed,pic){
  const w=coat(0xf6f5f1),n=k.low?10:24,c=.735,l=turned(k),y=H*.52,cut=(o:P2[])=>{k.cut(w,o,0,.075,{b:.006})}
  if(l){const o=Array.from({length:2*n},(_,i):P2=>{const t=2*PI*i/(2*n);return [c+.52*sin(t)**3,y+.05+(.0335*(13*cos(t)-5*cos(2*t)-2*cos(3*t)-cos(4*t)))]});cut(o.reverse())
   const p=art(pic('patch'));for(const s of [1,-1])k.skin(p,k.low?14:32,2,(u,v)=>{const t=2*PI*(s>0?1-u:u),e=.90*v;return [c+.52*e*sin(t)**3,y+.03+e*.0335*(13*cos(t)-5*cos(2*t)-2*cos(3*t)-cos(4*t)),s*.0385]},{back:false})}
  else{cut(ellipse(c,y,.52,H*.50,2*n));const t=[0x5a2a8c,0xe2702c,0xe3cf5a,0xf2ede6,0xd9a0cf,0x7a3f9e];for(const s of [1,-1])for(let i=0;i<14;i++){const a=2*PI*i/14,b=2*PI*(i+1)/14,P=(r:number,g:number):P2=>[c+.52*r*cos(g),y+H*.5*r*sin(g)];k.cut(coat(t[i%6]),[P(.42,a),P(.92,a),P(.92,(a+b)/2),P(.92,b),P(.42,b)],s*.038,.006,{b:0});k.cut(coat(t[(i+3)%6]),[P(.10,a),P(.36,a),P(.36,b),P(.10,b)],s*.038,.006,{b:0})}}
  k.box(w,c,.06,0,.98,.08,.16,{b:.008});feet(k,w,[c-.36,c+.36],.74,.07,.08);void seed
 },
 sweets({k,H},seed){
  const plate=M('glaze',0xf6f2ea,{rough:.2,wear:.1}),tones=[0xe8579a,0xf3b6cf,0x9b4a7e,0xf0e2c4,0xd9729a,0xa8c48a],cream=coat(0xfbf3e6),n=k.low?9:20,c=.72,h=H-.06
  for(const [i,[y,R]] of ([[.36,.40],[.80,.30],[1.18,.20]] as const).entries()){if(y>h-.16)continue;k.turn(plate,[[0,y-.02],[.05,y-.03],[R*.7,y-.02],[R,y+.012],[R+.012,y+.03],[R*.96,y+.028],[R*.7,y+.004],[0,y]],c,0,0,{n});const m=k.low?6:max(5,round(R*28)),r=.082;for(let j=0;j<m;j++){const a=2*PI*j/m+i;macaron(k,coat(tones[(j+i*2+seed)%6]),cream,c+(R-.085)*cos(a),y+.012,(R-.085)*sin(a),r,{rx:.12*sin(j*3.1),rz:.12*cos(j*2.3)})}for(let j=0;j<m-3;j++){const a=2*PI*j/(m-3)+i+.3;macaron(k,coat(tones[(j*2+i+1)%6]),cream,c+(R-.17)*cos(a),y+.09,(R-.17)*sin(a),r,{rx:.25*sin(j*1.7),rz:.22*cos(j*2.9)})}}
  k.turn(plate,[[.20,0],[.20,.02],[.12,.05],[.05,.10],[.04,.34],[.03,.4],[.03,1.2],[.05,1.24],[.02,1.28],[0,1.30]],c,0,0,{n:k.low?7:14})
 },
 parterre({k,H},seed){
  // Green frame, and in it the box hedge of the garden as a gardener draws it: scrolls round an oval.
  const g=coat(0x169043),y=coat(0xe6dc6a),x0=.25,x1=1.05,c=(x0+x1)/2,h=H-.02,m=(h+.16)/2,q=k.low?8:20;for(const x of [x0,x1])k.box(g,x,h/2,0,.07,h,.07,{b:.006});for(const v of [.16,h-.04])k.box(g,c,v,0,x1-x0,.07,.065,{b:.005})
  k.bar(g,ellipse(c,m,.13,.19,q),0,.045,.05,true);k.bar(y,ellipse(c,m,.075,.12,q),0,.026,.05,true)
  for(const s of [-1,1])for(const t of [-1,1]){k.bar(g,scroll(c+s*.20,m+t*(h*.26),.15,1.15,t>0?-PI/2:PI/2,s*t,q),0,.040,.05);k.bar(y,scroll(c+s*.20,m+t*(h*.26),.095,.9,t>0?-PI/2:PI/2,s*t,q),0,.020,.052);k.beam(g,[c+s*.12,m+t*.10],[x0+(s>0?x1-x0:0),m+t*.18],0,.04,.05);k.beam(g,[c,m+t*.19],[c,m+t*(h/2-.12)],0,.045,.05)}
  feet(k,g,[x0,x1],.70,.07,.075);void seed
 },
 cards({k,H},seed){
  // The club on one side, the diamond on the other, each on a black foot.
  const l=turned(k),n=k.low?7:16,c=.66,h=H-.02
  if(l){const b=coat(0x16181b),r=.185,y=h-.38;k.cut(b,[[c-.15,.08],[c+.15,.08],[c+.045,.34],[c+.05,y-.12],...arc(c+.20,y-.06,r,r,-PI*.72,PI*.60,n),...arc(c,y+.19,r,r,-PI*.12,PI*1.12,n),...arc(c-.20,y-.06,r,r,PI*.40,PI*1.72,n),[c-.05,y-.12],[c-.045,.34]],0,.075,{b:.007})}
  else{const m=coat(0xc4211d),y=h*.56,o:P2[]=[];for(let q=0;q<4;q++){const a=q*PI/2,P=(t:number):P2=>[.34*cos(t),(h-y)*sin(t)],A=P(a),B=P(a+PI/2);for(let i=0;i<n;i++){const t=i/n,e=.10*sin(PI*t);o.push([c+(A[0]*(1-t)+B[0]*t)*(1-e),y+(A[1]*(1-t)+B[1]*t)*(1-e)])}}k.cut(m,o,0,.075,{b:.007});k.bar(coat(0xf3efe6),o.map(([a,b]):P2=>[c+(a-c)*.80,y+(b-y)*.80]),0,.014,.082,true);k.box(m,c,.18,0,.10,.24,.07,{b:.006})}
  k.box(coat(0x16181b),c,.04,0,.52,.08,.42,{b:.010});void seed
 }
}
// ---- under the poles
export function floor(form:French,{k,w,F}:Job,pic:Pic):boolean{
 const h=F-.015
 if(form==='stone'&&h>.42){
  // Rose window as a wall, its frame of stone, small roofs on the piers.
  const m=limestone();k.box(m,0,h/2,-.02,2*w,h,.17,{b:.006});const W=2*w-.18,part=min(1,h/(W*.5));for(const s of [1,-1])k.in(0,h/2,-.02+s*.0865,()=>k.face(art(pic('rose',[0,1-part,1,part]),.35),0,0,0,W,h-.05),{ry:s<0?PI:0});for(const x of [-w+.05,w-.05])k.box(m,x,h/2,-.02,.13,h-.004,.24,{b:.008});return true
 }
 if(form==='trellis'&&h>.22){
  // The great arch between the feet of the tower.
  const m=iron(),n=k.low?8:22,y=(t:number)=>.02+(h-.10)*sin(PI*t)**.62,x=(t:number)=>-w+.06+(2*w-.12)*t;for(const z of k.low?[0]:[.07,-.09]){k.bar(m,Array.from({length:n+1},(_,i):P2=>[x(i/n),y(i/n)*.84]),z,.022,.022);k.bar(m,Array.from({length:n+1},(_,i):P2=>[x(i/n),y(i/n)]),z,.022,.022);for(let i=1;i<n;i++)k.beam(m,[x(i/n),y(i/n)*.84],[x((i+(i%2?.6:-.6))/n),y((i+(i%2?.6:-.6))/n)],z,.010,.012,0);for(let i=0;i<=n;i++){const X=-w+.03+(2*w-.06)*i/n;if(h-.03-y((X+w-.06)/(2*w-.12))>.02)k.beam(m,[X,max(.03,y(max(0,min(1,(X+w-.06)/(2*w-.12)))))],[X,h-.02],z,.010,.012,0)}k.box(m,0,h-.018,z,2*w-.03,.034,.026,{b:.003})}k.box(m,0,h-.005,-.01,2*w-.02,.010,.22,{b:0});return true
 }
 if(form==='field'){const H1=min(h,.70),W=2*w-.03;k.box(coat(0x5d4a9a),0,H1/2+.01,.02,W,H1-.02,.045,{b:.003});for(const s of [1,-1])k.in(0,H1/2+.01,.02+s*.0235,()=>k.face(art(pic('field',[.06,0,.88,.56])),0,0,0,W-.04,H1-.05),{ry:s<0?PI:0});return true}
 if(form==='cabins'){const n=round(w/.16),t=[0x6d62b5,0xf4f1ea,0x6cc4b4,0xf4f1ea,0xe88aa6,0xf4f1ea],H1=min(h,.55);for(let i=0;i<2*n;i++)k.box(coat(t[i%6]),-w+.01+(w-.01)*(i+.5)/n,H1/2,.02,(w-.01)/n-.004,H1*(.86+.13*(i%2))-.02,.03,{b:.003});for(const y of [.10,H1*.72])k.box(coat(0xf4f1ea),0,y,-.012,2*w-.03,.05,.03,{b:.003});return true}
 if(form==='triomphe'){const m=M('stone',0xb9b2a6,{wear:.4,rough:.9}),H1=min(h,.52);k.box(m,0,.05,0,2*w-.01,.10,.30,{b:.008});k.box(m,0,H1/2,0,2*w-.03,H1-.04,.22,{b:.006});k.box(m,0,H1-.02,0,2*w-.01,.04,.28,{b:.008});for(let i=0,n=k.low?6:13;i<n;i++)for(const z of [.114,-.114])k.in(-w+.18+(2*w-.36)*i/(n-1),H1*.52,z,()=>k.turn(m,[[.07,0],[.066,.012],[.045,.016],[.040,.008],[0,.012]],0,0,0,{n:k.low?6:12,rx:z>0?PI/2:-PI/2}));return true}
 if(form==='poster'||form==='parterre'||form==='cards'||form==='kiosk'||form==='baroque'||form==='sweets'||form==='balloon'||form==='torch'){
  // Plain planks in the paint of the wings, one longer than the other, and air between them.
  const t:Record<string,[number,number]>={poster:[0xe08a2a,0x1a8a34],parterre:[0x169043,0xe6dc6a],cards:[0xc4211d,0x16181b],kiosk:[0x0e6f9a,0xf1e3c0],baroque:[0xe9e1cd,0xc89a3c],sweets:[0xe8579a,0xf3b6cf],balloon:[0x2f78b4,0xe6b63a],torch:[0x4fa08c,0xe9e6da]},[a,b]=t[form],H1=min(h,.60),n=max(1,round(H1/.17));for(let i=0;i<n;i++){const y=.03+(H1-.03)*(i+.5)/n;k.box(coat(i%2?b:a),0,y,.01+.012*(i%2),2*w-.04-.03*(i%2),(H1-.03)/n-.022,.028,{b:.004})}for(const x of [-w*.62,w*.58])k.box(M('wood',0x7b6852,{rough:.85,wear:.6}),x,H1/2,-.018,.06,H1-.02,.03,{b:.003});return true}
 return false
}
