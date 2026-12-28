// The skin of the castle of Chantilly: limestone in courses with five hundred years of rain on it, the lower storey cut
// into bands, lead and slate that have gone grey in lanes, and its windows with their stone crosses. One picture holds
// all of it, painted from the colours of the photographs, and every wall takes its part by the metre: one mesh, one draw.
import * as T from 'three'
import {rand} from '../mesh'
import type {P3} from './body'
import type {Face} from './joinery'

const {PI,floor,hypot,max,min}=Math
type Pen=CanvasRenderingContext2D
type Ink=readonly [number,number,number]
const W=2048,H=1024,U=20,S=28
// Strips that run on by the metre: x, y, width, height in dots, twenty to a metre.
const strips={wall:[0,0,1024,440],band:[0,444,1024,136],lead:[1024,0,1024,300],slate:[1024,304,1024,272]} as const
// Single things, 28 dots to a metre: where, and how many metres wide and high.
const things={
 tall0:[0,590,2.55,6.3],tall1:[74,590,2.55,6.3],tall2:[148,590,2.55,6.3],
 round0:[222,590,2.3,5.2],round1:[290,590,2.3,5.2],round2:[358,590,2.3,5.2],
 small0:[426,590,2,3.9],small1:[486,590,2,3.9],small2:[546,590,2,3.9],small3:[606,590,2,3.9],
 dormer0:[666,590,3.5,5.1],dormer1:[768,590,3.5,5.1],dormer2:[870,590,3.5,5.1],
 chapel:[972,590,4.4,8.4],medal:[1100,590,1.9,3.2],niche:[1158,590,1.8,3.9],plain:[1212,590,1.2,1.2],
 rail:[0,840,20,1.3],eye:[1250,590,1.4,1.6],crown0:[1294,590,4.2,5.2],crown1:[1416,590,4.2,5.2]
} as const
export type Strip=keyof typeof strips
export type Thing=keyof typeof things
const ink=([r,g,b]:Ink,k=1,a=1)=>`rgba(${min(255,r*k)|0},${min(255,g*k)|0},${min(255,b*k)|0},${a})`
const STONE:Ink=[214,188,148],PALE:Ink=[214,199,170],SOOT:Ink=[54,51,46],LEAD:Ink=[138,134,127],SLATE:Ink=[98,103,112]

// Courses of blocks, each its own shade, with a joint between them.
function courses(c:Pen,w:number,h:number,tone:Ink,tall:number,wide:number,own:number,joint:number,r:()=>number){
 c.fillStyle=ink(tone);c.fillRect(0,0,w,h)
 for(let y=0;y<h;){const t=tall*(.85+.3*r()),row=1+.10*(r()-.5);for(let x=-wide*r();x<w;){const l=wide*(.6+.8*r()),g=r(),k=row*(1+own*(r()-.5)+(g<.04?-own:g>.97?own*.7:0));c.fillStyle=ink([tone[0],tone[1]*(1-.02*r()),tone[2]*(1-.07*r())],k);c.fillRect(x,y,l+.5,t+.5);if(joint){c.fillStyle=ink(SOOT,1,joint*.7);c.fillRect(x+l-.6,y,.8,t)}x+=l}
  if(joint){c.fillStyle=ink(SOOT,1,joint*(.7+.6*r()));c.fillRect(0,y+t-.9,w,1)}y+=t}
}
// Something that has run down from above: strongest where it starts, gone where it ends.
function run(c:Pen,x:number,y:number,w:number,l:number,tone:Ink,a:number){const g=c.createLinearGradient(0,y,0,y+l);g.addColorStop(0,ink(tone,1,a));g.addColorStop(.35,ink(tone,1,a*.7));g.addColorStop(1,ink(tone,1,0));c.fillStyle=g;c.fillRect(x-w/2,y,w,l);c.fillStyle=g;c.fillRect(x-w/5,y,w*.4,l*.8)}
function patch(c:Pen,x:number,y:number,rx:number,ry:number,tone:Ink,a:number){c.save();c.translate(x,y);c.scale(1,ry/rx);const g=c.createRadialGradient(0,0,0,0,0,rx);g.addColorStop(0,ink(tone,1,a));g.addColorStop(.6,ink(tone,1,a*.55));g.addColorStop(1,ink(tone,1,0));c.fillStyle=g;c.fillRect(-rx,-rx,2*rx,2*rx);c.restore()}
const paintStrip:Record<Strip,(c:Pen,w:number,h:number)=>void>={
 wall:(c,w,h)=>{
  const r=rand(1528);courses(c,w,h,STONE,7.4,19,.09,.19,r)
  for(let i=0;i<90;i++)patch(c,w*r(),h*r(),30+90*r(),14+50*r(),r()<.6?[120,96,66]:[240,222,190],.10+.15*r())
  // Under the cornice the wall never dries, and from it the rain runs down where a joint has opened.
  const g=c.createLinearGradient(0,0,0,40);g.addColorStop(0,ink(SOOT,1,.62));g.addColorStop(.45,ink(SOOT,1,.34));g.addColorStop(1,ink(SOOT,1,0));c.fillStyle=g;c.fillRect(0,0,w,40)
  for(let i=0;i<230;i++){const e=r();run(c,w*r(),8+14*r()+(r()<.22?h*.6*r():0),2+11*r()*r(),20+170*e*e,SOOT,.10+.26*r())}
  for(let i=0;i<36;i++)run(c,w*r(),20*r(),3+9*r(),60+120*r(),[236,222,194],.16+.14*r())
 },
 // The lower storey: deep grooves between smooth bands.
 band:(c,w,h)=>{
  const r=rand(1530);courses(c,w,h,STONE,13.6,30,.10,.10,r);for(let y=6;y<h;y+=12){c.fillStyle=ink([244,224,188],1,.26);c.fillRect(0,y+3,w,2);c.fillStyle=ink(SOOT,1,.36);c.fillRect(0,y,w,2.4)}
  const g=c.createLinearGradient(0,0,0,22);g.addColorStop(0,ink(SOOT,1,.55));g.addColorStop(1,ink(SOOT,1,0));c.fillStyle=g;c.fillRect(0,0,w,22)
  for(let i=0;i<120;i++)run(c,w*r(),12*r(),2+9*r(),20+80*r(),SOOT,.10+.22*r());const f=c.createLinearGradient(0,h-50,0,h);f.addColorStop(0,ink([70,66,48],1,0));f.addColorStop(1,ink([70,66,48],1,.45));c.fillStyle=f;c.fillRect(0,h-50,w,50)
 },
 // Slates that nobody has turned for a hundred years: lichen in ochre and white, moss, and lanes from ridge to gutter.
 lead:(c,w,h)=>{
  const r=rand(1719);courses(c,w,h,LEAD,4.6,9,.24,.20,r);for(let i=0;i<230;i++)patch(c,w*r(),h*r(),8+44*r(),12+60*r(),r()<.60?[64,61,55]:[192,188,178],.14+.28*r())
  for(let i=0;i<240;i++){const d=r()<.58;run(c,w*r(),r()<.4?0:h*.8*r(),2+15*r()*r(),24+170*r()*r(),d?[52,49,44]:[196,192,182],.08+.24*r())}
  for(let i=0;i<3000;i++){const g=r(),k=.8+4.2*r()*r()*r();c.fillStyle=ink(g<.38?[170,154,112]:g<.72?[196,194,184]:[52,50,42],1,.20+.34*r());c.fillRect(w*r(),h*r(),k,k*(.8+1.1*r()))}
  c.fillStyle=ink([206,204,198],1,.42);c.fillRect(0,0,w,9);c.fillStyle=ink(SOOT,1,.3);c.fillRect(0,9,w,1.4)
 },
 slate:(c,w,h)=>{
  const r=rand(1882);courses(c,w,h,SLATE,4.8,8,.20,.22,r);for(let i=0;i<60;i++)patch(c,w*r(),h*r(),24+60*r(),18+50*r(),r()<.5?[52,58,72]:[150,152,156],.12+.16*r())
  for(let i=0;i<260;i++)run(c,w*r(),h*.6*r(),1.5+5*r(),30+150*r(),r()<.5?[46,50,60]:[168,170,172],.08+.18*r());for(let i=0;i<700;i++){c.fillStyle=ink(r()<.5?[164,158,134]:[190,192,192],1,.16+.26*r());const k=.7+1.6*r();c.fillRect(w*r(),h*r(),k,k)}
  c.fillStyle=ink([176,178,178],1,.6);c.fillRect(0,0,w,6);c.fillStyle=ink(SOOT,1,.4);c.fillRect(0,6,w,2)
 }
}
// ---- windows, drawn in metres. y runs down.
const block=(c:Pen,x:number,y:number,w:number,h:number,tone:Ink,k:number,r:()=>number)=>{c.fillStyle=ink(tone,k);c.fillRect(x,y,w,h);for(let i=0;i<w*h*5;i++){c.fillStyle=ink(r()<.6?SOOT:[244,236,214],1,.05+.14*r());c.fillRect(x+w*r(),y+h*r(),.05+.22*r(),.05+.35*r())}}
// Glass in stone: the room behind is black, a pane here and there has the sky in it or a blind behind it.
function lights(c:Pen,x:number,y:number,w:number,h:number,cols:number,rows:readonly number[],head:number,r:()=>number,blind:number){
 c.save();c.beginPath();if(head){c.moveTo(x,y+h);c.lineTo(x,y+head);c.ellipse(x+w/2,y+head,w/2,head,0,PI,2*PI);c.lineTo(x+w,y+h);c.closePath()}else c.rect(x,y,w,h);c.clip()
 const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'#101113');g.addColorStop(1,'#2b2c2d');c.fillStyle=g;c.fillRect(x,y,w,h);const cw=w/cols
 for(let i=0;i<cols;i++)for(let j=0;j<rows.length-1;j++){const a=x+i*cw,b=y+h*rows[j],e=h*(rows[j+1]-rows[j]),q=r();if(q<blind){c.fillStyle=ink([206,200,182],.7+.3*r(),.75);c.fillRect(a,b,cw,e*(.5+.5*r()))}else if(q<blind+.25){c.fillStyle=ink([128,142,158],1,.22+.3*r());c.beginPath();c.moveTo(a,b);c.lineTo(a+cw,b);c.lineTo(a+cw,b+e*(.3+.5*r()));c.lineTo(a,b+e*(.5+.5*r()));c.fill()}
  c.fillStyle=ink([150,146,134],1,.55);for(let n=1;n<3;n++)c.fillRect(a,b+e*n/3-.02,cw,.04);c.fillRect(a+cw/2-.02,b,.04,e)}
 // The lintel throws its shade over the head, the left jamb down the side.
 const s=c.createLinearGradient(0,y,0,y+.7);s.addColorStop(0,'rgba(0,0,0,.75)');s.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=s;c.fillRect(x,y,w,.7);c.fillStyle='rgba(0,0,0,.45)';c.fillRect(x,y,.13,h)
 for(let i=1;i<cols;i++){c.fillStyle=ink(PALE,.86);c.fillRect(x+i*cw-.085,y,.17,h);c.fillStyle=ink(SOOT,1,.55);c.fillRect(x+i*cw+.06,y,.05,h)}
 for(const t of rows.slice(1,-1)){c.fillStyle=ink(PALE,.90);c.fillRect(x,y+h*t-.09,w,.18);c.fillStyle=ink(SOOT,1,.55);c.fillRect(x,y+h*t+.07,w,.06)}
 c.restore()
}
// The frame of stone round it, its ledge, and the damp below the sill.
function frame(c:Pen,w:number,h:number,x:number,y:number,W_:number,H_:number,k:number,r:()=>number){
 c.fillStyle=ink(STONE,.90);c.fillRect(0,0,w,h);block(c,.04,.16,w-.08,h-.3,PALE,k,r);c.fillStyle=ink(SOOT,1,.42);c.fillRect(.02,.2,.06,h-.4);c.fillRect(w-.10,.2,.08,h-.4);c.fillStyle=ink(PALE,1.08);c.fillRect(0,.02,w,.16);c.fillStyle=ink(SOOT,1,.6);c.fillRect(0,.18,w,.10)
 c.fillStyle=ink(PALE,1.1);c.fillRect(0,y+H_,w,.15);c.fillStyle=ink(SOOT,1,.5);c.fillRect(0,y+H_+.15,w,.12);c.fillStyle=ink(SOOT,1,.35);c.fillRect(x-.07,y-.05,W_+.14,.05)
}
const paintThing=(name:Thing,c:Pen,w:number,h:number)=>{
 const v=Number(name.at(-1))||0,r=rand(name.length*97+v*31+name.charCodeAt(0)),kind=name.replace(/\d$/,'')
 if(kind==='tall'){frame(c,w,h,.3,.42,1.95,5.6,1-.05*v,r);lights(c,.3,.42,1.95,5.6,2,[0,.34,.67,1],0,r,[.05,.3,.12][v])}
 else if(kind==='round'){frame(c,w,h,.35,.5,1.6,4.4,.97,r);lights(c,.35,.5,1.6,4.4,2,[0,.2,.6,1],.8,r,[.85,.2,.6][v])}
 else if(kind==='small'){frame(c,w,h,.27,.36,1.46,3.26,1-.03*v,r);lights(c,.27,.36,1.46,3.26,2,[0,.36,1],0,r,[.05,.2,.45,.08][v])}
 else if(kind==='dormer'){
  // Its front rises from the wall: two posts, a round-headed light in three rows, a gable over it.
  c.fillStyle=ink(SLATE,.5);c.fillRect(0,0,w,h);const m=w/2;block(c,.45,1.15,w-.9,h-1.15,PALE,.95,r);c.fillStyle=ink(PALE,1.0);c.beginPath();c.moveTo(0,1.2);c.lineTo(m,.05);c.lineTo(w,1.2);c.fill();c.fillStyle=ink(PALE,.62);c.beginPath();c.moveTo(.55,1.1);c.lineTo(m,.38);c.lineTo(w-.55,1.1);c.fill();c.fillStyle=ink(PALE,1.08);c.fillRect(0,1.12,w,.16);c.fillStyle=ink(SOOT,1,.6);c.fillRect(.4,1.28,w-.8,.14)
  c.fillStyle=ink(PALE,.6);c.beginPath();c.arc(m,.86,.17,0,7);c.fill();lights(c,m-.74,1.62,1.48,h-1.9,2,[0,.36,.68,1],.62,r,.10+.12*v);c.fillStyle=ink(SOOT,1,.35);c.fillRect(.45,1.4,.07,h-1.4);c.fillRect(w-.55,1.4,.10,h-1.4);c.fillStyle=ink(PALE,1.1);c.fillRect(.3,h-.3,w-.6,.16)}
 else if(kind==='chapel'){
  // The south light of the chapel: two lancets under a wheel of tracery.
  const m=w/2;c.fillStyle=ink(STONE,.96);c.fillRect(0,0,w,h);block(c,.2,.3,w-.4,h-.4,PALE,.97,r);const arch=(o:number)=>{c.beginPath();c.moveTo(m-1.62-o,h-.3);c.lineTo(m-1.62-o,2.2);c.ellipse(m,2.2,1.62+o,1.72+o,0,PI,2*PI);c.lineTo(m+1.62+o,h-.3);c.closePath()};c.fillStyle=ink(SOOT,1,.5);arch(.16);c.fill();c.save();arch(0);c.clip();const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#141519');g.addColorStop(1,'#2a2a2c');c.fillStyle=g;c.fillRect(0,0,w,h)
  c.fillStyle='rgba(120,128,140,.16)';for(let i=0;i<26;i++)c.fillRect(m-1.6+3.2*r(),.5+7*r(),.25,.5);c.strokeStyle=ink(PALE,.88);c.lineWidth=.17;for(const x of [m-.54,m+.54]){c.beginPath();c.moveTo(x,h);c.lineTo(x,2.9);c.stroke()}for(const x of [m-1.08,m,m+1.08]){c.beginPath();c.arc(x,3.0,.54,PI,2*PI);c.stroke()}c.lineWidth=.14;for(const [x,y,q] of [[m,1.42,.56],[m-.92,1.98,.36],[m+.92,1.98,.36]]){c.beginPath();c.arc(x,y,q,0,7);c.stroke()}c.fillStyle=ink(PALE,.85);c.fillRect(m-1.7,5.3,3.4,.13);c.restore();c.fillStyle=ink(PALE,1.08);c.fillRect(.1,h-.3,w-.2,.2)}
 else if(kind==='medal'){block(c,0,0,w,h,STONE,.96,r);c.fillStyle=ink(PALE,.78);c.beginPath();c.ellipse(w/2,h*.52,w*.44,h*.42,0,0,7);c.fill();c.fillStyle=ink(PALE,1.06);c.beginPath();c.ellipse(w/2,h*.5,w*.38,h*.36,0,0,7);c.fill();c.fillStyle=ink(SOOT,1,.62);c.beginPath();c.ellipse(w/2,h*.5,w*.27,h*.24,0,0,7);c.fill();c.fillStyle=ink(PALE,.98);c.beginPath();c.ellipse(w/2-.02,h*.47,w*.13,h*.12,.2,0,7);c.fill();c.fillRect(w*.3,h*.58,w*.4,h*.1);c.fillStyle=ink(PALE,1.05);c.fillRect(w*.2,.05,w*.6,.18);c.fillStyle=ink(SOOT,1,.5);c.fillRect(w*.2,.23,w*.6,.1)}
 else if(kind==='niche'){block(c,0,0,w,h,STONE,.93,r);c.fillStyle=ink(PALE,1.02);c.fillRect(.1,.3,w-.2,h-.4);c.fillStyle='#241f1a';c.beginPath();c.moveTo(.38,h-.35);c.lineTo(.38,1.2);c.arc(w/2,1.2,w/2-.38,PI,2*PI);c.lineTo(w-.38,h-.35);c.fill();c.fillStyle=ink([120,104,82]);c.beginPath();c.ellipse(w/2,1.35,.14,.17,0,0,7);c.fill();c.beginPath();c.moveTo(w/2-.26,1.6);c.lineTo(w/2+.24,1.55);c.lineTo(w/2+.30,h-.4);c.lineTo(w/2-.30,h-.4);c.fill();c.fillStyle='rgba(20,16,12,.5)';c.fillRect(w/2+.06,1.6,.2,h-2);c.fillStyle=ink(PALE,1.08);c.fillRect(0,.16,w,.16);c.fillStyle=ink(SOOT,1,.5);c.fillRect(0,.32,w,.12);c.fillStyle=ink(PALE,1.08);c.fillRect(.05,h-.35,w-.1,.18)}
 else if(kind==='rail'){block(c,0,0,w,h,PALE,1,r);c.fillStyle=ink(SOOT,1,.72);for(let x=0;x<w;x+=.36)if(floor(x/2.9)===floor((x+.4)/2.9))c.fillRect(x+.12,.26,.15,h-.52);c.fillStyle=ink(PALE,1.08);c.fillRect(0,0,w,.2);c.fillStyle=ink(SOOT,1,.55);c.fillRect(0,.2,w,.07);c.fillStyle=ink(PALE,1.0);c.fillRect(0,h-.24,w,.24)}
 else if(kind==='eye'){block(c,0,0,w,h,PALE,.96,r);c.fillStyle='#17181a';c.beginPath();c.ellipse(w/2,h*.56,.46,.55,0,0,7);c.fill();c.fillStyle=ink(PALE,1.06);c.fillRect(0,0,w,.16);c.fillStyle=ink(SOOT,1,.5);c.fillRect(0,.16,w,.08)}
 else if(kind==='crown'){
  // Over each tall window a carved front breaks through the gutter: a round gable on scrolls, a shell under it, an urn on top.
  const m=w/2;block(c,0,0,w,h,PALE,.90,r);c.fillStyle=ink(PALE,1.04);c.beginPath();c.ellipse(m,3.3,m-.02,1.25,0,PI,2*PI);c.fill();c.fillStyle=ink(PALE,.60);c.beginPath();c.ellipse(m,3.34,m-.42,.92,0,PI,2*PI);c.fill();c.fillStyle=ink(PALE,1.0);c.beginPath();c.ellipse(m,3.3,.55,.62,0,PI,2*PI);c.fill();c.fillStyle=ink(SOOT,1,.6);for(let i=-2;i<3;i++){c.beginPath();c.moveTo(m+i*.09,3.28);c.lineTo(m+i*.21,2.78);c.lineTo(m+i*.21+.05,2.80);c.fill()}
  c.fillStyle=ink(PALE,1.08);c.fillRect(0,3.3,w,.17);c.fillStyle=ink(SOOT,1,.62);c.fillRect(.1,3.47,w-.2,.22);c.fillStyle=ink(PALE,.80);c.fillRect(.5,3.7,w-1,h-3.7);for(const x of [.62,w-1.12]){c.fillStyle=ink(PALE,1.02);c.fillRect(x,3.7,.5,h-3.7);c.fillStyle=ink(SOOT,1,.5);c.fillRect(x+.42,3.7,.12,h-3.7)}c.fillStyle=ink(PALE,.98);c.beginPath();c.ellipse(m,4.5,.42,.42,0,0,7);c.fill();c.fillStyle=ink(SOOT,1,.5);c.beginPath();c.ellipse(m+.05,4.56,.24,.24,0,0,7);c.fill()
  c.fillStyle=ink(PALE,1.0);c.fillRect(m-.42,1.1,.84,1.2);c.fillStyle=ink(SOOT,1,.5);c.fillRect(m+.2,1.2,.22,1);c.fillRect(m-.5,2.02,1,.1);c.fillStyle=ink(PALE,1.06);c.fillRect(m-.55,1.02,1.1,.14);c.beginPath();c.ellipse(m,.55,.3,.42,0,0,7);c.fill();c.fillStyle=ink(SOOT,1,.5);c.beginPath();c.ellipse(m+.12,.6,.14,.32,0,0,7);c.fill();for(let i=0;i<5;i++)run(c,w*r(),3.5+r(),.1+.2*r(),.8+r(),SOOT,.3)}
 else block(c,0,0,w,h,PALE,1,r)
}
export class Coat{
 private p:number[]=[];private n:number[]=[];private uv:number[]=[];private c:number[]=[]
 constructor(readonly low:boolean){}
 private put(P:readonly P3[],uv:readonly (readonly [number,number])[],tint:readonly Ink[]){
  const e=(i:number)=>[P[i][0]-P[0][0],P[i][1]-P[0][1],P[i][2]-P[0][2]],a=e(1),b=e(2),n=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],k=hypot(n[0],n[1],n[2]);if(k<1e-7)return
  for(let i=1;i<P.length-1;i++)for(const j of [0,i,i+1]){this.p.push(...P[j]);this.n.push(n[0]/k,n[1]/k,n[2]/k);this.uv.push(...uv[j]);this.c.push(...tint[j])}
 }
 // Corners anticlockwise from the lower left, u in metres along and v in metres down from where the strip begins.
 quad(part:Strip,P:readonly P3[],m:readonly (readonly [number,number])[],tint:Ink|readonly Ink[]=[1,1,1]){
  const [x,y,w,h]=strips[part],t=(typeof tint[0]==='number'?P.map(()=>tint):tint) as readonly Ink[];this.put(P,m.map(([u,v])=>[(x+3+max(0,min(w-6,u*U)))/W,1-(y+1.5+max(0,min(h-3,v*U)))/H] as const),t)}
 // A field of a wall. A strip is fifty metres long; what is longer starts again.
 field(f:Face,part:Strip,u0:number,v0:number,u1:number,v1:number,from:number,shift:number,tint:(v:number)=>Ink,o=0){
  if(u1-u0<.02||v1-v0<.02)return;const len=50.8;for(let a=u0;a<u1-.01;){const s=((a+shift)%len+len)%len,e=min(u1,a+len-s);this.quad(part,[f.at(a,v0,o),f.at(e,v0,o),f.at(e,v1,o),f.at(a,v1,o)],[[s,from-v0],[s+e-a,from-v0],[s+e-a,from-v1],[s,from-v1]],[tint(v0),tint(v0),tint(v1),tint(v1)]);a=e}}
 thing(f:Face,what:Thing,u0:number,v0:number,u1:number,v1:number,o=0,tint:Ink=[1,1,1],share=1){const [x,y,w,h]=things[what],a=(x+1)/W,b=(x+1+(w*S-2)*share)/W,c=1-(y+h*S-1)/H,d=1-(y+1)/H;this.put([f.at(u0,v0,o),f.at(u1,v0,o),f.at(u1,v1,o),f.at(u0,v1,o)],[[a,c],[b,c],[b,d],[a,d]],[tint,tint,tint,tint])}
 // Only a part of a picture, cut to an outline given in shares of its width and height from the lower left corner.
 cut(f:Face,what:Thing,u:number,v:number,wide:number,high:number,line:readonly (readonly [number,number])[],o=0,tint:Ink=[1,1,1]){const [x,y,w,h]=things[what];this.put(line.map(([a,b])=>f.at(u+wide*a,v+high*b,o)),line.map(([a,b])=>[(x+1+(w*S-2)*a)/W,1-(y+h*S-1-(h*S-2)*b)/H] as const),line.map(()=>tint))}
 // Whatever was built of plain parts: chimneys, ledges, drums, domes. Each triangle takes its piece by the way it faces.
 take(g:T.Object3D,parts:Map<T.Material,readonly [Strip|'plain',Ink]>){
  const rest:T.Mesh[]=[]
  g.traverse(o=>{
   const m=o as T.Mesh;if(!m.isMesh)return;const how=parts.get(m.material as T.Material);if(!how){rest.push(m);return}
   const [part,base]=how,P=m.geometry.attributes.position.array,N=m.geometry.attributes.normal.array,C=m.geometry.attributes.color?.array,own=(m.material as T.MeshStandardMaterial).color,fold=(x:number,l:number)=>{const q=((x%(2*l))+2*l)%(2*l);return q<l?q:2*l-q}
   for(let i=0;i<P.length;i+=9){
    const t=[0,1,2].map(j=>[P[i+3*j],P[i+3*j+1],P[i+3*j+2]] as P3),nx=(N[i]+N[i+3]+N[i+6])/3,nz=(N[i+2]+N[i+5]+N[i+8])/3,l=hypot(nx,nz)
    for(let j=0;j<3;j++){this.p.push(...t[j]);const k=i+3*j;this.n.push(N[k],N[k+1],N[k+2]);if(C)this.c.push(base[0]*C[k]/own.r,base[1]*C[k+1]/own.g,base[2]*C[k+2]/own.b);else this.c.push(...base)
     if(part==='plain'){const [x,y,w,h]=things.plain;this.uv.push((x+3+fold(t[j][0]+t[j][2],1)*(w*S-6))/W,1-(y+3+fold(t[j][1],1)*(h*S-6))/H)}
     else{const [x,y,w,h]=strips[part],u=l>.05?(t[j][0]*nz-t[j][2]*nx)/l:t[j][0],top=part==='wall'?60:14;this.uv.push((x+4+fold(u*U,w-8))/W,1-(y+top+fold(-t[j][1]*U,h-top-4))/H)}}
   }
  })
  return rest
 }
 into(g:T.Object3D){
  const s=this.low?.5:1,v=document.createElement('canvas');v.width=W*s;v.height=H*s;const c=v.getContext('2d')!;c.fillStyle=ink(STONE);c.fillRect(0,0,W,H)
  const part=(x:number,y:number,w:number,h:number,k:number,draw:(w:number,h:number)=>void)=>{c.save();c.setTransform(s*k,0,0,s*k,x*s,y*s);c.beginPath();c.rect(0,0,w/k,h/k);c.clip();draw(w/k,h/k);c.restore()}
  for(const [k,[x,y,w,h]] of Object.entries(strips))part(x,y,w,h,1,(a,b)=>paintStrip[k as Strip](c,a,b));for(const [k,[x,y,w,h]] of Object.entries(things))part(x,y,w*S,h*S,S,(a,b)=>paintThing(k as Thing,c,a,b))
  const map=new T.CanvasTexture(v);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(this.p,3));q.setAttribute('normal',new T.Float32BufferAttribute(this.n,3));q.setAttribute('uv',new T.Float32BufferAttribute(this.uv,2));q.setAttribute('color',new T.Float32BufferAttribute(this.c,3));this.p=[];this.n=[];this.uv=[];this.c=[]
  const m=new T.Mesh(q,new T.MeshStandardMaterial({map,vertexColors:true,roughness:.86,side:T.DoubleSide}));m.name='Castle of Chantilly';g.add(m);return m
 }
}
