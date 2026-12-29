// What is printed round the ring at Markopoulo: navy, purple and teal boards along the gate end, the ring of cloth over the way in,
// the blue corners on the judges' house, flags. Drawn after pictures of the July shows of 2019 to 2023, with marks of our own.
import {Print} from './parts'
import type {P3} from './body'

const {PI,sin,cos,floor}=Math
type Draw=(c:CanvasRenderingContext2D,w:number,h:number)=>void
const roman='Besley,Georgia,serif',plain='"Barlow Condensed",sans-serif',hash=(a:number,b=0)=>{const s=sin(a*12.9898+b*78.233)*43758.5453;return s-floor(s)}
const type=(c:CanvasRenderingContext2D,t:string,x:number,y:number,h:number,ink:string,face=plain,gap=.05,weight=600,align:CanvasTextAlign='center')=>{c.fillStyle=ink;c.textAlign=align;c.textBaseline='middle';c.font=`${weight} ${h}px ${face}`;c.letterSpacing=h*gap+'px';c.fillText(t,x,y);c.letterSpacing='0px'}
// The mark of the show: head and neck of a horse in one line, cut from a round.
export function head(c:CanvasRenderingContext2D,x:number,y:number,r:number,ground:string,ink:string){
 c.save();c.translate(x,y);c.scale(r,r);c.fillStyle=ground;c.beginPath();c.arc(0,0,1,0,2*PI);c.fill();c.fillStyle=ink;c.beginPath();c.moveTo(-.46,.89);c.bezierCurveTo(-.5,.3,-.42,-.32,.02,-.66);c.lineTo(.1,-.9);c.lineTo(.2,-.62);c.bezierCurveTo(.44,-.45,.55,-.2,.76,.12);c.bezierCurveTo(.8,.3,.62,.42,.46,.34);c.bezierCurveTo(.3,.2,.2,.18,.1,.16);c.bezierCurveTo(.2,.42,.3,.62,.5,.86);c.bezierCurveTo(.2,1.02,-.2,1.02,-.46,.89);c.fill()
 c.strokeStyle=ground;c.lineWidth=.07;c.lineCap='round';for(let i=0;i<4;i++){c.beginPath();c.moveTo(-.3+.05*i,.7-.28*i);c.quadraticCurveTo(-.2+.04*i,.36-.27*i,.0+.02*i,.3-.26*i);c.stroke()}c.restore()
}
// Vinyl on a board that has been put up and taken down for years: scuffs along the foot, a crease, dust of the lawn.
const used=(c:CanvasRenderingContext2D,w:number,h:number,seed:number)=>{for(let i=0;i<34;i++){const x=w*hash(i,seed),y=h*(1-.45*hash(i,seed+1)**2);c.fillStyle=i%3?'rgba(196,184,150,.10)':'rgba(255,255,255,.10)';c.fillRect(x,y,w*(.004+.03*hash(i,seed+2)),1+h*.02*hash(i,seed+3))}const g=c.createLinearGradient(0,h*.7,0,h);g.addColorStop(0,'rgba(176,160,118,0)');g.addColorStop(1,'rgba(176,160,118,.34)');c.fillStyle=g;c.fillRect(0,h*.7,w,h*.3);c.fillStyle='rgba(0,0,0,.18)';c.fillRect(w*(.3+.4*hash(seed,9)),0,1,h)}
const board=(ground:string,seed:number,draw:Draw):Draw=>(c,w,h)=>{c.fillStyle=ground;c.fillRect(0,0,w,h);draw(c,w,h);used(c,w,h,seed)}
const triangle=(c:CanvasRenderingContext2D,ink:string,p:readonly (readonly [number,number])[],w:number,h:number)=>{c.fillStyle=ink;c.beginPath();for(const [i,[x,y]] of p.entries())i?c.lineTo(x*w,y*h):c.moveTo(x*w,y*h);c.fill()}
const faces:Record<string,[number,number,Draw]>={
 navy:[400,84,board('#14244d',1,(c,w,h)=>{type(c,'MARKOPOULO',w*.5,h*.45,h*.44,'#eef0f3',roman,.05,560);c.strokeStyle='#eef0f3';c.lineWidth=1.6;c.beginPath();c.moveTo(w*.4,h*.79);c.lineTo(w*.6,h*.79);c.stroke()})],
 purple:[620,84,board('#3a1758',2,(c,w,h)=>{type(c,'ATHENS',w*.2,h*.52,h*.42,'#f0ecf4',roman,.04,560);c.fillStyle='#f0ecf4';c.fillRect(w*.345,h*.25,2,h*.5);type(c,'JUMPING GRAND PRIX',w*.665,h*.53,h*.42,'#f0ecf4',plain,.05,600)})],
 teal:[420,84,board('#4f93a3',3,(c,w,h)=>{c.strokeStyle='#f3f6f6';c.lineWidth=h*.13;c.lineJoin='miter';c.beginPath();c.moveTo(w*.44,h*.76);c.lineTo(w*.44,h*.26);c.lineTo(w*.5,h*.6);c.lineTo(w*.56,h*.26);c.lineTo(w*.56,h*.76);c.stroke()})],
 oil:[420,84,board('#e6ecec',4,(c,w,h)=>{c.fillStyle='#5e7f3c';c.beginPath();c.ellipse(w*.12,h*.48,h*.2,h*.3,.5,0,2*PI);c.fill();type(c,'Vlachos & Sons',w*.53,h*.42,h*.42,'#3e4d30',roman,.0,600);type(c,'OLIVE OIL, KERATEA',w*.53,h*.77,h*.2,'#66724f',plain,.14)})],
 vets:[420,84,board('#d9cdb4',5,(c,w,h)=>{const g=c.createLinearGradient(0,0,w*.36,0);g.addColorStop(0,'#6d4a33');g.addColorStop(1,'#d9cdb4');c.fillStyle=g;c.fillRect(0,0,w*.36,h);head(c,w*.1,h*.52,h*.36,'#8a6246','#33231a');type(c,'Papadaki',w*.6,h*.42,h*.44,'#5c4030',roman,.0,600);type(c,'EQUINE VETS',w*.6,h*.77,h*.2,'#7c6450',plain,.16)})],
 white:[420,84,board('#dfe6e8',6,(c,w,h)=>{c.strokeStyle='#4b6f86';c.lineWidth=2.4;for(let k=0;k<2;k++){c.beginPath();for(let i=0;i<=40;i++){const t=i/40,x=w*(.08+.44*k+.36*t),y=h*(.62-.3*sin(t*PI*(1.2+k*.5))*cos(t*3+k));i?c.lineTo(x,y):c.moveTo(x,y)}c.stroke()}type(c,'Saddlery, Koropi',w*.5,h*.8,h*.2,'#4b6f86',plain,.1)})],
 taverna:[420,84,board('#c7bfae',7,(c,w,h)=>{type(c,'TAVERNA LEFTERIS',w*.5,h*.42,h*.36,'#6a5a49',plain,.08,600);type(c,'PORTO RAFTI',w*.5,h*.76,h*.2,'#7d6d5a',plain,.2)})],
 wine:[420,84,board('#ece9e2',8,(c,w,h)=>{triangle(c,'#23242a',[[.045,.8],[.1,.2],[.155,.8]],w,h);type(c,'KTIMA MESOGAIA',w*.58,h*.42,h*.36,'#8c2a33',roman,.02,600);type(c,'WINE SINCE 1964',w*.58,h*.77,h*.2,'#5a5654',plain,.14)})],
 green:[420,84,board('#4d6b52',9,(c,w,h)=>{type(c,'Nursery Spata',w*.42,h*.5,h*.42,'#dfe6d6',roman,.0,600);c.fillStyle='rgba(223,230,214,.5)';for(let i=0;i<9;i++){c.beginPath();c.ellipse(w*(.76+.02*i),h*(.3+.05*i),h*.16,h*.05,i,0,2*PI);c.fill()}})],
 clay:[420,84,board('#b78d72',10,(c,w,h)=>{type(c,'KAPSALIS TILES',w*.5,h*.52,h*.42,'#8f6348',roman,.05,600)})],
 // Ten metres of the ring over the way in, laid out flat: the name twice and the show once at the top.
 ring:[1020,58,(c,w,h)=>{c.fillStyle='#17295a';c.fillRect(0,0,w,h);for(const x of [.19,.81])type(c,'MARKOPOULO',w*x,h*.53,h*.62,'#f2f3f5',roman,.05,560);type(c,'ATHENS',w*.5,h*.53,h*.4,'#f2f3f5',roman,.08,560);c.strokeStyle='rgba(190,205,240,.5)';c.lineWidth=2;c.strokeRect(-4,3,w+8,h-6);for(const x of [.36,.64]){c.fillStyle='rgba(0,0,0,.2)';c.fillRect(w*x,0,2,h)}}],
 // The front of the judges' house below the windows, twelve metres by four.
 house:[800,280,(c,w,h)=>{c.fillStyle='#f2f1ec';c.fillRect(0,0,w,h);triangle(c,'#2f86c8',[[0,.36],[.09,.42],[.45,1],[0,1]],w,h);triangle(c,'#1d6bb2',[[.075,.41],[.45,1],[.23,1]],w,h);triangle(c,'#3b93d2',[[0,.36],[.075,.41],[.14,1],[0,1]],w,h);triangle(c,'#2f86c8',[[.56,1],[1,.56],[1,1]],w,h);head(c,w*.845,h*.27,h*.1,'#1d5b9c','#f2f1ec')
  // Rain has run down from the sills, dust has come up from the yard.
  for(let i=0;i<30;i++){const x=w*hash(i,3),y=h*(.32*(i%2));c.fillStyle='rgba(120,112,96,.07)';c.fillRect(x,y,1+3*hash(i,4),h*(.1+.4*hash(i,5)))}const g=c.createLinearGradient(0,h*.86,0,h);g.addColorStop(0,'rgba(170,148,110,0)');g.addColorStop(1,'rgba(170,148,110,.3)');c.fillStyle=g;c.fillRect(0,h*.86,w,h*.14)}],
 // A list of helpers and partners on the tall white board behind the way in, too small to read from the lawn.
 list:[220,150,(c,w,h)=>{c.fillStyle='#eef0ee';c.fillRect(0,0,w,h);for(let j=0;j<5;j++)for(let i=0;i<5;i++){c.fillStyle=['#23366c','#7a7f86','#a3553d','#4c7a86'][floor(hash(i,j)*4)];const x=w*(.1+.18*i),y=h*(.16+.16*j),s=hash(j,i);s>.55?c.fillRect(x,y,w*.1,h*.05):(c.beginPath(),c.arc(x+w*.04,y+h*.02,h*.034,0,2*PI),c.fill(),c.fillRect(x+w*.07,y,w*.04,h*.03))}}],
 show:[150,150,(c,w,h)=>{c.fillStyle='#f3f3f1';c.fillRect(0,0,w,h);head(c,w*.5,h*.4,h*.22,'#2d4f95','#f3f3f1');type(c,'ATHENS',w*.5,h*.76,h*.15,'#2d4f95',roman,.06,600)}],
 lilac:[150,150,(c,w,h)=>{c.fillStyle='#e9e6ee';c.fillRect(0,0,w,h);type(c,'GRAND',w*.5,h*.38,h*.2,'#4a2a72',plain,.06,700);type(c,'PRIX',w*.5,h*.6,h*.2,'#4a2a72',plain,.06,700)}],
 greek:[210,140,(c,w,h)=>{for(let i=0;i<9;i++){c.fillStyle=i%2?'#f1f3f4':'#1c5fae';c.fillRect(0,h*i/9,w,h/9+1)}c.fillStyle='#1c5fae';c.fillRect(0,0,h*5/9,h*5/9);c.fillStyle='#f1f3f4';c.fillRect(h*2/9,0,h/9,h*5/9);c.fillRect(0,h*2/9,h*5/9,h/9)}],
 stage:[620,150,(c,w,h)=>{c.fillStyle='#6d7074';c.fillRect(0,0,w,h);type(c,'STAGE HIRE',w*.42,h*.5,h*.46,'#1c1e20',plain,.02,700);type(c,'PEANIA',w*.8,h*.52,h*.24,'#26282b',plain,.12)}],
 day:[90,130,(c,w,h)=>{c.fillStyle='#f2f1ec';c.fillRect(0,0,w,h);c.fillStyle='#26427f';c.fillRect(0,0,w,h*.2);for(let i=0;i<9;i++){c.fillStyle='#6a6e72';c.fillRect(w*.1,h*(.28+.075*i),w*(.35+.4*hash(i,2)),2.4)}}]}
// The same picture for the cloth of a flag, which is painted on 60 by 40.
export const pictureOf=(k:string)=>(c:CanvasRenderingContext2D)=>{const [w,h,draw]=faces[k];c.save();c.scale(60/w,40/h);draw(c,w,h);c.restore()}
export class Signs{
 readonly print=new Print(2048,1024)
 face(k:string){const [w,h,draw]=faces[k];return this.print.face(k,w,h,draw)}
 // Upright from a to b, h metres up from there.
 one(a:P3,b:P3,h:number,k:string,part?:[number,number]){this.print.quad(a,b,[b[0],b[1]+h,b[2]],[a[0],a[1]+h,a[2]],this.face(k),part)}
}
