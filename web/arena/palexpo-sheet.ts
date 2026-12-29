// What is printed on the fences of Geneva (palexpo-gear.ts). Colours, sizes and places are those of the real ones; where
// a firm had its name there is that of the town, of the show or of its hall.
import {field,page,strip,type Cell} from './real/sheet'
type C=CanvasRenderingContext2D
const wide="'Saira Variable','Barlow Condensed',Arial,sans-serif",book="Besley,Georgia,'Times New Roman',serif",green='#105f4a',gold='#e9c63e',ink='#17181a'
const say=(c:C,s:string,x:number,y:number,size:number,o:{weight?:number,colour?:string,face?:string,gap?:number,max?:number}={})=>{c.font=`${o.weight??700} ${size}px ${o.face??wide}`;c.letterSpacing=(o.gap??0)+'px';c.textAlign='center';c.textBaseline='alphabetic';c.fillStyle=o.colour??ink;c.fillText(s,x,y,o.max)}
// A horse and rider over a fence in four strokes, the way a stamp has them. s is as wide as it gets.
const leap=(c:C,x:number,y:number,s:number,k:string)=>{c.save();c.translate(x,y);c.scale(s/100,s/100);c.strokeStyle=k;c.lineCap=c.lineJoin='round';c.lineWidth=7;const go=(...p:number[][])=>{c.beginPath();c.moveTo(p[0][0],p[0][1]);for(const q of p.slice(1))q.length>2?c.quadraticCurveTo(q[0],q[1],q[2],q[3]):c.lineTo(q[0],q[1]);c.stroke()}
 go([-48,20],[-30,-2,-8,-4],[14,-4,26,-20],[32,-26]);go([32,-26],[46,-14]);go([14,-2],[30,4],[24,16]);go([-46,22],[-30,24],[-26,36]);go([-2,-8],[2,-26],[14,-18]);c.beginPath();c.arc(5,-34,6,0,7);c.fillStyle=k;c.fill();c.restore()}
// Bolts, a scratch at the height of a pole, dust along the foot.
const used=(c:C,r:()=>number,w:number,h:number)=>{for(let i=0;i<16;i++){c.globalAlpha=.10+.16*r();c.strokeStyle=r()<.6?'#f4f0e6':'#16110c';c.lineWidth=.6+1.4*r();const x=w*r(),y=h*(.18+.75*r()),l=w*(.04+.22*r());c.beginPath();c.moveTo(x,y);c.lineTo(x+l,y+(r()-.5)*h*.012);c.stroke()}c.globalAlpha=1;const g=c.createLinearGradient(0,h,0,h*.88);g.addColorStop(0,'rgba(196,184,166,.50)');g.addColorStop(1,'rgba(196,184,166,0)');c.fillStyle=g;c.fillRect(0,h*.88,w,h*.12)}
export const palexpoSheet:Record<string,Cell>={
 arch:page(0,0,1.1,3.5,900,(c,w,h)=>{field(c,w,h,green);leap(c,w/2,h*.135,w*.42,gold);say(c,'GENÈVE',w/2,h*.222,h*.036,{weight:600,face:book,colour:gold,gap:1.2,max:w*.74});let i=7;used(c,()=>(i=(i*16807)%2147483647)/2147483647,w,h)}),
 black:page(1.2,0,1.3,3.2,800,(c,w,h)=>{field(c,w,h,'#1a1b1d');c.strokeStyle='#e9e8e3';c.lineWidth=3;c.beginPath();c.roundRect(w*.22,h*.075,w*.56,h*.075,h*.02);c.stroke();say(c,'PALEXPO',w/2,h*.124,h*.032,{weight:700,colour:'#f1f0ec',gap:2,max:w*.48});let i=31;used(c,()=>(i=(i*16807)%2147483647)/2147483647,w,h)}),
 gable:page(2.6,0,1.25,3.4,800,(c,w,h)=>{
  field(c,w,h,'#12402f');c.strokeStyle='#f2f1ec';c.lineWidth=w*.032;c.lineJoin='miter';const m=w*.09,top=h*.19;c.beginPath();c.moveTo(m,h-m*.8);c.lineTo(m,top+m*.35);c.lineTo(w/2,m*1.15);c.lineTo(w-m,top+m*.35);c.lineTo(w-m,h-m*.8);c.closePath();c.stroke()
  // A window with four panes under the ridge, the word down the front of the house.
  c.fillStyle='#f2f1ec';for(const a of [0,1])for(const b of [0,1])c.fillRect(w*.39+a*w*.12,h*.20+b*w*.12,w*.10,w*.10);say(c,'GENÈVE',w/2,h*.40,h*.040,{weight:600,face:book,colour:'#f2f1ec',gap:2,max:w*.66});say(c,'depuis 1926',w/2,h*.44,h*.023,{weight:500,colour:'#f2f1ec',gap:1,max:w*.6});let i=77;used(c,()=>(i=(i*16807)%2147483647)/2147483647,w,h)}),
 // White, a horse's neck in one sweep of green, two thinner ones in blue behind it.
 disc:page(4,0,2.2,2.2,700,(c,w,h)=>{
  field(c,w,h,'#f4f3ee');c.lineCap='round';const p=(k:string,l:number,...q:number[])=>{c.strokeStyle=k;c.lineWidth=l*w;c.beginPath();c.moveTo(q[0]*w,q[1]*h);c.bezierCurveTo(q[2]*w,q[3]*h,q[4]*w,q[5]*h,q[6]*w,q[7]*h);c.stroke()}
  p('#24519c',.030,.20,.84,.26,.52,.42,.30,.62,.24);p('#24519c',.022,.28,.88,.34,.60,.46,.42,.60,.36)
  c.fillStyle='#3f9d35';c.beginPath();c.moveTo(.36*w,.90*h);c.bezierCurveTo(.40*w,.62*h,.46*w,.40*h,.62*w,.27*h);c.lineTo(.655*w,.17*h);c.lineTo(.70*w,.27*h);c.bezierCurveTo(.80*w,.36*h,.86*w,.46*h,.885*w,.55*h);c.bezierCurveTo(.87*w,.62*h,.81*w,.62*h,.78*w,.575*h);c.bezierCurveTo(.70*w,.55*h,.65*w,.55*h,.62*w,.57*h);c.bezierCurveTo(.60*w,.72*h,.62*w,.82*h,.66*w,.90*h);c.closePath();c.fill()
  c.fillStyle='#f4f3ee';c.beginPath();c.arc(.705*w,.365*h,.016*w,0,7);c.fill()}),
 // The arms of Geneva: half an eagle on gold, a key on red.
 shield:page(4,2.3,1.4,1.4,500,(c,w,h)=>{
  field(c,w,h,'#ffd21c');c.fillStyle='#d3222a';c.fillRect(w/2,-1,w/2+2,h+2);c.save();c.translate(w*.12,h*.12);c.scale(w*.76/3,h*.76/3)
  c.fillStyle='#101010';c.beginPath();const q=[[1.5,.35],[1.1,.32],[.92,.52],[.72,.62],[.98,.70],[1.12,.92],[.62,.70],[.22,.72],[.40,.95],[.20,1.12],[.42,1.30],[.24,1.52],[.52,1.62],[.44,1.86],[.80,1.80],[1.02,1.98],[.86,2.24],[.62,2.30],[.80,2.42],[1.04,2.36],[1.12,2.62],[1.32,2.44],[1.5,2.7]];q.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill()
  c.strokeStyle='#ffd21c';c.lineWidth=.13;c.beginPath();c.moveTo(2.2,2.05);c.lineTo(2.2,.45);c.stroke();c.lineWidth=.12;for(const [x,y] of [[2.2,2.25],[2.05,2.45],[2.35,2.45]]){c.beginPath();c.arc(x,y,.13,0,7);c.stroke()}c.fillStyle='#ffd21c';c.fillRect(2.24,.42,.44,.52);c.fillStyle='#d3222a';c.fillRect(2.42,.52,.09,.32);c.fillRect(2.33,.63,.27,.09);c.restore()}),
 // The clock that hangs on the green posts.
 clock:page(5.5,2.3,1.2,1.65,660,(c,w,h)=>{
  field(c,w,h,green);const y=h*.40,R=w*.40;c.fillStyle='#f6f4ec';c.beginPath();c.arc(w/2,y,R,0,7);c.fill();c.strokeStyle=gold;c.lineWidth=5;c.stroke();for(let i=0;i<60;i++){const a=i*Math.PI/30,q=i%5?.93:.84;c.strokeStyle='#143a2b';c.lineWidth=i%5?1.6:5;c.beginPath();c.moveTo(w/2+R*q*Math.sin(a),y-R*q*Math.cos(a));c.lineTo(w/2+R*.97*Math.sin(a),y-R*.97*Math.cos(a));c.stroke()}
  for(const [a,l,k] of [[1.92,.50,11],[2.93,.76,7]]){c.strokeStyle='#143a2b';c.lineWidth=k;c.lineCap='round';c.beginPath();c.moveTo(w/2,y);c.lineTo(w/2+R*l*Math.sin(a),y-R*l*Math.cos(a));c.stroke()}say(c,'GENÈVE',w/2,h*.90,h*.115,{weight:600,face:book,colour:gold,gap:2,max:w*.84})}),
 name:page(0,3.7,6.4,.85,230,(c,w,h)=>{field(c,w,h,'#17181a');const s=['P','A','L','E','X','P','O'];s.forEach((q,i)=>say(c,q,w*(.17+.11*i),h*.70,h*.56,{weight:600,colour:'#f3f2ee'}))}),
 start:page(6.4,0,.5,1.1,440,(c,w,h)=>{field(c,w,h,green);c.fillStyle='#f2c417';c.fillRect(0,0,w,h*.016);c.fillRect(0,h*.984,w,h*.02);say(c,'DÉPART',w/2,h*.20,h*.085,{weight:700,colour:gold,max:w*.84});leap(c,w/2,h*.52,w*.66,gold)}),
 finish:page(6.9,0,.5,1.1,440,(c,w,h)=>{field(c,w,h,green);c.fillStyle='#f2c417';c.fillRect(0,0,w,h*.016);c.fillRect(0,h*.984,w,h*.02);say(c,'ARRIVÉE',w/2,h*.20,h*.085,{weight:700,colour:gold,max:w*.84});leap(c,w/2,h*.52,w*.66,gold)}),
 strip:strip(7.6,0)
}
