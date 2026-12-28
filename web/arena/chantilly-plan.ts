// The racecourse of Chantilly on the days of the show, in metres of the ring: x to the right, -z towards the castle.
// The tracks, the paths and the plan of the stables are OpenStreetMap (ODbL). Where the tents, the stand and the
// flags stand was worked out from photographs of the shows of 2023 to 2026.
import {rand} from '../mesh'
import {height,placeOf} from '../estate'
import type {Plant} from '../groves'
import {lie,type Spot} from './real/ground'
import type {Walk} from './real/terrace'

const {abs,hypot,max,min}=Math
// The survey leaves this box to us (`own` in tools/assets/places/sites.py).
export const box=[-140,-252,190,165] as const
export const half=50,near=60,far=-90.7
type Line=readonly (readonly [number,number])[]
// The sand track lies next to the ring, the grass track outside it. From the west round by the castle to the east.
export const sandIn:Line=[[-63,170],[-72,105],[-77,57],[-78,3],[-71,-72],[-65,-109],[-55,-137],[-44,-161],[-24,-186],[1,-203],[23,-212],[48,-215],[67,-215],[89,-209],[114,-194],[137,-170],[155,-135],[165,-101],[172,-69],[181,-9],[200,120],[207,170]]
export const sandOut:Line=[[-75,170],[-89,110],[-95,78],[-95,10],[-92,-60],[-89,-82],[-83,-109],[-75,-133],[-62,-158],[-46,-181],[-27,-201],[1,-220],[27,-227],[56,-230],[82,-225],[104,-216],[123,-203],[143,-185],[158,-163],[170,-140],[181,-108],[188,-72],[197,-10],[216,120],[223,170]]
export const turfOut:Line=[[-114,170],[-120,100],[-119,40],[-112,-35],[-106,-111],[-95,-159],[-76,-200],[-52,-228],[-18,-253],[23,-268]]
// The path at the foot of the stables, and the lane of the grooms across the west end.
const path:Line=[[-135,165],[-131,60],[-121,-35],[-111,-125],[-99,-170],[-80,-210],[-55,-242]],lane:Line=[[-133,56],[-100,60],[-69,65],[-44,86],[0,89],[55,86],[92,72],[136,78],[167,110],[190,118]]
const ease=(a:number,b:number,v:number)=>{const t=max(0,min(1,(v-a)/(b-a)));return t*t*(3-2*t)}
// The ring is level. From it the turf climbs a little to the stables and falls to the castle and to the stand.
export function rise(x:number,z:number){
 const d=max(abs(x)-half-6,far-5-z,z-near-26,0),y=(.95*ease(-56,-122,x)-.012*max(0,x-64)-.011*max(0,-z-100)+.004*max(0,z-90))*ease(0,14,d),land=placeOf('chantilly')
 const w=max(1-ease(0,x<-100?9:34,min(x-box[0],99)),1-ease(0,34,min(box[2]-x,z-box[1],box[3]-z)));return land&&w>0?y+(height(land,x,z)-y)*w+.04*w:y
}
// The old trees between the tracks and the park of the castle, and those along the road behind the stand.
export function trees(){
 const r=rand(1719),list:(Omit<Plant,'y'>&{up?:number})[]=[]
 const wood=(line:Line,wide:number,n:number,h0:number,h1:number,names:readonly string[])=>{let all=0;for(let i=1;i<line.length;i++)all+=hypot(line[i][0]-line[i-1][0],line[i][1]-line[i-1][1]);for(let j=0;j<n;j++){let s=all*(j+.8*r())/n,i=1;for(;i<line.length-1;i++){const l=hypot(line[i][0]-line[i-1][0],line[i][1]-line[i-1][1]);if(s<l)break;s-=l}
  const [a,b]=line[i-1],[c,d]=line[i],l=hypot(c-a,d-b),t=min(1,s/l),o=wide*(r()-.5),h=(h0+(h1-h0)*r()**1.3)*(r()<.07?1.22:1),sunk=o>0===(line[0][0]<0&&line[1][0]<0)?.24:.12;list.push({kind:'olive',name:names[Math.floor(r()*names.length)],x:a+(c-a)*t-(d-b)/l*o,z:b+(d-b)*t+(c-a)/l*o,h:h*(1+sunk),w:h*(.38+.14*r()),yaw:6.283*r(),tint:.50+.40*r(),up:-h*sunk*(.8+.4*r()),dye:r()<.3?[1.06,.97,.80]:[.94,1,.98]})}}
 // Left of the castle as one looks from the ring, up to the corner of the stables.
 wood([[-150,-262],[-172,-330],[-196,-400],[-176,-470]],34,74,14,22,['oak1+','oak2+','maple1+','leaf1'])
 // Behind it the forest of Chantilly goes on to the horizon.
 wood([[-330,-540],[-250,-600],[-170,-640],[-80,-655],[10,-640],[90,-600],[180,-560]],40,150,27,34,['oak2+','oak0+','maple2+','leaf0'])
 // Right of it the same, and further round the edge of the forest.
 wood([[26,-398],[70,-372],[120,-346],[170,-318],[222,-270],[262,-200]],46,120,19,28,['oak2+','oak1+','maple1+','maple2+','leaf0'])
 // The edge of the forest along the south side of the racecourse, one dark wall over the stand and the tents.
 wood([[262,-215],[268,-120],[270,-20],[272,80],[270,180],[262,280]],34,132,28,35,['oak2+','oak1+','oak2+','maple1+','leaf1'])
 return list
}
export function ground(sc:Parameters<typeof lie>[0],rail:Walk,low:boolean){
 const n=low?132:264,L=rail.length,base=Array.from({length:n},(_,k)=>L*k/n),[x0,z0,x1,z1]=box,r=rand(1735)
 const lines:Spot[][]=[-.35,1.5,4,7,12,20].map(d=>base.map((s):Spot=>rail.at(s,d))),last=lines[lines.length-1]
 const rim=base.map((_,k):Spot=>{const [x,z]=last[k],a=(x-8)/half,b=(z+15)/80,l=hypot(a,b),u=a/l,v=b/l,t=min(u>0?(x1-x)/u:u<0?(x0-x)/u:1e9,v>0?(z1-z)/v:v<0?(z0-z)/v:1e9);return [x+u*t,z+v*t]})
 for(const [x,z] of [[x0,z0],[x1,z0],[x1,z1],[x0,z1]]){let best=0,e=1e9;rim.forEach((p,k)=>{const q=hypot(p[0]-x,p[1]-z);if(q<e){e=q;best=k}});rim[best]=[x,z]}
 for(const u of low?[.2,.45,.7,.88]:[.08,.17,.27,.38,.5,.62,.74,.84,.93])lines.push(last.map((p,k):Spot=>[p[0]+(rim[k][0]-p[0])*u,p[1]+(rim[k][1]-p[1])*u]));lines.push(rim)
 const trace=(c:CanvasRenderingContext2D,p:Line)=>p.forEach(([x,z],i)=>i?c.lineTo(x,z):c.moveTo(x,z)),stroke=(c:CanvasRenderingContext2D,p:Line,w:number)=>{c.lineWidth=w;c.lineCap=c.lineJoin='round';c.beginPath();trace(c,p);c.stroke()}
 return lie(sc,{lines,box:[...box],rise,low,name:'Racecourse of Chantilly',tones:{grass:0x7f8a45,dry:0xa79a63,gravel:0xd0b384,paving:0x8f8c86,litter:0x9c8055},
  paint:c=>{
   // Where people stand and walk for four days: along the boards, before the tents, behind the stand.
   for(const [x,z,w,h,k] of [[-52,-15,5,158,.42],[0,-94.5,106,7,.45],[62,-15,24,110,.62],[4,74,96,24,.60],[40,68,26,20,.72],[80,-15,16,120,.5]])for(let i=0;i<w*h/22;i++){const X=x+(r()-.5)*w,Z=z+(r()-.5)*h,q=1.5+3.5*r(),g=c.createRadialGradient(X,Z,0,X,Z,q);g.addColorStop(0,`rgba(0,210,0,${k*(.5+.5*r())})`);g.addColorStop(1,'rgba(0,160,0,0)');c.fillStyle=g;c.fillRect(X-q,Z-q,2*q,2*q)}
   c.fillStyle='#f00';c.beginPath();trace(c,sandIn);for(let i=sandOut.length-1;i>=0;i--)c.lineTo(...sandOut[i]);c.closePath();c.fill()
   c.strokeStyle='#f00';stroke(c,path,5.2);stroke(c,lane,4.2);c.fillStyle='#f00';c.beginPath();c.moveTo(-124,-60);c.lineTo(-118,-28);c.lineTo(-134,-28);c.lineTo(-136,-60);c.fill()
   // The harrow leaves its lines along the sand track.
   c.strokeStyle='rgba(150,50,30,.35)';for(const t of [.2,.42,.66,.86])stroke(c,sandIn.map((p,i)=>{const q=sandOut[min(sandOut.length-1,Math.round(i*(sandOut.length-1)/(sandIn.length-1)))];return [p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t] as const}),.35)
  },
  shade:c=>{
   c.fillStyle='rgba(0,0,0,.62)';for(const [a,b,d,e] of [[-46,63,8,83],[54.5,-45,65,7],[57.5,11,69,24],[58,-66,71,-53],[49,-110.5,33,-99.5],[16,-97.5,24,-93]])c.fillRect(min(a,d),min(b,e),abs(d-a),abs(e-b))
   const g=c.createLinearGradient(-131,0,-120,0);g.addColorStop(0,'rgba(0,0,0,.5)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(-136,-135,20,180)
  }
 })
}
