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
// The clock of the show on its cart: a silver watch as tall as a man on a pyramid of navy cloth with four castors.
export function clock(k:Work,x:number,z:number,yaw:number){
 const {b,low}=k,f=new Face(b,x,0,z,yaw),N=paint('canvas',0x1c2d55),a=.72,t=.20,h=1.25;for(let i=0;i<4;i++){const q=f.turned(0,0,0,i*PI/2);b.quad(N,q.at(-a,.24,a),q.at(a,.24,a),q.at(t,h,t),q.at(-t,h,t))}
 f.box(paint('zinc',0xaeb4b6),-a,a,.16,.24,-a,a,'');for(const u of [-a+.08,a-.08])for(const o of [-a+.08,a-.08])b.slab(paint('fibre',0x17181a),...f.at(u,.08,o),.07,.16,.16,'');f.box(paint('sheet',0x1c2d55),-.44,.44,h,h+.62,-.13,.13,'')
 const face=k.print.face('clock of the show',256,256,(c,w)=>{c.fillStyle='#c3c8cb';c.fillRect(0,0,w,w);const m=w/2;c.fillStyle='#eceeec';c.beginPath();c.arc(m,m,w*.45,0,2*PI);c.fill();c.strokeStyle='#1b2434';for(let i=0;i<60;i++){const A=i*PI/30;c.lineWidth=i%5?1.4:4;c.beginPath();c.moveTo(m+w*.43*sin(A),m-w*.43*cos(A));c.lineTo(m+w*(i%5?.405:.385)*sin(A),m-w*(i%5?.405:.385)*cos(A));c.stroke()}for(let i=1;i<=12;i++)word(c,String(i),m+w*.31*sin(i*PI/6),m-w*.31*cos(i*PI/6),w*.10,'#1b2434',sans,'600',0);c.strokeStyle='#22315a';c.lineCap='round';for(const [A,l,q] of [[-PI*.31,.19,8],[PI*.18,.29,5]] as const){c.lineWidth=q;c.beginPath();c.moveTo(m,m);c.lineTo(m+w*l*sin(A),m-w*l*cos(A));c.stroke()}})
 const y=h+.62+.66,R=.64,n=low?14:30,rim=paint('zinc',0xc6cbce);for(const e of [1,-1])for(let i=0;i<n;i++){const p=(j:number,r:number,o:number)=>f.at(e*r*cos(j/n*2*PI),y+r*sin(j/n*2*PI),e*o);b.quad(rim,p(i,R,.06),p(i+1,R,.06),p(i+1,R*.90,.12),p(i,R*.90,.12));b.quad(rim,p(i,R,-.001),p(i+1,R,-.001),p(i+1,R,.06),p(i,R,.06))}
 for(const e of [0,1]){const q=f.turned(0,0,0,e*PI),r=R*.90;k.print.quad(q.at(-r*.72,y-r*.72,.105),q.at(r*.72,y-r*.72,.105),q.at(r*.72,y+r*.72,.105),q.at(-r*.72,y+r*.72,.105),face)}
 f.box(rim,-.30,.30,y-R-.12,y-R+.10,-.07,.07,'');f.box(rim,-.26,.26,y+R-.10,y+R+.10,-.07,.07,'');f.box(rim,R-.02,R+.10,y-.07,y+.07,-.05,.05,'')
}
