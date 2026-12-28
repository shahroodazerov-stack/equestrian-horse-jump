// What is printed on the fences of Al Shaqab (shaqab-gear.ts). Colours, sizes and places are those of the real ones; where
// a firm had its name there is that of the ground or of its town.
import {field,page,strip,type Cell} from './real/sheet'
import {mark} from './shaqab-signs'
type C=CanvasRenderingContext2D
const wide="'Saira Variable','Barlow Condensed',Arial,sans-serif",book="Besley,Georgia,'Times New Roman',serif",arabic="'Noto Kufi Arabic','Geeza Pro','Segoe UI',Tahoma,Arial,sans-serif",navy='#14284f',white='#f1f0ec',{PI,sin,cos}=Math
const say=(c:C,s:string,x:number,y:number,size:number,o:{weight?:number,colour?:string,face?:string,gap?:number,max?:number}={})=>{c.font=`${o.weight??700} ${size}px ${o.face??wide}`;c.letterSpacing=(o.gap??0)+'px';c.textAlign='center';c.textBaseline='alphabetic';c.fillStyle=o.colour??white;c.fillText(s,x,y,o.max)}
const roll=(i:number)=>()=>(i=(i*16807)%2147483647)/2147483647
// Scratches where poles went by, the sand of the ring along the foot, paint that has gone pale at one side.
const used=(c:C,seed:number,w:number,h:number,much=1)=>{const r=roll(seed);for(let i=0;i<18*much;i++){c.globalAlpha=.08+.20*r();c.strokeStyle=r()<.7?'#f1ede2':'#0c0f16';c.lineWidth=.6+1.6*r();const x=w*r(),y=h*(.10+.84*r()),l=w*(.03+.20*r());c.beginPath();c.moveTo(x,y);c.lineTo(x+l,y+(r()-.5)*h*.014);c.stroke()}
 c.globalAlpha=1;const g=c.createLinearGradient(0,h,0,h*.84);g.addColorStop(0,'rgba(198,190,176,.55)');g.addColorStop(.4,'rgba(198,190,176,.18)');g.addColorStop(1,'rgba(198,190,176,0)');c.fillStyle=g;c.fillRect(0,h*.84,w,h*.16)}
const path=(c:C,p:readonly (readonly number[])[],close=true)=>{c.beginPath();p.forEach((q,i)=>q.length>4?c.bezierCurveTo(q[0],q[1],q[2],q[3],q[4],q[5]):q.length>2?c.quadraticCurveTo(q[0],q[1],q[2],q[3]):i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));if(close)c.closePath()}
// Star work of straight lines: ten points round a middle, and the crooked fields between two of them.
function stars(c:C,x0:number,y0:number,w:number,h:number,s:number,colour:string,line:number){
 c.save();c.beginPath();c.rect(x0,y0,w,h);c.clip();c.strokeStyle=colour;c.lineWidth=line;c.lineJoin='miter'
 for(let i=-1;i<=w/s+1;i++)for(let j=-1;j<=h/s+1;j++){const x=x0+(i+.5)*s,y=y0+(j+.5)*s;c.beginPath();for(let k=0;k<=16;k++){const a=k*PI/8+PI/16,q=s*(k%2?.20:.36);c.lineTo(x+q*cos(a),y+q*sin(a))}c.closePath();c.stroke()
  for(let k=0;k<8;k++){const a=k*PI/4+PI/8,b=a-PI/16,d=a+PI/16;c.beginPath();c.moveTo(x+s*.20*cos(b),y+s*.20*sin(b));c.lineTo(x+s*.60*cos(a-.10),y+s*.60*sin(a-.10));c.moveTo(x+s*.20*cos(d),y+s*.20*sin(d));c.lineTo(x+s*.60*cos(a+.10),y+s*.60*sin(a+.10));c.stroke()}
  c.beginPath();for(let k=0;k<8;k++){const a=k*PI/4;c.lineTo(x+s*.12*cos(a),y+s*.12*sin(a))}c.closePath();c.stroke()}
 c.restore()
}
const face=(c:C,x:number,y:number,R:number,h:number,m:number)=>{
 const g=c.createRadialGradient(x-R*.3,y-R*.35,R*.1,x,y,R);g.addColorStop(0,'#fbfaf6');g.addColorStop(1,'#e4e2da');c.fillStyle=g;c.beginPath();c.arc(x,y,R,0,7);c.fill()
 for(let i=0;i<60;i++){const a=i*PI/30,q=i%5?.95:.92;c.strokeStyle='#1b2030';c.lineWidth=R*(i%5?.010:.026);c.beginPath();c.moveTo(x+R*q*sin(a),y-R*q*cos(a));c.lineTo(x+R*.985*sin(a),y-R*.985*cos(a));c.stroke()}
 for(let i=1;i<=12;i++){const a=i*PI/6;say(c,String(i),x+R*.76*sin(a),y-R*.76*cos(a)+R*.085,R*.25,{weight:600,face:book,colour:'#1b2a55'})}
 say(c,'DOHA',x,y-R*.34,R*.12,{weight:600,face:book,colour:'#1b2a55',gap:R*.012})
 for(const [a,l,k] of [[(h+m/60)*PI/6,.46,.060],[m*PI/30,.70,.042],[4.4,.80,.012]] as const){c.strokeStyle=k<.02?'#7d1f3f':'#1b2a55';c.lineWidth=R*k;c.lineCap='round';c.beginPath();c.moveTo(x-R*.12*sin(a),y+R*.12*cos(a));c.lineTo(x+R*l*sin(a),y-R*l*cos(a));c.stroke()}
 c.fillStyle='#1b2a55';c.beginPath();c.arc(x,y,R*.05,0,7);c.fill()
}
// A rider over a fence, cut out of white.
const leap=(c:C,x:number,y:number,s:number,k:string)=>{c.save();c.translate(x,y);c.scale(s/100,s/100);c.fillStyle=c.strokeStyle=k;c.lineJoin=c.lineCap='round'
 path(c,[[-44,12],[-46,-2,-34,-12,-20,-10],[-6,-8,6,-12,14,-20],[20,-32,28,-40,36,-42],[40,-46],[42,-40],[52,-30,54,-26],[52,-20,46,-22],[38,-26,34,-22],[28,-10,24,2],[14,8,-6,8],[-24,8,-34,16]]);c.fill()
 c.lineWidth=5;for(const p of [[[20,-2],[36,4],[30,14]],[[14,2],[28,12],[20,20]],[[-36,8],[-50,20],[-44,34]],[[-30,10],[-40,26],[-30,38]]]){path(c,p,false);c.stroke()}c.lineWidth=4;path(c,[[-44,4],[-60,4,-62,22]],false);c.stroke()
 path(c,[[-4,-10],[-10,-22,-2,-34],[6,-40,12,-36],[16,-26,24,-24],[22,-20,10,-22],[6,-14,8,-8],[4,4,-2,4]]);c.fill();c.beginPath();c.arc(10,-44,6,0,7);c.fill();c.restore()}
export const shaqabSheet:Record<string,Cell>={
 // Navy, the word along the top, the mark of the ground where an arm reaches it.
 navy:page(0,0,1.5,2.6,1000,(c,w,h)=>{field(c,w,h,navy);const g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,'rgba(120,150,210,.16)');g.addColorStop(.5,'rgba(120,150,210,0)');g.addColorStop(1,'rgba(4,8,20,.22)');c.fillStyle=g;c.fillRect(0,0,w,h);say(c,'AL SHAQAB',w/2,h*.098,h*.074,{weight:600,face:book,gap:3,max:w*.84});mark(c,w/2,h*.54,w*.44,white);used(c,11,w,h)}),
 plain:page(1.55,0,1.5,2.6,1000,(c,w,h)=>{field(c,w,h,navy);say(c,'AL SHAQAB',w/2,h*.098,h*.074,{weight:600,face:book,gap:3,max:w*.84});used(c,23,w,h)}),
 tall:page(3.1,0,1.1,2.4,900,(c,w,h)=>{field(c,w,h,'#182c50');const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba(150,175,225,.20)');g.addColorStop(.6,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(0,0,w,h);say(c,'AL SHAQAB',w/2,h*.088,h*.060,{weight:600,face:book,gap:2,max:w*.86});mark(c,w/2,h*.50,w*.40,white);used(c,37,w,h,.6)}),
 // A dark teal field in a white frame that ends in a point.
 ogee:page(4.25,0,.9,2.9,1000,(c,w,h)=>{field(c,w,h,'#144a69');const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#123f5b');g.addColorStop(1,'#17587a');c.fillStyle=g;c.fillRect(0,0,w,h);say(c,'CHI',w/2,h*.40,h*.024,{weight:500,gap:1});say(c,'AL',w/2,h*.47,h*.060,{weight:600});say(c,'SHAQAB',w/2,h*.525,h*.056,{weight:600,max:w*.82});say(c,'الشقب',w/2,h*.62,h*.050,{face:arabic,weight:600});used(c,41,w,h)}),
 // Doors of a house in the old town: two leaves of planed teak with three panels each, panes of green and milk glass over them.
 door:page(5.2,0,1.0,3.1,1000,(c,w,h)=>{
  field(c,w,h,'#a55a26');const r=roll(5);for(let i=0;i<90;i++){c.globalAlpha=.10+.12*r();c.strokeStyle=r()<.5?'#6d3412':'#cf8140';c.lineWidth=1+2*r();const x=w*r();c.beginPath();c.moveTo(x,0);c.bezierCurveTo(x+6*r(),h*.3,x-6*r(),h*.6,x+4*r(),h);c.stroke()}c.globalAlpha=1
  const X=w/2,R=w*.40,Y=h*.185;c.fillStyle='#5c2e12';c.beginPath();c.arc(X,Y,R*1.06,PI,0);c.rect(X-R*1.06,Y,R*2.12,h*.215);c.fill()
  for(let i=0;i<7;i++){const a=PI+i*PI/7;for(const [q,p] of [[.42,.68],[.72,1]] as const){c.fillStyle=(i+(q>.5?1:0))%2?'#7fc9c6':'#efe5c4';c.beginPath();c.arc(X,Y,R*p,a+.035,a+PI/7-.035);c.arc(X,Y,R*q,a+PI/7-.035,a+.035,true);c.fill()}}
  c.fillStyle='#f0e4bf';c.beginPath();c.arc(X,Y,R*.36,PI,0);c.fill();for(let i=0;i<4;i++)for(let j=0;j<3;j++){c.fillStyle=['#efe5c4','#7fc9c6','#e9dcb4','#5fb3b8'][(i*2+j*3)%4];c.fillRect(X-R+i*R/2+4,Y+6+j*h*.067,R/2-8,h*.067-8)}
  for(const s of [0,1])for(const [y,e] of [[.43,.15],[.60,.18],[.80,.15]] as const){const x=w*(s?.54:.10),W=w*.36;c.fillStyle='rgba(58,24,6,.55)';c.fillRect(x,h*y,W,h*e);c.fillStyle='#b4662d';c.fillRect(x+6,h*y+7,W-10,h*e-12);c.fillStyle='rgba(255,208,150,.30)';c.fillRect(x+6,h*y+7,W-10,3);c.fillStyle='rgba(255,208,150,.22)';c.fillRect(x+6,h*y+7,3,h*e-12)}
  c.fillStyle='#2c1406';c.fillRect(w*.496,h*.40,w*.010,h*.6);c.fillStyle='#caa24a';for(const s of [-1,1]){c.beginPath();c.arc(w*(.5+s*.045),h*.655,w*.020,0,7);c.fill()}used(c,43,w,h,.7)}),
 // The head of a horse in wine red with a white mane cut into it, for the upper part of the white boards.
 neck:page(6.25,0,1.3,2.2,1000,(c,w,h)=>{
  field(c,w,h,'#f3f1ec');const p=(...q:number[][])=>path(c,q.map(v=>v.map((n,i)=>i%2?n*h:n*w)))
  // It leaves a hand of white all round, as the paint does on the real ones.
  c.fillStyle='#561029';p([.10,.50],[.06,.38,.10,.22,.20,.115],[.30,.070],[.345,.022],[.385,.062],[.435,.030],[.452,.070],[.56,.100,.70,.150,.79,.196],[.822,.222,.818,.250,.785,.266],[.72,.276,.65,.290,.585,.325],[.545,.36,.545,.41,.565,.47],[.52,.53,.26,.55,.10,.50]);c.fill()
  c.fillStyle='#f3f1ec';for(const [a,b] of [[.13,.42],[.12,.34],[.145,.262],[.195,.190]]){p([a-.10,b+.016],[a+.02,b-.018,a+.12,b-.020],[a+.05,b+.008,a-.02,b+.034]);c.fill()}c.beginPath();c.arc(.50*w,.135*h,w*.016,0,7);c.fill();used(c,47,w,h)}),
 word:page(6.25,2.25,1.3,.65,300,(c,w,h)=>{field(c,w,h,'#f3f1ec');say(c,'الشقب',w/2,h*.58,h*.50,{face:arabic,weight:500,colour:'#561029'});say(c,'AL SHAQAB',w/2,h*.88,h*.17,{weight:600,colour:'#561029',gap:3})}),
 star:page(0,2.65,1.6,2.5,1000,(c,w,h)=>{field(c,w,h,'#c9a87c');const g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,'rgba(90,60,30,.10)');g.addColorStop(1,'rgba(90,60,30,.34)');c.fillStyle=g;c.fillRect(0,0,w,h);stars(c,0,h*.5-w*.5,w,w,w,'rgba(70,44,20,.5)',w*.024);stars(c,0,h*.5-w*1.5,w,w,w,'rgba(70,44,20,.5)',w*.024);stars(c,0,h*.5+w*.5,w,w,w,'rgba(70,44,20,.5)',w*.024);c.save();c.translate(-2,-3);for(const q of [-1.5,-.5,.5])stars(c,0,h*.5+w*q,w,w,w,'#f4f1ea',w*.019);c.restore()}),
 // The watch by itself.
 watch:page(1.65,2.65,1.4,1.4,800,(c,w,h)=>{field(c,w,h,'#9a9da3');face(c,w/2,h/2,w*.492,10,8)}),
 dial:page(1.65,4.1,1.05,1.05,600,(c,w,h)=>{field(c,w,h,'#d2502a');const x=w/2,R=w*.47;c.fillStyle='#f2efe6';c.beginPath();c.arc(x,x,R,0,7);c.fill();c.strokeStyle='#26282c';for(let k=0;k<12;k++){const a=k*PI/6;c.lineWidth=2.4;c.beginPath();c.arc(x+R*.44*cos(a),x+R*.44*sin(a),R*.30,0,7);c.stroke();c.lineWidth=7;c.beginPath();c.moveTo(x+R*.80*cos(a),x+R*.80*sin(a));c.lineTo(x+R*.94*cos(a),x+R*.94*sin(a));c.stroke()}c.lineWidth=5;c.beginPath();c.arc(x,x,R*.97,0,7);c.stroke();c.lineCap='round';for(const [a,l,k] of [[5.24,.48,13],[.79,.74,9]]){c.lineWidth=k;c.beginPath();c.moveTo(x,x);c.lineTo(x+R*l*sin(a),x-R*l*cos(a));c.stroke()}}),
 // A cartwheel: cream tracery on red, four hearts, and small leaves in the corners between them.
 wheel:page(3.1,2.95,1.9,1.9,900,(c,w,h)=>{
  field(c,w,h,'#8c2c14');const x=w/2,R=w/2;c.lineJoin=c.lineCap='round'
  for(const [k,l] of [['#5a1c0a',1.55],['#efdcae',1]] as const){c.strokeStyle=k;for(let i=0;i<8;i++){c.save();c.translate(x,x);c.rotate(i*PI/4);c.scale(R/100,R/100);c.lineWidth=5.6*l
    if(i%2){c.beginPath();c.moveTo(0,-14);c.bezierCurveTo(-34,-34,-26,-76,0,-60);c.bezierCurveTo(26,-76,34,-34,0,-14);c.stroke();c.beginPath();c.moveTo(0,-60);c.lineTo(0,-88);c.stroke();c.beginPath();c.moveTo(-15,-84);c.quadraticCurveTo(0,-66,15,-84);c.stroke()}
    else{c.beginPath();c.moveTo(0,-22);c.bezierCurveTo(-14,-40,-13,-58,0,-72);c.bezierCurveTo(13,-58,14,-40,0,-22);c.stroke();c.beginPath();c.arc(0,-83,6,0,7);c.stroke()}
    c.restore()}c.lineWidth=R*.05*l;c.beginPath();c.arc(x,x,R*.13,0,7);c.stroke();c.beginPath();c.arc(x,x,R*.935,0,7);c.stroke()}used(c,53,w,h,.6)}),
 // Petals: yellow heart, a green row and a red one, white lead between them.
 petals:page(5.05,3.15,1.9,1.9,900,(c,w,h)=>{
  field(c,w,h,'#f3f1ea');const x=w/2,R=w/2;const leaf=(a:number,r0:number,r1:number,s:number,k:string|CanvasGradient)=>{c.save();c.translate(x,x);c.rotate(a);c.fillStyle=k;c.beginPath();c.moveTo(0,-r0*R);c.bezierCurveTo(-s*R,-(r0+.35*(r1-r0))*R,-s*R,-(r0+.75*(r1-r0))*R,0,-r1*R);c.bezierCurveTo(s*R,-(r0+.75*(r1-r0))*R,s*R,-(r0+.35*(r1-r0))*R,0,-r0*R);c.fill();c.restore()}
  for(let i=0;i<16;i++)leaf((i+.5)*PI/8,.52,1.02,.150,'#b9262b');for(let i=0;i<16;i++){const g=c.createLinearGradient(0,-R,0,-R*.3);g.addColorStop(0,'#2f8a2e');g.addColorStop(1,'#b7d64a');leaf(i*PI/8,.30,.97,.135,g)}
  c.fillStyle='#f3f1ea';c.beginPath();c.arc(x,x,R*.33,0,7);c.fill();const g=c.createRadialGradient(x,x,0,x,x,R*.3);g.addColorStop(0,'#ffe23a');g.addColorStop(1,'#f0b21a');c.fillStyle=g;c.beginPath();c.arc(x,x,R*.295,0,7);c.fill();used(c,59,w,h,.5)}),
 // Half a rose of brass, sawn out of one plate, dark wood behind it.
 brass:page(7.0,2.95,.9,1.8,900,(c,w,h)=>{field(c,w,h,'#43271a');const y=h/2,R=w*.97;c.lineJoin=c.lineCap='round';for(const [k,l,d] of [['#6b4a16',1.25,3],['#d9b04a',1,0]] as const){c.strokeStyle=k;c.save();c.translate(d,d);for(const q of [.98,.70,.46,.20]){c.lineWidth=R*.055*l;c.beginPath();c.arc(0,y,R*q,-PI/2-.1,PI/2+.1);c.stroke()}for(let i=-6;i<=6;i++){const a=i*PI/12;c.lineWidth=R*.034*l;c.beginPath();c.arc(R*.83*cos(a),y+R*.83*sin(a),R*.075,0,7);c.stroke();c.beginPath();c.moveTo(R*.48*cos(a),y+R*.48*sin(a));c.quadraticCurveTo(R*.60*cos(a+.16),y+R*.60*sin(a+.16),R*.68*cos(a),y+R*.68*sin(a));c.stroke();if(i%2){c.beginPath();c.moveTo(R*.2*cos(a),y+R*.2*sin(a));c.lineTo(R*.46*cos(a),y+R*.46*sin(a));c.stroke()}}c.restore()}}),
 // Brown with a frame of small steps, a rider in white, a scroll of gold at the foot.
 rider:page(7.0,4.8,.95,2.4,1000,(c,w,h)=>{field(c,w,h,'#3b2a2b');c.strokeStyle='#e9e4da';c.lineWidth=w*.018;const x0=w*.16,x1=w*.84,y0=h*.18,y1=h*.60,s=w*.034;c.beginPath();c.moveTo(x0,y1);c.lineTo(x0,y0);for(let i=0;i<10;i++){const x=x0+(x1-x0)*i/10,d=(x1-x0)/20;c.lineTo(x,y0-s);c.lineTo(x+d,y0-s);c.lineTo(x+d,y0);c.lineTo(x+2*d,y0)}c.lineTo(x1,y1);c.stroke();leap(c,w*.51,h*.42,w*.58,'#f1eee6')
  c.strokeStyle='#c39a45';c.lineWidth=w*.026;for(let i=0;i<4;i++)for(const q of [1,.62]){const x=w*(.02+.32*i),y=h*.83;c.beginPath();c.moveTo(x-w*.16*q,y);c.quadraticCurveTo(x,y-h*.085*q,x+w*.16*q,y);c.quadraticCurveTo(x,y+h*.085*q,x-w*.16*q,y);c.stroke()}used(c,61,w,h)}),
 // The long roof of the ground over its glass, on a blue print.
 roof:page(0,5.25,6.2,1.0,330,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#3a63d6');g.addColorStop(1,'#122f86');c.fillStyle=g;c.fillRect(-1,-1,w+2,h+2);c.strokeStyle='rgba(214,226,255,.30)';c.lineWidth=2;for(let i=0;i<34;i++){const x=w*i/33;c.beginPath();c.moveTo(w/2+(x-w/2)*.55,0);c.quadraticCurveTo(x,h*.2,w/2+(x-w/2)*1.12,h*.50);c.stroke()}c.fillStyle='#0f1f52';c.beginPath();c.moveTo(w*.16,h*.62);c.quadraticCurveTo(w*.5,h*.34,w*.84,h*.62);c.lineTo(w*.80,h);c.lineTo(w*.20,h);c.fill();for(let i=0;i<40;i++)for(let j=0;j<3;j++){const t=i/39,x=w*(.21+.58*t),y=h*(.56-.10*sin(PI*t)+.135*j);c.fillStyle=['#a9c4f2','#7d9fe0','#d6e2f7','#5d80cc'][(i*7+j*5)%4];c.fillRect(x,y,w*.0125,h*.10)}say(c,'AL SHAQAB',w/2,h*.965,h*.10,{weight:600,gap:6})}),
 sail:page(0,6.3,6.2,.6,190,(c,w,h)=>{field(c,w,h,'#efece4');c.strokeStyle='rgba(120,112,100,.35)';c.lineWidth=2;for(let i=1;i<7;i++){c.beginPath();c.moveTo(w*i/7,0);c.lineTo(w*i/7,h);c.stroke()}say(c,'CHI AL SHAQAB   DOHA 2026',w/2,h*.62,h*.34,{weight:500,colour:'#8b8478',gap:4})}),
 start:page(6.3,5.1,.5,1.1,440,(c,w,h)=>{field(c,w,h,navy);say(c,'START',w/2,h*.17,h*.095,{weight:700,max:w*.84});mark(c,w/2,h*.56,w*.62,white);c.fillStyle='#c22a22';c.fillRect(0,h*.93,w,h*.07)}),
 finish:page(6.3,6.25,.5,1.1,440,(c,w,h)=>{field(c,w,h,navy);say(c,'FINISH',w/2,h*.17,h*.095,{weight:700,max:w*.84});mark(c,w/2,h*.56,w*.62,white);c.fillStyle='#f1f0ec';c.fillRect(0,h*.93,w,h*.07)}),
 strip:strip(7.9,0)
}
