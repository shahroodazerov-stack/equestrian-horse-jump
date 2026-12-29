// What is printed and what glows in the stadium in the week of the show. Places, sizes and colours are those of 2021 to 2024: a
// strong blue for the house of the show, on the wall of the stands, on the cloths along the way and on the two big pictures beside
// the marathon gate; one side of the ring in grey, one in red, some boards in cream. Where a firm had its name stands the name of
// the show, of the town or of one of our own houses. The words on the gutter are those that stand there all year.
import type {Panel,Pen} from './real/ribbon'
import type {Works} from './real/works'

const {min,max}=Math
const wide="'Saira Variable','Barlow Condensed',Arial,sans-serif",book='Besley,Georgia,serif',narrow='"Barlow Condensed",Arial,sans-serif'
export const blue='#1d3f94',navy='#14265c',pale='#eef0f2',cream='#e9e6da',red='#c3242f',grey='#5d6166'
type Say={ink?:string,face?:string,weight?:number,gap?:number,align?:CanvasTextAlign,max?:number}
export const say=(c:Pen,t:string,x:number,y:number,big:number,o:Say={})=>{c.fillStyle=o.ink??pale;c.font=`${o.weight??650} ${big}px ${o.face??wide}`;c.letterSpacing=(o.gap??.02)*big+'px';c.textAlign=o.align??'center';c.textBaseline='middle';c.fillText(t,x,y,o.max);c.letterSpacing='0px'}
export const fill=(c:Pen,w:number,h:number,k:string)=>{c.fillStyle=k;c.fillRect(0,0,w,h)}
// Blue cloth and blue pictures run from a lighter to a deeper corner.
export const deepen=(c:Pen,w:number,h:number,a='#2450ab',b='#152a68')=>{const g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.fillRect(0,0,w,h)}
// The mark of the show: a post of the stadium with its painted rings. x its middle, y its foot, h how high.
export function post(c:Pen,x:number,y:number,h:number,k=pale){
 const w=h*.17;c.fillStyle=k;c.fillRect(x-w/2,y-h*.16,w,h*.16);c.fillRect(x-w/2,y-h*.66,w,h*.06);c.fillRect(x-w/2,y-h*.28,w,h*.05)
 for(let i=0;i<3;i++){const b=y-h*(.32+.095*i);c.beginPath();c.moveTo(x-w/2,b);c.lineTo(x,b-h*.07);c.lineTo(x+w/2,b);c.lineTo(x+w/2,b-h*.045);c.lineTo(x,b-h*.115);c.lineTo(x-w/2,b-h*.045);c.closePath();c.fill()}
 c.fillRect(x-w/2,y-h*.84,w,h*.12);c.beginPath();c.moveTo(x-w/2,y-h*.84);c.lineTo(x-h*.30,y-h);c.lineTo(x-h*.20,y-h);c.lineTo(x,y-h*.90);c.lineTo(x+h*.20,y-h);c.lineTo(x+h*.30,y-h);c.lineTo(x+w/2,y-h*.84);c.closePath();c.fill()
}
const show=(c:Pen,w:number,h:number,k=pale)=>{post(c,w*.09,h*.86,h*.72,k);say(c,'STOCKHOLM',w*.16,h*.37,h*.36,{align:'left',weight:760,ink:k});say(c,'HORSE WEEK  JUNE 2026',w*.16,h*.72,h*.18,{align:'left',weight:480,gap:.08,ink:k})}
// The boards round the ring, light panels all of them. Numbers are used in stockholm-show.ts.
export const panels:readonly Panel[]=[
 {w:5.8,draw:(c,w,h)=>{fill(c,w,h,navy);show(c,w,h)}},                                                              // 0 the show
 {w:4.6,draw:(c,w,h)=>{fill(c,w,h,grey);say(c,'NORDANSKOG',w/2,h*.54,h*.44,{face:book,weight:560,gap:.16,ink:'#d6d8d6'})}},                 // 1 grey, over and over
 {w:5.8,draw:(c,w,h)=>{fill(c,w,h,red);say(c,'ROSLAG',w*.44,h*.53,h*.46,{weight:780});c.strokeStyle=pale;c.lineWidth=h*.05;c.beginPath();c.arc(w*.86,h*.5,h*.24,0,7);c.stroke();c.beginPath();c.arc(w*.86,h*.5,h*.09,0,7);c.stroke()}},   // 2 red
 {w:3.9,draw:(c,w,h)=>{fill(c,w,h,red);say(c,'Bageri Lindroth',w/2,h*.53,h*.42,{face:book,weight:600})}},                                        // 3 red
 {w:5.8,draw:(c,w,h)=>{fill(c,w,h,navy);say(c,'URMAKARE SANDELL',w/2,h*.42,h*.34,{face:book,weight:620,gap:.06});say(c,'STOCKHOLM 1889',w/2,h*.76,h*.15,{weight:500,gap:.2})}},   // 4 the watchmaker
 {w:3.9,draw:(c,w,h)=>{fill(c,w,h,'#101318');say(c,'NORRBY FODER',w/2,h*.53,h*.36,{weight:720})}},                                           // 5 black
 {w:5.8,draw:(c,w,h)=>{fill(c,w,h,navy);say(c,'GRAND PRIX OF STOCKHOLM',w/2,h*.38,h*.27,{weight:720});say(c,'SATURDAY  1.60 M  AGAINST THE CLOCK',w/2,h*.72,h*.15,{weight:450,gap:.1})}}, // 6 the class
 {w:4.4,draw:(c,w,h)=>{fill(c,w,h,cream);say(c,'Sadelmakare Ekdahl',w/2,h*.44,h*.32,{face:book,weight:600,ink:'#25282c'});say(c,'ÖSTERMALM',w/2,h*.76,h*.15,{ink:'#25282c',gap:.2,weight:500})}} // 7 cream
]
// The cloths along the way between the banks of seats: blue, four of them, in no order.
const cloths:((c:Pen,w:number,h:number)=>void)[]=[
 (c,w,h)=>{deepen(c,w,h);say(c,'URMAKARE SANDELL',w/2,h*.52,h*.36,{face:book,weight:600,gap:.05})},
 (c,w,h)=>{deepen(c,w,h);show(c,w,h)},
 (c,w,h)=>{deepen(c,w,h);say(c,'NORDANSKOG',w*.32,h*.52,h*.26,{face:book,weight:560,gap:.12});say(c,'Hästkliniken Roslag',w*.76,h*.52,h*.34,{weight:700})},
 (c,w,h)=>{deepen(c,w,h,'#24489c','#172d70');say(c,'Bageri Lindroth',w*.27,h*.52,h*.38,{face:book,weight:600});say(c,'NORRBY FODER',w*.74,h*.52,h*.24,{weight:640,gap:.06})}]
export const banners=cloths.length
export const banner=(k:Works,i:number)=>k.print.face('cloth'+i%banners,k.low?256:512,k.low?38:76,cloths[i%banners])
// The boards on the wall of the stands: four metres each. Blue, blue, red, cream, as they came from the van.
const wall:((c:Pen,w:number,h:number)=>void)[]=[
 (c,w,h)=>{deepen(c,w,h);say(c,'URMAKARE SANDELL',w/2,h*.44,h*.27,{face:book,weight:620,gap:.04});say(c,'STOCKHOLM 1889',w/2,h*.72,h*.12,{gap:.2,weight:500})},
 (c,w,h)=>{deepen(c,w,h);show(c,w,h)},
 (c,w,h)=>{fill(c,w,h,red);say(c,'ROSLAG',w/2,h*.52,h*.33,{weight:780})},
 (c,w,h)=>{fill(c,w,h,cream);say(c,'Sadelmakare Ekdahl',w/2,h*.44,h*.24,{face:book,weight:600,ink:'#25282c'});say(c,'ÖSTERMALM',w/2,h*.72,h*.11,{ink:'#25282c',gap:.2,weight:500})},
 (c,w,h)=>{fill(c,w,h,'#dfe6ea');say(c,'nordanskog',w/2,h*.52,h*.36,{weight:700,ink:'#28407e'})},
 (c,w,h)=>{deepen(c,w,h,'#1f2f62','#111d45');say(c,'NORRBY FODER',w/2,h*.52,h*.28,{weight:700})}]
export const walls=wall.length
export const wallBoard=(k:Works,i:number)=>k.print.face('wall'+i%walls,k.low?216:432,k.low?56:112,wall[i%walls])
// The words on the gutter over the marathon gate, dark on the grey steel, in nine pieces that follow the curve.
export const welcome=(c:Pen,w:number,h:number)=>{c.clearRect(0,0,w,h);fill(c,w,h,'#f0efe8');c.save();c.translate(w/2,h*.53);c.font=`800 ${h*.80}px ${wide}`;c.letterSpacing=h*.10+'px';const t='VÄLKOMMEN  TILL  STOCKHOLMS  STADION',m=c.measureText(t).width;c.letterSpacing='0px';c.scale(w*.94/Math.max(m,1),1);say(c,t,0,0,h*.80,{ink:'#1d2836',weight:800,gap:.125});c.restore()}
// The flag of the week on 60 by 40, blue with the post of the stadium.
export const week=(c:CanvasRenderingContext2D)=>{c.fillStyle='#1f3a86';c.fillRect(0,0,60,40);post(c,15,33,26);say(c,'STOCKHOLM',39,17,5.6,{weight:760,max:34});say(c,'HORSE WEEK',39,24,3.6,{weight:560,gap:.12,max:34})}
// The frames of the two pictures beside the gate, over and under the picture.
export const frame=(c:Pen,w:number,h:number)=>{deepen(c,w,h,'#24479c','#1a3480');post(c,w*.09,h*.88,h*.76);post(c,w*.91,h*.88,h*.76);say(c,'STOCKHOLM HORSE WEEK',w/2,h*.54,h*.5,{weight:640,gap:.05})}
// The wall where a rider is asked how it was, and the big cloth beside the tent with the picture of the marathon gate on it.
export const press=(cols:number,rows:number)=>(c:Pen,w:number,h:number)=>{deepen(c,w,h,'#22428f','#152a68');const a=w/cols,b=h/rows
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const x=a*(i+.5),y=b*(j+.5),k=(i+j*2)%3;if(k===0)post(c,x,y+b*.34,b*.66);else say(c,k===1?'STOCKHOLM':'SANDELL',x,y,min(b*.30,a*.17),k===1?{weight:760}:{face:book,weight:600})}}
export const portal=(c:Pen,w:number,h:number)=>{
 deepen(c,w,h,'#2448a0','#16296a');say(c,'STOCKHOLM',w*.27,h*.15,h*.12,{weight:780});say(c,'HORSE WEEK 2026',w*.27,h*.26,h*.055,{weight:480,gap:.12})
 // Drawn as a printer sets it: brick in two tones, the arch cut out.
 const x0=w*.04,x1=w*.50,y0=h*.36;c.fillStyle='#8b6b58';c.fillRect(x0,y0,x1-x0,h-y0);c.fillStyle='#a08270';for(let j=0;j<16;j++)for(let i=0;i<12;i++)if((i*7+j*5)%4===0)c.fillRect(x0+(i+(j%2)*.5)*(x1-x0)/12.6,y0+j*(h-y0)/16,(x1-x0)/14,(h-y0)/19)
 c.fillStyle='#d9e4ea';const m=(x0+x1)/2,r=(x1-x0)*.27;c.beginPath();c.moveTo(m-r,h);c.lineTo(m-r,h*.72);c.arc(m,h*.72,r,Math.PI,0);c.lineTo(m+r,h);c.closePath();c.fill();c.fillStyle='#45413d';c.fillRect(x0,y0-h*.02,x1-x0,h*.03);for(let i=0;i<14;i++)c.fillRect(x0+i*(x1-x0)/14,y0-h*.055,(x1-x0)/30,h*.04)
 for(let j=0;j<4;j++)for(let i=0;i<3;i++){const x=w*(.60+.15*i),y=h*(.18+.2*j),k=(i+j)%4;if(k===0)post(c,x,y+h*.065,h*.13);else say(c,['','SANDELL','NORDANSKOG','Hästkliniken Roslag'][k],x,y,h*.045,{face:k<3?book:wide,weight:600})}
 c.fillStyle='#ffd23c';c.fillRect(w*.60-h*.04,h*.93-h*.012,h*.2,h*.024)
}
// The front of the tables in the tent: colours change with the house that has the table.
const tables:((c:Pen,w:number,h:number)=>void)[]=[
 (c,w,h)=>{fill(c,w,h,'#1b2f6d');say(c,'URMAKARE SANDELL',w/2,h*.52,h*.42,{face:book,weight:600})},(c,w,h)=>{fill(c,w,h,'#e8e6de');say(c,'Sadelmakare Ekdahl',w/2,h*.52,h*.42,{ink:'#24303f',face:book,weight:600})},
 (c,w,h)=>{fill(c,w,h,'#b92a31');say(c,'ROSLAG',w/2,h*.52,h*.46,{weight:760})},(c,w,h)=>{fill(c,w,h,'#d9e0e4');say(c,'nordanskog',w/2,h*.52,h*.5,{ink:'#28407e',weight:700})}]
export const tableCloth=(k:Works,i:number)=>k.print.face('table'+i%4,k.low?200:384,k.low?26:50,tables[i%4])
// The back of a light panel's picture while nobody rides.
export const crest=(c:Pen,w:number,h:number)=>{deepen(c,w,h,'#2148a6','#132560');post(c,w/2,h*.62,h*.46);say(c,'STOCKHOLM',w/2,h*.78,min(h*.17,w*.13),{weight:780});say(c,'GRAND PRIX',w/2,h*.90,max(h*.06,5),{weight:480,gap:.2})}
export const block=(c:Pen,w:number,h:number)=>{fill(c,w,h,navy);show(c,w,h)}
export {narrow}
