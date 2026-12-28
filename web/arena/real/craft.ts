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
export function slope(k:Work,f:Face,u0:number,u1:number,[o0,v0]:readonly [number,number],[o1,v1]:readonly [number,number],top:ReturnType<typeof paint>,below:ReturnType<typeof paint>,o:{rib?:number,edge?:ReturnType<typeof paint>}={}){
 const {b,low}=k,t=.16,E=o.edge??below,n=low?1:max(1,round((u1-u0)/7));for(let i=0;i<n;i++){const a=u0+(u1-u0)*i/n,c=u0+(u1-u0)*(i+1)/n;washed(b,grey(.90+.16*lot([i,round(f.x),31])),()=>b.quad(top,f.at(a,v0,o0),f.at(c,v0,o0),f.at(c,v1,o1),f.at(a,v1,o1)))}
 b.quad(below,f.at(u0,v1-t,o1),f.at(u1,v1-t,o1),f.at(u1,v0-t,o0),f.at(u0,v0-t,o0));b.quad(E,f.at(u0,v0-t-.05,o0+.01),f.at(u1,v0-t-.05,o0+.01),f.at(u1,v0+.02,o0+.01),f.at(u0,v0+.02,o0+.01));b.quad(E,f.at(u1,v1-t-.05,o1-.01),f.at(u0,v1-t-.05,o1-.01),f.at(u0,v1+.02,o1-.01),f.at(u1,v1+.02,o1-.01))
 b.quad(E,f.at(u1,v0-t-.05,o0),f.at(u1,v1-t-.05,o1),f.at(u1,v1+.02,o1),f.at(u1,v0+.02,o0));b.quad(E,f.at(u0,v1-t-.05,o1),f.at(u0,v0-t-.05,o0),f.at(u0,v0+.02,o0),f.at(u0,v1+.02,o1))
 if(!low)for(let u=u0+.3;u<u1;u+=o.rib??.9)b.bar(top,f.at(u,v0+.02,o0),f.at(u,v1+.02,o1),.05,.045,false)
}
// The clock of the show on its cart: round, with a dial on both sides, as high as a man can reach, on a pyramid of navy boards.
export function clock(k:Work,x:number,z:number,yaw:number){
 const {b,low}=k,f=new Face(b,x,0,z,yaw),N=paint('fibre',0x1a2a52),steel=paint('steel',0xb4babf),dark=paint('fibre',0x17181a),a=.72,t=.20,h=1.25,W=paint('fibre',0xd9dcdd)
 // The foot: four boards that lean together, their edges taped white, on a frame with feet.
 for(let i=0;i<4;i++){const q=f.turned(0,0,0,i*PI/2);b.quad(N,q.at(-a,.24,a),q.at(a,.24,a),q.at(t,h,t),q.at(-t,h,t));if(!low)for(const e of [-1,1])b.bar(W,q.at(e*(a-.012),.25,a-.006),q.at(e*(t-.006),h-.01,t+.002),.016,.012,false)}
 f.box(steel,-a,a,.16,.24,-a,a,'');for(const u of [-a+.08,a-.08])for(const o of [-a+.08,a-.08])b.slab(dark,...f.at(u,.08,o),.07,.16,.16,'')
 f.box(N,-.42,.42,h-.02,h+.60,-.13,.13,'');f.box(W,-.43,.43,h+.585,h+.61,-.14,.14,'');f.box(W,-.43,.43,h-.03,h-.005,-.14,.14,'')
 const face=k.print.face('clock of the show',320,320,(c,w)=>{const m=w/2,g=c.createRadialGradient(m,m,0,m,m,m);g.addColorStop(0,'#f3f3ef');g.addColorStop(.86,'#ebece8');g.addColorStop(.93,'#c9cdcf');g.addColorStop(1,'#aab0b4');c.fillStyle=g;c.fillRect(0,0,w,w);c.strokeStyle='#1b2434';for(let i=0;i<60;i++){const A=i*PI/30;c.lineWidth=i%5?1.6:4.6;c.beginPath();c.moveTo(m+w*.445*sin(A),m-w*.445*cos(A));c.lineTo(m+w*(i%5?.42:.395)*sin(A),m-w*(i%5?.42:.395)*cos(A));c.stroke()}for(let i=1;i<=12;i++)word(c,String(i),m+w*.325*sin(i*PI/6),m-w*.325*cos(i*PI/6),w*.105,'#1b2434',sans,'600',0)
  // Five past three, as at every start of a big class.
  c.lineCap='round';for(const [A,l,q,ink] of [[PI*.514,.20,9,'#22315a'],[PI*.167,.31,6,'#22315a'],[PI*1.32,.33,2,'#a3262d']] as const){c.strokeStyle='rgba(20,24,34,.18)';c.lineWidth=q;c.beginPath();c.moveTo(m+3,m+4);c.lineTo(m+3+w*l*sin(A),m+4-w*l*cos(A));c.stroke();c.strokeStyle=ink;c.beginPath();c.moveTo(m-w*.04*sin(A),m+w*.04*cos(A));c.lineTo(m+w*l*sin(A),m-w*l*cos(A));c.stroke()}c.fillStyle='#22315a';c.beginPath();c.arc(m,m,w*.018,0,2*PI);c.fill()})
 // The case: a drum with a rounded rim on both sides, on a short neck.
 const y=h+.62+.70,R=.66,n=low?16:44,rows:[number,number][]=[[R,-.002],[R,.075],[R*.985,.105],[R*.95,.122],[R*.915,.118],[R*.905,.098]]
 for(const e of [1,-1]){const p=(j:number,r:number,o:number)=>f.at(e*r*cos(j/n*2*PI),y+r*sin(j/n*2*PI),e*o);for(let i=0;i<n;i++)for(let j=0;j+1<rows.length;j++){const [r0,o0]=rows[j],[r1,o1]=rows[j+1];b.quad(steel,p(i,r0,o0),p(i+1,r0,o0),p(i+1,r1,o1),p(i,r1,o1))}
  // The dial is as round as the case.
  const q:P3[]=[],at:[number,number][]=[];for(let i=0;i<n;i++){const A=i/n*2*PI;q.push(p(i,R*.915,.099));at.push([(face[0]+face[2])/2+(face[2]-face[0])/2*.985*cos(A),(face[1]+face[3])/2+(face[3]-face[1])/2*.985*sin(A)])}k.print.poly(q,at)}
 f.box(steel,-.15,.15,h+.60,y-R+.05,-.06,.06,'');f.box(dark,-.19,.19,h+.60,h+.635,-.09,.09,'')
}
