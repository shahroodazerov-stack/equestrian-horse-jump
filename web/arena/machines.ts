// What stands behind the boards at the far end while a class runs. Most places keep their
// machines out of sight, because the camera looks that way. Where one is left standing it
// is the one this crew has: a grey one from 1953 that still starts, a compact one from the
// hire firm, a lorry with a tank. Water is carted at eight of the thirty-two shows.
// Every machine is built about its own middle and looks along +x, +z is the ring.
import * as T from 'three'
import type {Course} from '../../content/courses'
import {attend} from '../crowd'
import {entryOf} from './entry'
import {arc,Craft,craftMaterial,iron,lamp,loadCraft,M,painted,type Mat,type P2,type P3} from './fences-craft'
import {identity} from './identity'
import {ringLot} from './planters-lot'
const {PI,sin,cos,min,abs,round}=Math
const rubber=M('glaze',0x1b1a19,{rough:.95,wear:.2}),black=iron(0x1f2225,{wear:.5}),frame=iron(0x2c3033,{wear:.8}),glass=M('glaze',0x33444a,{rough:.06,wear:.12}),zinc=M('zinc',0xaab2b4,{rough:.42,metal:.65,wear:.6}),seat=M('glaze',0x1d1c1b,{rough:.6}),plank=(c=0x9b7d58)=>M('oak',c,{rough:.75,wear:.95}),amber=lamp(0xffa030,.5)
type Hub={m:Mat,dish?:number,lugs?:number}
// A tyre with bars that meet in the middle, a rim pressed from sheet and its nuts.
export const wheel=(k:Craft,x:number,z:number,R:number,w:number,{m,dish=.3,lugs=0}:Hub)=>k.in(x,R,z,()=>{
 const q=.60,s=z<0?-1:1;k.turn(rubber,[[R*q,-w*.42],[R*.80,-w/2],[R*.955,-w*.46],[R*.975,-w*.30],[R*.975,w*.30],[R*.955,w*.46],[R*.80,w/2],[R*q,w*.42]],0,0,0,{n:26})
 for(let i=0;i<lugs;i++){const a=i*2*PI/lugs;for(const e of [-1,1])k.in(0,0,0,()=>k.box(rubber,R*.985,e*w*.24,0,R*.05,w*.50,R*.055,{rx:e*.62,b:0}),{ry:a+(e>0?PI/lugs:0)})}
 k.turn(m,[[R*q,w*.34],[R*q*.93,w*.40],[R*q*.88,w*.30],[R*q*.62,w*(.30-dish)],[R*q*.30,w*(.36-dish)],[R*q*.26,w*(.44-dish)],[0,w*(.46-dish)]],0,0,0,{n:20});k.turn(m,[[0,-w*.2],[R*q,-w*.36]],0,0,0,{n:14})
 for(let i=0;i<6;i++){const a=i*PI/3;k.rod(zinc,[R*q*.42*cos(a),w*(.32-dish),R*q*.42*sin(a)],[R*q*.42*cos(a),w*(.40-dish),R*q*.42*sin(a)],.013,.013,6)}
},{rx:PI/2*(z<0?-1:1)})
// Sheet bent over a wheel.
const guard=(k:Craft,m:Mat,x:number,z:number,R:number,w:number,a0:number,a1:number,t=.022)=>k.skin(m,10,1,(u,v)=>{const a=a0+(a1-a0)*u;return [x+R*cos(a),R*.93+R*sin(a),z+(v-.5)*w]},{t})
// Loose stuff: sand on a step, a shovel, a can. Whoever drives it has left his jacket.
const jacketOn=(k:Craft,x:number,y:number,z:number,c:number)=>k.skin(M('canvas',c,{rough:.95,wear:.4}),7,7,(u,v)=>[x+(u-.5)*(.36+.10*v),y-.52*v+.05*sin(PI*u),z+.05+.035*sin(u*11+v*3)*v+.05*(1-v)],{t:.02})
export type Tractor='grey'|'square'|'modern'|'compact'|'narrow'
export type Tow='tines'|'leveller'|'roller'|'chain'|'none'
const make:Record<Tractor,{L:number,R:number,r:number,w:number,f:number,g:number,hood:[number,number,number,number],track:number}>={
 // wheelbase, rear and front radius, their widths, bonnet: nose x, height, half width, slope
 grey:{L:1.78,R:.66,r:.33,w:.28,f:.12,g:.52,hood:[.34,1.13,.21,.05],track:.60},square:{L:2.05,R:.76,r:.42,w:.38,f:.24,g:.70,hood:[.42,1.32,.27,.02],track:.66},
 modern:{L:2.20,R:.80,r:.56,w:.46,f:.34,g:.76,hood:[.50,1.46,.30,.22],track:.64},compact:{L:1.52,R:.50,r:.34,w:.36,f:.24,g:.46,hood:[.38,1.02,.25,.12],track:.50},narrow:{L:1.70,R:.58,r:.38,w:.30,f:.20,g:.52,hood:[.36,1.10,.22,.10],track:.44}
}
export function tractor(k:Craft,kind:Tractor,c:number,rim:number,tow:Tow,worn=.7){
 const {L,R,r,w,f,hood:[nose,H,B,fall],track}=make[kind],coat=painted(c,{rough:kind==='grey'?.62:.34,wear:worn}),hub:Hub={m:painted(rim,{rough:.5,wear:worn}),lugs:kind==='compact'?0:20},fx=L+nose,y0=R*1.02
 for(const s of [-1,1]){wheel(k,0,s*track,R,w,hub);wheel(k,L,s*track*.94,r,f,{m:hub.m,dish:.2,lugs:kind==='modern'?16:0})}
 // Rear axle, gearbox, engine, the beam in front that swings.
 k.rod(frame,[0,R,-track],[0,R,track],.085,.085,10);k.box(frame,L*.26,R+.02,0,L*.62,.36,.30,{b:.03});k.box(iron(0x3a3d3e,{wear:.9}),L*.72,R+.04,0,L*.62,.44,.28,{b:.02});k.box(frame,L,r+.02,0,.12,.10,track*1.5);k.box(frame,L+.12,R-.06,0,.50,.20,.30,{b:.02})
 for(let i=0;i<4;i++)k.rod(zinc,[L*.55+i*.12,R+.20,.145],[L*.55+i*.12,R+.20,.175],.018,.018,6);k.rod(frame,[L*.60,R-.04,.15],[L*.60,R-.04,.22],.055,.055,10)
 // The bonnet in one skin, with the line where it opens and slots at the side.
 const x0=L*.42,top=(t:number)=>H-fall*t*t,round_=kind==='grey'||kind==='modern'?.62:.30
 k.skin(coat,14,10,(u,v)=>{const x=x0+(fx-x0)*v,h=top(v),a=(u-.5)*PI*1.0,e=round_,n=kind==='grey'?1-.30*v**5:1-.10*v**3,yy=h-.52*(1-abs(cos(a))**e),zz=B*n*Math.sign(sin(a))*abs(sin(a))**e;return [x,yy,zz]},{t:.012,scale:[1.1,1.3]})
 k.box(black,fx-.012,H-fall-.29,0,.03,.44,B*1.62,{b:.01});for(let i=0;i<(kind==='grey'?9:5);i++)kind==='grey'?k.box(coat,fx+.008,H-fall-.29,(i-4)*.036,.02,.44,.014):k.box(painted(0x3a3e40),fx+.006,H-fall-.12-i*.08,0,.015,.022,B*1.5)
 for(const s of [-1,1]){for(let i=0;i<5;i++)k.box(black,x0+.35+i*.085,H-.33,s*(B+.002),.05,.16,.008,{rz:.2,b:0});k.box(coat,x0+.55,H-.16,s*(B+.006),L*.52,.025,.006,{b:0});if(kind==='grey'||kind==='narrow'){k.turn(coat,[[0,-.07],[.06,-.05],[.085,.03],[.075,.035]],fx-.12,H-.30,s*(B+.10),{n:12,rz:-PI/2});k.turn(lamp(0xfff3d6,.15),[[0,.028],[.078,.030]],fx-.12,H-.30,s*(B+.10),{n:12,rz:-PI/2})}else k.box(lamp(0xfff3d6,.2),fx+.008,H-fall-.12,s*B*.62,.02,.07,.11,{b:.004})}
 // Exhaust with its flap, the steering wheel, a seat that has been mended.
 const ex=kind==='modern'?[L*.47,.30]:[L*.62,.10];k.rod(iron(0x5a4636,{wear:.9}),[ex[0],top(.3)-.02,ex[1]],[ex[0],H+.62,ex[1]],.030,.026,8);k.rod(iron(0x5a4636,{wear:.9}),[ex[0],H+.12,ex[1]],[ex[0],H+.40,ex[1]],.052,.052,10);k.box(black,ex[0]-.02,H+.64,ex[1],.07,.008,.06,{rz:.4,b:0})
 const sx=L*.34,sy=H+.02;k.rod(black,[sx+.10,H-.25,0],[sx-.02,sy+.13,0],.022,.02,7);k.in(sx-.03,sy+.14,0,()=>k.bar(rubber,arc(0,0,.19,.19,0,2*PI,18).slice(0,-1),0,.028,0,true),{ry:PI/2,rx:-.0});k.box(seat,-.02,R+.42,0,.42,.09,.44,{b:.03});k.box(seat,-.22,R+.66,0,.08,.42,.42,{b:.03,rz:.12});k.box(M('canvas',0x9aa0a0,{rough:.6,wear:.3}),-.02,R+.468,.08,.18,.006,.05,{ry:.4,b:0})
 for(const s of [-1,1])guard(k,coat,0,s*track,R*1.12,w*1.12,PI*.13,kind==='grey'?PI*.86:PI*.95)
 for(const s of [-1,1]){k.box(frame,L*.34,R-.12,s*(B+.16),.34,.03,.24);k.box(amber,-R*.72,R*1.72,s*track,.05,.06,.10)}
 if(kind==='square'||kind==='modern'){
  // The cab: four posts, panes that carry the dust of the week, a roof with lamps.
  const y1=H+.02,y2=H+(kind==='modern'?1.12:1.02),a=-.62,b=L*.40,z=kind==='modern'?.62:.56,m=kind==='modern'?black:coat
  for(const s of [-1,1]){k.beam(m,[b+.06,y1-.12],[b-.10,y2],s*z,.05,.05);k.beam(m,[a,y1],[a+.06,y2],s*z,.05,.05);k.beam(m,[.12,y1+.1],[.10,y2],s*z,.035,.035);k.in(0,0,s*(z-.005),()=>k.raw(glass,[a+.03,y1+.05,0,b+.02,y1+.05,0,b-.10,y2-.02,0,a+.08,y2-.02,0,a+.03,y1+.05,-.012,b+.02,y1+.05,-.012,b-.10,y2-.02,-.012,a+.08,y2-.02,-.012],[0,0,1,0,0,1,0,0,1,0,0,1,0,0,-1,0,0,-1,0,0,-1,0,0,-1],[0,1,2,0,2,3,4,6,5,4,7,6]));k.box(m,(a+b)/2,y1,s*z,b-a+.06,.06,.05)}
  k.box(glass,b-.03,(y1+y2)/2,0,.012,y2-y1-.10,2*z-.08,{rz:.14,b:0});k.box(glass,a+.02,(y1+y2)/2+.05,0,.012,y2-y1-.22,2*z-.08,{rz:-.05,b:0})
  const roof=painted(kind==='modern'?0xe8e6dd:c,{wear:worn});k.box(roof,(a+b)/2-.02,y2+.06,0,b-a+(kind==='modern'?.34:.22),.13,2*z+.18,{b:.05});for(const s of [-1,1]){k.box(lamp(0xfff3d6,.2),b+.10,y2+.05,s*.42,.03,.09,.14,{b:.01});k.rod(black,[b-.02,y1+.35,s*z],[b+.10,y1+.42,s*(z+.24)],.010,.010,5);k.box(black,b+.10,y1+.44,s*(z+.27),.03,.26,.16,{b:.01})}
  k.turn(amber,[[.05,0],[.05,.09],[.02,.12],[0,.12]],a+.25,y2+.12,-.30,{n:10});k.rod(black,[b,y1+.14,.1],[b-.06,y1+.56,.26],.006,.006,4)
 }else if(kind==='compact'){const y=R+1.42;for(const s of [-1,1])k.rod(black,[-.34,R+.10,s*.40],[-.38,y,s*.40],.028,.028,8);k.rod(black,[-.38,y,-.41],[-.38,y,.41],.028,.028,8);k.box(black,-.37,R+.95,.40,.06,.09,.09)
  // Its loader is down, with the last half barrow of sand in it.
  const g=painted(0x33383b,{wear:.9});for(const s of [-1,1]){k.beam(g,[L*.45,H-.02],[fx+.05,H-.30],s*(B+.13),.10,.05);k.beam(g,[fx+.05,H-.30],[fx+.48,.22],s*(B+.13),.10,.05);k.rod(zinc,[L*.62,R+.05,s*(B+.13)],[fx-.02,H-.36,s*(B+.13)],.020,.028,7)}
  k.skin(g,8,1,(u,v)=>{const a=-.35+2.5*u;return [fx+.62-.26*sin(a)+.10*u,.27-.24*cos(a),(v-.5)*1.24]},{t:.02});for(const s of [-1,1])k.cut(g,[[fx+.40,.10],[fx+.92,.03],[fx+.50,.50]],s*.62,.018,{b:0});k.ball(M('soil',0xa58a62),fx+.60,.13,.05,[.24,.17,.50],12)
 }else if(kind==='narrow'){for(const s of [-1,1])for(const x of [-.42,.62])k.rod(black,[x,R+.45,s*.38],[x,R+1.42,s*.38],.018,.018,6);k.skin(M('canvas',0xe5dcc2,{rough:.9,wear:.8}),8,6,(u,v)=>[-.62+1.44*u,R+1.44+.06*sin(PI*v)-.02*sin(PI*u*2)**2,(v-.5)*.98],{t:.01})
 }else{k.rod(black,[-.05,R+.30,0],[-.02,R+.42,0],.03,.05,8);jacketOn(k,-.24,R+.92,-.06,0x4d5a44)}
 // The linkage and what hangs behind.
 const at=-R-.30;for(const s of [-1,1]){k.beam(frame,[-.10,R-.18],[at,.42],s*.24,.06,.03);k.rod(frame,[-.06,R+.22,s*.24],[-R*.62,.52,s*.24],.012,.012,6)}k.beam(frame,[-.08,R+.12],[at,.78],0,.045,.03)
 const red=painted([0x9b2f24,0x355a3c,0xc9812c,0x3a4f63][(c>>4)%4],{wear:.95,rough:.6})
 if(tow==='tines'){k.box(red,at-.10,.44,0,.09,.09,2.1);k.box(red,at-.78,.44,0,.09,.09,2.1);for(const s of [-1,0,1])k.box(red,at-.44,.46,s*.9,.76,.07,.07);k.beam(red,[at,.80],[at-.12,.46],0,.07,.05)
  for(let i=0;i<13;i++)for(const [x,o] of [[at-.10,0],[at-.78,.08]])k.bar(zinc,[[x,.42],[x-.06,.30],[x-.02,.16],[x-.12,.05]],-.98+o+i*.155,.012,.012);k.rod(iron(0x5a5d60,{wear:.8}),[at-1.12,.17,-1.02],[at-1.12,.17,1.02],.15,.15,16);for(let i=0;i<11;i++)k.in(at-1.12,.17,-.95+i*.19,()=>k.turn(frame,[[.152,-.01],[.172,0],[.152,.01]],0,0,0,{n:14}),{rx:PI/2})}
 else if(tow==='leveller'){k.box(red,at-.30,.50,0,.10,.10,1.9);k.box(zinc,at-.34,.22,0,.03,.36,1.9,{rz:.14});for(const s of [-1,1]){k.box(red,at-.30,.24,s*.95,.62,.40,.03);k.beam(red,[at,.44],[at-.30,.52],s*.24,.07,.05)}for(let i=0;i<5;i++)k.rod(zinc,[at-.20,.52,(i-2)*.38],[at-.20,.05,(i-2)*.38],.016,.010,6)}
 else if(tow==='roller'){k.rod(iron(0x5f5a52,{wear:.9}),[at-.62,.34,-.92],[at-.62,.34,.92],.34,.34,26);for(const s of [-1,1]){k.beam(red,[at-.62,.34],[at-.10,.72],s*.97,.09,.03);k.rod(zinc,[at-.62,.34,s*.94],[at-.62,.34,s*1.02],.045,.045,8)}k.box(red,at-.08,.74,0,.09,.09,2.0);k.box(plank(),at-.42,.80,0,.62,.04,1.7)}
 else if(tow==='chain'){k.box(red,at-.12,.40,0,.08,.08,1.8);for(let i=0;i<9;i++)for(let j=0;j<4;j++)k.in(at-.34-j*.21,.026+(j<1?.12:0),-.80+i*.20+(j%2)*.10,()=>k.bar(iron(0x6a5a4a,{wear:1}),arc(0,0,.10,.10,0,2*PI,8).slice(0,-1),0,.014,0,true),{rx:PI/2-(j<1?.5:0)})}
}
export type Water='bowser'|'quad'|'galvanised'|'lorry'
const hoop=(k:Craft,m:Mat,x:number,y:number,r:number)=>k.in(x,y,0,()=>k.turn(m,[[r+.002,-.03],[r+.018,-.026],[r+.018,.026],[r+.002,.03]],0,0,0,{n:26}),{rz:PI/2})
const reel=(k:Craft,x:number,y:number,z:number,c:number)=>k.in(x,y,z,()=>{for(const s of [-1,1])k.in(0,0,s*.17,()=>{k.bar(painted(0x9b2f24,{wear:.8}),arc(0,0,.27,.27,0,2*PI,20).slice(0,-1),0,.026,.02,true);for(let i=0;i<3;i++)k.beam(painted(0x9b2f24,{wear:.8}),[-.26*cos(i*PI/3),-.26*sin(i*PI/3)],[.26*cos(i*PI/3),.26*sin(i*PI/3)],0,.022,.012)});for(let i=0;i<6;i++)k.in(0,0,-.13+i*.052,()=>k.bar(M('glaze',c,{rough:.6,wear:.4}),arc(0,0,.19+.012*(i%2),.19+.012*(i%2),0,2*PI,18).slice(0,-1),0,.046,0,true));k.rod(black,[.26,0,.19],[.26,0,.29],.012,.012,6)})
export function water(k:Craft,kind:Water,c:number){
 if(kind==='bowser'){// An army tank on two wheels that somebody painted green again, with a hand pump and a hose.
  const g=painted(0x46604a,{wear:1,rough:.6});k.in(0,1.05,0,()=>k.turn(g,[[0,-1.32],[.34,-1.27],[.50,-1.18],[.53,-1.10],[.53,1.10],[.50,1.18],[.34,1.27],[0,1.32]],0,0,0,{n:26,s:[1.08,1,1.22]}),{rz:PI/2});for(const x of [-.72,0,.72])k.in(x,1.05,0,()=>k.turn(iron(0x5a4636,{wear:1}),[[.532,-.025],[.548,-.02],[.548,.02],[.532,.025]],0,0,0,{n:26,s:[1.08,1,1.22]}),{rz:PI/2})
  k.turn(g,[[.20,0],[.20,.06],[.235,.07],[.235,.10],[.05,.13],[0,.13]],.35,1.62,0,{n:18});k.rod(black,[.35,1.76,-.10],[.35,1.76,.10],.012,.012,6);for(const s of [-1,1])wheel(k,-.10,s*.80,.42,.20,{m:g});k.box(frame,0,.46,0,2.5,.09,.62);for(const s of [-1,1]){k.beam(frame,[1.2,.46],[2.35,.40],s*.10,.08,.06);for(const x of [-.8,.8])k.box(frame,x,.60,s*.40,.10,.26,.10)}k.rod(zinc,[2.0,0,.0],[2.0,.55,.0],.026,.026,7);k.box(black,2.38,.42,0,.16,.10,.10)
  reel(k,-1.55,.86,.05,0x2f5f8a);k.rod(frame,[-1.55,.46,-.2],[-1.55,.86,-.2],.02,.02,6);k.rod(frame,[-1.55,.46,.3],[-1.55,.86,.3],.02,.02,6);k.rod(M('brass',0xa8894c,{metal:1,rough:.45,wear:.7}),[-1.32,.60,.30],[-1.50,.56,.34],.03,.02,8);k.box(plank(0x7d6a50),2.0,.03,0,.24,.06,.24)
 }else if(kind==='galvanised'){// The tank of a farmer, dull and dented, with a tap at the end.
  const g=M('zinc',0x9ea6a4,{rough:.55,metal:.55,wear:.9});k.skin(g,26,10,(u,v)=>{const a=u*2*PI,d=1-.035*Math.exp(-(((v-.62)*7)**2+((u-.3)*9)**2));return [-1.25+2.5*v,1.02+.50*cos(a)*d,-.58*sin(a)*d]},{t:.01,scale:[3.4,2.5]});for(const s of [-1,1])k.in(s*1.25,1.02,0,()=>k.turn(g,[[0,s*.10],[.30,s*.07],[.50,0]],0,0,0,{n:24,s:[1,1,1.16]}),{rz:-PI/2});for(const x of [-.9,-.3,.3,.9])hoop(k,g,x,1.02,.50)
  k.box(plank(0x8a7358),0,.50,0,2.6,.08,1.0);for(const s of [-1,1]){wheel(k,0,s*.70,.33,.17,{m:painted(c,{wear:1})});k.beam(frame,[1.3,.46],[2.2,.42],s*.18,.07,.05)}k.rod(frame,[2.2,.42,-.2],[2.2,.42,.2],.03,.03,6);k.rod(M('brass',0xa8894c,{metal:1,rough:.45,wear:.7}),[-1.36,.62,0],[-1.50,.62,0],.03,.03,8);k.turn(M('zinc',0xb4babc,{metal:.6,rough:.4,wear:.6}),[[.12,0],[.155,.30],[.165,.31],[.150,.30],[.13,.04]],-1.52,0,.02,{n:18})
  k.box(iron(0x3a3d3e),.55,1.56,0,.44,.05,.44);k.rod(zinc,[.55,1.58,-.12],[.55,1.62,.12],.010,.010,6)
 }else if(kind==='quad'){// A cube in its cage on a small trailer, pump on the drawbar, a quad before it.
  const wh=M('glaze',0xdfe3da,{rough:.35,wear:.7});k.box(wh,-1.0,.92,0,1.10,.94,1.0,{b:.09});for(let i=0;i<5;i++){k.box(zinc,-1.0,.52+i*.21,0,1.16,.024,1.06);}for(let i=0;i<5;i++)for(const s of [-1,1]){k.box(zinc,-1.0+(i-2)*.27,.94,s*.53,.022,.98,.022);k.box(zinc,-1.0+s*.58,.94,(i-2)*.24,.022,.98,.022)}k.turn(black,[[.11,0],[.11,.05],[0,.05]],-1.0,1.39,0,{n:14})
  k.box(plank(),-1.0,.42,0,1.5,.06,1.2);k.box(frame,-1.0,.37,0,1.5,.06,.8);for(const s of [-1,1]){wheel(k,-1.0,s*.68,.26,.16,{m:zinc});guard(k,black,-1.0,s*.68,.31,.20,PI*.1,PI*.9)}k.box(frame,.10,.38,0,.95,.06,.06);k.box(painted(0xb8382c,{wear:.7}),-.10,.52,0,.34,.26,.26,{b:.02});k.turn(black,[[.09,0],[.09,.05]],-.10,.65,0,{n:12});k.rod(M('glaze',0x3f7a4c,{rough:.55}),[-.10,.46,.14],[-1.45,.40,.62],.022,.022,8);reel(k,-1.72,.78,0,0xd9b23c)
  const q=painted(c,{rough:.35,wear:.7});for(const x of [.92,2.02])for(const s of [-1,1])wheel(k,x,s*.40,.28,.24,{m:zinc});k.box(frame,1.47,.46,0,1.25,.20,.34,{b:.03});k.box(q,1.86,.74,0,.62,.16,.34,{b:.06});k.box(seat,1.30,.80,0,.66,.12,.30,{b:.05});for(const x of [.92,2.02])for(const s of [-1,1])guard(k,q,x,s*.40,.34,.30,PI*.08,PI*.92);k.rod(black,[1.92,.78,0],[1.72,1.03,0],.024,.02,7);k.rod(black,[1.70,1.04,-.36],[1.70,1.04,.36],.016,.016,7);for(const s of [-1,1])k.box(lamp(0xfff3d6,.2),2.22,.66,s*.16,.02,.07,.10,{b:.004});for(let i=0;i<5;i++)k.rod(black,[.66,.90,(i-2)*.13],[1.02,.90,(i-2)*.13],.008,.008,5)
 }else{// A town lorry with a tank on its back and jets under the bumper.
  const cab=painted(c,{rough:.3,wear:.6}),t=painted(0xd8d2bf,{wear:.8,rough:.45});k.box(frame,-.30,.62,0,5.0,.18,.70);for(const [x,q] of [[1.72,.40],[-1.55,.40]] as const)for(const s of [-1,1]){wheel(k,x,s*.78,q,.26,{m:t});guard(k,black,x,s*.80,q*1.18,.30,PI*.04,PI*.96)}
  k.cut(cab,[[1.02,.70],[1.02,2.18],[1.10,2.26],[1.92,2.26],[2.06,2.16],[2.34,1.52],[2.40,1.40],[2.42,.62],[2.12,.62],[2.05,.88],[1.40,.88],[1.32,.70]],0,1.72,{b:.05});for(const s of [-1,1]){k.cut(glass,[[1.30,1.48],[1.30,2.04],[1.86,2.04],[2.10,1.48]],s*.865,.012,{b:0});k.box(black,1.62,1.40,s*.872,.86,.014,.008,{b:0});k.box(zinc,1.40,1.30,s*.885,.12,.03,.02);k.box(lamp(0xfff3d6,.2),2.43,.86,s*.62,.02,.14,.22,{b:.01});k.box(amber,2.42,.86,s*.80,.02,.10,.08);k.rod(black,[2.10,1.90,s*.87],[2.16,1.94,s*1.08],.010,.010,5);k.box(black,2.18,1.80,s*1.10,.04,.30,.17,{b:.01})}
  k.box(glass,2.21,1.82,0,.016,.68,1.44,{rz:.385,b:0});k.box(black,2.44,.66,0,.10,.20,1.76,{b:.02});for(let i=0;i<4;i++)k.box(black,2.425,1.02+i*.07,0,.015,.026,.90,{b:0})
  k.in(-1.05,1.32,0,()=>k.turn(t,[[0,-1.62],[.40,-1.58],[.60,-1.48],[.62,-1.40],[.62,1.40],[.60,1.48],[.40,1.58],[0,1.62]],0,0,0,{n:28,s:[.98,1,1.32]}),{rz:PI/2});for(const x of [-2.1,-1.05,0])k.in(x,1.32,0,()=>k.turn(cab,[[.622,-.03],[.638,-.025],[.638,.025],[.622,.03]],0,0,0,{n:28,s:[.98,1,1.32]}),{rz:PI/2});k.box(frame,-1.05,1.965,0,2.2,.03,.34);k.turn(t,[[.22,0],[.22,.09],[.25,.10],[0,.13]],-.8,1.92,0,{n:18});for(let i=0;i<6;i++)k.rod(black,[-2.76,.70+i*.22,-.16],[-2.76,.70+i*.22,.16],.010,.010,5);for(const s of [-1,1])k.rod(black,[-2.76,.62,s*.16],[-2.70,1.98,s*.16],.012,.012,6)
  k.rod(zinc,[-2.72,.46,-.86],[-2.72,.46,.86],.035,.035,10);for(let i=0;i<9;i++)k.rod(zinc,[-2.72,.46,-.80+i*.20],[-2.80,.38,-.80+i*.20],.014,.022,6);reel(k,-2.45,.95,.98,0x2b2f33);k.turn(amber,[[.05,0],[.05,.09],[0,.12]],1.5,2.27,-.4,{n:10})}
}
export type Other='mower'|'roller'|'divots'|'mats'|'heap'|'sheet'|'rakes'
export function other(k:Craft,kind:Other,c:number){
 if(kind==='mower'){const m=painted(c,{wear:.6,rough:.35});for(const s of [-1,1]){wheel(k,-.5,s*.44,.26,.22,{m:zinc});wheel(k,.72,s*.42,.18,.15,{m:zinc})}k.box(black,.1,.34,0,1.5,.12,.5);k.skin(m,10,6,(u,v)=>{const a=(u-.5)*PI;return [.30+.68*v,.86-.10*v*v-.36*(1-abs(cos(a))**.4),.30*Math.sign(sin(a))*abs(sin(a))**.5]},{t:.02});k.box(seat,-.30,.72,0,.42,.10,.44,{b:.04});k.box(seat,-.50,.94,0,.09,.38,.42,{b:.04,rz:.14});k.in(.16,1.02,0,()=>k.bar(rubber,arc(0,0,.17,.17,0,2*PI,16).slice(0,-1),0,.026,0,true),{ry:PI/2});k.rod(black,[.28,.78,0],[.17,1.02,0],.018,.018,6);for(const s of [-1,1])guard(k,m,-.5,s*.44,.31,.26,PI*.05,PI*.95)
  k.box(m,.10,.18,0,.74,.12,1.10,{b:.05});k.box(M('canvas',0x2f3a30,{rough:1,wear:.6}),-1.06,.62,0,.62,.70,.84,{b:.09});k.ball(M('hedge',0x7c9a45),-1.0,.94,0,[.24,.10,.32],10)}
 else if(kind==='roller'){k.rod(iron(0x6a5f52,{wear:1}),[0,.38,-.5],[0,.38,.5],.38,.38,28);for(const s of [-1,1]){k.bar(iron(0x33383a,{wear:.9}),[[0,.38],[.55,.62],[1.25,.98]],s*.54,.05,.018);k.in(0,.38,s*.505,()=>k.bar(frame,arc(0,0,.30,.30,0,2*PI,20).slice(0,-1),0,.03,.02,true))}k.rod(plank(0x9b7d58),[1.25,.98,-.56],[1.25,.98,.56],.022,.022,8)}
 else if(kind==='divots'){// Seed and sand for the holes, two forks and a bucket: the turf gang is on its break.
  const m=painted(0x3f6a45,{wear:1});k.in(.40,.19,0,()=>k.turn(rubber,[[.09,-.045],[.18,-.04],[.19,0],[.18,.04],[.09,.045]],0,0,0,{n:18,rx:PI/2}));k.skin(m,20,3,(u,v)=>{const a=u*2*PI,q=.55+.45*v,e=.6;return [-.05+.42*q*Math.sign(cos(a))*abs(cos(a))**e,.34+.28*v,.30*q*Math.sign(sin(a))*abs(sin(a))**e]},{t:.008});k.box(m,-.05,.345,0,.44,.012,.30);k.ball(M('soil',0xb59a6e),-.03,.50,0,[.30,.18,.22],12);for(const s of [-1,1]){k.rod(frame,[.42,.19,s*.05],[-1.0,.62,s*.28],.017,.017,7);k.rod(frame,[-.20,.38,s*.22],[-.36,0,s*.24],.015,.015,6)}
  for(const [x,a] of [[1.10,.10],[1.32,-.06]])k.in(x,0,.1,()=>{k.rod(plank(0xb99a6c),[0,.28,0],[0,1.05,0],.016,.015,7);k.box(plank(0xb99a6c),0,1.07,0,.12,.035,.035);k.box(zinc,0,.28,0,.20,.025,.02);for(let i=0;i<4;i++)k.rod(zinc,[(i-1.5)*.06,.28,0],[(i-1.5)*.06,-.02,.01],.006,.003,5)},{rz:a});for(const [x,z,q] of [[-1.35,.1,0x2f3a40],[-1.72,-.12,0xc8c2ae]])k.turn(M('glaze',q,{rough:.6,wear:.6}),[[0,.01],[.12,.01],[.15,.28],[.16,.285],[.145,.28],[.125,.03]],x,0,z,{n:18})}
 else if(kind==='mats'){// Drag mats rolled up for the night with a strap, and the rake that nobody hangs up.
  for(const [x,y,r] of [[-.4,.20,.20],[.06,.18,.18],[-.18,.50,.17]])k.in(0,0,0,()=>{k.rod(rubber,[x,y,-.78],[x,y,.78],r,r,18);for(const s of [-1,1]){k.in(x,y,s*.45,()=>k.turn(M('canvas',0xc9812c,{rough:.9}),[[r+.004,-.03],[r+.008,0],[r+.004,.03]],0,0,0,{n:18,rx:PI/2}));k.in(x,y,s*.785,()=>k.bar(iron(0x4a4d4e),Array.from({length:26},(_,i)=>[(.03+(r-.04)*i/25)*cos(i*.75),(.03+(r-.04)*i/25)*sin(i*.75)] as P2),0,.012,.004))}})
  k.rod(plank(0xb99a6c),[.95,.03,.3],[-.75,.86,-.80],.016,.016,7);k.box(zinc,.98,.03,.3,.05,.04,.62)}
 else if(kind==='heap'){k.skin(M('soil',0xb79a6a),22,8,(u,v)=>{const a=u*2*PI,q=1+.12*sin(a*3+1)+.07*sin(a*7);return [1.05*v*q*cos(a),.62*(1-v)**1.15+.03*sin(a*5)*v*(1-v)*4,-.72*v*q*sin(a)]},{t:.001,back:false});k.in(.34,.40,.18,()=>{k.rod(plank(0xb99a6c),[0,-.10,0],[0,1.05,0],.017,.016,7);k.box(iron(0x5a5d60),0,-.18,0,.22,.26,.02);k.box(plank(0xb99a6c),0,1.07,0,.13,.035,.035)},{rz:-.30,rx:.12});k.box(plank(0x8a7a66),-1.18,.12,0,.05,.24,1.5);k.box(plank(0x8a7a66),0,.12,-.78,2.3,.24,.05)}
 else if(kind==='rakes'){// Four wide wooden rakes on a rail, teeth out, the way a garden keeps them.
  for(const x of [-1,1])k.box(plank(0x7d6246),x,.62,-.1,.07,1.24,.07);for(const y of [.42,1.12])k.box(plank(0x8a6c4c),0,y,-.1,2.2,.06,.05);for(let i=0;i<4;i++)k.in(-.72+i*.48,0,.03,()=>{k.rod(plank(0xb99a6c),[0,.05,.10],[0,1.92,-.10],.015,.014,7);k.box(plank(0xa98a5c),0,1.92,-.10,.40,.045,.035);for(let j=0;j<9;j++)k.rod(plank(0xa98a5c),[(j-4)*.045,1.92,-.10],[(j-4)*.045,1.92,.00],.006,.004,5)},{rz:.02*(i-1.5)})}
 else{// Something under a green sheet with a rope over it. Whoever knows what it is, is not here.
  const X=1.35,Z=.62;k.skin(M('canvas',c,{rough:.92,wear:.8}),24,14,(u,v)=>{const x=(u*2-1),z=(v*2-1),e=Math.max(abs(x),abs(z)),lump=.98+.20*Math.exp(-(((x-.3)/.35)**2))-.16*Math.exp(-(((x+.55)/.25)**2)),y=lump*(1-min(1,Math.max(0,(e-.62)/.38))**1.6),f=.03*sin(x*17+z*3)*(e>.6?1:.25);return [x*(X+(e>.95?.10:0)),Math.max(.012,y),z*(Z+(e>.95?.10:0))+f]},{t:.012,scale:[3,1.6]});for(const x of [-.65,.45]){const p=(t:number):P3=>[x+.03*sin(t*9),Math.max(.03,1.02*(1-min(1,Math.max(0,(abs(t)-.62)/.38))**1.6))+.012,t*Z*1.02];for(let i=0;i<10;i++)k.rod(M('reed',0xc8b88a),p(-1+i/5),p(-1+(i+1)/5),.010,.010,5)}}
}
// Which place shows what, and where: metres from the middle of the far side, away from the
// gate positive. No line means: nothing there, one looks at the boards.
type Stand=(k:Craft)=>void
type Row=[x:number,make:Stand,about?:boolean,hand?:[number,number,number]][]
const t=(kind:Tractor,c:number,rim:number,tow:Tow,worn?:number):Stand=>k=>tractor(k,kind,c,rim,tow,worn),w=(kind:Water,c=0x3a4f63):Stand=>k=>water(k,kind,c),o=(kind:Other,c=0x3f6a45):Stand=>k=>other(k,kind,c)
const parked:Record<number,Row>={
 0:[[-38.4,w('quad',0x2f6fa8)]],1:[[37.6,o('mower',0xb8382c)]],2:[[36.6,t('square',0x9b2f24,0xd8d2bf,'roller',1),true,[-3.6,.4,27]]],3:[[-37.2,t('grey',0x8d9290,0x8d9290,'none',1)]],4:[[37.8,w('bowser')]],
 // Paris keeps its tractor behind the hall: the far end is the first thing one sees there.
 7:[[37.0,w('lorry',0xc9a24a),true,[2.9,.3,28]]],8:[[37.4,t('compact',0xb8382c,0x33383b,'leveller',.4),true]],9:[[-36.8,t('modern',0x24508a,0xe6e2d6,'tines',.35)]],10:[[38.0,o('roller')],[-39.2,o('divots')]],12:[[-37.6,w('galvanised',0x7a1f2a)]],13:[[38.6,o('divots')]],
 14:[[-37.2,t('modern',0x3c7a3e,0xe2c23c,'none',.5),true]],15:[[36.8,t('grey',0xb06a3a,0x8a3a2c,'chain',.9)]],16:[[38.0,o('mower',0xd07a28)]],17:[[-38.2,o('sheet',0x3f5a48)]],19:[[-36.8,w('lorry',0xe4e2da)],[37.2,t('compact',0xd9782c,0x2c3033,'tines',.5),true]],20:[[38.2,t('compact',0x3d6e8a,0xe6e2d6,'leveller',.45)]],
 21:[[-37.0,t('square',0xd0a030,0x33383b,'tines',.8),false,[-3.8,.5,28]]],22:[[37.6,w('galvanised',0xb0382c)]],23:[[38.4,o('mats')]],24:[[36.8,t('modern',0xb8322a,0xd8d6cc,'tines',.25)]],25:[[38.4,o('rakes')]],26:[[37.0,w('bowser')],[-39.0,o('sheet',0x7d7a5c)]],27:[[-37.2,t('narrow',0xcf9a3a,0x9b2f24,'tines',.9)]],
 28:[[38.0,w('quad',0xe6e2d6),true]],29:[[37.2,t('grey',0x3a5f8a,0xb8382c,'roller',1)]],30:[[-38.4,o('heap')]],31:[[37.4,t('narrow',0x3f6a45,0xd8d2bf,'leveller',.7),true]]
}
export function machines(sc:T.Object3D,c:Course,low:boolean){
 const lot=ringLot(sc),site=c.circuit?.site;if(!lot||site===undefined)return
 const row=parked[site];if(!row)return
 const k=new Craft(low,site+77,low?.3:.55),dir=entryOf(c)>0?1:-1;void identity
 for(const [x,make,about,hand] of row){k.in(dir*x,0,-61.75,()=>make(k),{ry:(about?PI:0)+.03*sin(site*3+x)});if(hand)attend(sc,new T.Vector3(dir*(x+hand[0]),0,-61.55),hand[1],{who:hand[2],phase:x+round(site),stand:true})}
 lot.craft.take(k,new T.Matrix4())
}
// All of them side by side, for a look at the family.
export async function demo(root:T.Group,{site,low}:{site:number,low:boolean},from=0,n=6,step=5){
 await loadCraft();const all=[t('grey',0x8d9290,0x8d9290,'chain',1),t('square',0xd0a030,0x33383b,'tines',.8),t('modern',0x24508a,0xe6e2d6,'tines',.35),t('compact',0xd9782c,0x2c3033,'leveller',.5),t('narrow',0xcf9a3a,0x9b2f24,'roller',.9),w('bowser'),w('galvanised',0xb0382c),w('quad',0x2f6fa8),w('lorry',0xc9a24a),o('mower',0xb8382c),o('roller'),o('divots'),o('mats'),o('heap'),o('rakes'),o('sheet',0x3f5a48)]
 all.slice(from,from+n).forEach((make,i)=>{const k=new Craft(low,site+i,.55);k.in((i%3-1)*step,0,Math.floor(i/3)*4.2,()=>make(k),{ry:-.5});const m=k.build(craftMaterial(site,low,true));m.name='Machine';root.add(m);console.warn('machine',from+i,k.tris)})
}
