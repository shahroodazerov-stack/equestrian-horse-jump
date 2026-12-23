// The boards round the ring, front and back, in the way of each place: tied
// cloth, painted planks, a lime-washed wall, or a clipped hedge that leaves
// room for one board in three. The names are those of sponsors.ts.
import * as T from 'three'
import {box,rod,V} from '../mesh'
import {paintBoard,type Sponsor} from './sponsors'
type C2=CanvasRenderingContext2D
export type Stock={
 kind:'cloth'|'plank'|'wall'
 // One ground for all names, when a place paints its boards alike.
 paper?:number
 // Two of three boards are a hedge. The cap runs along the top.
 hedge?:boolean,cap:number,post:number
 // Bare back: timber or cloth.
 back:number
}
const {abs,sin,floor,PI}=Math
const cloth=(o:Partial<Stock>={}):Stock=>({kind:'cloth',cap:0x8a9aa4,post:0x8a9aa4,back:0xd9d5c8,...o})
const plank=(o:Partial<Stock>={}):Stock=>({kind:'plank',cap:0xf1ede0,post:0x6d5a44,back:0xa98a64,...o})
const wall=(paper:number,cap:number):Stock=>({kind:'wall',paper,cap,post:paper,back:paper})
// By the row of the arena. Every other place ties its cloth to a steel frame.
const stocks:Record<number,Stock>={
 2:plank({cap:0x8f2c24,post:0x4a3527}),3:plank({cap:0x1b5a3f}),4:cloth({paper:0xf1e6d0,cap:0xb7a27c,post:0x7a5b3c,back:0xe6dac0}),
 6:cloth({cap:0x7a4a28,post:0x7a4a28,back:0xf2efe6}),9:plank({cap:0x1a2a4f,post:0x3a3b40}),
 10:plank({hedge:true,cap:0xf7f6ee,post:0xf0ede2}),11:cloth({hedge:true,cap:0x1f3f7a,post:0x1f3f7a,back:0xefe6d0}),12:plank({hedge:true,cap:0x6d2238,post:0x59412c}),
 13:cloth({hedge:true,cap:0xf4f1e8,post:0xf4f1e8,back:0xf2efe6}),14:plank({cap:0x2f4f3a,post:0x4a3a2c}),15:plank({cap:0x7b4638,post:0x5a4030}),
 16:plank({paper:0xc99a62,cap:0x9b3029,post:0x7a5230,back:0xb98a58}),18:plank({cap:0xc8352e,post:0xb7b1a4,back:0xb7b1a4}),21:plank({cap:0x1c2f4a,post:0x3c3a38}),
 22:wall(0xf0dcae,0xb5532f),25:plank({paper:0xdcbb86,cap:0x6d4a2c,post:0x8a6238,back:0xc9a26e}),26:plank({cap:0xa9542f,post:0x7c7f7d,back:0x9aa1a0}),
 27:wall(0xd9a878,0x9a5231),29:wall(0xf7f3e8,0x2456a4),30:wall(0xfaf7ee,0xc4532c)
}
export const stock=(site:number)=>stocks[site]??cloth()
const hex=(c:number,k=1)=>'#'+new T.Color(c).multiplyScalar(k).getHexString()
const light=(c:string)=>{const q=new T.Color(c);return .3*q.r+.59*q.g+.11*q.b}
// A house keeps its own ground, or writes its darker colour on the ground of the place.
export const housed=(s:Sponsor,{paper}:Stock):Sponsor=>paper===undefined?s:{...s,paper:hex(paper),ink:light(s.paper)<light(s.ink)?s.paper:s.ink}
// Four planks with their joints, brush marks and nails, or lime wash with
// patches. The sheet is 1536 by 128, a metre is 170 wide and 88 high.
export function weather(c:C2,{kind}:Stock,row:number){
 let q=row*977+31;const r=()=>(q=(q*16807)%2147483647)/2147483647
 if(kind==='plank'){
  for(let j=0;j<4;j++){
   const y=j*32
   for(const [x,w] of [[0,520+300*r()],[0,1536]] as const){c.fillStyle=r()<.5?`rgba(255,250,235,${.05*r()})`:`rgba(20,14,8,${.10*r()})`;c.fillRect(x,y,w,32)}
   for(let i=0;i<46;i++){const x=1536*r(),v=y+3+26*r();c.strokeStyle=r()<.45?'rgba(255,248,230,.10)':'rgba(24,16,8,.10)';c.lineWidth=.5+r();c.beginPath();c.moveTo(x,v);c.bezierCurveTo(x+60,v+1.2*(r()-.5),x+130,v+1.2*(r()-.5),x+120+190*r(),v);c.stroke()}
   if(j){c.fillStyle='rgba(12,9,6,.62)';c.fillRect(0,y-.8,1536,1.7);c.fillStyle='rgba(255,250,236,.22)';c.fillRect(0,y+1,1536,.8)}
   for(const x of [24,518,1018,1512])for(const e of [-1,1]){c.fillStyle='rgba(22,16,12,.6)';c.beginPath();c.ellipse(x+e*3,y+16+e*7,3.4,1.7,0,0,2*PI);c.fill()}
  }
 }else if(kind==='wall')for(let i=0;i<60;i++){const x=1536*r(),y=128*r(),s=30+120*r(),g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,r()<.5?'rgba(255,252,240,.16)':'rgba(120,92,60,.10)');g.addColorStop(1,'rgba(160,130,90,0)');c.save();c.translate(x,y);c.scale(s,s*.42);c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()}
 // Rain throws the soil up against the lower edge.
 if(kind!=='cloth'){const g=c.createLinearGradient(0,88,0,128);g.addColorStop(0,'rgba(92,70,44,0)');g.addColorStop(1,'rgba(92,70,44,.34)');c.fillStyle=g;c.fillRect(0,88,1536,40)}
}
// What the public sees from behind: bare cloth laced to its frame, or bare
// planks with battens, and the name of the show for those who come in here.
export function reverse(c:C2,s:Stock,city:string,ink:number,wide:(x:number,w:number,draw:(w:number,h:number)=>void)=>void){
 const g=c.createLinearGradient(0,0,0,128);g.addColorStop(0,hex(s.back));g.addColorStop(1,hex(s.back,.78));c.fillStyle=g;c.fillRect(0,0,1536,128)
 if(s.kind!=='cloth')weather(c,s,8)
 if(s.kind==='wall'){c.fillStyle=hex(s.cap);c.fillRect(0,10,1536,4);c.fillRect(0,112,1536,16)}
 const dark=light(hex(ink))<.42?hex(ink,.9):hex(ink,.42)
 if(s.kind==='cloth'){c.fillStyle=hex(ink);c.globalAlpha=.9;c.fillRect(0,14,1536,5);c.fillRect(0,109,1536,5);c.globalAlpha=1}
 wide(0,1536,(w,h)=>{
  c.fillStyle=dark;c.globalAlpha=s.kind==='plank'?.82:.92;c.textAlign='center';c.textBaseline='middle'
  for(const x of [.25,.75]){c.font='700 60px "Barlow Condensed",sans-serif';c.fillText(city.toUpperCase(),w*x,h*.45,w*.36);c.font='500 19px "Barlow Condensed",sans-serif';c.fillText('G R A N D   P R I X',w*x,h*.76)}
  c.globalAlpha=1
 })
 if(s.kind==='plank')for(const x of [6,384,768,1152,1530]){c.fillStyle='rgba(20,13,7,.45)';c.fillRect(x-17,0,34,128);c.fillStyle=hex(s.post);c.fillRect(x-13,0,26,128);c.fillStyle='rgba(255,246,226,.18)';c.fillRect(x-13,0,3,128)}
 if(s.kind==='cloth'){
  // The hem, its eyelets, and a cord that goes round the frame from one to the next.
  for(const y of [0,120]){c.fillStyle='rgba(40,34,26,.16)';c.fillRect(0,y,1536,8)}
  for(let i=0;i<=24;i++)for(const e of [0,1]){const x=i*64,y=e?122:6;c.strokeStyle='rgba(250,248,240,.95)';c.lineWidth=2.6;c.beginPath();c.moveTo(x,y);c.lineTo(x+9,e?128:0);c.stroke();c.beginPath();c.moveTo(x,y);c.lineTo(x-9,e?128:0);c.stroke();c.fillStyle='#59636a';c.beginPath();c.ellipse(x,y,5.4,2.8,0,0,2*PI);c.fill();c.fillStyle='#1b2024';c.beginPath();c.ellipse(x,y,2.8,1.4,0,0,2*PI);c.fill()}
  for(let i=0;i<40;i++){const x=1536*i/40+9*sin(i*7);c.strokeStyle=`rgba(60,50,38,${.05+.05*abs(sin(i*3.1))})`;c.lineWidth=5+4*abs(sin(i*5));c.beginPath();c.moveTo(x,8);c.quadraticCurveTo(x+14*sin(i),64,x+9*sin(i*2.3),120);c.stroke()}
 }
}
// The frame at the back of one board, local to its side of the ring: feet,
// rails, and on the side of the gate raking struts with a weight on them.
export function frame(root:T.Group,a:number,w:number,s:Stock,near:boolean,low:boolean){
 const z=-3.018,n=Math.max(1,Math.round(w/3)),deep=s.kind==='cloth'?.05:.06
 if(s.kind==='wall')return
 for(let i=1;i<n;i++)box(root,s.post,a+w*i/n,.86,z,deep,1.62,deep)
 if(!low||near)for(const y of [.30,.95])box(root,s.post,a+w/2,y,z-.01,w,.045,.04)
 if(!near)return
 for(let i=0;i<=n;i++){
  const x=a+.09+(w-.18)*i/n
  rod(root,s.post,V(x,1.5,z-.03),V(x,.05,z-.74),.021,.021,low?4:6);rod(root,s.post,V(x,.07,z-.02),V(x,.07,z-.78),.021,.021,low?4:6)
  // A sandbag over the foot.
  const bag=box(root,0xb9a57e,x,.13,z-.62,.40,.12,.22);bag.rotation.y=.12*sin(i*5+a);if(!low)box(root,0xa8946d,x+.03,.22,z-.60,.34,.08,.19).rotation.y=-.2*sin(i*3+a)
 }
}
// Which slots of a side are hedge.
export const hedged=(s:Stock,j:number,count:number)=>!!s.hedge&&(count<3?j%2===0:j%3!==floor(count/2)%3)
