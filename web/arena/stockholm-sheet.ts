// What is printed on the fences of the stadium (stockholm-gear.ts). Colours, sizes and places are those of the real ones on the
// photos of 2021 to 2024; where a firm had its name there is that of the show, of the town or of one of our own houses.
import {disc,face,path,roll,runner,say,used} from './london-sheet'
import {field,page,strip,type Cell} from './real/sheet'
import {post} from './stockholm-signs'
type C=CanvasRenderingContext2D
const book="Besley,Georgia,'Times New Roman',serif",navy='#1f3567',white='#f2f0ea',red='#cf2230',{PI,sin,cos,min}=Math
const line=(c:C,k:string,w:number,p:readonly (readonly number[])[],close=false)=>{c.strokeStyle=k;c.lineWidth=w;c.lineCap=c.lineJoin='round';path(c,p,close);c.stroke()}
// A drop that has run or burst: a blot with arms of different length and what flew off it.
const blot=(c:C,r:()=>number,x:number,y:number,R:number,k:string,a:number)=>{
 c.fillStyle=k;c.globalAlpha=a;const n=9+(r()*6|0),p:number[][]=[];for(let i=0;i<n;i++){const g=i/n*2*PI,q=R*(.62+.5*r()*r()+.12*r());p.push([x+q*cos(g),y+q*sin(g)])}
 c.beginPath();for(let i=0;i<n;i++){const [a0,b0]=p[i],[a1,b1]=p[(i+1)%n];i?c.quadraticCurveTo(a0,b0,(a0+a1)/2,(b0+b1)/2):c.moveTo((a0+a1)/2,(b0+b1)/2)}c.quadraticCurveTo(p[0][0],p[0][1],(p[0][0]+p[1][0])/2,(p[0][1]+p[1][1])/2);c.fill()
 for(let i=0;i<5;i++){const g=r()*6.3,q=R*(1.1+1.6*r());c.beginPath();c.arc(x+q*cos(g),y+q*sin(g),R*(.04+.12*r()),0,7);c.fill()}c.globalAlpha=1}
const paints=['#5a3fae','#8a44b8','#d13f7c','#2f8fc4','#37b0ad','#6cb83c','#e8b52a','#3346a8','#a8cf3f']
const birch=(c:C,w:number,h:number)=>{
 const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#eceae4');g.addColorStop(.8,'#e6e3db');g.addColorStop(1,'#cfc9bd');c.fillStyle=g;c.fillRect(0,0,w,h);const r=roll(71)
 for(let i=0;i<60;i++){c.globalAlpha=.10+.16*r();c.fillStyle=r()<.5?'#cfc6b6':'#fbfaf6';const x=w*r(),y=h*r();c.beginPath();c.ellipse(x,y,w*(.03+.05*r()),h*(.006+.02*r()),0,0,7);c.fill()}c.globalAlpha=1
 // The short dark strokes across, some of them a tear with ragged ends.
 for(let i=0;i<230;i++){const x=w*r(),y=h*r(),l=w*(.006+.032*r()*r()+.01*r()),t=h*(.0012+.0032*r());c.fillStyle=r()<.8?'#2c2926':'#6b645a';c.globalAlpha=.55+.45*r();c.beginPath();c.moveTo(x-l,y);c.quadraticCurveTo(x,y-t*1.6,x+l,y+t*(r()-.5));c.quadraticCurveTo(x,y+t*2,x-l,y);c.fill()}
 for(let i=0;i<26;i++){const x=w*r(),y=h*(i<9?.86+.14*r():r()),n=5+(r()*6|0);c.fillStyle='#23201d';for(let j=0;j<n;j++){c.globalAlpha=.5+.5*r();const e=w*(.008+.030*r());c.beginPath();c.ellipse(x+w*.03*(r()-.5),y+h*.016*(j-n/2)/n*2,e,h*(.0016+.003*r()),.1*(r()-.5),0,7);c.fill()}}c.globalAlpha=1
 for(const [u,v,s] of [[.09,.20,1],[.33,.70,.8],[.62,.36,1.05],[.86,.62,.85],[.70,.86,.6]] as const){const x=w*u,y=h*v,R=w*.021*s;c.fillStyle='#1f1c19';c.beginPath();c.ellipse(x,y,R*1.55,R*1.25,0,0,7);c.fill();for(const [q,k] of [[1.05,'#7d5232'],[.8,'#b98656'],[.55,'#a06c3f'],[.32,'#c79a68']] as const)disc(c,x,y,R*q,k)}
}
const front=(c:C,w:number,h:number)=>{
 field(c,w,h,white);const a=w*.135,g=(w-w*.18-4*a)/3,at=(i:number)=>w*.09+i*(a+g);c.fillStyle='#a5abb0';for(const y of [.05,.135,.60,.69,.78])for(let i=0;i<4;i++)c.fillRect(at(i),h*y,a,a*1.02);c.fillStyle='#a5abb0';for(const i of [0,1])c.fillRect(at(i),h*.87,a,a*1.02)
 c.fillStyle='#7a2f86';c.fillRect(at(2)+a*.1,h*.86,a*1.5,h*.14);say(c,'Lindroth',w/2,h*.47,w*.235,{face:book,weight:600,colour:'#22252b',max:w*.88});say(c,'BAGERI',w/2,h*.545,w*.082,{weight:600,colour:'#22252b',gap:4})
 // An ear of wheat over the name.
 for(let i=0;i<4;i++)for(const s of [-1,1]){c.fillStyle='#7a2f86';c.save();c.translate(w*(.70+.045*i),h*.335-s*h*.010-i*h*.004);c.rotate(s*.7-.25);c.beginPath();c.ellipse(0,0,w*.030,w*.012,0,0,7);c.fill();c.restore()}line(c,'#7a2f86',w*.010,[[w*.62,h*.345],[w*.88,h*.318]]);used(c,41,w,h,.8)}
const wheel=(c:C,w:number,h:number)=>{
 field(c,w,h,'#f1efe9');const x=w/2,y=h/2,R=w*.42;disc(c,x,y,R,'#2a2d31')
 // Five leaves that lean into the turn, each with its rib, and the stalks between them.
 for(let i=0;i<5;i++){c.save();c.translate(x,y);c.rotate(i*2*PI/5+.2);c.strokeStyle='#f1efe9';c.lineCap='round';c.lineWidth=R*.105;c.beginPath();c.moveTo(0,0);c.bezierCurveTo(R*.30,-R*.10,R*.55,-R*.42,R*.42,-R*.90);c.stroke();c.fillStyle='#f1efe9';c.beginPath();c.moveTo(R*.36,-R*.30);c.bezierCurveTo(R*.60,-R*.30,R*.80,-R*.16,R*.86,R*.10);c.bezierCurveTo(R*.62,R*.06,R*.42,-R*.06,R*.36,-R*.30);c.fill();c.lineWidth=R*.030;c.strokeStyle='#2a2d31';c.beginPath();c.moveTo(R*.44,-R*.22);c.quadraticCurveTo(R*.62,-R*.10,R*.78,R*.04);c.stroke();c.restore()}
 disc(c,x,y,R*.13,'#f1efe9');disc(c,x,y,R*.06,'#2a2d31');used(c,43,w,h,.5)}
const crest=(c:C,w:number,h:number)=>{
 field(c,w,h,'#17181a');const k='#c9a253';for(const q of [0,.10]){const a=w*(.42-q),t=h*(.34+q*.6);line(c,k,w*(q?.018:.040),[[w/2-a,t],[w/2+a,t],[w/2+a,h*.66],[w/2+a*.8,h*.86,w/2,h*(.97-q*.7)],[w/2-a*.8,h*.86,w/2-a,h*.66]],true)}
 say(c,'E',w/2,h*.77,h*.38,{face:book,weight:700,colour:k});for(let i=-2;i<=2;i++){line(c,k,w*.028,[[w/2+i*w*.11,h*.27],[w/2+i*w*.15,h*(.12+.02*Math.abs(i))]]);disc(c,w/2+i*w*.155,h*(.09+.02*Math.abs(i)),w*.032,k)}line(c,k,w*.045,[[w*.25,h*.285],[w*.75,h*.285]])}
const pane=(c:C,x:number,y:number,a:number,b:number,k:string,gilt=true)=>{c.fillStyle=k;c.beginPath();c.moveTo(x-a/2,y+b);c.lineTo(x-a/2,y+a*.4);c.quadraticCurveTo(x-a/2,y,x,y-a*.35);c.quadraticCurveTo(x+a/2,y,x+a/2,y+a*.4);c.lineTo(x+a/2,y+b);c.closePath();c.fill();if(gilt)line(c,'#e6b52c',a*.16,[[x-a*.72,y+a*.30],[x-a*.4,y-a*.30,x,y-a*.80],[x+a*.4,y-a*.30,x+a*.72,y+a*.30]])}
const facade=(c:C,w:number,h:number)=>{
 field(c,w,h,'#b7272b');c.fillStyle='#a11f24';c.fillRect(0,h*.90,w,h*.10);for(let i=0;i<30;i++){const x=w*(i+.5)/30;c.fillStyle='#ece9e2';c.beginPath();c.moveTo(x-w*.011,h*.20);c.arc(x,h*.13,w*.011,PI,0);c.lineTo(x+w*.011,h*.20);c.closePath();c.fill()}
 c.fillStyle='#2a1a1c';for(let i=0;i<26;i++)if(i%4!==1)c.fillRect(w*(i+.3)/26,h*.29,w*.007,h*.075);for(let i=0;i<13;i++){if(i===6)continue;pane(c,w*(i+.5)/13,h*.50,w*.022,h*.33,'#b9dbe6');c.fillStyle='#2a1a1c';c.fillRect(w*(i+1)/13-w*.003,h*.50,w*.006,h*.12)}
 c.fillStyle='#e9e3cf';c.fillRect(w*.472,h*.44,w*.056,h*.56);pane(c,w/2,h*.55,w*.042,h*.45,'#1d1a1b',false);for(const u of [-1,1])line(c,'#c9a253',w*.0022,[[w/2+u*w*.007,h*.56],[w/2+u*w*.007,h*.98]]);used(c,47,w,h,.8)}
const tower=(c:C,w:number,h:number)=>{
 field(c,w,h,'#b3262a');c.fillStyle='#8f1c20';for(let i=0;i<42;i++)c.fillRect(0,h*i/42,w,h*.0016);c.fillStyle='#2a1719';for(const x of [.20,.40,.60,.80]){c.fillRect(w*x-w*.022,h*.05,w*.044,h*.06);c.fillRect(w*x-w*.022,h*.155,w*.044,h*.045)}
 for(const x of [.30,.70])c.fillRect(w*x-w*.02,h*.26,w*.04,h*.05);c.fillStyle='#2fa565';path(c,[[w*.34,h*.52],[w*.5,h*.40],[w*.66,h*.52]]);c.fill();c.fillRect(w*.37,h*.52,w*.26,h*.03);pane(c,w/2,h*.575,w*.17,h*.12,'#b9dbe6',false);c.fillStyle='#2fa565';c.fillRect(w*.37,h*.70,w*.26,h*.02);pane(c,w*.5,h*.80,w*.13,h*.14,'#b9dbe6');used(c,53,w,h)}
const turret=(c:C,w:number,h:number)=>{field(c,w,h,'#b3262a');for(const y of [.10,.36,.66]){pane(c,w*.32,h*(y+.05),w*.17,h*.15,'#b9dbe6',y>.5);pane(c,w*.68,h*(y+.05),w*.17,h*.15,'#b9dbe6',y>.5)}c.fillStyle='#ece9e2';for(let i=0;i<5;i++){c.beginPath();c.arc(w*(i+.5)/5,h*.075,w*.075,PI,0);c.fill()}used(c,59,w,h,.7)}
// Board that was laid flat and thrown at: most of it hit the lower corner towards the poles.
const splash=(c:C,w:number,h:number)=>{
 field(c,w,h,'#f4f2ed');const r=roll(83);for(let i=0;i<58;i++){const q=r()**1.7,a=-.2+1.75*r(),x=w*(.14+.78*q*cos(a*.9)*.9),y=h*(.66-.44*q*sin(a)+.12*(r()-.5));blot(c,r,x,y,w*(.012+.085*(1-q)*r()+.01),paints[(r()*9)|0],.55+.4*r())}
 for(let i=0;i<230;i++){const q=r(),a=r()*6.3;c.globalAlpha=.7+.3*r();c.fillStyle=paints[(r()*9)|0];c.beginPath();c.arc(w*(.24+q*.85*cos(a)),h*(.60+q*.42*sin(a)),w*(.003+.008*r()*r()),0,7);c.fill()}c.globalAlpha=1
 c.save();c.translate(w*.34,h*.20);c.rotate(-.10);let x=-w*.27;for(const [i,s] of [...'Stockholm'].entries()){c.font=`italic 640 ${h*.075}px ${book}`;c.textAlign='left';c.textBaseline='alphabetic';c.fillStyle=['#b03a7e','#7a3fa8','#3f55b0','#2f7fae','#2f8f7c','#5a9a35','#c98a22','#c8443f','#8a3f9a'][i];c.fillText(s,x,h*.010*sin(i*2.1));x+=c.measureText(s).width*.98}c.restore();used(c,61,w,h,.6)}
// The town from the water, in paint that ran.
const town=(c:C,w:number,h:number)=>{
 field(c,w,h,'#f4f2ed');const r=roll(97),roofs=[[.03,.42,.05],[.09,.30,.02],[.13,.50,.07],[.21,.18,.018],[.24,.46,.06],[.31,.36,.03],[.36,.52,.08],[.45,.10,.022],[.48,.40,.05],[.54,.48,.06],[.61,.26,.02],[.64,.50,.07],[.72,.40,.04],[.77,.20,.018],[.80,.46,.07],[.88,.34,.03],[.92,.50,.06]] as const
 for(let j=0;j<2;j++)for(const [i,[x,y,a]] of roofs.entries()){c.globalAlpha=.34+.22*r();c.fillStyle=paints[(i*4+j*3)%9];const X=w*(x+.012*(r()-.5)),W=w*a,Y=h*(y+.05*(r()-.5));path(c,a<.025?[[X,h*.92],[X,Y+h*.16],[X+W*.5,Y-h*.06],[X+W,Y+h*.16],[X+W,h*.92]]:[[X,h*.92],[X,Y+h*.06],[X+W*.3,Y],[X+W*.7,Y+h*.01],[X+W,Y+h*.07],[X+W,h*.92]]);c.fill()}
 for(let i=0;i<90;i++)blot(c,r,w*r(),h*(.62+.34*r()*r()+.05*r()),h*(.02+.13*r()*r()),paints[(r()*9)|0],.28+.4*r());for(let i=0;i<120;i++){c.globalAlpha=.6;c.fillStyle=paints[(r()*9)|0];c.beginPath();c.arc(w*r(),h*(.15+.8*r()),h*(.003+.010*r()*r()),0,7);c.fill()}c.globalAlpha=1
 say(c,'Stockholm',w*.86,h*.24,h*.13,{face:book,weight:600,colour:'#6d3f9c'});used(c,67,w,h,.8)}
const steed=(c:C,w:number,h:number)=>{
 field(c,w,h,'#8fb8e6');const r=roll(101);for(let i=0;i<260;i++){c.globalAlpha=.25+.4*r();const x=w*r(),y=h*r();line(c,r()<.6?'#5f93d0':'#b9d5f0',.8+1.6*r(),[[x,y],[x+w*.05*(r()-.3),y+h*.035*r()]])}c.globalAlpha=1
 for(let i=0;i<9;i++){const t=i/8;line(c,'#24539c',w*.014,[[w*(.40+.42*t),h*(.03+.50*t)],[w*(.30+.42*t),h*(.10+.50*t),w*(.40+.40*t),h*(.17+.47*t)]])}line(c,'#24539c',w*.012,[[w*.42,h*.62],[w*.62,h*.70,w*.56,h*.86],[w*.50,h*.95]]);line(c,'#24539c',w*.010,[[w*.92,h*.62],[w*.86,h*.76,w*.95,h*.92]]);disc(c,w*.20,h*.10,w*.016,'#24539c')}
const plank=(k:string,words:string,o:Parameters<typeof say>[5]={},size=.5,seed=5):Cell[4]=>page(0,0,3.6,.34,170,(c,w,h)=>{field(c,w,h,k);say(c,words,w/2,h*(.5+size*.36),h*size,{weight:600,max:w*.8,...o});used(c,seed,w,h,.7)})[4]
export const stockholmSheet:Record<string,Cell>={
 mark:page(0,0,1.3,.74,300,(c,w,h)=>{field(c,w,h,'#636566');say(c,'NORDANSKOG',w/2,h*.60,h*.26,{weight:560,colour:'#e2e1dc',gap:3,max:w*.86});c.fillStyle='#e0a32c';c.fillRect(w*.80,h*.68,w*.115,h*.035);used(c,3,w,h,.7)}),
 roof:page(1.4,0,1.3,.31,130,(c,w,h)=>{field(c,w,h,'#6f2a80');say(c,'Lindroth',w/2,h*.72,h*.56,{face:book,weight:600})}),
 head:page(2.75,0,1.3,.71,300,(c,w,h)=>{field(c,w,h,white);say(c,'STOCKHOLM',w/2,h*.48,h*.22,{weight:560,colour:red,gap:2,max:w*.84});say(c,'LEAGUE',w/2,h*.76,h*.17,{weight:560,colour:red,gap:2});used(c,7,w,h,.5)}),
 farm:page(4.1,0,1.4,.46,200,(c,w,h)=>{field(c,w,h,white);line(c,'#3b3f43',h*.03,[[w*.02,h*.06],[w*.98,h*.06],[w*.98,h*.94],[w*.02,h*.94]],true);say(c,'NORRBY',w/2,h*.74,h*.62,{face:book,weight:500,colour:'#2d3135',gap:6,max:w*.84})}),
 slant:page(5.55,0,1.2,2.4,900,(c,w,h)=>{field(c,w,h,white);runner(c,w*.50,h*.52,h*.30,red);say(c,'STOCKHOLM LEAGUE',w/2,h*.93,h*.026,{weight:560,colour:red,gap:2});used(c,9,w,h)}),
 hexa:page(6.8,0,1.05,2.06,800,(c,w,h)=>{field(c,w,h,white);line(c,red,w*.06,[[w*.05,h*.98],[w*.05,h*.22],[w*.5,h*.04],[w*.95,h*.22],[w*.95,h*.98]],true);runner(c,w*.52,h*.56,h*.36,red);used(c,11,w,h)}),
 front:page(0,.8,1.0,2.46,960,front),
 flank:page(1.05,.8,.62,2.46,900,(c,w,h)=>{field(c,w,h,white);c.fillStyle='#a5abb0';for(const y of [.05,.135,.22,.42,.51,.60,.69,.78,.87])for(const x of [.16,.58])c.fillRect(w*x,h*y,w*.24,w*.24);used(c,13,w,h)}),
 ring:page(1.7,.8,1.5,2.4,960,(c,w,h)=>{const g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,'#2a4280');g.addColorStop(1,'#172a55');c.fillStyle=g;c.fillRect(-1,-1,w+2,h+2);say(c,'STOCKHOLM',w/2,h*.115,h*.070,{weight:600,face:book,gap:3,max:w*.84});c.strokeStyle=white;c.lineWidth=w*.05;c.beginPath();c.arc(w/2,h*.46,w*.42,0,7);c.stroke();post(c,w/2,h*.60,h*.26,white);say(c,'URMAKARE SANDELL',w/2,h*.93,h*.034,{face:book,weight:500,gap:3});used(c,15,w,h)}),
 watch:page(3.25,.8,1.2,1.2,640,(c,w,h)=>{field(c,w,h,'#9a9da3');face(c,w/2,h/2,w*.492);c.fillStyle='#edece6';c.fillRect(w*.34,h*.275,w*.32,h*.06);say(c,'SANDELL',w/2,h*.325,h*.052,{weight:600,face:book,colour:'#20242e',gap:1})}),
 crest:page(3.25,2.05,.6,.82,320,crest),
 wreath:page(3.9,2.05,.5,.5,200,(c,w,h)=>{field(c,w,h,'#dfe0d8');for(const s of [-1,1])for(let i=0;i<9;i++){const a=s*(.35+i*.29);c.fillStyle='#8d9188';c.save();c.translate(w/2+w*.32*sin(a),h/2+h*.32*cos(a));c.rotate(-a+.6*s);c.beginPath();c.ellipse(0,0,w*.075,w*.028,0,0,7);c.fill();c.restore()}say(c,'E',w/2,h*.60,h*.30,{face:book,weight:700,colour:'#7b7f77'})}),
 name:page(4.5,.8,1.0,.82,340,(c,w,h)=>{field(c,w,h,white);say(c,'Roslag',w*.44,h*.56,h*.36,{weight:760,colour:'#1f55a8',max:w*.66});c.fillStyle='#1f55a8';c.fillRect(w*.80,h*.26,w*.14,w*.14);c.fillStyle=white;c.fillRect(w*.835,h*.26+w*.035,w*.07,w*.07);c.fillStyle=red;c.fillRect(w*.857,h*.26+w*.057,w*.026,w*.026)}),
 steed:page(4.5,1.65,.8,1.2,460,steed),
 wheel:page(5.35,2.45,1.3,1.3,620,wheel),
 ice:page(6.8,2.1,1.0,2.5,900,(c,w,h)=>{field(c,w,h,'#b4d3dc');const g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,'rgba(255,255,255,.22)');g.addColorStop(1,'rgba(90,130,145,.14)');c.fillStyle=g;c.fillRect(0,0,w,h);say(c,'SANDHAMN',w*.53,h*.345,h*.050,{face:book,weight:500,colour:'#40606c',gap:6,max:w*.84});used(c,17,w,h)}),
 birch:page(0,3.35,2.3,2.78,1100,birch),
 splash:page(2.35,3.35,1.3,2.6,1000,splash),
 grey:[3.7,3.80,3.0,.30,plank('#4a4d50','NORRBY AUTUMN STAKES',{face:book,weight:500,colour:'#7fbf45',gap:7},.52,19)],
 icy:[3.7,4.14,3.0,.36,plank('#b4d3dc','SANDHAMN',{face:book,weight:500,colour:'#48666f',gap:16},.58,21)],
 planks:page(3.7,4.7,3.6,1.15,560,town),
 hall:page(3.7,5.9,3.6,.80,440,facade),
 plank:[3.7,6.75,3.6,.36,plank('#66686a','NORDANSKOG',{weight:560,colour:'#e8e7e2',gap:9},.56,23)],
 navy:[3.7,7.14,3.6,.32,plank(navy,'URMAKARE SANDELL   ·   STOCKHOLM',{face:book,weight:560,gap:4},.46,25)],
 blue:[3.7,7.50,3.6,.34,plank('#1f55a8','Hästkliniken Roslag',{weight:700},.54,27)],
 tower:page(0,6.2,.76,1.75,760,tower),
 turret:page(.8,6.2,.5,1.64,640,turret),
 totem:page(1.35,6.2,.6,1.66,640,(c,w,h)=>{field(c,w,h,navy);c.save();c.translate(w*.62,h*.90);c.rotate(-PI/2);c.font=`720 ${min(w*.40,h*.14)}px 'Saira Variable','Barlow Condensed',Arial,sans-serif`;c.textAlign='left';c.fillStyle=white;c.fillText('Stockholm',0,0,h*.66);c.restore();post(c,w*.5,h*.185,h*.12,white);used(c,29,w,h)}),
 start:page(2.0,6.2,.5,1.1,440,(c,w,h)=>{field(c,w,h,navy);say(c,'START',w/2,h*.14,h*.11,{weight:700,max:w*.80});post(c,w/2,h*.82,h*.46,white)}),
 finish:page(2.55,6.2,.5,1.1,440,(c,w,h)=>{field(c,w,h,navy);say(c,'MÅL',w/2,h*.14,h*.11,{weight:700,max:w*.80});post(c,w/2,h*.82,h*.46,white)}),
 strip:strip(7.9,0)
}
