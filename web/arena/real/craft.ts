// What several shows have in common: painted signs, a roof of one slope, and the big watch on its cart.
import {Face} from '../joinery'
import {lot,washed} from '../lived'
import type {P3} from '../body'
import type {Work} from '../parts'
import {paint} from '../surfaces'

const {sin,cos,PI,max,round}=Math
const grey=(t:number):P3=>[t,t,t]
export type Pen=CanvasRenderingContext2D
export const serif='"EB Garamond",serif',sans='"Barlow Condensed",sans-serif'
export const word=(c:Pen,t:string,x:number,y:number,big:number,fill:string,font=serif,face='500',air=.03)=>{c.fillStyle=fill;c.textAlign='center';c.textBaseline='middle';c.font=`${face} ${big}px ${font}`;c.letterSpacing=big*air+'px';c.fillText(t,x,y);c.letterSpacing='0px'}
export const fill=(c:Pen,w:number,h:number,p:string)=>{c.fillStyle=p;c.fillRect(0,0,w,h)}
// A sign on a front: two corners, and what is painted on it.
export const sign=(k:Work,f:Face,name:string,u0:number,u1:number,v0:number,v1:number,o:number,draw:(c:Pen,w:number,h:number)=>void,dots=90)=>{const w=round((u1-u0)*dots),h=round((v1-v0)*dots);k.print.quad(f.at(u0,v0,o),f.at(u1,v0,o),f.at(u1,v1,o),f.at(u0,v1,o),k.print.face(name,w,h,draw))}
// A roof of one slope between its lower and its upper edge, with ribs of sheet above and rafters below.
export function slope(k:Work,f:Face,u0:number,u1:number,[o0,v0]:readonly [number,number],[o1,v1]:readonly [number,number],top:ReturnType<typeof paint>,below:ReturnType<typeof paint>,o:{rib?:number,edge?:ReturnType<typeof paint>,/* What is left of the day under it, along the lower edge and along the upper one. */deep?:readonly [number,number]}={}){
 const {b,low}=k,t=.16,E=o.edge??below,n=low?1:max(1,round((u1-u0)/7));for(let i=0;i<n;i++){const a=u0+(u1-u0)*i/n,c=u0+(u1-u0)*(i+1)/n;washed(b,grey(.90+.16*lot([i,round(f.x),31])),()=>b.quad(top,f.at(a,v0,o0),f.at(c,v0,o0),f.at(c,v1,o1),f.at(a,v1,o1)))}
 const m=o.deep?low?3:8:1,at=(i:number,u:number)=>f.at(u,v0+(v1-v0)*i/m-t,o0+(o1-o0)*i/m);for(let i=0;i<m;i++){const strip=()=>b.quad(below,at(i+1,u0),at(i+1,u1),at(i,u1),at(i,u0));if(o.deep)washed(b,grey(o.deep[0]+(o.deep[1]-o.deep[0])*((i+.5)/m)**.7),strip);else strip()}b.quad(E,f.at(u0,v0-t-.05,o0+.01),f.at(u1,v0-t-.05,o0+.01),f.at(u1,v0+.02,o0+.01),f.at(u0,v0+.02,o0+.01));b.quad(E,f.at(u1,v1-t-.05,o1-.01),f.at(u0,v1-t-.05,o1-.01),f.at(u0,v1+.02,o1-.01),f.at(u1,v1+.02,o1-.01))
 b.quad(E,f.at(u1,v0-t-.05,o0),f.at(u1,v1-t-.05,o1),f.at(u1,v1+.02,o1),f.at(u1,v0+.02,o0));b.quad(E,f.at(u0,v1-t-.05,o1),f.at(u0,v0-t-.05,o0),f.at(u0,v0+.02,o0),f.at(u0,v1+.02,o1))
 if(!low)for(let u=u0+.3;u<u1;u+=o.rib??.9)b.bar(top,f.at(u,v0+.02,o0),f.at(u,v1+.02,o1),.05,.045,false)
}
const dialOf=(k:Work)=>{
 const face=k.print.face('clock of the show',320,320,(c,w)=>{const m=w/2,g=c.createRadialGradient(m,m,0,m,m,m);g.addColorStop(0,'#f3f3ef');g.addColorStop(.86,'#ebece8');g.addColorStop(.93,'#c9cdcf');g.addColorStop(1,'#aab0b4');c.fillStyle=g;c.fillRect(0,0,w,w);c.strokeStyle='#1b2434';for(let i=0;i<60;i++){const A=i*PI/30;c.lineWidth=i%5?1.6:4.6;c.beginPath();c.moveTo(m+w*.445*sin(A),m-w*.445*cos(A));c.lineTo(m+w*(i%5?.42:.395)*sin(A),m-w*(i%5?.42:.395)*cos(A));c.stroke()}for(let i=1;i<=12;i++)word(c,String(i),m+w*.325*sin(i*PI/6),m-w*.325*cos(i*PI/6),w*.105,'#1b2434',sans,'600',0)
  // Five past three, as at every start of a big class.
  c.lineCap='round';for(const [A,l,q,ink] of [[PI*.514,.20,9,'#22315a'],[PI*.167,.31,6,'#22315a'],[PI*1.32,.33,2,'#a3262d']] as const){c.strokeStyle='rgba(20,24,34,.18)';c.lineWidth=q;c.beginPath();c.moveTo(m+3,m+4);c.lineTo(m+3+w*l*sin(A),m+4-w*l*cos(A));c.stroke();c.strokeStyle=ink;c.beginPath();c.moveTo(m-w*.04*sin(A),m+w*.04*cos(A));c.lineTo(m+w*l*sin(A),m-w*l*cos(A));c.stroke()}c.fillStyle='#22315a';c.beginPath();c.arc(m,m,w*.018,0,2*PI);c.fill()})
 return face
}
// The case of a watch as large as a table: a rounded rim, the dial let into it.
function drum(k:Work,f:Face,y:number,R:number,sides:readonly number[],out=0){
 const {b,low}=k,steel=paint('steel',0xb4babf),face=dialOf(k),n=low?16:44,s=R/.66,rows:[number,number][]=[[R,-.002],[R,.075*s],[R*.985,.105*s],[R*.95,.122*s],[R*.915,.118*s],[R*.905,.098*s]]
 for(const e of sides){const p=(j:number,r:number,o:number)=>f.at(e*r*cos(j/n*2*PI),y+r*sin(j/n*2*PI),e*(o+out));// It was turned on a lathe: the light goes round it without an edge, and only the lip at the dial is sharp.
  const seg=rows.slice(1).map(([r,o],j)=>{const x=o-rows[j][1],y=rows[j][0]-r,l=Math.hypot(x,y);return [x/l,y/l]}),lip=seg.length-1,N=(i:number,j:number,own:number):P3=>{const A=own===lip||j===0?seg[own]:j===lip?seg[lip-1]:[seg[j-1][0]+seg[j][0],seg[j-1][1]+seg[j][1]],l=Math.hypot(A[0],A[1]),t=i/n*2*PI,h=f.way(e*cos(t)*A[0]/l,0,e*A[1]/l);return [h[0],h[1]+sin(t)*A[0]/l,h[2]]},lay=f.way(0,0,1)
  for(let i=0;i<n;i++)for(let j=0;j+1<rows.length;j++){const [r0,o0]=rows[j],[r1,o1]=rows[j+1],P=[p(i,r0,o0),p(i+1,r0,o0),p(i+1,r1,o1),p(i,r1,o1)],Q=[N(i,j,j),N(i+1,j,j),N(i+1,j+1,j),N(i,j+1,j)];b.tri(steel,P[0],P[1],P[2],lay,Q[0],Q[1],Q[2]);b.tri(steel,P[0],P[2],P[3],lay,Q[0],Q[2],Q[3])}
  const q:P3[]=[],at:[number,number][]=[];for(let i=0;i<n;i++){const A=i/n*2*PI;q.push(p(i,R*.915,.099*s));at.push([(face[0]+face[2])/2+(face[2]-face[0])/2*.985*cos(A),(face[1]+face[3])/2+(face[3]-face[1])/2*.985*sin(A)])}k.print.poly(q,at)}
}
// The timekeeper's tower beside the way in (Monaco 0059): a box of royal blue on a post, a watch as large as a table on three of its sides with its
// crown and its lugs, the name of the house under each.
export function watchTower(k:Work,x:number,z:number,yaw:number,name:string,foot=1.1){
 const {b,low}=k,f=new Face(b,x,0,z,yaw),N=paint('fibre',0x26349c),steel=paint('steel',0xb4babf),dark=paint('steel',0x23262c),a=.40,h=1.52
 f.box(dark,-.11,.11,0,foot,-.11,.11,'');f.box(dark,-.55,.55,0,.05,-.55,.55,'b');f.box(N,-a,a,foot,foot+h,-a,a,'b');f.box(steel,-a-.012,a+.012,foot+h,foot+h+.03,-a-.012,a+.012,'b')
 const plate=k.print.face('name on the tower',300,84,(c,w,q)=>{c.fillStyle='#26349c';c.fillRect(0,0,w,q);word(c,name,w/2,q*.5,q*.50,'#f4f4f0',serif,'600',.06)})
 for(let i=0;i<4;i++){const g=f.turned(0,0,0,i*PI/2),y=foot+h-.60,R=.47;drum(k,g,y,R,[1],a);k.print.quad(g.at(-.36,foot+.10,a+.004),g.at(.36,foot+.10,a+.004),g.at(.36,foot+.30,a+.004),g.at(-.36,foot+.30,a+.004),plate)
  g.box(steel,-.05,.05,y+R-.01,y+R+.10,a+.02,a+.10,'');if(!low)for(const e of [-1,1])for(const v of [-1,1])g.box(steel,e*.26-.05,e*.26+.05,y+v*(R-.02)-.05,y+v*(R-.02)+.05,a+.01,a+.09,'')}
}
// The clock of the show on its cart: round, with a dial on both sides, as high as a man can reach, on a pyramid of navy boards.
export function clock(k:Work,x:number,z:number,yaw:number,s=1,/* A narrower one with a smaller dial. */slim=1){
 const {b,low}=k,f=new Face(b,x,0,z,yaw),N=paint('steel',0x1549a0),steel=paint('steel',0xb4babf),dark=paint('fibre',0x17181a),a=.72*s*slim,t=.20*s*slim,h=1.25*s,W=paint('fibre',0xd9dcdd)
 // The foot: four boards that lean together, their edges taped white, on a frame with feet.
 for(let i=0;i<4;i++){const q=f.turned(0,0,0,i*PI/2);b.quad(N,q.at(-a,.24*s,a),q.at(a,.24*s,a),q.at(t,h,t),q.at(-t,h,t));if(!low)for(const e of [-1,1])b.bar(W,q.at(e*(a-.012),.25*s,a-.006),q.at(e*(t-.006),h-.01,t+.002),.016*s,.012,false)}
 f.box(steel,-a,a,.16*s,.24*s,-a,a,'');for(const u of [-a+.08*s,a-.08*s])for(const o of [-a+.08*s,a-.08*s])b.slab(dark,...f.at(u,.08*s,o),.07*s,.16*s,.16*s,'')
 const e_=.30+.12*slim;f.box(N,-e_*s,e_*s,h-.02,h+.60*s,-.13*s,.13*s,'');f.box(W,-(e_+.01)*s,(e_+.01)*s,h+.585*s,h+.61*s,-.14*s,.14*s,'');f.box(W,-(e_+.01)*s,(e_+.01)*s,h-.03*s,h-.005*s,-.14*s,.14*s,'')
 // The case: a drum with a rounded rim on both sides, on a short neck.
 const R=.66*s*(.6+.4*slim),y=h+.66*s+R;drum(k,f,y,R,[1,-1])
 f.box(steel,-.15*s,.15*s,h+.60*s,y-R+.05*s,-.06*s,.06*s,'');f.box(dark,-.19*s,.19*s,h+.60*s,h+.635*s,-.09*s,.09*s,'')
}
