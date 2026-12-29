// The tents and stands of the show on the South Grounds, every one at its place in the picture from the air: the long terrace of the
// guests on the river side, the public under white cloth at both ends, two low stands of aluminium along the road, the corner
// with the judges and the gate, the two towers with their pictures, and what lies behind them. London, arenas/real/london/venue.md.
import type {P3,Body} from './body'
import {Face} from './joinery'
import {lot} from './lived'
import {bleacher,deck,steps} from './real/bleacher'
import {pickets} from './real/boards'
import {lorry} from './real/bits'
import {pavilion,peaks,railing} from './real/pavilion'
import {garden} from './real/hedge'
import {fluted,louvres} from './real/plant'
import type {Stage,Wall} from './real/stage'
import {stamp,type At,type Works} from './real/works'
import {digit,head,leg,stage as front_,tower as cloth_,wall} from './london-signs'
import {paint} from './surfaces'

const {PI,max,min,hypot,round,sin,cos,floor}=Math
// Hired cloth is washed white, not new white, and the lengths are not of one age.
const aged=[0xc9c7c1,0xc2c0b9,0xc6c5c0,0xbdbab1] as const
export const navy=0x1a2748,teal=0x1f6d8f
const N=()=>paint('canvas',navy),black=()=>paint('fibre',0x16171a),white=()=>paint('render',0xecebe6),alu=()=>paint('steel',0xc4c8ca)
// ---- What the guests sit on and at
const chair=(b:Body)=>{const m=paint('zinc',0x9fa3a5),c=paint('canvas',0xffffff);for(const x of [-.19,.19]){b.bar(m,[x,0,.2],[x*.95,.44,.17],.022,.022,false);b.bar(m,[x,0,-.26],[x*.95,.44,-.17],.022,.022,false)}b.slab(c,0,.46,0,.45,.075,.45);b.quad(c,[-.22,.48,-.16],[.22,.48,-.16],[.215,.95,-.27],[-.215,.95,-.27]);b.quad(c,[.22,.48,-.215],[-.22,.48,-.215],[-.215,.95,-.325],[.215,.95,-.325]);for(const e of [-1,1])b.leaf(c,[e*.22,.48,-.16],[e*.22,.48,-.215],[e*.215,.95,-.325],[e*.215,.95,-.27]);b.quad(c,[-.215,.95,-.27],[.215,.95,-.27],[.215,.95,-.325],[-.215,.95,-.325])}
const round_=(low:boolean)=>(b:Body)=>{const w=paint('render',0xefeeea),m=paint('zinc',0xa4a8aa);b.turn(m,0,0,[[.24,0],[.22,.02],[.035,.04],[.03,.70],[.2,.715]],low?6:10);b.turn(w,0,0,[[.40,.715],[.41,.73],[.40,.745],[0,.745]],low?11:18);b.turn(paint('glass',0x8d9a9e),.12,.1,[[.032,.745],[.036,.87],[0,.87]],low?4:6);b.turn(paint('glass',0x8d9a9e),-.17,.02,[[.03,.75],[.034,.86],[0,.86]],low?4:6);b.turn(paint('glass',0x2f4a35),-.05,-.14,[[.038,.745],[.038,.93],[.014,.98],[.014,1.04],[0,1.04]],low?5:7);b.slab(paint('render',0xd9dce0),.16,.75,-.14,.2,.012,.28)}
class Seating{
 chairs:At[]=[];tables:At[]=[]
 constructor(readonly k:Works,readonly s:Stage){}
 // Tables in loose rows over a floor, three or four chairs at each. Nobody sits with his back to the ring.
 fill(f:Face,u0:number,u1:number,o0:number,o1:number,v:number,seed:number,full:number,pitch=2.05){
  const {k}=this,n=max(1,round((u1-u0)/pitch)),m=max(1,round((o1-o0)/1.9)),r=(i:number,j:number,q:number)=>lot([seed+i,j,q])
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){
   const u=u0+(u1-u0)*(i+.5)/n+.35*(r(i,j,1)-.5),o=o0+(o1-o0)*(j+.5)/m+.25*(r(i,j,2)-.5),at=f.at(u,v,o);this.tables.push([...at,6.3*r(i,j,3)])
   for(const [q,a] of [-1.25,-2.15,1.25,2.2].entries()){if(q>1&&r(i,j,q+9)<.25)continue
    // a is where he sits round the table, 0 towards the ring; he looks at the ring and at his neighbour by halves.
    const b=a+.3*(r(i,j,q+4)-.5),R=.66+.12*r(i,j,q+5),p=f.at(u+R*sin(b),v,o+R*cos(b)),here=r(i,j,q+13)<full,turn=f.yaw-(here?.45*Math.sign(b)*r(i,j,q+6):2.4*(r(i,j,q+6)-.5));this.chairs.push([...p,turn])
    if(here)k.person(p[0],p[1]+.02,p[2],true,turn)}
   if(r(i,j,20)<.13)k.person(...f.at(u+.9,v,o-.7),false,f.yaw+2*(r(i,j,21)-.5))
  }
 }
 end(hues:readonly [number,number]=[teal,0x1b6484]){const o={open:(x:number,y:number,z:number)=>this.k.under(x,y,z)};stamp(this.s,'Chairs of the guests',chair,this.chairs.map(c=>[c[0],c[1],c[2],c[3],1,hues[lot([c[0],c[2],1])<.5?0:1]] as const),{...o,cast:!this.k.low});stamp(this.s,'Tables of the guests',round_(this.k.low),this.tables,{...o,cast:false})}
}
// Loudspeakers under the eave, tipped to the seats.
const box=(k:Works,f:Face,u:number,v:number,o:number)=>{const {b}=k,K=black(),q=(i:number,j:number,d:number):P3=>f.at(u+i*.19,v+j*.32-d*.16,o+d*.36+j*.05);b.quad(K,q(-1,-1,1),q(1,-1,1),q(1,1,1),q(-1,1,1));b.quad(K,q(1,-1,0),q(-1,-1,0),q(-1,1,0),q(1,1,0));for(const e of [-1,1])b.leaf(K,q(e,-1,0),q(e,-1,1),q(e,1,1),q(e,1,0));b.quad(K,q(-1,1,1),q(1,1,1),q(1,1,0),q(-1,1,0));b.quad(K,q(-1,-1,0),q(1,-1,0),q(1,-1,1),q(-1,-1,1))}
// A long box of white boards with balls of box and white flowers in it: it stands where a railing would.
function planters(k:Works,s:Stage,f:Face,u0:number,u1:number,v:number,o:number,seed:number){
 const {low}=k,W=white(),g=garden(s.site,low,seed),n=round((u1-u0)/2.4);for(let i=0;i<n;i++){const a=u0+(u1-u0)*i/n,c=u0+(u1-u0)*(i+1)/n;f.box(W,a+.012,c-.012,v,v+.62,o-.42,o,'b')}
 const m=round((u1-u0)/(low?1.9:.86));for(let i=0;i<m;i++){const u=u0+(u1-u0)*(i+.5)/m,e=lot([seed,i,2]),p=f.at(u,v+.60,o-.21+.05*(e-.5));if(e<.76)g.dome(p[0],p[2],.17+.06*e,.30+.08*e,{y:p[1]})}
 const q=(u:number,d:number)=>{const p=f.at(u,0,d);return [p[0],p[2]] as const};g.bed([q(u0+.05,o-.05),q(u1-.05,o-.05),q(u1-.05,o-.37),q(u0+.05,o-.37)],{leaf:'broad',flower:'hydrangeas',tints:[0xf3f2ec,0xe9ecdf,0xffffff,0xdfe5cd],h:.17,s:.15,y:v+.56,gap:.24});return g
}
// ---------------------------------------------------------------- the terrace of the guests, on the river side
export function terrace(k:Works,s:Stage,seats:Seating){
 const {b,low}=k,X=-25.85,floor_=0xa9683a
 for(const [z0,z1,eave,rise,wide] of [[-16.5,8.4,4.65,3.3,20.4],[8.4,38.6,5.15,4.3,23.4],[38.6,63.4,4.65,3.3,20.4]] as const)pavilion(k,{x:X-wide/2,z:(z0+z1)/2,yaw:PI/2,long:z1-z0,wide,eave,rise,bay:5,sides:['open',z0<0?'window':'open','white',z1>60?'window':'open'],gable:['white','white'],tones:aged,folds:1.6,roof:0xd9d7d0})
 const f=new Face(b,X,0,23.4,PI/2),L=39.7
 // Three floors, one behind the other, each with a white wall one can lean on.
 for(const [o0,o1,h] of [[-6.1,-.25,1.02],[-12.2,-6.1,1.72],[-20.2,-12.2,2.42]] as const)deck(k,f,{u0:-L,u1:L,o0,o1,h,wall:0xe9e7e1,floor:floor_})
 for(const [o,v] of [[-6.1,1.72],[-12.2,2.42]] as const){const n=16;for(let i=0;i<n;i++){const a=-L+2*L*i/n,c=-L+2*L*(i+1)/n;if(i%4===2){steps(k,f,(a+c)/2,1.7,.7,0+o,floor_,0xb9bec0);continue}f.box(white(),a,c-.02,v,v+.86,o-.12,o,'b');f.box(paint('timber',0xe6e2d8),a,c,v+.86,v+.90,o-.32,o+.06,'')}}
 f.box(N(),-L,L,0,1.0,-.2,-.12,'kb')
 seats.fill(f,-L+.6,L-.6,-5.7,-1.1,1.02,41,.80);seats.fill(f,-L+.6,L-.6,-11.7,-6.8,1.72,43,.76);seats.fill(f,-L+.6,L-.6,-16.6,-13.0,2.42,47,.62)
 // The bar at the back: a dark wall with bottles before a lamp, waiters in black.
 f.box(N(),-30,30,2.42,5.1,-18.2,-18.0,'kb');f.box(paint('render',0xe9e6de),-24,24,2.42,3.5,-17.3,-16.7,'b');for(let i=0;i<14;i++)f.box(paint('render',0xd8c79f),-23+i*3.4,-20.8+i*3.4,3.9,4.7,-18.0,-17.96,'k');for(let i=0;i<9;i++)k.person(...f.at(-21+i*5.2+1.6*lot([i,1,1]),2.42,-17.7),false,PI/2)
 for(let i=0;i<=16;i++)box(k,f,-L+2*L*i/16+.32,4.15,-.42);if(!low)for(let i=0;i<8;i++)f.box(black(),-L+5+i*9.7,-L+7.4+i*9.7,5.45,5.52,-5.1,-5.02,'')
 const g=planters(k,s,f,-L+.1,L-.1,1.02,-.28,71);g.end(s.root)
}
// ---------------------------------------------------------------- the public at the far end
export function farEnd(k:Works,s:Stage){
 const {b,low}=k,x=-.3,z0=-24.4;pavilion(k,{x,z:z0-11.75,yaw:0,long:50,wide:23.5,eave:4.6,rise:3.5,bay:5,sides:['open','white','white','white'],gable:['white','white'],tones:aged,folds:1.6,roof:0xdbd9d3})
 const f=new Face(b,x,0,z0,0);for(let i=0;i<=10;i++){f.box(alu(),-25+i*5-.065,-25+i*5+.065,0,4.55,-.22,0,'b');f.box(alu(),-25+i*5-.2,-25+i*5+.2,0,.03,-.31,.09,'b');if(!low)f.box(paint('steel',0x8d9396),-25+i*5-.012,-25+i*5+.012,.1,4.5,0,.008,'')}
 for(const i of [2,5,8])box(k,f,-25+i*5+.5,3.95,-.5)
 bleacher(k,{x,z:z0-1.9,yaw:0,long:48.4,rows:4,first:.34,up:.27,back:.78,blocks:5,full:.93})
 bleacher(k,{x,z:z0-6.2,yaw:0,long:48.4,rows:low?9:12,first:1.72,up:.36,back:.80,blocks:5,full:.96,seat:(_,j)=>j%5===3?0x26437c:0x223b6e,rail:0xb7bcbe,front:navy,frontRail:true})
 // Between the boards and the seats lie, as wide as a road: sand the hooves have thrown out, a green carpet in two lengths side by side,
 // bark, and rubber mats before the first row.
 const G=paint('canvas',0x1d7f4c),n=low?6:25;for(let i=0;i<n;i++)for(const [z,w,j] of [[-20.42,1.5,0],[-21.93,1.52,1]] as const){const t=.82+.3*lot([i,4+j*3,7]);b.hue=[t,t,t];b.slab(G,-25+(i+.5)*50/n,.022+.004*j,z+.03*sin(i*.8+j),50/n-.01,.02,w,'b')}b.hue=undefined;b.slab(black(),-.3,.018,-24.55,49.6,.03,.95,'b')
 for(let i=0;i<(low?5:13);i++){const u=-11+34*lot([i,2,5]);k.person(u,.02,i%3?-18.75-.5*lot([i,3,5]):-20-2.4*lot([i,3,5]),false,lot([i,4,1])<.7?0:PI*2*lot([i,5,5]))}
 // The boards hang on a white fence the whole way.
 pickets(k,[24.2,-18.34],[-24.2,-18.34],{h:1.10,gap:.17})
 // The way round the corner: a white fence, and whoever stands there with a glass.
 // Whoever has no seat stands here, where one hears the horses come round.
 pickets(k,[-13.4,-18.5],[-14.6,-23.9],{h:.98});for(let i=0;i<(low?6:19);i++){const a=lot([i,6,2]),c=lot([i,7,2]);k.person(-22.9+8.8*((i+.5)/(low?6:19)),.02,-18.78-(i%3)*(.62+.5*a)-.4*c,false,(a-.5)*1.1)}
 pickets(k,[24.3,-18.6],[24.3,-27.4],{h:.98})
}
// ---------------------------------------------------------------- the tent beside the gate
export function gateEnd(k:Works,s:Stage,seats:Seating){
 const {b}=k,x=-6.3,z=63.4;pavilion(k,{x,z:z+8,yaw:PI,long:40,wide:16,eave:4.5,rise:3.2,bay:5,sides:['open','white','white','window'],gable:['white','white'],tones:aged,folds:1.6,roof:0xd9d7d0})
 const f=new Face(b,x,0,z,PI),floor_=0x8d5a38;for(const [o0,o1,h] of [[-5.6,-.25,.95],[-15.6,-5.6,1.65]] as const)deck(k,f,{u0:-19.8,u1:19.8,o0,o1,h,wall:0x20294a,floor:floor_});railing(k,f,-19.6,19.6,1.65,-5.68,0x1b1d1f)
 seats.fill(f,-19.4,19.4,-5.2,-.9,.95,53,.82,1.95);seats.fill(f,-19.4,19.4,-11,-6.2,1.65,59,.74,1.95);f.box(N(),-14,14,1.65,4.3,-12.4,-12.2,'kb');f.box(white(),-12,12,1.65,2.75,-11.7,-11.2,'b');for(let i=0;i<=8;i++)box(k,f,-20+i*5+(i?-.35:.35),4.0,-.42)
 const g=planters(k,s,f,-19.7,19.7,.95,-.28,73);g.end(s.root);for(let i=0;i<6;i++)k.person(...f.at(-10+i*4,1.65,-12),false,PI)
 // Between the tent and the boards, a strip of carpet with whoever has a pass.
 b.slab(paint('canvas',0x1d7f4c),-6.4,.02,61.9,38,.02,1.6,'b');for(let i=0;i<9;i++)k.person(-23+33*lot([i,1,9]),.03,61.2+1.5*lot([i,2,9]),false,PI+1.2*(lot([i,3,9])-.5))
}
// ---------------------------------------------------------------- along the road
export function roadside(k:Works){
 const {b,low}=k
 // Two stands of aluminium, five rows, open to the sky. Between them the way up to the court.
 for(const [z0,z1,n] of [[-8.6,12.6,3],[26.2,49.2,3]] as const){bleacher(k,{x:33.4,z:(z0+z1)/2,yaw:-PI/2,long:z1-z0,rows:6,first:.12,up:.22,back:.72,blocks:n-1,aisle:1.0,pitch:.43,full:.99,sides:navy,front:navy,rail:0xb7bcbe});const f=new Face(b,32.2,0,(z0+z1)/2,-PI/2);if(!low)for(let i=0;i<4;i++){const u=-(z1-z0)/2+(z1-z0)*lot([i,z0,3]);k.person(...f.at(u,.01,-.7+.9*lot([i,z0,4])),false,-PI/2)}}
 // White pickets along the kerb on the far side of the boards.
 pickets(k,[24.35,60],[24.35,27.4],{h:1.02});pickets(k,[24.35,14.6],[24.35,-18.3],{h:1.02})
}
// The stage with its three steps for the winners, and two tall cloths behind it on the slabs.
export function podium(k:Works){
 // Who found no seat stands where there is something to see: in the gaps on both sides behind the pickets, and on the slabs behind the stage.
 for(const [x0,x1,z0,z1,n] of [[25.0,29.5,12.9,14.6,11],[25.0,30.5,26.3,28.6,12],[29.6,34.5,17.2,23.2,13]] as const)for(let i=0;i<(k.low?n>>1:n);i++)k.person(x0+(x1-x0)*lot([i,x1,3])**1.6,.01,z0+(z1-z0)*(i+.15+.7*lot([i,z1,4]))/n,false,-PI/2+.7*(lot([i,z0,5])-.5))
 const {b}=k,f=new Face(b,24.55,0,20.4,-PI/2),W=paint('timber',0x7c7f84);f.box(N(),-5.1,5.1,0,.72,-3.6,0,'b');f.box(W,-5.15,5.15,.72,.76,-3.65,.03,'b')
 k.print.quad(f.at(-5.1,.02,.012),f.at(5.1,.02,.012),f.at(5.1,.74,.012),f.at(-5.1,.74,.012),k.print.face('stage',1240,88,front_))
 for(const [n,u,h] of [['2',-1.95,.44],['1',0,.66],['3',1.95,.34]] as const){f.box(N(),u-.97,u+.97,.76,.76+h,-2.5,-1.1,'b');k.print.quad(f.at(u-.95,.77,-1.09),f.at(u+.95,.77,-1.09),f.at(u+.95,.75+h,-1.09),f.at(u-.95,.75+h,-1.09),k.print.face('step'+n,180,round(180*(h-.02)/1.9),digit(n)))}
 for(const z of [16.2,24.2]){const g=new Face(b,32.7,0,z,-PI/2);g.box(N(),-.75,.75,.1,3.75,-.55,0,'b');k.print.quad(g.at(-.75,.1,.012),g.at(.75,.1,.012),g.at(.75,3.75,.012),g.at(-.75,3.75,.012),k.print.face('banner',200,486,wall(1,5)));for(const e of [-.9,.9])b.pipe(alu(),[g.at(e,0,-.3),g.at(e,3.85,-.3)],.03,6)}
}
// ---------------------------------------------------------------- the corner with the judges and the gate
export const gate={x:15.9,w:4.2,h:4.4}
export function corner(k:Works){
 const {b,low}=k,z=60.55,f=new Face(b,21.9,0,z,PI),K=paint('steel',0x23294a),G=paint('glass',0x4d585e)
 // Two cabins of steel on top of each other in dark blue, six panes wide, films let down against the sun.
 const cabin=(v:number,o:number,film:number)=>{const w=3.05,h=2.75,d=4.6;f.box(K,-w,w,v,v+.22,o-d,o,'');f.box(K,-w,w,v+h-.22,v+h,o-d,o,'');for(const u of [-w,w-.2])for(const q of [o-d,o-.2])f.box(K,u,u+.2,v,v+h,q,q+.2,'tb');for(const e of [-1,1])fluted(f.turned(e*w,0,o-d/2,e*PI/2),K,-d/2+.2,d/2-.2,v+.22,v+h-.22,low,.036,.27);fluted(f.turned(0,0,o-d,PI),K,-w+.2,w-.2,v+.22,v+h-.22,low,.036,.27)
   behind(k,f.turned(0,0,o-d,PI),v,w,h);f.box(paint('steel',0x2b3156),-w+.02,w-.02,v+h-.02,v+h+.006,o-d+.02,o-.02,'b')
  f.box(paint('render',0x2a2d33),-w+.1,w-.1,v+.2,v+.26,o-d+.1,o-.2,'b');f.box(paint('render',0x3a3d42),-w+.1,w-.1,v+.2,v+h-.2,o-d+.1,o-d+.16,'kb');for(let i=0;i<6;i++){const a=-w+.2+i*(2*w-.4)/6,c=a+(2*w-.4)/6;f.box(paint('steel',0x8c9299),a-.012,a+.012,v+.22,v+h-.22,o-.1,o-.06,'b');b.quad(paint('fibre',0x9fa9ae),f.at(a,v+h-.22-film,o-.07),f.at(c,v+h-.22-film,o-.07),f.at(c,v+h-.22,o-.07),f.at(a,v+h-.22,o-.07));f.sheet(G,a,v+.22,c,v+.95,o-.075)}}
 cabin(0,-.5,.4);cabin(2.8,-.2,1.05);f.box(paint('render',0xd9d8d2),-2.6,2.6,3.72,3.78,-1.3,-.5,'');for(let i=0;i<6;i++){k.person(...f.at(-2.35+i*.93,3.0,-1.35),true,PI);f.box(black(),-2.2+i*.93-.16,-2.2+i*.93+.16,3.79,4.03,-.75,-.72,'b')}
 k.print.quad(f.at(-3.0,.15,.35),f.at(1.0,.15,.35),f.at(1.0,2.45,.35),f.at(-3.0,2.45,.35),k.print.face('interview',620,356,wall(4,5)));f.box(N(),-3.0,1.0,.1,2.5,.2,.34,'b');f.box(N(),-2.2,.4,0,.95,.7,1.1,'b')
 // The scaffold beside it, hung with blue netting, a camera under a white cover on top.
 const g=new Face(b,26.6,0,z+.2,PI),T=alu();for(const u of [-1.15,1.15])for(const o of [-2.3,0])b.pipe(T,[g.at(u,0,o),g.at(u,5.3,o)],.027,low?4:6);for(const v of [.3,2.2,4.1,4.7,5.2])for(const o of [-2.3,0])b.pipe(T,[g.at(-1.15,v,o),g.at(1.15,v,o)],.024,low?4:6);g.box(paint('timber',0x9b8a6a),-1.2,1.2,4.1,4.15,-2.35,.05,'');b.quad(paint('canvas',0x232c55),g.at(-1.2,.3,.05),g.at(1.2,.3,.05),g.at(1.2,4.2,.05),g.at(-1.2,4.2,.05));for(const e of [-1,1])b.leaf(paint('canvas',0x232c55),g.at(e*1.2,.3,.05),g.at(e*1.2,.3,-2.35),g.at(e*1.2,4.2,-2.35),g.at(e*1.2,4.2,.05))
 k.print.quad(g.at(-1.1,.5,.065),g.at(1.1,.5,.065),g.at(1.1,4.0,.065),g.at(-1.1,4.0,.065),k.print.face('scaffold',260,413,wall(1,4)));b.turn(white(),...((p:P3)=>[p[0],p[2]] as const)(g.at(-.2,0,-.5)),[[.34,5.0],[.40,5.3],[.30,5.75],[.1,5.9],[0,5.92]],7);k.person(...g.at(.35,4.15,-1.1),false,PI)
 // The gate: blue boards on both sides and over it.
 const p=new Face(b,gate.x,0,z,PI),{w,h}=gate;for(const e of [-1,1]){p.box(N(),e*(w/2+.42)-.42,e*(w/2+.42)+.42,0,h,-.9,0,'b');k.print.quad(p.at(e*(w/2+.42)-.42,.02,.012),p.at(e*(w/2+.42)+.42,.02,.012),p.at(e*(w/2+.42)+.42,h-1.12,.012),p.at(e*(w/2+.42)-.42,h-1.12,.012),k.print.face('leg',130,506,leg))}p.box(N(),-w/2,w/2,h-1.12,h,-.9,0,'');k.print.quad(p.at(-w/2-.84,h-1.12,.014),p.at(w/2+.84,h-1.12,.014),p.at(w/2+.84,h,.014),p.at(-w/2-.84,h,.014),k.print.face('head',900,172,head))
 // Behind its face it is a frame of tube with weights on its feet.
 for(const e of [-1,1]){for(const o of [-.98,-2.2])b.pipe(alu(),[p.at(e*(w/2+.74),0,o),p.at(e*(w/2+.74),o<-2?2.9:h-.1,o)],.027,low?4:6);for(const v of [.35,2.85])b.pipe(alu(),[p.at(e*(w/2+.74),v,-.98),p.at(e*(w/2+.74),v,-2.2)],.024,low?4:6);b.pipe(alu(),[p.at(e*(w/2+.74),h-.4,-.98),p.at(e*(w/2+.74),.35,-2.2)],.024,low?4:6);p.box(paint('concrete',0x9a978e),e*(w/2+.74)-.3,e*(w/2+.74)+.3,0,.3,-2.5,-1.7,'b')}
 for(const v of [h-1.0,h-.16])b.pipe(alu(),[p.at(-w/2-.8,v,-.94),p.at(w/2+.8,v,-.94)],.027,low?4:6)
 // The lane behind it runs between boards to the sand where they warm up. They stand in lengths of two metres, each on its own feet.
 const sign=k.print.face('head',900,172,head)
 for(const e of [-1,1])for(let i=0;i<6;i++){const yaw=PI/2+.024*(lot([i,e,61])-.5),g=new Face(b,gate.x+e*(w/2+.1+.03*lot([i,e,62])),0,z+2.05+i*2.07,yaw),s=e>0?-1:1;g.box(N(),-1.02,1.02,.04,1.22,-.03,.03,'');g.box(alu(),-1.03,1.03,1.21,1.245,-.036,.036,'');for(const u of [-1.02,1.02])g.box(alu(),u-.02,u+.02,.02,1.24,-.034,.034,'b')
  if(!low)for(const u of [-.6,.6]){b.pipe(alu(),[g.at(u,.95,-s*.04),g.at(u,.03,-s*.62)],.016,4);g.box(alu(),u-.03,u+.03,0,.03,min(-s*.66,s*.05),max(-s*.66,s*.05),'')}
  if(i%3===1){const f_=s>0?g:g.turned(0,0,0,PI);k.print.quad(f_.at(-.98,.44,.036),f_.at(.98,.44,.036),f_.at(.98,.815,.036),f_.at(-.98,.815,.036),sign)}}
}
// The backs of the two cabins, which the riders pass: a steel door to each, the unit for the air, a lamp and its cable, and the stair up to the judges.
function behind(k:Works,f:Face,v:number,w:number,h:number){
 const {b,low}=k,C=paint('steel',0x2c3358),W=paint('fibre',0xd7d9d6),up=v>1,u0=up?1.25:-1.9
 f.box(paint('steel',0x1b2040),u0-.52,u0+.52,v+.16,v+2.30,-.04,.026,'k');f.box(C,u0-.45,u0+.45,v+.20,v+2.24,0,.044,'k');f.box(alu(),u0-.38,u0-.26,v+1.12,v+1.16,.044,.10,'k');if(!low){f.box(paint('glass',0x59646b),u0-.18,u0+.18,v+1.42,v+1.98,.044,.050,'k');for(const y of [.45,1.2,1.95])f.box(paint('zinc',0x8f979b),u0+.43,u0+.48,v+y,v+y+.10,.02,.062,'k')}
 const a=up?-1.7:1.5;f.box(W,a-.44,a+.44,v+1.62,v+2.22,.03,.34,'k');louvres(f.turned(a,0,.34,0),W,-.32,.10,v+1.70,v+2.14,low,.05);if(!low){b.pipe(paint('fibre',0x1c1d20),[f.at(a+.36,v+1.62,.06),f.at(a+.36,v+.05,.05)],.022,5);f.box(W,u0-.12,u0+.12,v+2.34,v+2.44,0,.09,'k');b.pipe(paint('fibre',0x1c1d20),[f.at(u0+.1,v+2.42,.03),f.at(w-.24,v+2.42,.03),f.at(w-.24,v+.1,.03)],.012,4)}
 if(up)return
 // The stair: fifteen treads of grating between two strings, a landing before the upper door, rails.
 const n=15,rise=2.8/n,x0=-2.55,x1=.55,o0=.12,o1=1.02,S=paint('zinc',0x9ea6a9),q=(i:number)=>x0+(x1-x0)*i/n
 for(const o of [o0,o1]){b.bar(S,f.at(x0-.1,.02,o),f.at(x1,2.76,o),.05,.20);for(const y of low?[1.0]:[.55,1.0])b.pipe(S,[f.at(x0,y+.10,o),f.at(x1,2.8+y,o),f.at(2.05,2.8+y,o)],.02,low?4:6);for(let i=0;i<=(low?1:3);i++){const t=i/(low?1:3);b.pipe(S,[f.at(x0+(x1-x0)*t,2.8*t,o),f.at(x0+(x1-x0)*t,2.8*t+1.04,o)],.018,4)}}
 for(let i=0;i<n;i++)f.box(S,q(i)+.0,q(i)+.24,rise*(i+1)-.03,rise*(i+1),o0,o1,'')
 f.box(S,x1,2.1,2.74,2.80,-.28,o1+.03,'');for(const y of low?[1.0]:[.55,1.0])b.pipe(S,[f.at(2.05,2.8+y,o0),f.at(2.05,2.8+y,o1)],.02,low?4:6);for(const u of [x1+.05,2.05]){b.pipe(S,[f.at(u,0,o1),f.at(u,3.84,o1)],.026,low?4:6);f.box(paint('timber',0x7a684c),u-.14,u+.14,0,.04,o1-.14,o1+.14,'b')}
}
// ---------------------------------------------------------------- two towers
// The side of such a tower (0033, 0218): mesh, paler than the printed front, in lengths a storey high and tied to a scaffold. It hangs
// loose: between two tubes the wind stands in it, each length is drawn tight under the hem of the one above, which stands off from
// it, and along the back edge it is pulled to the tube at every tie. The head falls a little to where the picture's frame ends, then down
// to the back. slope: where along the depth, 0 at the front, and how far of that fall.
const slope=[[0,0],[.68,.14],[1,1]] as const
const mesh=()=>paint('canvas',0x4a6890)
function laced(k:Works,f:Face,u:number,d:number,front:number,back:number){
 const {b,low}=k,out=u<0?-1:1,bays=round(d/2.1),n=low?2:7,fall=(o:number)=>o<slope[1][0]?slope[1][1]*o/slope[1][0]:slope[1][1]+(1-slope[1][1])*(o-slope[1][0])/(1-slope[1][0]),top=(o:number)=>front+(back-front)*fall(o),seams=[0,.24,.47,.735,1]
 const at=(o:number,v:number,j:number):P3=>{const i=min(bays-1,Math.floor(o*bays)),s=o*bays-i,t=(v-seams[j])/(seams[j+1]-seams[j]),r=(q:number)=>lot([i,j,u],q)
  // A length bags most just over its foot; folds run from the ties at its head, fan out downwards and are never alike.
  const bag=(.03-.13*r(7))*sin(PI*s)**.6*sin(PI*min(1,t*.92+.02))**.8,hem=j?.075*(1-t)**5:0,fan=sin((5+4*r(8))*(s+.18*(1-t)*(r(9)-.5))*PI+6*r(10)),pull=.036*fan*sin(PI*s)**.5*(t*.8+.2),slack=.020*sin(17*s+9*t+6*r(11))*sin(PI*s)*sin(PI*t)
  const tie=o>.86?((o-.86)/.14)**2*.085*Math.abs(sin(v*top(1)/.78*PI))**.7:0
  return f.at(u-out*(bag+pull+slack-hem-.02),top(o)*v+(t>.999?j===3?-.05*Math.abs(sin(s*3*PI)):.16:0),-d*o+tie)}
 const N_=(o:number,v:number,j:number):P3=>{const e=.004,p=at(max(0,o-e),v,j),q=at(min(1,o+e),v,j),r=at(o,max(seams[j],v-e),j),t=at(o,min(seams[j+1],v+e),j),a=[q[0]-p[0],q[1]-p[1],q[2]-p[2]],c=[t[0]-r[0],t[1]-r[1],t[2]-r[2]],m:P3=[a[1]*c[2]-a[2]*c[1],a[2]*c[0]-a[0]*c[2],a[0]*c[1]-a[1]*c[0]],l=hypot(...m)*out||1;return [m[0]/l,m[1]/l,m[2]/l]}
 const m=mesh(),lay=f.at(0,1,0).map((v,e)=>v-f.at(0,0,0)[e]) as unknown as P3
 for(let j=0;j<4;j++){const old=lot([j,u,3],9);b.hue=[.86+.2*old,.88+.17*old,.92+.13*old];for(let i=0;i<bays*n;i++)for(let g=0;g<n;g++){const o0=i/bays/n,o1=(i+1)/bays/n,h=seams[j+1]-seams[j],v0=seams[j]+h*(g/n)**1.3,v1=seams[j]+h*((g+1)/n)**1.3,q=[[o0,v0],[o1,v0],[o1,v1],[o0,v1]] as const,p=q.map(e=>at(...e,j)),w=q.map(e=>N_(...e,j))
  if(out>0){b.tri(m,p[0],p[1],p[2],lay,w[0],w[1],w[2]);b.tri(m,p[0],p[2],p[3],lay,w[0],w[2],w[3])}else{b.tri(m,p[2],p[1],p[0],lay,w[2],w[1],w[0]);b.tri(m,p[3],p[2],p[0],lay,w[3],w[2],w[0])}}}b.hue=undefined
 // Edge tubes with their couplers, the ties, and the lacing at the corner.
 for(const o of [0,1])b.pipe(alu(),[f.at(u-out*.06,0,-d*o-.03),f.at(u-out*.06,top(o)+(o?.55:.12),-d*o-.03)],.03,5)
 if(!low){for(let y=.35;y<front-.2;y+=.42)b.bar(white(),f.at(u+out*.012,y,-.02),f.at(u+out*.012,y+.10,-.13),.012,.012,false);for(const [j,v] of seams.entries())if(j)for(const o of [0,1])b.bar(alu(),f.at(u-out*.06,top(o)*v-.05,-d*o-.03),f.at(u-out*.06,top(o)*v+.05,-d*o-.03),.09,.09)
  for(let i=0;i<=bays;i++)for(const v of [.24,.47,.735])b.bar(white(),f.at(u+out*.03,top(i/bays)*v-.03,-d*i/bays),f.at(u+out*.05,top(i/bays)*v-.16,-d*i/bays-.03),.012,.012,false)}
}
// The top and the back of such a tower: the same mesh over the tubes, and the stairs of the scaffold left open behind.
function lid(k:Works,f:Face,w:number,d:number,front:number,back:number){
 const {b}=k,m=mesh(),y=(i:number)=>front+(back-front)*slope[i][1],o=(i:number)=>-d*slope[i][0]
 for(const i of [0,1])b.quad(m,f.at(-w,y(i),o(i)),f.at(w,y(i),o(i)),f.at(w,y(i+1),o(i+1)),f.at(-w,y(i+1),o(i+1)))
 b.quad(m,f.at(w,2.1,-d),f.at(-w,2.1,-d),f.at(-w,back,-d),f.at(w,back,-d))
 for(const u of [-w+.1,-w/3,w/3,w-.1])b.pipe(alu(),[f.at(u,0,-d-.05),f.at(u,back+.5,-d-.05)],.026,5)
 for(const v of [.5,1.05,2.05,back+.42])b.pipe(alu(),[f.at(-w,v,-d-.08),f.at(w,v,-d-.08)],.026,5)
 b.pipe(alu(),[f.at(-w/3,.1,-d-.11),f.at(w/3,2.0,-d-.11)],.024,5)
}
export function towers(k:Works,board:Wall['board']):Wall[]{
 const {b,low}=k,out:Wall[]=[]
 const front=(f:Face,name:string,w:number,tall:number,foot:number,o:number)=>k.print.quad(f.at(-w,0,o),f.at(w,0,o),f.at(w,tall,o),f.at(-w,tall,o),k.print.face(name,low?380:760,round((low?380:760)*tall/w/2),cloth_(tall,foot)))
 // At the far corner the picture stands in a black ring with the knobs of a diver's watch, seven metres across, on a tower of blue cloth
 // (0218 from the seats, 0043 from the ring).
 {
  const f=new Face(b,32.4,0,-13.6,-PI/2+.16),R=3.55,y=7.35,hole=.835,w=3.35,d=6.5,back=y-2.2;front(f,'tower',w,y,2.15,.02);lid(k,f,w,d,y,back);laced(k,f,w,d,y,back);laced(k,f,-w,d,y,back)
  const D=low?30:72,rim=paint('fibre',0x15161a),dull=paint('fibre',0x22242a),P=(r:number,i:number,o:number)=>f.at(r*sin(i/D*2*PI),y+r*cos(i/D*2*PI),o)
  // From the picture outwards: the lip, the flat of the ring in twelve pieces, its shoulder, the rim and the back.
  const ring:[number,number][]=[[hole,.10],[hole,.34],[hole+.022,.40],[.955,.40],[1,.28],[1,-.42],[.93,-.5]]
  for(let i=0;i<D;i++){for(let j=0;j<ring.length-1;j++){const [r0,o0]=ring[j],[r1,o1]=ring[j+1];b.quad(j===3&&i%(D/12)===0?dull:rim,P(R*r0,i,o0),P(R*r0,i+1,o0),P(R*r1,i+1,o1),P(R*r1,i,o1))}b.tri(rim,f.at(0,y,-.5),P(R*.93,i,-.5),P(R*.93,i+1,-.5))}
  // Thirty-six knobs, each a stub with a ribbed collar and a round head, turned a little to the front.
  for(let i=0;i<36;i++){const a=(i+.5)/36*2*PI,s=sin(a),c=cos(a),q=(r:number,o:number)=>f.at(r*s,y+r*c,o)
   if(low){b.bar(rim,q(R-.05,.18),q(R+.24,.24),.2,.2);continue}
   b.pipe(rim,[q(R-.08,.16),q(R+.165,.21)],.085,8);b.pipe(dull,[q(R+.06,.19),q(R+.11,.20)],.125,8)
   const N=8,M=4,ball=(j:number,g:number):P3=>{const l=g/N*2*PI,e=j/M*PI*.62,r=.118*sin(e+.0001),h=.118*cos(e),x=r*cos(l),z=r*sin(l),o=.215+z+.15*h,rad=R+.185+h;return f.at(rad*s+x*c,y+rad*c-x*s,o)}
   for(let g=0;g<N;g++){b.tri(rim,ball(1,g+1),ball(1,g),ball(0,0));for(let j=1;j<M;j++)b.quad(rim,ball(j+1,g+1),ball(j+1,g),ball(j,g),ball(j,g+1))}}
  const at=f.at(0,y,.14);out.push({x:at[0],y,z:at[2],yaw:f.yaw,w:R*hole*2+.06,h:R*hole*2+.06,round:true})
 }
 // At the near corner an ordinary one, nine metres of diodes in the same blue cloth.
 {
  const f=new Face(b,32.2,0,57.2,-PI/2-.17),w=4.4,h=2.5,y=5.15,W=w+.55,top=y+h+1.0,d=3.2,S=paint('steel',0x15171c);front(f,'tower wide',W,top,1.05,.08)
  // The picture stands proud of the cloth in a frame of its own: ten by five cabinets, the joints of which show along its edges.
  f.box(S,-w-.09,w+.09,y-h-.09,y+h+.09,-.02,.20,'k');if(!low){const j=paint('zinc',0x55585c);for(let i=0;i<=10;i++)for(const e of [-1,1])f.box(j,-w+i*w/5-.05,-w+i*w/5+.05,y+e*(h+.075)-.035,y+e*(h+.075)+.035,.19,.225,'k');for(let i=0;i<=5;i++)for(const e of [-1,1])f.box(j,e*(w+.075)-.035,e*(w+.075)+.035,y-h+i-.05,y-h+i+.05,.19,.225,'k')}
  lid(k,f,W,d,top,top-.6);laced(k,f,W,d,top,top-.6);laced(k,f,-W,d,top,top-.6)
  // Two lamps on arms over the head of the cloth, and the cable down its edge.
  for(const e of [-2.6,2.6]){b.bar(S,f.at(e,top-.1,-.1),f.at(e,top+.22,.75),.05,.05);f.box(S,e-.17,e+.17,top+.10,top+.30,.70,.92,'')}
  b.pipe(paint('fibre',0x121316),[f.at(w+.3,top+.06,-.15),f.at(w+.31,top-.1,.12),f.at(w+.27,3.4,.13),f.at(w+.33,.6,.14),f.at(w+.6,.05,.5)],.022,5)
  const at=f.at(0,y,.215);out.push({x:at[0],y,z:at[2],yaw:f.yaw,w:w*2,h:h*2,board})
 }
 return out
}
// ---------------------------------------------------------------- behind it all
export function yards(k:Works){
 const {b,low}=k
 // The hall where they warm up, open on all sides, and the stables in five long tents under the plane trees.
 pavilion(k,{x:-16.8,z:93.5,yaw:PI/2,long:26,wide:51,eave:4.6,rise:6.4,bay:5.2,sides:['open','open','open','open'],gable:['white','white'],roof:0xeeeee9});b.quad(paint('render',0xcdb081),[-42,.03,106],[8.4,.03,106],[8.4,.03,81],[-42,.03,81],[0,0,1])
 for(let i=0;i<4;i++)pavilion(k,{x:-120+i*40.6,z:124,yaw:0,long:39.6,wide:18,eave:2.7,rise:3.0,bay:5,sides:['white','white','white','white'],roof:i%2?0xeeeee8:0xe6e6df,under:false})
 // A white tent of the stewards on the far side of the road, and the lorries of those who built all this.
 pavilion(k,{x:36,z:-44,yaw:-PI/2,long:15,wide:10,eave:2.9,rise:2.0,bay:5,sides:['open','white','white','window'],roof:0xefefea})
 for(const [x,z,yaw,c,d] of [[-30,-52,.05,0xe8e9e6,0x27364f],[-17,-53,-.04,0x5f6b70,0x2c4a44],[-3,-52.4,.03,0xdadbd6,0x8c2a26],[12,-53,0,0x2b3b63,0xe4e5e2]] as const)lorry(k,x,0,z,yaw,c,d)
 // Behind the terrace: the black floor with its sofas, small tents of the traders on green carpet.
 b.slab(paint('fibre',0x1b1d20),-56,.03,23.4,15,.06,28,'b');b.slab(paint('canvas',0x1d7f4c),-82,.02,23.4,34,.03,104,'b');for(const [x,z] of [[-52,2],[-58,2],[-52,45],[-58,45]] as const)peaks(k,{x,z,yaw:0,long:6,wide:5,eave:2.5,rise:2.4,n:1,guys:false})
 for(let i=0;i<(low?6:14);i++){const z=-24+i*(low?15:6.7);peaks(k,{x:-96,z,yaw:PI/2,long:5,wide:5,eave:2.5,rise:2.5,n:1,guys:false})}
 for(const z of [-38,-48,82])pavilion(k,{x:-62,z,yaw:0,long:20,wide:8,eave:2.8,rise:1.8,sides:['white','white','white','white'],under:false})
 void floor;void cos
}
export {Seating}
