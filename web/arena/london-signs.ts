// What is printed on the South Grounds in the week of the show. Places, sizes and colours are those of 2024 and 2025: navy for the
// tour and its watchmaker, turquoise and black for those who pay for a side of the ring. Where a firm had its name stands the name
// of the show, of the town or of one of our own houses.
import {letter,boardsAt} from './sponsors'
import type {Panel,Pen} from './real/ribbon'

const wide="'Saira Variable','Barlow Condensed',Arial,sans-serif",book='Besley,Georgia,serif'
export const navy='#22356a',deep='#1a284f',pale='#eef0f2',lagoon='#4ea6c4',ink='#14161b'
const say=(c:Pen,t:string,x:number,y:number,big:number,o:{ink?:string,face?:string,weight?:number,gap?:number,align?:CanvasTextAlign,max?:number}={})=>{c.fillStyle=o.ink??pale;c.font=`${o.weight??650} ${big}px ${o.face??wide}`;c.letterSpacing=(o.gap??.02)*big+'px';c.textAlign=o.align??'center';c.textBaseline='middle';c.fillText(t,x,y,o.max);c.letterSpacing='0px'}
const fill=(c:Pen,w:number,h:number,k:string)=>{c.fillStyle=k;c.fillRect(0,0,w,h)}
// The mark of the show: the lantern of the hospital, cut from one piece. x is its middle, y its foot, h how high.
export function lantern(c:Pen,x:number,y:number,h:number,k=pale){
 c.save();c.translate(x,y);c.scale(h/100,-h/100);c.fillStyle=k;c.fillRect(-19,0,38,5);c.fillRect(-15,8,5,34);c.fillRect(10,8,5,34);c.fillRect(-4,8,8,34);c.fillRect(-19,45,38,4)
 c.beginPath();c.moveTo(-14,52);c.bezierCurveTo(-15,70,-7,74,-2,82);c.lineTo(2,82);c.bezierCurveTo(7,74,15,70,14,52);c.closePath();c.fill();c.fillRect(-1.2,80,2.4,20);c.beginPath();c.arc(0,87,3.4,0,7);c.fill();c.restore()
}
// The union flag as it is sewn, small beside a name.
export function jack(c:Pen,x:number,y:number,w:number){
 const h=w/2;c.save();c.translate(x-w/2,y-h/2);c.beginPath();c.rect(0,0,w,h);c.clip();fill(c,w,h,'#1f2f6b');const line=(a:number,b:number,d:number,e:number,t:number,k:string)=>{c.strokeStyle=k;c.lineWidth=t;c.beginPath();c.moveTo(a,b);c.lineTo(d,e);c.stroke()}
 for(const [t,k] of [[h*.2,'#f1f0ec'],[h*.07,'#c22032']] as const){line(0,0,w,h,t,k);line(0,h,w,0,t,k)}for(const [t,k] of [[h*.34,'#f1f0ec'],[h*.2,'#c22032']] as const){line(w/2,0,w/2,h,t,k);line(0,h/2,w,h/2,t,k)}c.restore()
}
const show=(c:Pen,w:number,h:number)=>{lantern(c,w*.10,h*.84,h*.72);say(c,'CHELSEA SUMMER',w*.2,h*.38,h*.27,{align:'left'});say(c,'INTERNATIONAL HORSE SHOW',w*.2,h*.68,h*.17,{align:'left',weight:500,gap:.05})}
const firms=boardsAt(9)
// The ribbon round the ring. Numbers are used in london.ts.
export const panels:readonly Panel[]=[
 {w:4.8,draw:(c,w,h)=>{fill(c,w,h,navy);show(c,w,h)}},                                                           // 0 the show
 {w:4.8,draw:(c,w,h)=>{fill(c,w,h,navy);say(c,'LONDON',w*.46,h*.54,h*.52,{weight:750});say(c,'2026',w*.86,h*.55,h*.34,{weight:450})}},    // 1 the town
 {w:5.8,draw:(c,w,h)=>{fill(c,w,h,'#23305f');letter(c,{...firms[0],paper:'#23305f',ink:pale},w,h,.5)}},                    // 2 our house of the show
 {w:5.8,draw:(c,w,h)=>{fill(c,w,h,lagoon);say(c,'TITE STREET',w/2,h*.36,h*.23,{face:book,weight:500,gap:.10});say(c,'SPARKLING',w/2,h*.66,h*.36,{face:book,weight:600,gap:.16})}}, // 3 turquoise
 {w:7.7,draw:(c,w,h)=>{fill(c,w,h,ink);say(c,'TWO THOUSAND SECONDS A SEASON',w*.36,h*.40,h*.19,{weight:500,align:'center'});say(c,'BELLAMY HORSEBOXES',w*.36,h*.68,h*.24,{weight:700});c.strokeStyle='#d7d9da';c.lineWidth=h*.03;c.strokeRect(w*.74,h*.26,w*.2,h*.48);say(c,'V. 7',w*.84,h*.52,h*.32,{weight:800})}},  // 4 black
 {w:5.8,draw:(c,w,h)=>{fill(c,w,h,'#2a2d33');say(c,'Garrod & Sons',w/2,h*.42,h*.44,{face:book,weight:600});say(c,'FARRIERS  SW1',w/2,h*.78,h*.16,{gap:.16,weight:500})}},                                      // 5 wood shavings black
 {w:5.8,draw:(c,w,h)=>{fill(c,w,h,'#3f92b9');say(c,'THE PHEASANTRY',w/2,h*.53,h*.40,{weight:650,gap:.10})}},                 // 6 blue
 {w:3.9,draw:(c,w,h)=>{fill(c,w,h,'#a72a35');say(c,'KING’S ROAD',w/2,h*.40,h*.30);say(c,'SADDLERY',w/2,h*.72,h*.24,{weight:450,gap:.2})}},   // 7 red
 {w:3.9,draw:(c,w,h)=>{fill(c,w,h,'#cfd6da');say(c,'swan walk',w/2,h*.40,h*.36,{ink:'#22335f',face:book,weight:600});say(c,'physic garden tea',w/2,h*.74,h*.17,{ink:'#22335f',weight:500})}}, // 8 pale
 {w:7.7,draw:(c,w,h)=>{fill(c,w,h,deep);say(c,'GRAND PRIX OF LONDON',w*.42,h*.38,h*.27,{weight:700});say(c,'SATURDAY  1.60 M',w*.42,h*.70,h*.19,{weight:450,gap:.1});jack(c,w*.86,h*.52,h*.86)}} // 9 the class
]
// Cloths as wide as they are: the wall behind whoever is interviewed, the towers, the front of the stage.
export const wall=(cols:number,rows:number)=>(c:Pen,w:number,h:number)=>{
 const g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,'#284078');g.addColorStop(.6,navy);g.addColorStop(1,deep);c.fillStyle=g;c.fillRect(0,0,w,h);const a=w/cols,b=h/rows
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const x=a*(i+.5),y=b*(j+.5),k=(i+j*2)%3;if(k===0)lantern(c,x,y+b*.32,b*.62);else if(k===1){say(c,'LONDON',x,y,min(b*.34,a*.2),{weight:750})}else{c.save();c.translate(x-a*.42,y-b*.3);letter(c,{...firms[0],paper:navy,ink:pale},a*.84,b*.6,.5);c.restore()}}
}
const min=Math.min
export const head=(c:Pen,w:number,h:number)=>{fill(c,w,h,navy);say(c,'CHELSEA SUMMER INTERNATIONAL',w/2,h*.22,h*.13,{weight:500,gap:.06});say(c,'LONDON',w/2,h*.56,h*.46,{weight:780,gap:.03});jack(c,w/2,h*.88,h*.26)}
export const leg=(c:Pen,w:number,h:number)=>{fill(c,w,h,navy);lantern(c,w/2,h*.22,h*.13);lantern(c,w/2,h*.52,h*.13);say(c,'SW3',w/2,h*.74,w*.26,{weight:500,gap:.1})}
export const stage=(c:Pen,w:number,h:number)=>{fill(c,w,h,navy);say(c,'LONDON',w/2,h*.50,h*.62,{weight:780,gap:.03});for(const e of [.2,.8]){lantern(c,w*e-h*.9,h*.84,h*.7);say(c,'CHELSEA SUMMER',w*e-h*.4,h*.40,h*.20,{align:'left',weight:600});say(c,'INTERNATIONAL HORSE SHOW',w*e-h*.4,h*.64,h*.13,{align:'left',weight:450})}}
export const digit=(n:string)=>(c:Pen,w:number,h:number)=>{fill(c,w,h,navy);say(c,n,w/2,h*.55,h*.66,{weight:760})}
export const tower=(c:Pen,w:number,h:number)=>{fill(c,w,h,deep);letter(c,{...firms[0],paper:deep,ink:pale},w,h,.5,1.1)}
// The ring of hours round the picture on the tower at the far corner, in pink gold on black, as a pilot's watch has it.
export const bezel=(hole:number)=>(c:Pen,w:number,_h:number)=>{
 const m=w/2;c.clearRect(0,0,w,w);const ring=(r:number,k:string)=>{c.fillStyle=k;c.beginPath();c.arc(m,m,r,0,7);c.fill()}
 c.fillStyle='#17181c';c.fillRect(0,0,w,w);ring(m*.985,'#24252a');ring(m*.965,'#101115');const g=c.createLinearGradient(0,0,w,w);g.addColorStop(0,'#d99a8c');g.addColorStop(.45,'#b06a5e');g.addColorStop(1,'#8d4c44');c.fillStyle=g;c.beginPath();c.arc(m,m,m*.94,0,7);c.fill();ring(m*(hole+.035),'#1a1114')
 c.translate(m,m);for(let i=0;i<24;i++){c.save();c.rotate(i*Math.PI/12);const r=-m*(.94+hole+.035)/2;if(i===0){c.fillStyle='#f0e6df';c.beginPath();c.moveTo(-m*.045,r-m*.045);c.lineTo(m*.045,r-m*.045);c.lineTo(0,r+m*.045);c.fill()}else if(i%2===0)say(c,String(i),0,r,m*.105,{ink:'#2a1512',weight:600});else{c.fillStyle='#2a1512';c.beginPath();c.arc(0,r,m*.011,0,7);c.fill()}c.restore()}
}
// What stands on the picture for as long as nobody rides.
export const crest=(c:Pen,w:number,h:number)=>{fill(c,w,h,navy);lantern(c,w/2,h*.62,h*.46);say(c,'LONDON',w/2,h*.80,min(h*.15,w*.2),{weight:760})}
