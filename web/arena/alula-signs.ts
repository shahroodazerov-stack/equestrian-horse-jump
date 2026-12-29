// The boards round the sand at AlFursan village: long panels, black and white by turns, a horse high. They have stood in the sun and in
// the sand for some seasons: chalk marks of boots and wheels, dust thrown up from below, joints that show. The names are invented.
import {Print} from './parts'
import {hash} from './alula-plan'
import type {P3} from './body'

const {PI,sin,cos,floor}=Math
type C=CanvasRenderingContext2D
type Draw=(c:C,w:number,h:number)=>void
const type=(c:C,t:string,x:number,y:number,h:number,ink:string,gap=.03,weight=600,align:CanvasTextAlign='center')=>{c.fillStyle=ink;c.textAlign=align;c.textBaseline='middle';c.font=`${weight} ${h}px "Barlow Condensed",sans-serif`;(c as unknown as {letterSpacing:string}).letterSpacing=h*gap+'px';c.fillText(t,x,y)}
// The sign of the show: two poles laid crosswise over a cup, banded as poles are.
export function mark(c:C,x:number,y:number,r:number,ink:string){
 c.save();c.translate(x,y);c.strokeStyle=ink;c.fillStyle=ink;c.lineWidth=r*.17
 for(const e of [-1,1]){c.save();c.rotate(e*.62);for(const [a,b] of [[-1,-.62],[-.5,-.1],[.02,.42],[.54,1]] as const){c.beginPath();c.moveTo(0,a*r);c.lineTo(0,b*r);c.stroke()}c.restore()}
 c.lineWidth=r*.13;c.beginPath();c.arc(0,r*.66,r*.27,.1*PI,.9*PI);c.stroke();c.restore()
}
// Small signs of the houses that pay for the white panels.
const firms:readonly (readonly [string,Draw])[]=[
 ['HARRAT WATER',(c,w,h)=>{c.lineWidth=h*.09;c.beginPath();for(let i=0;i<3;i++){c.moveTo(-w*.5,-h*.24+i*h*.26);c.bezierCurveTo(-w*.2,-h*.46+i*h*.26,w*.2,i*h*.26,w*.5,-h*.24+i*h*.26)}c.stroke()}],
 ['SADEEM CARGO',(c,_w,h)=>{c.lineWidth=h*.1;c.beginPath();c.moveTo(-h*.55,h*.3);c.lineTo(0,-h*.42);c.lineTo(h*.55,h*.3);c.moveTo(-h*.26,h*.3);c.lineTo(0,-h*.03);c.lineTo(h*.26,h*.3);c.stroke()}],
 ['NAKHLA FEED & HAY',(c,_w,h)=>{c.lineWidth=h*.07;c.beginPath();c.moveTo(0,h*.45);c.lineTo(0,-h*.12);for(const a of [-1.25,-.7,0,.7,1.25]){c.moveTo(0,-h*.12);c.quadraticCurveTo(h*.32*sin(a),-h*.12-h*.42*cos(a*.7),h*.6*sin(a),-h*.1-h*.3*cos(a))}c.stroke()}],
 ['DAR ALWADI',(c,_w,h)=>{c.lineWidth=h*.08;c.strokeRect(-h*.36,-h*.36,h*.72,h*.72);c.beginPath();c.arc(0,h*.1,h*.2,PI,0);c.lineTo(h*.2,h*.36);c.moveTo(-h*.2,h*.1);c.lineTo(-h*.2,h*.36);c.stroke()}],
 ['BARQ FUEL',(c,_w,h)=>{c.beginPath();c.moveTo(h*.12,-h*.5);c.lineTo(-h*.28,h*.08);c.lineTo(0,h*.08);c.lineTo(-h*.12,h*.5);c.lineTo(h*.3,-h*.1);c.lineTo(h*.02,-h*.1);c.fill()}]]
// What the season has left on a panel of w by h dots.
function season(c:C,w:number,h:number,seed:number,dark:boolean){
 const r=(i:number)=>hash(i,seed)
 const sheets=h<200?6:5;for(let i=0;i<sheets;i++)for(let j=0;j<5;j++)for(const v of j%4?[.06,.94]:[.06,.36,.65,.94]){const x=w*(i+.018+.241*j)/sheets;c.fillStyle=dark?'rgba(190,190,185,.35)':'rgba(70,65,60,.42)';c.fillRect(x+r(i*9+j),h*v,1.7,1.7);c.fillStyle=dark?'rgba(120,96,64,.16)':'rgba(120,84,50,.13)';if(r(i*5+j+50)>.5)c.fillRect(x+r(i*9+j),h*v+1.7,1.5,h*.05*r(i+j*3))}
 // Scuffs: chalky on black, grey on white, most of them where hooves and boots reach.
 for(let i=0;i<150;i++){const x=w*r(i),y=h*(1-.62*r(i+300)**1.7),l=h*(.05+.38*r(i+600)**3),a=(r(i+900)-.5)*1.5;c.strokeStyle=dark?`rgba(206,198,182,${.05+.17*r(i+77)})`:`rgba(92,82,70,${.05+.16*r(i+77)})`;c.lineWidth=.6+1.6*r(i+41)**2;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+l*.5*cos(a),y+l*.5*sin(a)-2,x+l*cos(a),y+l*sin(a));c.stroke()}
 // Sand thrown up from below, and rain that ran through the dust from the head.
 for(let i=0;i<w/7;i++){const x=w*r(i+1200),t=h*(.05+.26*r(i+1500)**2),g=c.createLinearGradient(0,h-t,0,h);g.addColorStop(0,'rgba(202,184,152,0)');g.addColorStop(1,`rgba(202,184,152,${.10+.20*r(i+1700)})`);c.fillStyle=g;c.fillRect(x,h-t,3+15*r(i+1800),t)}
 for(let i=0;i<46;i++){const x=w*r(i+2100),l=h*(.12+.5*r(i+2200));const g=c.createLinearGradient(0,0,0,l);g.addColorStop(0,dark?'rgba(200,188,165,.16)':'rgba(120,100,75,.16)');g.addColorStop(1,'rgba(160,140,110,0)');c.fillStyle=g;c.fillRect(x,0,1.5+3*r(i+2300),l)}
 c.fillStyle='rgba(204,188,158,.55)';c.fillRect(0,h-3,w,3)
}
const black=(seed:number):Draw=>(c,w,h)=>{c.fillStyle=seed?'#1c1d1f':'#191a1d';c.fillRect(0,0,w,h);const x=w*(seed===1?.52:seed?.53:.60);type(c,'ALFURSAN',x,h*.33,h*.27,'#eeece6',.07);type(c,'GRAND PRIX OF ALULA',x,h*.65,h*.25,'#eeece6',.02,500);mark(c,x+h*1.62,h*.49,h*.29,'#eeece6');season(c,w,h,seed+3,true)}
const white=(seed:number,n=5):Draw=>(c,w,h)=>{c.fillStyle=seed?'#c6c6c7':'#cbcbcb';c.fillRect(0,0,w,h);const ink='#26282b';for(let i=0;i<n;i++){const [name,draw]=firms[(i+seed*2)%5],x=n===5?w*(.115+i*.193):w*(.10+i*.158);c.save();c.translate(x,h*.38);c.strokeStyle=c.fillStyle=ink;c.lineCap='round';c.lineJoin='round';draw(c,h*.5,h*.3);c.restore();type(c,name,x,h*.66,h*.125,ink,.06,600)}season(c,w,h,seed+9,false)}
const flag=(ground:string,ink:string):Draw=>(c,w,h)=>{c.fillStyle=ground;c.fillRect(0,0,w,h);c.save();c.translate(w*.5,h*.62);c.rotate(-PI/2);type(c,'ALFURSAN',0,0,w*.46,ink,.12);c.restore();mark(c,w*.5,h*.16,w*.3,ink);for(let i=0;i<7;i++){c.fillStyle=i%2?'rgba(255,255,255,.07)':'rgba(0,0,0,.13)';c.fillRect(0,h*(.1+.13*i),w,h*.05)}}
const faces:Record<string,[number,number,Draw]>={
 black0:[2040,226,black(0)],black1:[2040,226,black(1)],white0:[2040,226,white(0)],white1:[2040,226,white(1)],
 // The panels before the terrace and at the gate end are longer, with the same print: photographs of both from the sand.
 longblack:[2040,167,black(2)],longwhite0:[2040,167,white(2,6)],longwhite1:[2040,167,white(4,6)],
 navy:[92,350,flag('#1f2748','#e9e6dc')],violet:[92,350,flag('#4b3a7a','#efeae0')],
 lounge:[180,128,(c,w,h)=>{c.fillStyle='#16171a';c.fillRect(0,0,w,h);type(c,'MEMBERS',w/2,h*.36,h*.24,'#ece7da',.1);type(c,'TERRACE',w/2,h*.66,h*.24,'#ece7da',.1)}],
 staff:[96,64,(c,w,h)=>{c.fillStyle='#eceae3';c.fillRect(0,0,w,h);c.fillStyle='#20242a';c.fillRect(0,0,w,h*.34);type(c,'RIDERS ONLY',w/2,h*.18,h*.24,'#eceae3',.03);for(let i=0;i<3;i++){c.fillStyle='#5b5e60';c.fillRect(9,h*(.46+.15*i),w-18-(i*19)%25,3)}}],
 wave:[1000,300,(c,w,h)=>{c.fillStyle='#e6dfd0';c.fillRect(0,0,w,h);c.fillStyle='#191a1c';c.beginPath();c.moveTo(w*.30,h);c.bezierCurveTo(w*.33,h*.35,w*.44,h*.12,w*.60,h*.10);c.bezierCurveTo(w*.72,h*.10,w*.80,h*.42,w*.83,h);c.fill();c.strokeStyle='#e6dfd0';c.lineWidth=5;for(let i=0;i<5;i++){c.beginPath();c.moveTo(w*(.42+.055*i),h);c.bezierCurveTo(w*(.43+.05*i),h*(.62-.05*i),w*(.50+.035*i),h*.30,w*(.60+.012*i),h*.24);c.stroke()}c.strokeStyle='#191a1c';c.lineWidth=4;for(let i=0;i<4;i++){c.beginPath();c.moveTo(w*(.02+.045*i),h);c.bezierCurveTo(w*(.06+.045*i),h*.5,w*(.14+.04*i),h*.32,w*(.27+.02*i),h*(.2-.04*i));c.stroke()}}]}
// The same picture for the cloth of a flag, which is painted on 60 by 40.
export const pictureOf=(k:string)=>(c:CanvasRenderingContext2D)=>{const [w,h,draw]=faces[k];c.save();c.scale(60/w,40/h);draw(c,w,h);c.restore()}
export class Signs{
 readonly print=new Print(2048,1792)
 face(k:string){const [w,h,draw]=faces[k];return this.print.face(k,w,h,draw)}
 quad(a:P3,b:P3,c:P3,d:P3,k:string,part?:[number,number]){this.print.quad(a,b,c,d,this.face(k),part)}
}
export const which=(k:number,long=false)=>long?k&1?'longwhite'+(k>>1&1):'longblack':(k&1?'white':'black')+(floor(hash(k,5)*2))
