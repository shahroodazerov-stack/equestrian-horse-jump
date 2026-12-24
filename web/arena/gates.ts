// The dressed gate the horses come through, one for each place. gate-kinds.ts
// builds them; the one of Aachen stands here: two clad piers and a beam with the
// name of the town. Each gate is clear 9.4 m wide and 5 m high, so no camera and no
// horse meets it. Its flags stand beside it, on poles of their own.
import * as T from 'three'
import {group} from '../mesh'
import {lamp} from '../bulbs'
import {stops} from '../../content/circuit'
import {identity} from './identity'
import {Body} from './body'
import {Face} from './joinery'
import {flags,makes,type Kit} from './gate-kinds'
import {P,Print} from './parts'
import {paint,settle} from './surfaces'
import {paintBoard,sponsors} from './sponsors'

const {max}=Math
export const gated=(site:number)=>site===1||!!makes[site]
const W=5.3,H=5.05,L=2*W-1.1,hex=(c:number)=>'#'+new T.Color(c).getHexString()
// The second paint where it can be read on the first, else cream or ink.
const bright=(c:number)=>{const q=new T.Color(c);return .2126*q.r+.7152*q.g+.0722*q.b+.05},ratio=(a:number,b:number)=>max(bright(a)/bright(b),bright(b)/bright(a))
const legible=(on:number,want:number)=>ratio(on,want)>4?want:ratio(on,0xfbf7ee)>3?0xfbf7ee:0x20242a
// Piers of painted timber with a sunk panel on each face, a box of light steel between two boards.
function clad({b,print,lamps,low,site,main:body,second,accent,title}:Kit){
 const main=paint('timber',body),pale=paint('render',second),trim=paint('steel',accent),frame=P.pale()
 for(const s of [-1,1]){
  const x=s*W;b.slab(P.concrete(),x,.09,0,1.42,.18,1.42,'b');b.slab(pale,x,.44,0,1.16,.52,1.16,'b');b.slab(trim,x,.73,0,1.22,.06,1.22);b.slab(main,x,2.9,0,1,4.3,1,'b',[0,1,0])
  for(const [u,v,turn] of [[0,1,0],[0,-1,0],[1,0,1],[-1,0,1]] as const){const X=x+u*.512,Z=v*.512
   for(const t of [-1,1])b.slab(pale,X+(turn?0:t*.4),2.9,Z+(turn?t*.4:0),turn?.03:.07,3.9,turn?.07:.03,'',[0,1,0])
   for(const y of [.95,4.85])b.slab(pale,X,y,Z,turn?.03:.8,.07,turn?.8:.03)}
  b.slab(trim,x,5.07,0,1.24,.07,1.2);b.slab(pale,x,5.66,0,1.12,1.12,1.1);b.slab(trim,x,6.26,0,1.32,.09,1.3);b.slab(pale,x,6.35,0,1.16,.1,1.16)
  const y=6.4;b.turn(trim,x,0,[[0,y],[.13,y+.02],[.08,y+.1],[.21,y+.22],[.27,y+.38],[.21,y+.54],[.09,y+.63],[0,y+.65]],low?10:20)
  // The house that gives the prize.
  for(const t of [-1,1]){const k=sponsors[(site*5+(s>0?3:0))%sponsors.length],f=print.face('house'+s,200,200,(c,w,h)=>{c.fillStyle=k.paper;c.fillRect(0,0,w,h);c.save();c.translate(0,h*.3);paintBoard(c,{...k,line:undefined},w,h*.4);c.restore()}),z=t*.556;print.quad([x-t*.46,5.18,z],[x+t*.46,5.18,z],[x+t*.46,6.14,z],[x-t*.46,6.14,z],f)}
 }
 for(let i=0;i<=8;i++){const x=-L/2+i*L/8,x1=x+L/8;for(const z of [-.36,.36])b.pipe(frame,[[x,H+.1,z],[x,H+1.08,z]],.022,5);b.pipe(frame,[[x,H+.1,-.36],[x,H+.1,.36]],.022,5)
  if(i<8){b.pipe(frame,[[x,H+.1,i%2?-.36:.36],[x1,H+.1,i%2?.36:-.36]],.018,5);for(const h of [.1,1.08])for(const z of [-.36,.36])b.pipe(frame,[[x,H+h,z],[x1,H+h,z]],.035,low?5:8)}}
 for(const s of [-1,1]){b.bar(main,[-L/2,H+.6,s*.44],[L/2,H+.6,s*.44],.05,1.1);for(const y of [.05,1.15])b.bar(trim,[-L/2,H+y,s*.45],[L/2,H+y,s*.45],.1,.07,false);title(new Face(b,0,0,0,s>0?0:Math.PI),-L/2+.12,L/2-.12,H+.18,H+1.02,.47,body,legible(body,second),'700')}
 b.bar(P.zinc(),[-L/2,H+1.2,0],[L/2,H+1.2,0],1,.05,false)
 for(let i=0;i<5;i++)lamp(lamps,-3.4+i*1.7,H+.02,0,.16,.04,.16)
}
export function gateway(sc:T.Object3D,site:number,entry:number,low:boolean){
 const root=group(sc,entry,0,63.55),b=new Body(),lamps=group(root),print=new Print(1024,1024),[main,second,accent]=identity(site).paint,city=stops[site].city.toUpperCase()
 root.name='Show gate'
 const title:Kit['title']=(f,u0,u1,v0,v1,o,paper,ink,face='700')=>{const w=1000,h=Math.min(330,Math.max(56,Math.round(w*(v1-v0)/(u1-u0)))),q=print.face('title'+[paper,ink,h].join(),w>h*7||u1-u0>3?w:480,u1-u0>3?h:Math.round(480*(v1-v0)/(u1-u0)),(c,W_,H_)=>{c.fillStyle=hex(paper);c.fillRect(0,0,W_,H_);c.fillStyle=hex(ink);c.textAlign='center';c.textBaseline='middle';c.font=`${face} ${H_*.66}px "Barlow Condensed",sans-serif`;const spaced=city.split('').join('\u200a\u2009');c.fillText(spaced,W_/2,H_*.54,W_*.86)
   // A dash on either side where the name leaves room.
   const t=Math.min(W_*.86,c.measureText(spaced).width);if(t<W_*.62)for(const s of [-1,1])c.fillRect(W_/2+s*(t/2+W_*.09)-W_*.045,H_*.5-H_*.02,W_*.09,H_*.045)})
  print.quad(f.at(u0,v0,o),f.at(u1,v0,o),f.at(u1,v1,o),f.at(u0,v1,o),q)}
 const kit:Kit={b,print,lamps,low,site,city,main,second,accent,title}
 ;(makes[site]??clad)(kit)
 for(const [x,z,h] of flags(site))foot(b,x,z,h,low)
 b.into(root);settle(root);print.into(root,'Gate title');return root
}
// The poles of the flags, each on a bolted plate. perimeter.ts adds the cloth.
export const poles=flags
function foot(b:Body,x:number,z:number,h:number,low:boolean){
 b.slab(P.concrete(),x,.06,z,.6,.12,.6,'b');b.slab(P.zinc(),x,.135,z,.3,.03,.3,'b');if(!low)for(const i of [-1,1])for(const j of [-1,1])b.pipe(P.zinc(),[[x+i*.11,.14,z+j*.11],[x+i*.11,.2,z+j*.11]],.014,6)
 b.pipe(P.white(),[[x,.14,z],[x,h,z]],.055,low?6:10,.032);b.turn(paint('steel',0xd6b467),x,z,[[0,h-.02],[.07,h+.03],[.07,h+.09],[0,h+.14]],8)
}
