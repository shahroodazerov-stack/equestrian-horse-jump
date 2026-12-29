// Cloths on the wall at Horsley Park. Charcoal, navy and a pale blue, tied with cord through eyelets, a little slack between them.
import {Print} from './parts'
import type {P3} from './body'

const {PI,sin,cos,max}=Math
type Draw=(c:CanvasRenderingContext2D,w:number,h:number)=>void
const type=(c:CanvasRenderingContext2D,t:string,x:number,y:number,h:number,ink:string,gap=.05,weight=600,align:CanvasTextAlign='center')=>{c.fillStyle=ink;c.textAlign=align;c.textBaseline='middle';c.font=`${weight} ${h}px "Barlow Condensed",sans-serif`;(c as unknown as {letterSpacing:string}).letterSpacing=h*gap+'px';c.fillText(t,x,y)}
// The mark of the ground, three strokes of a brush: neck, mane and the line of a jump.
export function mark(c:CanvasRenderingContext2D,x:number,y:number,r:number,a:string,b:string){
 c.save();c.translate(x,y);c.scale(r,r);c.lineCap='round';c.strokeStyle=a;c.lineWidth=.2;c.beginPath();c.moveTo(-.95,.62);c.bezierCurveTo(-.7,-.25,-.1,-.75,.62,-.62);c.stroke();c.strokeStyle=b;c.lineWidth=.13;c.beginPath();c.moveTo(-.6,.74);c.bezierCurveTo(-.38,.05,.05,-.32,.6,-.3);c.lineTo(.86,.06);c.stroke();c.lineWidth=.09;c.beginPath();c.moveTo(-.2,.78);c.bezierCurveTo(-.05,.4,.2,.12,.5,.1);c.stroke();c.restore()
}
// Folds of a cloth that hangs on its eyelets, and the dust that the sprinkler throws at it.
const hung:Draw=(c,w,h)=>{for(let i=0;i<26;i++){const x=w*((i*.618)%1),l=h*(.2+.5*((i*.37)%1));c.fillStyle=i%2?'rgba(255,255,255,.05)':'rgba(0,0,0,.09)';c.beginPath();c.moveTo(x,i%3?0:h);c.lineTo(x+h*.07,i%3?l:h-l);c.lineTo(x+h*.16,i%3?0:h);c.fill()}const g=c.createLinearGradient(0,h*.7,0,h);g.addColorStop(0,'rgba(170,140,100,0)');g.addColorStop(1,'rgba(170,140,100,.28)');c.fillStyle=g;c.fillRect(0,h*.7,w,h*.3);c.fillStyle='rgba(225,225,220,.8)';for(let x=8;x<w;x+=w/9){c.beginPath();c.arc(x,6,2.2,0,2*PI);c.arc(x,h-6,2.2,0,2*PI);c.fill()}}
const paper=(ground:string,draw:Draw):Draw=>(c,w,h)=>{c.fillStyle=ground;c.fillRect(0,0,w,h);draw(c,w,h);hung(c,w,h)}
const faces:Record<string,[number,number,Draw]>={
 park:[620,130,paper('#33383c',(c,w,h)=>{mark(c,w*.13,h*.5,h*.34,'#4aa3c4','#e8ecee');type(c,'HORSLEY PARK',w*.58,h*.37,h*.36,'#f2f3f1',.12,500);type(c,'EQUESTRIAN CENTRE',w*.58,h*.72,h*.25,'#6fb3d0',.13,500)})],
 blue:[620,130,paper('#a9cfe2',(c,w,h)=>{type(c,'SYDNEY INTERNATIONAL',w*.4,h*.36,h*.3,'#f8fbfc',.05);type(c,'SHOW JUMPING',w*.4,h*.7,h*.26,'#ffffff',.2,500);mark(c,w*.86,h*.5,h*.32,'#ffffff','#5d9dbd')})],
 navy:[620,130,paper('#16264d',(c,w,h)=>{type(c,'HORSLEY PARK',w*.5,h*.5,h*.46,'#e9edf5',.16,500);c.strokeStyle='#c9a24b';c.lineWidth=3;c.strokeRect(9,9,w-18,h-18)})],
 cloth:[240,168,paper('#eceae4',(c,w,h)=>{c.fillStyle='#b32a2f';c.beginPath();c.moveTo(0,h);c.quadraticCurveTo(w*.35,h*.72,w,h*.86);c.lineTo(w,h);c.fill();type(c,'HORSLEY PARK',w*.42,h*.22,h*.15,'#4d5257',.04);type(c,'Main Arena',w*.42,h*.46,h*.25,'#33383c',0,500);mark(c,w*.82,h*.44,h*.2,'#b32a2f','#33383c')})],
 safety:[88,64,(c,w,h)=>{c.fillStyle='#f3f2ec';c.fillRect(0,0,w,h);c.fillStyle='#c0272d';c.fillRect(0,0,w,h*.3);type(c,'STAFF ONLY',w/2,h*.17,h*.2,'#fff',.03);for(let i=0;i<4;i++){c.fillStyle='#565a5d';c.fillRect(8,h*(.42+.13*i),w-16-(i*17)%23,3)}}],
 // The long cloths and the board at the pavilions of the judges.
 tall:[78,316,(c,w,h)=>{c.fillStyle='#221f4e';c.fillRect(0,0,w,h);mark(c,w*.5,h*.16,w*.30,'#e2952f','#e2952f');c.fillStyle='#d9d8dc';c.fillRect(w*.08,h*.275,w*.84,h*.052);type(c,'HORSLEY',w/2,h*.302,w*.2,'#221f4e',.03,700);type(c,'PARK',w/2,h*.36,w*.2,'#cfcdd6',.1,600);for(let i=0;i<7;i++){c.fillStyle=i%2?'rgba(255,255,255,.05)':'rgba(0,0,0,.12)';c.fillRect(w*((i*.618)%1),0,w*.06,h)}const g=c.createLinearGradient(0,h*.8,0,h);g.addColorStop(0,'rgba(180,150,110,0)');g.addColorStop(1,'rgba(180,150,110,.30)');c.fillStyle=g;c.fillRect(0,h*.8,w,h*.2)}],
 notice:[72,106,(c,w,h)=>{c.fillStyle='#eceae5';c.fillRect(0,0,w,h);c.fillStyle='#c5342f';c.fillRect(0,0,w,h*.2);type(c,'JUDGES',w/2,h*.105,h*.12,'#fff',.05,700);for(let i=0;i<4;i++){c.fillStyle='#7b7f82';c.fillRect(8,h*(.30+.075*i),(w-16)*[.8,.55,.7,.4][i],2.5)}mark(c,w*.6,h*.8,w*.24,'#35383a','#c5342f')}]}
export class Signs{
 readonly print=new Print(2048,512)
 face(k:keyof typeof faces|string){const [w,h,draw]=faces[k];return this.print.face(k,w,h,draw)}
 // Upright from a to b, h metres down from there.
 one(a:P3,b:P3,h:number,k:string){this.print.quad(a,b,[b[0],b[1]+h,b[2]],[a[0],a[1]+h,a[2]],this.face(k))}
 // Tied at its upper corners, so its foot swings a little.
 cloth(a:P3,b:P3,h:number,k:string){this.print.quad([a[0],a[1]-h,a[2]-.06],[b[0],b[1]-h*.98,b[2]-.02],b,a,this.face(k))}
 // On the wall between two points of its head, sagging in the middle.
 hang(at:(t:number,y:number)=>P3,h:number,k:string,low:boolean){const f=this.face(k),n=low?1:6;for(let i=0;i<n;i++){const s=(t:number)=>.035*sin(PI*t)+.012*cos(t*19),a=i/n,c=(i+1)/n;this.print.quad(at(a,-h-s(a)),at(c,-h-s(c)),at(c,-max(0,s(c))),at(a,-max(0,s(a))),f,[a,c])}}
}
