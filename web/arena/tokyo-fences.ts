// The fences of Baji Koen in August 2021, drawn after the photographs of the course walks. Built like
// all fences of a big show: boards of plywood on feet, printed or painted, white uprights, and next to
// nothing that is as heavy as it looks. The ones with figures and works of art are left out.
import * as T from 'three'
import {iron,M,painted,type Craft,type Mat,type P2} from './fences-craft'
import {pic} from './fences-paint'
import {archway,cos,max,min,PI,sin,steel,type Job} from './fences-parts'
import type {Under} from './fence-kinds'
import type {JumpSet,Side} from './real/sets'
import {archAt,city,towers} from './tokyo-fences-paint'
import type {Layout} from '../poles'
const white=painted(0xf4f3ee,{wear:.45}),back=painted(0xe4e1d8,{wear:.6}),ply=M('wood',0xb79c74,{rough:.85,wear:.4}),rubber=M('rust',0x1b1a19,{rough:.95,wear:.2})
// A printed sheet cut to an outline, with the board behind it. `W` and `H` are what the picture covers,
// its lower left corner at x0, y0.
function sheet(k:Craft,name:string,o:readonly P2[],x0:number,y0:number,W:number,H:number,z:number,body:Mat=back,holes:readonly (readonly P2[])[]=[],t=.022){
 k.cut(body,o,z-t/2-.0012,t,{b:.002,holes});const [a,b,c,d]=pic(25,name),v=(p:readonly P2[])=>p.map(q=>new T.Vector2(...q)),all=[...o,...holes.flat()]
 const idx=T.ShapeUtils.triangulateShape(v(o),holes.map(v)).flatMap(([i,j,l])=>{const [p,q,r]=[all[i],all[j],all[l]];return (q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0])>0?[i,j,l]:[i,l,j]})
 k.raw({...M('paint',0xffffff,{rough:.46,wear:.35}),art:[a,b,c,d]},all.flatMap(([x,y])=>[x,y,z]),all.flatMap(()=>[0,0,1]),idx,all.flatMap(([x,y])=>[a+(c-a)*min(1,max(0,(x-x0)/W)),b+(d-b)*min(1,max(0,(y-y0)/H))]))
}
// The foot of a board: a runner across, sawn off at a slant.
const foot=(k:Craft,m:Mat,x:number,r=.30,h=.075,w=.07,z=0)=>k.in(x,0,z,()=>{k.cut(m,[[-r,.012],[r,.012],[r,h*.5],[r-.07,h],[.07-r,h],[-r,h*.5]],0,w,{b:.005});for(const e of [-1,1])k.box(rubber,e*(r-.05),.007,0,.07,.014,w*.96,{b:0})},{ry:PI/2})
const brace=(k:Craft,x:number,y:number,z=-.03)=>{k.in(x,0,0,()=>k.beam(ply,[.30,.05],[-z,y],0,.045,.030),{ry:PI/2})}
const box=(x0:number,x1:number,y0:number,y1:number):P2[]=>[[x0,y0],[x1,y0],[x1,y1],[x0,y1]]
// ---- wings ----
const skyline=(j:Side)=>{
 const {k,H,left}=j,x0=.225,s=(H-.02)/1.62*(left?.93:1),list=towers.map(([w,h],i):P2=>[w,i?h*(left&&i===1?1.25:1):h*s]),o:P2[]=[[x0,.03]];let x=x0
 for(const [w] of list)x+=w;o.push([x,.03]);for(const [w,h] of [...list].reverse()){o.push([x,h],[x-w,h]);x-=w}
 sheet(k,'tower',o,x0,0,.86,1.72*s,.004,painted(0x15191e));for(const q of [.30,.86])foot(k,painted(0xe9e7e1),q);brace(k,.40,.9);brace(k,.92,.36)
}
// Five canes of their own height on a green board. They were turned out of wood and painted, node by node.
const cane=(k:Craft,x:number,y:number,z:number,r:number,m:Mat,n:Mat)=>{let h=.05;for(let i=0;h<y;i++){const q=min(y,h+.27+.03*sin(i*5+x*20));k.turn(m,[[r*1.05,h],[r*.97,h+.03],[r*.95,q-.03],[r*1.05,q-.004]],x,0,z,{n:12});k.turn(n,[[r*1.05,q-.006],[r*1.10,q],[r*1.05,q+.006]],x,0,z,{n:12});h=q}k.turn(n,[[r*1.04,y],[r*.8,y+.004],[0,y+.002]],x,0,z,{n:12})}
const leaf=painted(0x2f8f3a,{rough:.34}),node=painted(0xb9d27a,{rough:.4}),deep=painted(0x1f6b2e)
const bamboo=({k,H,left}:Side)=>{
 const h=left?[H+.10,H*.62,H*.47,H*.53,H*.30]:[H+.10,H*.72,H*.55,H*.40,H*.44]
 h.forEach((y,i)=>cane(k,.145+i*.115+(i>2?.02:0),y,i%2?-.045:.012,.047-.002*i,leaf,node));k.box(deep,.455,.035,0,.83,.05,.44,{b:.012});k.cut(leaf,[[.035,.0],[.88,0],[.80,.10],[.60,.075],[.44,.13],[.22,.085],[.06,.12]],.222,.018);k.cut(leaf,[[.035,.0],[.88,0],[.82,.09],[.52,.12],[.30,.08],[.06,.11]],-.222,.018)
}
// A pier of the parapet and a lamp post of cast iron behind it, painted to look like bronze.
const bronze=painted(0x6d8478,{rough:.5,wear:.6})
const parapet=({k,H}:Side)=>{
 const x0=.30,x1=1.20,h=.63,o:P2[]=[[x0,.045],[x0+.03,.045],...Array.from({length:9},(_,i):P2=>{const a=PI/2*(1-i/8);return [x1-.10-.52*cos(PI/2-a)*0-.52*sin(a)+.0,.045+.27*sin(PI*i/16)]}).filter(p=>p[0]>x0+.04),[x1,.32],[x1,h],[x0,h]]
 sheet(k,'pier',o,x0,0,.92,.644,.115,painted(0x6a5f5b));k.box(painted(0x7d7470,{wear:.5}),(x0+x1)/2,(h+.36)/2,.0,x1-x0-.02,h-.36,.20,{b:0});sheet(k,'pier',o.map(([x,y]):P2=>[x,y]),x0,0,.92,.644,-.093,painted(0x6a5f5b));k.box(painted(0xb3a89e,{wear:.6}),(x0+x1)/2,h+.02,.01,x1-x0+.05,.045,.29,{b:.008})
 for(const x of [x0+.08,x1-.10])foot(k,painted(0x8f847e),x,.34,.06,.10)
 const T_=H+.16;k.turn(bronze,[[.105,.0],[.105,.10],[.085,.14],[.078,.60],[.092,.63],[.092,.68],[.070,.72],[.064,T_-.42],[.078,T_-.40],[.078,T_-.36],[.052,T_-.33]],.205,0,-.10,{n:8});for(const y of [.30,.92,1.14])k.turn(bronze,[[.066,y-.02],[.090,y],[.066,y+.02]],.205,0,-.10,{n:8})
 k.box(M('glaze',0xe9e6da,{rough:.3}),.205,T_-.21,-.10,.085,.20,.085,{b:0});for(const e of [-1,1])for(const f of [-1,1])k.box(bronze,.205+e*.045,T_-.21,-.10+f*.045,.012,.22,.012,{b:0});k.turn(bronze,[[.085,T_-.11],[.030,T_-.04],[.014,T_],[0,T_+.05]],.205,0,-.10,{n:8})
}
// A drum of sheet metal in printed cloth on a white base, with a lid.
const column=(name:[string,string],lid:number)=>({k,H,left}:Side)=>{
 const x=.44,r=.137,y0=.085,y1=H-.06,[a,b,c,d]=pic(25,name[left?0:1]);k.turn({...M('paint',0xffffff,{rough:.7,wear:.3}),art:[a,b,c,d]},[[r,y0],[r,y1]],x,0,0,{n:20});k.turn(white,[[r+.012,y1-.01],[r+.012,y1+.022],[0,y1+.026]],x,0,0,{n:20})
 k.in(x,y1+.026,0,()=>{k.box(painted(lid,{wear:.4}),0,.075,0,.17,.15,.17,{b:.012});k.box(white,0,.152,0,.13,.008,.13,{b:0})},{ry:left?.5:-.3});k.box(white,x-.03,.045,0,.50,.05,.40,{b:.010});for(const e of [-1,1])k.box(rubber,x-.03,.010,e*.16,.44,.020,.05,{b:0})
}
const thread=({k,H}:Side)=>{
 const x0=.215,x1=1.13,n=k.low?8:18,o:P2[]=[[x0,.05],[x1,.05],[x1,.16],...Array.from({length:n+1},(_,i):P2=>{const u=1-i/n;return [x0+.10+(x1-x0-.10)*u,.16+(H-.30)*(1-u)**1.7+.05*sin(u*PI)]}),[x0+.09,H-.02],[x0,H-.02]]
 sheet(k,'threadWing',o,x0,0,.92,1.725,.016);k.in(2*x0+.92,0,0,()=>sheet(k,'threadWing',o.map(([x,y]):P2=>[2*x0+.92-x,y]).reverse(),x0,0,.92,1.725,.010),{ry:PI});for(const x of [.34,1.02])foot(k,white,x,.36);brace(k,.36,.8,-.02)
}
// Seven pales, sawn off along one line, every other one red.
const pales=(a:number,b:number)=>({k,H,left}:Side)=>{
 const n=7,x0=.235,w=.115,at=(i:number)=>H-.10-(H*.56)*(i/(n-1))**1.15;for(let i=0;i<n;i++){const x=x0+(i+.5)*(w+.012);k.cut(painted(i%2===(left?1:0)?a:b,{wear:.55}),[[x-w/2,.10],[x+w/2,.10],[x+w/2,at(i)-.030],[x-w/2,at(i)+.018]],.012+.002*(k.r()-.5),.020)}
 for(const [y,q] of [[.24,1.13],[.62,1.05]] as const)k.box(white,(x0+q)/2,y,-.012,q-x0,.080,.028);for(const x of [.34,1.02])foot(k,white,x,.38);brace(k,1.0,.5)
}
// Stoneware as tall as a child, thrown in two halves, on a white box.
const jar=({k,H,left}:Side)=>{
 const m=M('glaze',0x23406e,{rough:.14,wear:.10}),d=M('glaze',0x14284a,{rough:.16,wear:.10}),x=.66,y=.20,s=left?1:.92,p:P2[]=left?[[.16,0],[.24,.10],[.335,.34],[.350,.50],[.30,.70],[.17,.86],[.115,.93],[.115,1.02],[.150,1.06],[.140,1.075],[.10,1.06]]:[[.17,0],[.27,.09],[.365,.28],[.385,.42],[.36,.55],[.27,.67],[.21,.71],[.215,.75],[.245,.775],[.23,.785],[.18,.765]]
 k.box(white,x,.115,0,.86,.17,.52,{b:.010});for(const e of [-1,1])k.box(rubber,x,.015,e*.2,.8,.03,.06,{b:0})
 k.in(x,y,0,()=>{k.turn(m,p.map(([r,h]):P2=>[r*s,h*s]),0,0,0,{n:28});for(const h of left?[.30,.62,.80]:[.22,.52]){let r=0;for(let i=1;i<p.length;i++)if(p[i][1]>=h){const [a,b]=p[i-1],[c,e]=p[i];r=a+(c-a)*(h-b)/(e-b);break}k.turn(d,[[(r-.002)*s,(h-.022)*s],[(r+.004)*s,h*s],[(r-.004)*s,(h+.022)*s]],0,0,0,{n:28})}})
 k.box(white,.235,.52,-.02,.05,1.04,.05);void H
}
// Two posts and three rails of stained timber.
const dark=M('oak',0x4a2a1e,{rough:.55,wear:.5})
const stained=({k,H,left}:Side)=>{
 const top=left?H*.62:H*.70;k.box(dark,.98,top/2+.02,0,.095,top,.095,{b:.006});k.box(dark,.98,top+.035,0,.13,.03,.13,{b:.006});for(const y of [.26,.62,top-.10])k.box(dark,.60,y,0,.70,.085,.040,{b:.006});k.beam(dark,[.26,.30],[.94,top-.14],-.034,.070,.028);foot(k,dark,.98,.40,.09,.095)
}
// Navy checks over a white panel.
const checks=({k,H}:Side)=>{
 const x0=.215,x1=1.10,y0=.60,n=k.low?5:10,r=.34,o:P2[]=[[x0,y0],[x1,y0],[x1,H-.14-r],...Array.from({length:n+1},(_,i):P2=>{const a=PI/2*i/n;return [x1-r+r*cos(a),H-.14-r+r*sin(a)]}),[x0,H-.14]]
 sheet(k,'checks',o,x0,y0-.02,.90,.90*1.0,.018);k.cut(white,box(x0,x1+.03,.05,.60),.012,.026,{b:.004});k.box(white,(x0+x1)/2+.01,.60,.004,x1-x0+.05,.030,.050);for(const x of [.32,1.0])foot(k,white,x,.36);brace(k,.98,.55)
}
// Posts turned from one birch each and left as they were, with rings of paint.
const birch=M('oak',0xd9bd8e,{rough:.62,wear:.25})
const turned=({k,H,left}:Side)=>{
 const one=(x:number,h:number,r:number,rings:readonly [number,number,number][])=>{k.turn(birch,[[r*.86,.07],[r,.12],[r*.98,h*.55],[r*.90,h*.60],[r*.90,h*.64],[r,h*.69],[r*.92,h*.95],[r*.6,h],[0,h+.012]],x,0,0,{n:22});for(const [y,t,c] of rings)k.turn(painted(c,{wear:.5}),[[r*.985+.002,h*y],[r*.99+.003,h*y+t]],x,0,0,{n:22})}
 const red=0x9c2b22,green=0x35563a,navy=0x25304f;if(left){one(.44,H*.80,.13,[[.12,.05,red],[.17,.02,green],[.36,.03,red],[.46,.10,navy]])}else{one(.38,H*.70,.10,[[.14,.03,navy],[.20,.03,red],[.26,.03,green],[.44,.06,red]]);one(.68,H*.58,.095,[[.16,.08,green],[.34,.03,red],[.44,.03,red]])}
 k.box(birch,.50,.045,0,.66,.06,.46,{b:.010});for(const e of [-1,1])k.box(rubber,.50,.009,e*.18,.60,.018,.05,{b:0})
}
// Half a bow of laminated wood from the top of the upright down to the ground, a white board in it.
const honey=M('oak',0xe0b24e,{rough:.38,wear:.25})
const bow=({k,H}:Side)=>{
 const n=k.low?8:18,p=Array.from({length:n+1},(_,i):P2=>{const u=i/n;return [.25+.86*u**1.9,H-.02-(H-.09)*u**.86]});k.bar(honey,p,0,.085,.085);k.cut(white,[[.24,.07],[.98,.07],...p.slice(2,-1).reverse().map(([x,y]):P2=>[x-.05,y-.035]).filter(([x,y])=>x<.98&&y>.09),[.24,H*.66]],-.004,.022);k.turn(white,[[.012,0],[.012,1.02]],.86,0,.055,{n:8})
 k.in(.86,1.10,.055,()=>k.turn(white,[[0,-.012],[.235,-.012],[.245,0],[.235,.012],[0,.012]],0,0,0,{n:26,rx:PI/2}));k.in(.86,1.10,.055,()=>k.turn(honey,[[.236,-.013],[.250,-.013],[.250,.013],[.236,.013]],0,0,0,{n:26,rx:PI/2}));k.box(white,.86,.03,.055,.34,.05,.30,{b:.008});for(const x of [.32,1.02])foot(k,white,x,.36)
}
// Paper lanterns in a rack: three below, two, one at the top, each between two canes, and a cord drawn round all of them.
const cream=painted(0xe6d8b2,{wear:.3}),cap=painted(0x3a241b,{rough:.4,wear:.3})
const lanterns=({k,H}:Side)=>{
 const rows=[3,3,3,2,1],y0=.095,s=(H-.03-y0)/5,X=(i:number)=>.305+.208*i,[a,b,c,d]=pic(25,'lamp'),skin={...M('paint',0xffffff,{rough:.72,wear:.12}),art:[a,b,c,d] as [number,number,number,number]},n=k.low?9:18
 for(const [j,m] of rows.entries()){
  const y=y0+j*s,q=s-.032,f=q-.044;for(let i=0;i<m;i++){const x=X(i)+.004*(k.r()-.5);k.in(x,y+.016,0,()=>{
    k.turn(skin,[[.062,.022],[.084,.022+f*.07],[.096,.022+f*.22],[.0995,.022+f*.5],[.096,.022+f*.78],[.084,.022+f*.93],[.062,.022+f]],0,0,0,{n});for(const e of [0,q-.022])k.turn(cap,[[.030,e],[.063,e+.002],[.065,e+.011],[.063,e+.020],[.030,e+.022]],0,0,0,{n})},{ry:.5*(k.r()-.5)});if(!k.low)k.rod(white,[x-.007,y+s,0],[x+.007,y+s,0],.0205,.0205,8)}
  k.rod(birch,[.19,y+s,0],[X(m-1)+.115+.012*k.r(),y+s+.006*(k.r()-.5),0],.0165,.0155,8)
 }
 const out:[number,number][]=[[.19,H-.02],[X(0)+.115,y0+5*s],[X(1)+.115,y0+4*s],[X(2)+.115,y0+3*s],[X(2)+.115,.09]];if(!k.low)for(let i=1;i<out.length;i++)k.rod(white,[...out[i-1],.012],[...out[i],.012],.0035,.0035,4)
 k.box(birch,.52,.068,0,.72,.045,.115,{b:.008});for(const x of [.30,.84])foot(k,birch,x,.30,.06,.075);if(!k.low)for(const y of [.24,.52,.80,1.08,1.36])if(y<H-.05)k.box(white,.146,y,0,.0995,.007,.0995,{b:0})
}
// ---- what goes under the poles ----
const strip=({k,w,F}:Under)=>{const h=min(F,.17);k.box(painted(0x2a5ea8,{wear:.6}),0,h/2+.02,.0,2*w,h-.04,.030,{b:.006});for(const e of [-1,1])for(const [x,q,c] of [[.62,.05,0xf0eee6],[.72,.03,0xf0eee6],[.30,.16,0x9fc0e4]] as const)k.box(painted(c,{wear:.6}),e*x*w,h/2+.02,.0,q,h-.046,.033,{b:0});for(const e of [-.8,.8])foot(k,white,e*w,.16,.05,.06)}
// The same lanterns sawn out of board, eleven in a row between two slats.
const lampRow=({k,w,F}:Under)=>{
 const n=Math.round(2*w/.31),y0=.080,h=F-.045-y0,W_=h*.235/.261,o:P2[]=[[.29,0],[.71,0],[.71,.10],[.87,.14],[.96,.26],[.97,.5],[.96,.74],[.87,.86],[.71,.90],[.71,1],[.29,1],[.29,.90],[.13,.86],[.04,.74],[.03,.5],[.04,.26],[.13,.14],[.29,.10]]
 for(let i=0;i<n;i++){const x=-w+2*w*(i+.5)/n+.006*(k.r()-.5);sheet(k,'lampFlat',o.map(([u,v]):P2=>[x+(u-.5)*W_,y0+v*h]),x-W_/2,y0,W_,h,.010,cream)}
 for(const y of [y0-.018,F-.024])k.box(birch,0,y,0,2*w,.040,.034,{b:.006});for(const e of [-.86,.05,.86])foot(k,birch,e*w,.20,.050,.06)
}
const cityUnder=(j:Under)=>{
 const {k,w,F}=j,all=city.reduce((a,[q])=>a+q,0),s=2*w/all,f=F/.50,o:P2[]=[[-w,.03],[w,.03]];let x=w;for(const [q,h] of [...city].reverse()){o.push([x,h*f],[x-q*s,h*f]);x-=q*s}sheet(k,'city',o,-w,0,4.1*s,.5125*f,.006,painted(0x15191e));for(const e of [-.62,.05,.70])foot(k,painted(0xe9e7e1),e*w,.24,.06,.06)
}
const blueTray=(k:Craft,w:number,z0:number,z1:number)=>{const m=painted(0x1f6fd0,{rough:.30,wear:.35});k.box(m,0,.010,(z0+z1)/2,2*w,.018,z0-z1,{b:0});for(const z of [z0,z1])k.rod(m,[-w,.028,z],[w,.028,z],.026,.026,8);for(const e of [-1,1])k.rod(m,[e*w,.028,z0],[e*w,.028,z1],.026,.026,8);k.box(M('glaze',0x2f86e0,{rough:.06,wear:.1}),0,.024,(z0+z1)/2,2*w-.06,.006,z0-z1-.06,{b:0})}
const archUnder=(j:Under)=>{
 const {k,w,F}=j,f=F/.56,n=k.low?10:26,o:P2[]=[[-w,.03],...Array.from({length:n+1},(_,i):P2=>{const x=(i/n*2-1)*1.42;return [x,archAt(x)*f]}),[w,.03],[w,F],[-w,F]];for(const z of [.045,-.045])z>0?sheet(k,'parapet',o,-w,0,2*w,.615*f,z,painted(0x6a5f5b)):k.in(0,0,z,()=>sheet(k,'parapet',o,-w,0,2*w,.615*f,0,painted(0x6a5f5b)),{ry:PI})
 k.box(painted(0xb3a89e,{wear:.6}),0,F-.014,0,2*w,.028,.13,{b:.006});for(const e of [-1,1])foot(k,painted(0x8f847e),e*(w-.10),.26,.05,.08);blueTray(k,1.36,.36,-.32)
}
const threadUnder=({k,w,F}:Under)=>{const n=k.low?8:24,o:P2[]=[...Array.from({length:n+1},(_,i):P2=>{const u=i/n*2-1;return [u*w*.80,.035+(F-.12)*Math.abs(u)**3+.012*sin(u*11)]}),[w*.80,F],[-w*.80,F]];sheet(k,'thread',o,-2,0,4,.35*F/.30,.006);k.box(white,0,F-.010,0,2*w,.034,.05,{b:.004});for(const e of [-.46,.46])foot(k,white,e*w,.18,.05,.05)}
const discs=({k,w,F}:Under)=>{const r=F/2-.03;for(const [i,x] of [-.56,.02,.55].entries()){k.in(x*w,r+.055,0,()=>{k.turn(white,[[0,-.016],[r-.006,-.016],[r,0],[r-.006,.016],[0,.016]],0,0,0,{n:28,rx:PI/2});k.in(0,0,.0172,()=>{k.bar(painted(0x8d97a3),Array.from({length:22},(_,q):P2=>[(r-.035)*cos(q*2*PI/22),(r-.035)*sin(q*2*PI/22)]),0,.006,.002,true);for(const a of [.5+i*.7,2.0+i*.5])k.beam(painted(0x8d97a3),[-(r-.05)*cos(a),-(r-.05)*sin(a)],[(r-.05)*cos(a),(r-.05)*sin(a)],0,.006,.002,0)})});k.box(white,x*w,.035,0,r*1.5,.05,.07,{b:.006});for(const e of [-1,1])foot(k,white,x*w+e*r*.62,.20,.05,.055)}}
const plank=(c:number)=>({k,w,F}:Under)=>{k.box(painted(c,{wear:.7}),0,F/2+.01,0,2*w,F-.02,.032,{b:.006});for(const e of [-.84,.84])foot(k,birch,e*w,.16,.045,.06)}
const blues=[new T.Color(.34,.46,.95),new T.Color(.46,.52,.92),new T.Color(.28,.36,.80)]
// Hydrangeas in white troughs, set close, none of them level with its neighbour.
const bed=({k,l,w,F,r}:Under)=>{const n=5,s=2*w/n;for(let i=0;i<n;i++){const x=-w+s*(i+.5),h=.17;k.box(painted(0xf1f0ea,{rough:.6,wear:.4}),x,h/2+.008,.18,s-.03,h,.26,{b:.012});k.box(M('soil',0x4a3626),x,h-.004,.18,s-.07,.012,.22,{b:0});l.dome('broad',[x,h+.05,.18],[s*.47,F*.42,.19],k.low?16:34,.13);for(const e of [-.25,.24]){const c=e*s+.05*(r()-.5);l.dome('hydrangeas',[x+c,h+.08+.04*r(),.18+.05*(r()-.5)],[.17,F*.40,.17],k.low?8:22,.15,{tints:blues})}}}
// ---- poles ----
const L=(at:number[],c:number[],twist?:number):Layout=>({at,c,twist})
// Thin lines wound round the whole pole, one turn after the other.
const wound=(step:number,wide:number,ground:number,line:number):Layout=>{const at:number[]=[],c=[ground];for(let q=step/2;q<1-wide*1.5;q+=step){at.push(q-wide/2,q+wide/2);c.push(line,ground)}return L([...at,1],c,step*2)}
const canes=(g:number,a:number)=>L([.105,.118,.325,.338,.545,.558,.765,.778,1],[g,a,g,a,g,a,g,a,g])
const W=0xf6f5f0,N=0x1a2a5e
export const tokyo:readonly JumpSet[]=[
 {paint:[0x1b2129,W,0x5a646e],poles:[L([.86,.90,1],[0x20262f,0x8d98a3,0x20262f])],post:0x20262f,wing:skyline,fill:cityUnder},
 {paint:[0x2f8f3a,0xb9d27a,0x1f6b2e],poles:[canes(0x2f9440,0xcfe0a0),canes(0x37a048,0xc2d890),canes(0x2b8a3b,0xcfe0a0)],post:false,wing:bamboo},
 {paint:[0x8fcfa0,0x23593f,0xa89c94],poles:[canes(0x9bd8ac,0x2c5a45),canes(0x8fcfa0,0x2c5a45)],post:false,wing:parapet,fill:archUnder},
 {paint:[0xefe5c8,0x3f9a3a,W],post:0xd9b987,poles:[0,1].map(i=>L([.085,.093,.143,.151,.33,.385,.585,.593,.643,.651,.83,.885,1].map(q=>q<1?q+.03*i:1),[0xefe5c8,0xd8688f,0xfaf4f2,0xd8688f,0xefe5c8,0x3f9a3a,0xefe5c8,0xd8688f,0xfaf4f2,0xd8688f,0xefe5c8,0x3f9a3a,0xefe5c8],.12)),wing:lanterns,fill:lampRow},
 {paint:[0x2a5ea8,W,0xb8302c],poles:[L([.44,.47,.52,.55,1],[0x3f78bf,W,0x1c4588,W,0x5f93cf],.10),L([.24,.27,.72,.76,1],[0x6a5fa8,W,0x3f78bf,W,0x1c4588],.10)],wing:column(['red','indigo'],0x1c2b58),fill:strip},
 {paint:[W,0xb9202a,W],poles:[wound(.29,.016,W,0xb9202a),wound(.36,.016,W,0xb9202a),L([1],[W])],wing:thread,fill:threadUnder},
 {paint:[0xc92a26,W,0xc92a26],poles:[L([.20,.60,1],[W,0xc92a26,W]),L([.20,.60,1],[0xc92a26,W,0xc92a26])],wing:pales(0xc92a26,0xf4f3ee)},
 {paint:[0x24508f,W,0x14284a],poles:[L([.62,.66,1],[0x2b5fa6,W,0x173a70]),L([.62,.66,1],[0x173a70,W,0x2b5fa6])],wing:jar,fill:discs},
 {paint:[0x4a2a1e,0xc43a34,W],poles:[L([.13,.40,.46,.80,1],[W,0xc43a34,W,0xc43a34,0xe7a9a2]),L([.34,.40,.80,1],[0xc43a34,W,0xc43a34,0xe7a9a2])],post:0x4a2a1e,wing:stained},
 {paint:[N,W,N],poles:[L([.08,.16,.24,1],[N,W,N,W]),L([1],[W])],wing:checks},
 {paint:[0x7c2a22,0xd9bd8e,0x35563a],poles:[L([1],[0x7c2a22]),L([.10,.16,.38,.43,.70,.76,1],[0xe2cda2,0x7a4a30,0xe2cda2,0x7a4a30,0xe2cda2,0x7a4a30,0xe2cda2],.12)],post:0xd9bd8e,wing:turned,fill:plank(0x7c2a22)},
 {paint:[0x2a62b8,0xd8332c,W],poles:[L([.16,.20,.50,.54,1],[0xd8332c,W,0x2f6cc4,W,0xd8332c],.14),L([.16,.20,.50,.54,1],[0x2f6cc4,W,0xd8332c,W,0x2f6cc4],.14)],wing:bow,ground:({k,w})=>blueTray(k,w-.10,.36,-.32)},
 {paint:[0x3b78c4,W,0x3b78c4],poles:[L([.24,.52,.78,1],[W,0x3b78c4,W,0x3b78c4]),L([.24,.52,.78,1],[0x3b78c4,W,0x3b78c4,W])],wing:pales(0x3b78c4,0xf4f3ee),fill:bed}
]
