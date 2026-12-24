// What the horses came in. A yard behind a show is never six of the same: a coach that
// cost as much as a house stands beside a wooden box from 1964 that a family still keeps
// going, a van for two, a pickup with a trailer. Each is drawn along x with its nose at
// +x and its ramp at -x, five metres either way. One craft mesh for all of a place.
import * as T from 'three'
import {arc,Craft,craftMaterial,iron,lamp,M,painted,type Mat,type P2} from './fences-craft'
import {wheel} from './machines'
const {PI,sin,cos,round,hypot,atan2}=Math
export type Make='coach'|'wooden'|'van'|'continental'|'trailer'|'gooseneck'
export type Parked={make:Make,x:number,y?:number,z:number,yaw:number,paint:number,band:number,open?:boolean,load?:number}
const black=iron(0x1f2225,{wear:.5}),glass=M('glaze',0x2a393f,{rough:.05,wear:.10}),alu=M('zinc',0xc3c9ca,{rough:.38,metal:.6,wear:.35}),steel=iron(0x3a3f42,{wear:.7}),hay=M('reed',0xb5a052,{wear:.1}),straw=M('reed',0xcdb263,{wear:.1}),mat=M('rust',0x232221,{rough:.95,wear:.5}),oak=(c=0x9a7446)=>M('oak',c,{rough:.7,wear:.6}),orange=lamp(0xffa030,.35),white=lamp(0xfff3d6,.18),red=painted(0xa01f1c,{rough:.2,wear:.05})
const hub=(c:number)=>({m:painted(c,{rough:.4,wear:.6}),dish:.34})
// Two planks of coco matting, hay in a net, a bucket, a barrow: what stands about a ramp.
const net=(k:Craft,x:number,y:number,z:number,s=1)=>{k.ball(hay,x,y,z,[.24*s,.34*s,.20*s],12);for(let i=0;i<6;i++)k.in(x,y,z,()=>k.bar(M('canvas',0x2f5f8a,{wear:.2}),arc(0,0,.25*s,.35*s,-PI/2,PI/2,9),0,.010,0),{ry:i*PI/3});k.rod(M('canvas',0x2f5f8a),[x,y+.33*s,z],[x,y+.62*s,z],.008,.008,4)}
const bucket=(k:Craft,x:number,z:number,c:number)=>{const m=M('glaze',c,{rough:.5,wear:.3});k.turn(m,[[.125,0],[.13,.01],[.165,.29],[.175,.295],[.175,.31],[.155,.31],[.13,.04],[0,.04]],x,0,z,{n:16});k.in(x,.30,z,()=>k.bar(iron(0xa9afb1),arc(0,0,.165,.10,0,PI,9),0,.007,0),{ry:x*3,rx:-.9})}
const ramp=(k:Craft,x:number,y:number,w:number,L:number,coat:Mat)=>{
 // Let down on its springs: rubber with slats across, sand and straw in the corners.
 const a=Math.asin(y/L);k.in(x,y,0,()=>{k.box(coat,-L/2,-.03,0,L,.07,w,{b:.01});k.box(mat,-L/2,.012,0,L-.08,.02,w-.14,{b:0});const n=round(L/.24);for(let i=1;i<n;i++)k.box(oak(0x6f5a40),-L*i/n,.036,0,.035,.034,w-.18,{b:.004});for(let i=0;i<14;i++)k.box(straw,-L*(.05+.9*((i*.618)%1)),.055,(((i*.755)%1)-.5)*(w-.3),.16,.006,.012,{ry:i*1.7,b:0})},{rz:a})
 for(const s of [-1,1])k.rod(black,[x-.02,y+1.25,s*(w/2-.03)],[x-L*.62*cos(a),y-L*.62*sin(a)+.05,s*(w/2-.03)],.018,.014,6)
}
// What is seen past the open ramp: partitions, a lamp, and hay at the head end.
const inside=(k:Craft,x:number,y:number,w:number,h:number,deep=2.4)=>{k.box(M('oak',0x3a2c20,{wear:.4}),x+deep,y+h/2,0,.04,h,w,{b:0});k.box(mat,x+deep/2,y+.02,0,deep,.04,w,{b:0});for(let i=0;i<9;i++)k.box(straw,x+.1+deep*.8*((i*.618)%1),y+.05,(((i*.755)%1)-.5)*w*.9,.22,.02,.05,{ry:i,b:0});for(const z of [-w*.17,w*.17]){k.box(M('wood',0x8a8f92,{wear:.4}),x+deep*.55,y+.95,z,deep*.8,.95,.05,{b:.01});k.rod(alu,[x+.18,y+1.48,z],[x+deep*.95,y+1.48,z],.022,.022,7);k.rod(alu,[x+.18,y+.05,z],[x+.18,y+h-.1,z],.022,.022,7)}net(k,x+deep*.7,y+h*.62,w*.33,.9);k.box(lamp(0xffd9a0,.9),x+deep*.5,y+h-.05,0,.34,.03,.12,{b:0})}
// A shell of sheet with an opening at the back.
const shell=(k:Craft,m:Mat,x0:number,x1:number,y0:number,y1:number,w:number,open:boolean,r=.07)=>{const t=.05,X=(x0+x1)/2,L=x1-x0;for(const s of [-1,1])k.box(m,X,(y0+y1)/2,s*(w-t)/2,L,y1-y0,t,{b:.012});k.box(m,X,y1-t/2,0,L,t*1.6,w-.02,{b:.02});k.box(m,x1-t/2,(y0+y1)/2,0,t,y1-y0,w-.02,{b:.01});if(!open){k.box(m,x0+t/2,(y0+y1)/2,0,t,y1-y0,w-.04,{b:.01});k.box(black,x0-.004,(y0+y1)/2,0,.012,y1-y0-.16,.02,{b:0})}else for(const s of [-1,1])k.box(m,x0+.03,(y0+y1)/2,s*(w/2-.07),.06,y1-y0,.13,{b:.01});for(const s of [-1,1])k.rod(alu,[x0,y1-.03,s*(w/2-.02)],[x1,y1-.03,s*(w/2-.02)],r*.5,r*.5,6)}
const pane=(k:Craft,x:number,y:number,s:number,z:number,w:number,h:number,trim:Mat=black)=>{k.box(trim,x,y,s*(z+.004),w+.07,h+.07,.018,{b:.004});k.box(glass,x,y,s*(z+.014),w,h,.012,{b:0});k.box(trim,x+w*.1,y,s*(z+.021),.018,h,.006,{b:0})}
const mirror=(k:Craft,x:number,y:number,s:number,z:number)=>{for(const v of [-.16,.20])k.rod(black,[x,y+v,s*z],[x+.10,y+v,s*(z+.24)],.012,.012,5);k.box(black,x+.11,y,s*(z+.27),.06,.46,.20,{b:.02});k.box(glass,x+.078,y,s*(z+.27),.006,.40,.16,{b:0})}
const tails=(k:Craft,x:number,y:number,w:number)=>{for(const s of [-1,1]){k.box(black,x-.01,y,s*(w/2-.22),.04,.15,.40,{b:.01});k.box(red,x-.034,y,s*(w/2-.14),.012,.10,.20,{b:0});k.box(orange,x-.034,y,s*(w/2-.33),.012,.10,.13,{b:0})}k.box(M('glaze',0xe9e6d6,{rough:.4,wear:.2}),x-.02,y-.02,0,.012,.11,.50,{b:0})}
const awning=(k:Craft,x0:number,x1:number,y:number,z:number,c:number)=>{k.skin(M('canvas',c,{rough:.9,wear:.35}),12,6,(u,v)=>[x0+(x1-x0)*u,y-.52*v-.06*sin(PI*v)*(1+.5*sin(u*PI*4)),z+2.3*v],{t:.012,scale:[x1-x0,2.3]});k.rod(alu,[x0,y+.02,z+.03],[x1,y+.02,z+.03],.05,.05,8);for(const x of [x0+.05,x1-.05]){k.rod(alu,[x,0,z+2.26],[x,y-.54,z+2.28],.02,.02,6);k.rod(alu,[x,y-.15,z+.02],[x,y-.52,z+2.28],.014,.014,5)}}
const chairs=(k:Craft,x:number,z:number,c:number)=>{for(const [u,v,a] of [[0,0,.4],[.95,.25,-.5]] as const)k.in(x+u,0,z+v,()=>{for(const s of [-1,1]){k.beam(alu,[-.24,0],[.20,.46],s*.26,.022,.022);k.beam(alu,[.24,0],[-.20,.46],s*.26,.022,.022);k.beam(alu,[-.20,.44],[-.30,.92],s*.26,.022,.022)}k.skin(M('canvas',c,{wear:.4}),3,6,(p,q)=>[.22-.42*Math.min(1,q*1.9)-.10*Math.max(0,q-.53)*2,.45-.05*sin(PI*Math.min(1,q*1.9))+.44*Math.max(0,q-.53)*2,(p-.5)*.50],{t:.01})},{ry:a})}
const cab=(k:Craft,m:Mat,x:number,L:number,y0:number,y1:number,w:number,rake:number,bonnet=0)=>{
 // A cab in three pieces: the doors with their line, the front with its grille, the roof.
 const f=x+L,side:P2[]=bonnet?[[x,y0],[f,y0],[f,y0+.62],[f-.10,y0+.74],[f-bonnet,y0+.92],[f-bonnet-rake,y1-.06],[f-bonnet-rake-.12,y1],[x,y1]]:[[x,y0],[f-.04,y0],[f,y0+.2],[f-.02,y0+.85],[f-rake,y1-.08],[f-rake-.12,y1],[x,y1]]
 k.cut(m,side,0,w-.02,{b:.05})
 const wy=bonnet?y0+.95:y0+.92,top=y1-.14,fx=(y:number)=>bonnet?f-bonnet-rake*(y-y0-.92)/(y1-.06-y0-.92):f-.02-(rake-.02)*(y-y0-.85)/(y1-.08-y0-.85),lean=atan2(fx(wy)-fx(top),top-wy)
 k.box(glass,(fx(wy)+fx(top))/2+.012,(wy+top)/2,0,.014,hypot(top-wy,fx(wy)-fx(top)),w-.22,{rz:lean,b:0});for(const z of [-.32,.30])k.rod(black,[fx(wy)+.03,wy+.02,z],[fx(wy+.34)+.03,wy+.34,z+.26],.008,.006,4)
 for(const s of [-1,1]){const z=s*(w/2-.006),a=x+.16,b=fx(wy)-.12,c=fx(top)-.10;k.in(0,0,z,()=>k.cut(glass,[[a,wy],[b,wy],[c,top],[a,top]],0,.02,{b:0}));for(const X of [x+.06,fx(wy)-.04])k.box(black,X,(y0+top)/2+.1,z,.010,top-y0-.2,.012,{b:0});k.box(black,x+.2,wy-.12,s*(w/2+.01),.14,.03,.02,{b:.004});mirror(k,fx(wy)-.05,wy+.28,s,w/2);k.box(white,f-.02,y0+(bonnet?.42:.24),s*(w/2-.24),.05,bonnet?.17:.20,.30,{b:.02});k.box(orange,f-.05,y0+(bonnet?.42:.24),s*(w/2-.05),.08,.12,.07,{b:.01})}
 k.box(black,f+.004,y0+(bonnet?.40:.50),0,.02,bonnet?.22:.34,w*.52,{b:.008});for(let i=0;i<3;i++)k.box(alu,f+.018,y0+(bonnet?.33:.38)+i*(bonnet?.07:.12),0,.010,.016,w*.48,{b:0});k.box(steel,f+.03,y0-.02,0,.14,.24,w,{b:.04});k.box(M('glaze',0xe9e6d6,{rough:.4,wear:.2}),f+.108,y0-.02,0,.010,.11,.50,{b:0})
}
const makes:Record<Make,(k:Craft,o:Parked)=>void>={
 // Six horses, a kitchen and a bed: smooth sides, a skirt, a sweep of one other colour.
 coach(k,o){const m=painted(o.paint,{rough:.16,wear:.12}),b=painted(o.band,{rough:.2,wear:.1}),w=2.52,open=!!o.open
  shell(k,m,-5.5,2.9,.95,3.85,w,open);k.cut(m,[[2.85,2.72],[4.35,2.72],[4.72,2.98],[4.60,3.34],[3.8,3.80],[2.85,3.85]],0,w-.02,{b:.06});cab(k,m,2.95,1.98,.55,2.68,w-.08,.34)
  k.box(glass,4.52,3.20,0,.02,.34,1.7,{rz:.60,b:0});for(const s of [-1,1]){k.in(0,0,s*(w/2+.002),()=>{const p:P2[]=[];for(let i=0;i<=10;i++){const t=i/10;p.push([-5.45+8.3*t,1.15+.95*t*t])}const q=[...p].reverse().map(([x,y],i)=>[x,y+.34-.20*(1-i/10)] as P2);k.cut(b,s>0?[...p,...q]:[...p,...q],0,.006,{b:0})});for(let i=0;i<3;i++)pane(k,-4.6+i*1.5,3.05,s,w/2,.86,.44);k.box(steel,-.6,.70,s*(w/2-.06),5.2,.46,.05,{b:.01});for(let i=0;i<4;i++)k.box(black,-2.6+i*1.3,.70,s*(w/2-.03),.012,.44,.014,{b:0});wheel(k,3.75,s*1.08,.49,.28,hub(0xc8cccd));wheel(k,-3.0,s*1.02,.49,.44,hub(0xc8cccd));for(let i=0;i<6;i++)k.box(orange,-5.2+i*1.55,1.02,s*(w/2+.006),.10,.04,.012,{b:0})}
  k.box(steel,-.2,.86,0,10,.20,1.9,{b:0});pane(k,1.75,3.0,1,w/2,.7,.5);k.box(black,1.75,1.95,w/2+.004,.80,1.95,.012,{b:0});k.box(m,1.75,1.95,w/2+.010,.76,1.91,.012,{b:0});for(let i=0;i<3;i++)k.box(alu,1.75,.28+i*.24,w/2+.42-i*.18,.76,.03,.24,{b:.004});awning(k,-2.6,1.1,3.60,w/2,o.band);chairs(k,-1.2,2.6,0x2f4a5a)
  k.turn(painted(0xf3f2ec,{rough:.3}),[[.0,.26],[.24,.22],[.34,.08],[.34,0]],.4,3.88,-.3,{n:18});k.box(painted(0xe9e8e2),-2.2,3.94,0,.9,.16,.7,{b:.05});tails(k,-5.5,1.08,w);if(open){inside(k,-5.45,.98,w-.2,2.7);ramp(k,-5.5,.98,2.2,2.75,m);net(k,-3.9,1.9,w/2+.18);bucket(k,-4.5,1.75,0x2f6fa8)}},
 // Ash frame and tongue boards on a lorry of 1964, varnish gone at the edges, a ramp at the side.
 wooden(k,o){const m=painted(o.paint,{rough:.42,wear:.95}),b=painted(o.band,{rough:.5,wear:.9}),v=oak(0xa4753f),w=2.24,n=9,x0=-4.3,x1=1.75,y0=.98,y1=3.02
  k.box(steel,-.6,.82,0,7.6,.18,.9,{b:0})
  for(const s of [-1,1]){for(let i=0;i<n;i++)k.box(i<4?m:b,(x0+x1)/2,y0+(i+.5)*(y1-y0)/n,s*w/2,x1-x0,(y1-y0)/n-.012,.03,{b:.006});for(let i=0;i<=5;i++)k.box(v,x0+(i/5)*(x1-x0),(y0+y1)/2,s*(w/2+.024),.075,y1-y0+.05,.04,{b:.008});for(const y of [y0,y0+(y1-y0)*4/n,y1])k.box(v,(x0+x1)/2,y,s*(w/2+.03),x1-x0+.06,.075,.04,{b:.008});for(let i=0;i<2;i++)pane(k,x0+.75+i*3.6,2.55,s,w/2+.02,.55,.34,v)
   wheel(k,-2.7,s*.92,.42,.34,hub(0x8f2f28));wheel(k,2.75,s*.94,.42,.22,hub(0x8f2f28));k.skin(m,9,1,(u,q)=>{const a=PI*(.02+.96*u);return [2.75+.56*cos(a),.46+.54*sin(a),s*(.80+.30*q)]},{t:.02})}
  k.skin(M('canvas',0xb9b09a,{rough:.9,wear:.6}),3,8,(u,q)=>{const a=PI*(q-.5);return [x1-(x1-x0)*u,y1+.24*cos(a),(w/2+.05)*sin(a)]},{t:.03,scale:[6,2.6]});k.cut(v,[[x1,2.36],[x1+1.0,2.36],[x1+1.22,2.56],[x1+1.12,2.95],[x1+.7,3.16],[x1,3.22]],0,w-.06,{b:.05})
  k.box(b,x1+.95,2.72,0,.52,.24,w-.02,{b:.05});cab(k,m,1.72,1.60,.72,2.32,1.96,.10,.52);k.turn(alu,[[0,.03],[.12,.02],[.14,0]],3.36,1.28,0,{n:16,rz:-PI/2})
  for(const s of [-1,1])k.turn(m,[[0,-.16],[.10,-.10],[.14,.02],[.125,.03]],3.24,1.18,s*.80,{n:14,rz:-PI/2});k.box(M('oak',0x33261a),x0-.0,2.0,0,.05,y1-y0,w-.05,{b:0});for(let i=0;i<9;i++)k.box(i<4?m:b,x0-.03,y0+(i+.5)*(y1-y0)/n,0,.03,(y1-y0)/n-.012,w-.08,{b:.006});for(const s of [-1,0,1])k.box(v,x0-.055,(y0+y1)/2,s*(w/2-.05),.04,y1-y0,.08,{b:.008});tails(k,x0-.02,.86,w)
  // The side ramp is down, the groom's bed roll and a wicker trunk are out.
  if(o.open){k.box(M('oak',0x1d1712),-1.1,2.0,w/2+.034,1.5,1.9,.012,{b:0});k.in(-1.1,0,w/2,()=>k.in(0,0,0,()=>ramp(k,0,.98,1.5,2.3,m),{ry:PI/2}));bucket(k,.1,1.9,0x9aa1a3);net(k,.55,1.9,w/2+.22)}k.box(M('wicker',0x9a7548,{wear:.4}),.95,.24,1.75,.80,.48,.46,{b:.02});for(const x of [.72,1.18])k.box(M('canvas',0x5a3a22),x,.24,1.985,.04,.49,.012,{b:0})
  k.skin(M('canvas',o.band,{rough:.95,wear:.3}),6,5,(u,q)=>{const a=(q-.5)*2.5;return [.58+.74*u,.52+.09*cos(a),1.75+.20*sin(a)]},{t:.03})},
 // A panel van with a body for two, the kind a rider of nineteen can drive on a car licence.
 van(k,o){const m=painted(o.paint,{rough:.2,wear:.25}),b=painted(o.band,{wear:.2}),w=2.10,open=!!o.open
  cab(k,m,.95,2.05,.42,2.12,1.94,.46,.62);shell(k,m,-3.05,1.0,.62,2.72,w,open);k.cut(m,[[.98,2.08],[1.9,2.08],[1.60,2.55],[1.1,2.71],[.98,2.72]],0,w-.06,{b:.05});k.box(steel,-1,.56,0,4.6,.14,1.6,{b:0})
  for(const s of [-1,1]){wheel(k,2.15,s*.88,.34,.22,hub(0xb9bec0));wheel(k,-1.75,s*.90,.34,.22,hub(0xb9bec0));pane(k,-.2,2.18,s,w/2,.7,.34);k.box(b,-1.0,1.10,s*(w/2+.004),3.9,.16,.010,{b:0});k.box(b,-1.0,1.33,s*(w/2+.004),3.9,.04,.010,{b:0});k.skin(black,8,1,(u,v)=>{const a=PI*u;return [-1.75+.42*cos(a),.36+.40*sin(a),s*(.98+.09*v)]},{t:.02})}
  tails(k,-3.05,.72,w);if(open){inside(k,-3.0,.66,w-.2,2.0,1.9);ramp(k,-3.05,.66,1.8,2.0,m);bucket(k,-2.5,1.5,0x3d8a55);net(k,-1.2,1.75,w/2+.2,.9)}},
 // Three axles, a body like a removal van, hired out by the week to whoever goes furthest.
 continental(k,o){const m=painted(o.paint,{rough:.25,wear:.35}),b=painted(o.band,{rough:.3,wear:.3}),w=2.54,open=!!o.open
  shell(k,alu,-5.6,2.55,1.05,3.95,w,open);cab(k,m,2.8,2.15,.62,2.95,w-.06,.18);k.cut(m,[[2.85,2.98],[4.45,2.98],[3.6,3.72],[2.85,3.80]],0,w-.5,{b:.05});k.box(steel,-.4,.92,0,10,.22,1.0,{b:0})
  for(const s of [-1,1]){for(let i=0;i<13;i++)k.box(alu,-5.3+i*.63,2.5,s*(w/2+.008),.05,2.75,.016,{b:0});k.box(b,-1.5,1.55,s*(w/2+.012),8.1,.62,.014,{b:0});for(let i=0;i<4;i++){pane(k,-4.7+i*1.75,3.35,s,w/2+.006,.62,.30,alu)}for(const x of [-3.9,-2.6])wheel(k,x,s*1.02,.51,.46,hub(0x7d8486));wheel(k,3.85,s*1.08,.51,.30,hub(0x7d8486));for(const x of [-.9,1.2])k.box(steel,x,.66,s*(w/2-.10),1.3,.50,.16,{b:.02});k.rod(alu,[2.62,.9,s*1.0],[2.62,3.5,s*1.0],.06,.06,10)}
  tails(k,-5.6,.86,w);k.box(painted(0xefeee8),-1.8,4.08,0,1.6,.24,1.3,{b:.06});if(open){inside(k,-5.55,1.08,w-.2,2.7);ramp(k,-5.6,1.08,2.3,3.0,alu);bucket(k,-4.8,1.8,0x2b2f33);bucket(k,-4.35,1.95,0xb93a35)}},
 // A family's own car and a trailer for two, its top of canvas on hoops.
 trailer(k,o){const m=painted(o.paint,{rough:.22,wear:.3}),b=painted(o.band,{rough:.4,wear:.5}),w=1.86,open=!!o.open
  k.in(.35,0,0,()=>{pickup(k,m)});const x0=-5.0,x1=-1.95
  for(const s of [-1,1]){k.box(b,(x0+x1)/2,1.02,s*w/2,x1-x0,1.12,.035,{b:.008});for(let i=0;i<5;i++)k.box(alu,x0+.05+i*.74,1.02,s*(w/2+.02),.045,1.12,.022,{b:.004});k.box(alu,(x0+x1)/2,1.60,s*(w/2+.01),x1-x0,.06,.05,{b:.008});for(const x of [-3.85,-3.15])wheel(k,x,s*(w/2+.12),.30,.18,hub(0xc8cccd));k.skin(black,10,1,(u,v)=>{const a=PI*u;return [-3.5+.74*cos(a),.36+.36*sin(a),s*(w/2+.02+.22*v)]},{t:.018})}
  k.box(steel,(x0+x1)/2,.42,0,x1-x0,.10,w-.1,{b:0});k.skin(b,5,10,(u,v)=>{const a=PI*(u-.5);return [x1+.44*cos(a)*(1-.35*Math.max(0,v-.5)),.46+1.12*v+.0,(w/2)*sin(a)]},{t:.03})
  k.skin(M('canvas',0x39443c,{rough:.92,wear:.5}),6,12,(u,v)=>{const a=PI*(v-.5);return [x1+.32-(x1+.32-x0)*u,1.58+.78*Math.abs(cos(a))**.55*(1-.32*Math.max(0,.12-u)*8)+.014*sin(u*PI*8),(w/2+.02)*Math.sign(sin(a))*Math.abs(sin(a))**.55]},{t:.02,scale:[3.2,3.4]})
  for(const s of [-1,1])k.rod(steel,[x1+.3,.44,s*.55],[-.92-.35,.46,0],.035,.035,7);k.rod(steel,[-1.55,0,0],[-1.55,.6,0],.03,.03,7);tails(k,x0,.55,w)
  if(open){inside(k,x0+.02,.48,w-.15,1.75,2.4);ramp(k,x0,.48,1.7,1.55,b);bucket(k,-4.4,1.7,0xb93a35)}},
 // Half a dozen horses at a slant in a tin of ribbed aluminium, hooked over the back axle.
 gooseneck(k,o){const m=painted(o.paint,{rough:.22,wear:.45}),b=painted(o.band,{wear:.4}),w=2.34,open=!!o.open,x0=-5.6,x1=.35
  k.in(1.15,0,0,()=>{pickup(k,m,true)});shell(k,alu,x0,x1,.55,2.72,w,open);k.cut(alu,[[x1-.02,1.62],[x1+1.25,1.62],[x1+1.75,1.95],[x1+1.45,2.55],[x1+1.0,2.70],[x1-.02,2.72]],0,w-.06,{b:.05});k.rod(steel,[x1+1.15,1.05,0],[x1+1.15,1.64,0],.06,.06,9)
  for(const s of [-1,1]){for(let i=0;i<5;i++)k.box(alu,(x0+x1)/2,.70+i*.16,s*(w/2+.008),x1-x0-.1,.022,.018,{b:0});for(let i=0;i<5;i++){k.box(black,x0+.75+i*1.05,2.05,s*(w/2+.002),.72,.42,.012,{b:0});for(let j=0;j<4;j++)k.box(alu,x0+.75+i*1.05,1.90+j*.10,s*(w/2+.012),.74,.02,.016,{b:0})}k.box(b,(x0+x1)/2,1.60,s*(w/2+.006),x1-x0,.09,.010,{b:0});for(const x of [-2.9,-2.1])wheel(k,x,s*(w/2+.10),.36,.22,hub(0xd3d7d8));k.box(alu,-2.5,.80,s*(w/2+.12),1.7,.05,.30,{b:.01})}
  k.box(steel,(x0+x1)/2,.48,0,x1-x0,.10,w-.1,{b:0});tails(k,x0,.62,w);if(open){inside(k,x0+.03,.58,w-.2,2.05,2.6);k.in(x0,1.62,-w/2,()=>k.box(alu,-.55,0,0,1.12,2.05,.05,{b:.01}),{ry:-.5});bucket(k,-4.9,1.75,0x9aa1a3)}for(let i=0;i<3;i++)k.box(hay,-4.6+i*1.0,2.94,.2*(i%2),.94,.40,.46,{ry:.06*i,b:.03})}
}
// The car in front: a double cab with a bed, dust up to its door handles.
function pickup(k:Craft,m:Mat,big=false){
 const w=big?2.0:1.84,h=big?.12:0,R=big?.42:.37;k.box(steel,1.7,.50+h,0,4.6,.16,1.2,{b:0});cab(k,m,.65,3.10,.50+h,1.86+h,w,.42,1.12)
 for(const s of [-1,1]){k.box(m,-.35,.84+h,s*(w/2-.04),2.1,.56,.07,{b:.02});wheel(k,3.0,s*(w/2-.10),R,.25,hub(0x9ba1a3));wheel(k,-.32,s*(w/2-.10),R,.25,hub(0x9ba1a3));for(const x of [3.0,-.32])k.skin(black,9,1,(u,v)=>{const a=PI*(.04+.92*u);return [x+(R+.09)*cos(a),R+(R+.08)*sin(a),s*(w/2-.10+.15*v)]},{t:.016});pane(k,1.05,1.58+h,s,w/2-.01,.46,.30)}
 k.box(m,-1.38,.84+h,0,.07,.56,w,{b:.02});k.box(mat,-.35,.72+h,0,2.0,.03,w-.2,{b:0});tails(k,-1.42,.78+h,w);if(!big){k.box(hay,-.5,.98,.3,.9,.42,.46,{ry:.1,b:.03});k.ball(M('canvas',0x5a4632),-.4,.92,-.4,[.4,.2,.26],10)}
}
// Which of them come to a place, in what colours: [make, paint, band]. Nobody orders these.
type Row=[Make,number,number]
const yards:Record<number,Row[]>={
 1:[['coach',0x23262a,0xb59a5b],['continental',0xe4e2da,0x17503f],['van',0x9ba3a8,0x23384f]],2:[['gooseneck',0x7a2a22,0x1f3a5a],['gooseneck',0x2c3a30,0x8f2f28],['trailer',0xd9d2bf,0x7b5b3a]],3:[['wooden',0x21513c,0xe9dcb8],['van',0xe6e3da,0x1b5a3f],['trailer',0x51606a,0x21513c]],
 10:[['wooden',0x24456b,0xefe6cf],['coach',0xe9e6db,0x6d1f22],['trailer',0x3c4a3f,0x9a8b62]],17:[['continental',0x1f4e9c,0xef7d22],['trailer',0xb9bdb9,0x2b2f33],['van',0xd97a2a,0xf3f0e6]],26:[['trailer',0xe8e4d6,0x6a7f5a],['gooseneck',0xc9bfa4,0x2f5a46],['wooden',0x7b8a72,0xe6d9b4]]}
const spare:Row[][]=[[['van',0x55636b,0xd8c48a],['continental',0x6d1f22,0xe6ddc8]],[['trailer',0x8a8f8a,0x5a2630],['coach',0xd5d2c6,0x4a5a48]],[['wooden',0x6d2a24,0xe5d6ae],['van',0xe6e4dc,0x7a1838]],[['coach',0x33483c,0xd1b67a],['trailer',0x20364f,0xd9d5c6]],[['continental',0xd8c9a6,0x34566a],['van',0x2c4d42,0xe8e0c6]]]
export const came=(site:number)=>yards[site]??spare[(site*7+3)%5]
export function lorries(root:T.Object3D,site:number,low:boolean,parked:readonly Parked[],sand=true){
 if(!parked.length)return
 const k=new Craft(low,site*19+5,low?.35:sand?.55:.4);for(const p of parked)k.in(p.x,p.y??0,p.z,()=>makes[p.make](k,p),{ry:p.yaw})
 const m=k.build(craftMaterial(site,low,sand),false);m.name='Lorries';root.add(m);return m
}
export const lorryDemo=(root:T.Object3D,site=1,low=false)=>lorries(root,site,low,(['coach','wooden','van','continental','trailer','gooseneck'] as Make[]).map((make,i)=>({make,x:(i%3-1)*8,z:-Math.floor(i/3)*13,yaw:-PI/2-.35,paint:[0x23262a,0x21513c,0xe6e3da,0x1f4e9c,0x51606a,0x7a2a22][i],band:[0xb59a5b,0xe9dcb8,0x1b5a3f,0xef7d22,0x21513c,0x1f3a5a][i],open:i!==2})))
