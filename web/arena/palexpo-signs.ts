// What hangs and stands in Palexpo with something printed on it: the boards along the grey wall of the ring, the
// name over the gate, the frame of the great screen, the flags of the nations and those of Geneva. Sizes, places and
// colours are those of December 2024 to 2026. Where a firm had its name there stands the name of the show, of a class
// or of the hall. Everything is one sheet of six rows: real/led.ts.
import {flag} from '../flags'
type C=CanvasRenderingContext2D
const wide="'Saira Variable','Barlow Condensed',Arial,sans-serif",book="Besley,Georgia,'Times New Roman',serif"
const green='#0a4a37',gold='#c9a24a',white='#f1f1ee',ink='#17191c'
type Say={weight?:number,colour?:string,align?:CanvasTextAlign,gap?:number,max?:number,face?:string,stretch?:CanvasFontStretch}
const say=(c:C,s:string,x:number,y:number,size:number,o:Say={})=>{
 c.font=`${o.weight??700} ${size}px ${o.face??wide}`;c.fontStretch=o.stretch??'normal';c.letterSpacing=(o.gap??0)+'px';c.textAlign=o.align??'center';c.textBaseline='alphabetic';c.fillStyle=o.colour??ink;c.fillText(s,x,y,o.max)
}
const rect=(c:C,f:string,x:number,y:number,w:number,h:number)=>{c.fillStyle=f;c.fillRect(x,y,w,h)}
// A row of the sheet is drawn in metres, so that a letter is as wide as it is on the board.
const metres=(c:C,w:number,h:number,long:number,high:number)=>c.scale(w/long,h/high)

// ---------------------------------------------------------------- the boards of the ring
// One after the other over 24 m, .80 m high: where each begins and how long it is.
export const boards={green:[0,6.4],white:[6.5,4.9],red:[11.5,4.7],yellow:[16.3,3.6],dark:[20,3.9]} as const
export type Board=keyof typeof boards
export const board=(c:C,w:number,h:number)=>{
 metres(c,w,h,24,.8)
 rect(c,green,0,0,6.4,.8);for(const x of [1.1,3.2,5.3]){say(c,'GENÈVE',x,.50,.30,{weight:600,colour:gold,face:book,gap:.018});say(c,'GRAND PRIX',x,.665,.092,{weight:600,colour:gold,gap:.022});rect(c,gold,x-.16,.155,.32,.014)}
 rect(c,white,6.5,0,4.9,.8);say(c,'palexpo',7.05,.545,.44,{weight:700,align:'left',colour:'#20242a'});say(c,'Genève',9.35,.545,.44,{weight:400,align:'left',colour:'#20242a'})
 rect(c,'#d3322c',11.5,0,4.7,.8);for(const x of [12.35,13.85,15.35]){rect(c,'#ffffff',x-.52,.22,1.04,.36);say(c,'TOP 10',x,.495,.28,{weight:800,colour:'#d3322c'})}
 rect(c,'#f2c200',16.3,0,3.6,.8);say(c,'Trophée de Genève',18.1,.53,.36,{weight:800,max:3.2})
 rect(c,'#2c4038',20,0,3.9,.8);say(c,'C O U P E',21.95,.40,.27,{weight:500,colour:white,face:book});say(c,'de Genève',21.95,.66,.22,{weight:500,colour:white,face:book})
}
// ---------------------------------------------------------------- the gate and what stands beside it
// Over 12 m, 1.0 m high: the head of the gate, the wall behind the stage of the winners, the clocks.
export const fittings=(c:C,w:number,h:number)=>{
 metres(c,w,h,12,1)
 rect(c,'#7b7f85',0,0,6,1);for(const [d,k] of [[.030,'#4c4f54'],[.018,'#5b5e63'],[0,'#fdfdfb']] as const)say(c,'GENÈVE 2026',3+d,.80+d,.80,{weight:700,colour:k,max:5.35})
 rect(c,green,6,0,1,1);c.fillStyle='#f4f2ea';c.beginPath();c.arc(6.5,.5,.38,0,7);c.fill();c.lineWidth=.02;c.strokeStyle=gold;c.stroke()
 for(let i=0;i<12;i++){const a=i*Math.PI/6;c.beginPath();c.moveTo(6.5+.31*Math.sin(a),.5-.31*Math.cos(a));c.lineTo(6.5+.355*Math.sin(a),.5-.355*Math.cos(a));c.strokeStyle='#14382a';c.lineWidth=i%3?.012:.026;c.stroke()}
 for(const [a,l,k] of [[2.2,.2,.03],[4.9,.29,.02]]){c.beginPath();c.moveTo(6.5,.5);c.lineTo(6.5+l*Math.sin(a),.5-l*Math.cos(a));c.strokeStyle='#14382a';c.lineWidth=k;c.stroke()}
 rect(c,'#e4e4e1',7,0,5,1);say(c,'GRAND PRIX DE GENÈVE',9.5,.15,.085,{weight:700,colour:'#4c5258',max:2.6});for(let i=0;i<10;i++)for(let j=0;j<4;j++)say(c,(i+j)%2?'GENÈVE 2026':'palexpo',7.25+i*.5,.35+j*.18,.056,{weight:700,colour:(i+j)%2?green:'#555b62',max:.34})
}
// The board over the great screen, dark green with gold: 17.9 m wide, 2.9 m high. The rest of the frame is plain.
export const head=(c:C,w:number,h:number)=>{metres(c,w,h,17.9,2.9);rect(c,green,0,0,17.9,2.9);say(c,'GENÈVE',8.95,1.72,1.02,{weight:600,colour:gold,face:book,gap:.10});say(c,'GRAND PRIX 2026',8.95,2.32,.38,{weight:600,colour:gold,gap:.09})}
export const plain=(c:C,w:number,h:number)=>rect(c,green,0,0,w,h)
// ---------------------------------------------------------------- flags
// The nations of the start list, hung upright from a truss as they are there: turned by a quarter. 22 of them, 2.2 m apart in the row.
export const nations=['SUI','FIN','CHN','AUS','IRL','SWE','USA','NED','GBR','AUT','DEN','GER','FRA','BEL','BRA','ESP','POR','NOR','CAN','ITA','JPN','MEX']
export const flags=(c:C,w:number,h:number)=>{const n=nations.length,k=w/n;rect(c,'#0b0b0c',0,0,w,h);nations.forEach((q,i)=>{c.save();c.beginPath();c.rect(i*k,0,k,h);c.clip();c.translate(i*k+k,0);c.rotate(Math.PI/2);c.scale(h/60,k/40);flag(c,q);c.restore()})}
// The white cloth over the gate, the flag of Switzerland, and that of the canton: half an eagle, and a key.
// Over 16 m, 6.7 m high.
export const cloths=(c:C,w:number,h:number)=>{
 metres(c,w,h,16,6.7)
 rect(c,'#eeeeea',0,0,4.7,6.7);c.strokeStyle='#8f9a94';c.lineWidth=.05;c.strokeRect(.75,.9,3.2,3.9);say(c,'GRAND PRIX',2.35,1.75,.46,{weight:600,colour:green,face:book,max:2.8});say(c,'DE GENÈVE',2.35,2.3,.46,{weight:600,colour:green,face:book,max:2.8});say(c,'1,60 m',2.35,4.35,.5,{weight:500,colour:'#8a7436',face:book})
 // A horse and rider over a fence, as a stamp.
 c.strokeStyle=green;c.lineWidth=.11;c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(1.2,3.55);c.quadraticCurveTo(1.75,2.95,2.35,2.95);c.quadraticCurveTo(2.9,2.98,3.15,2.7);c.moveTo(3.15,2.7);c.lineTo(3.42,2.92);c.moveTo(2.95,3.02);c.lineTo(3.2,3.38);c.moveTo(1.35,3.45);c.lineTo(1.1,3.85);c.stroke();c.lineCap='butt'
 for(const [x,s] of [[1.05,'palexpo'],[2.35,'GENÈVE'],[3.7,'1926–2026']] as const)say(c,s,x,5.75,.24,{weight:700,colour:'#4a4f54'})
 rect(c,'#d8232a',5,0,4,6.7);const cross=(x:number,y:number,s:number)=>{rect(c,'#ffffff',x-s*.17,y-s*.55,s*.34,s*1.1);rect(c,'#ffffff',x-s*.55,y-s*.17,s*1.1,s*.34)};c.save();c.translate(7,3.35);c.scale(1,6.7/4);c.translate(-7,-3.35);cross(7,3.35,2.2);c.restore()
 // Canton: 5 m of the row for a flag of 3 by 3 m.
 c.save();c.translate(10,0);c.scale(5/3,6.7/3)
 rect(c,'#ffd700',0,0,1.5,3);rect(c,'#d8232a',1.5,0,1.5,3)
 c.fillStyle='#101010';c.beginPath();c.moveTo(1.5,.35);c.lineTo(1.1,.32);c.lineTo(.92,.52);c.lineTo(.72,.62);c.lineTo(.98,.70);c.lineTo(1.12,.92);c.lineTo(.62,.70);c.lineTo(.22,.72);c.lineTo(.40,.95);c.lineTo(.20,1.12);c.lineTo(.42,1.30);c.lineTo(.24,1.52);c.lineTo(.52,1.62);c.lineTo(.40,1.86);c.lineTo(.86,1.82);c.lineTo(.62,2.22);c.lineTo(.40,2.35);c.lineTo(.82,2.36);c.lineTo(1.04,2.06);c.lineTo(1.12,2.40);c.lineTo(1.30,2.72);c.lineTo(1.5,2.78);c.fill();c.fillStyle='#d8232a';c.beginPath();c.moveTo(1.5,.10);c.lineTo(1.5,.33);c.lineTo(1.22,.31);c.lineTo(1.2,.14);c.lineTo(1.32,.2);c.fill()
 c.strokeStyle='#ffd700';c.lineWidth=.13;c.beginPath();c.moveTo(2.2,2.05);c.lineTo(2.2,.45);c.stroke();c.lineWidth=.12;for(const [x,y] of [[2.2,2.25],[2.05,2.45],[2.35,2.45]]){c.beginPath();c.arc(x,y,.13,0,7);c.stroke()}
 c.fillStyle='#ffd700';c.fillRect(2.24,.42,.44,.52);c.fillStyle='#d8232a';c.fillRect(2.42,.52,.09,.32);c.fillRect(2.33,.63,.27,.09);c.restore()
}
