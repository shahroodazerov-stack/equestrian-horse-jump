// Aachen has a gate of the town, one of its two towers without a roof since a siege; between them
// hangs the portcullis.
import {iron,M,painted,type Craft,type Mat,type P2,type P3} from './fences-craft'
import {arc,cos,max,min,PI,sin,steel,voussoirs,type Job} from './fences-parts'
import {dice,round_,sledge,spots,tuft} from './fence-giants-stone'
const field=[0x8b8478,0x7a7469,0x9a9182,0x6d6a63,0x8f7f6b,0x837d74,0x77604f].map(c=>M('stone',c,{rough:.95,wear:.8})),mortar=M('stone',0x9c927f,{rough:1,wear:.8}),slate=M('shingle',0x59626b,{rough:.55,wear:.5}),lead=M('zinc',0x767d80,{rough:.6,metal:.6,wear:.7}),black=iron(0x26282a,{rough:.6,wear:.9}),oak=M('wood',0x7c674b,{rough:.9,wear:.7}),pale=M('wood',0xa08a68,{rough:.9,wear:.7}),gold=M('brass',0xcfa349,{rough:.35,metal:1,wear:.4})
// A roof that swings out over its eaves, ring by ring of slates, each ring a hair out of true.
function spire(k:Craft,m:Mat,r:number,y:number,h:number,n:number){
 const N=k.low?3:11,R=(t:number)=>r*((1-t)**1.12+.16*(1-t)**6)+.006;for(let i=0;i<N;i++){const a=i/N,b=(i+1)/N;k.turn(m,[[R(a)-.02,y+h*a-.004],[R(a)+.007,y+h*a-.006],[R(b)+.004,y+h*b+.004]],0,0,0,{n,ry:i*.37,rz:.006*(dice(i,3)-.5)})}
 k.turn(M('soil',0x1a1714,{rough:1,wear:0}),[[0,y+.012],[R(0)-.01,y-.002]],0,0,0,{n})
}
const vane=(k:Craft,y:number,h:number,turn:number)=>{k.rod(black,[0,y,0],[0,y+h,0],.008,.005,6);k.ball(gold,0,y+h*.35,0,.020,10);k.in(0,y+h*.72,0,()=>k.cut(gold,[[-.02,-.016],[.085,-.026],[.066,.0],[.090,.030],[-.02,.018]],0,.004,{b:0}),{ry:turn})}
// The broken end of the wall between the towers, with the springing of an arch.
function curtain({k}:Job,tones:Mat[],x1:number,h:number,z:number){
 const x0=.262;let y=.09,c=0;while(y<h-.02){const t=min(h-y,.075+.055*dice(c,2,x1)),e=x0+(x1-x0)*(.10*dice(c,5)+(y>h*.62?.42*((y/h-.62)/.38)**2:0));let x=e;let i=0;while(x<x1-.01){const w=min(x1-x,.10+.12*dice(c,i,3));k.box(tones[(dice(c,i,9)*tones.length)|0],x+w/2,y+t/2,.014*(dice(c,i,1)-.5),w-.006,t-.006,2*z,{b:.012});x+=w;i++}y+=t;c++}
}
// The gate that came down between them: oak shod with iron, here a leaf of it leaning on the wall.
function portcullis({k}:Job,x:number,w:number,h:number,z:number,rz:number){k.in(x,.09,z,()=>{const n=3;for(let i=0;i<=n;i++){const X=-w/2+w*i/n;k.box(oak,X,h/2+.05,0,.040,h-.06,.036,{b:.005});k.in(X,0,0,()=>k.turn(black,[[0,-.012],[.024,.062],[.024,.10]],0,0,0,{n:4,ry:PI/4}))}for(let i=0;i<5;i++){const Y=.16+(h-.24)*i/4;k.box(oak,0,Y,.030,w+.05,.040,.028,{b:.004});if(!k.low)for(let q=0;q<=n;q++)k.in(-w/2+w*q/n,Y,.046,()=>k.ball(black,0,0,0,[.012,.012,.008],7))}},{rx:-.13,rz})}

export function roofed(j:Job){
 const {k,H}=j,cx=.888,y0=.093,top=H-.04,r=(y:number)=>.318-.040*((y-y0)/(top-y0));sledge(j,.46,1.255,.36)
 k.in(cx,0,0,()=>{round_(k,{r,y0,top,tones:field,lime:mortar,seed:3,size:1.12,holes:[[-.35,y0+.95,y0+1.20,.052],[.55,y0+.42,y0+.66,.046],[.35,top-.24,top-.07,.075],[2.2,top-.24,top-.07,.075],[4.1,top-.24,top-.07,.075]]})
  // Corbels carry a ring of oak under the eaves; swallows have built between two of them.
  const n=k.low?0:15;for(let i=0;i<n;i++)k.in(0,0,0,()=>k.box(field[i%7],0,top-.012,r(top)+.012,.050,.060,.070,{b:.010}),{ry:i*2*PI/n+.1});k.turn(oak,[[.255,top+.014],[.300,top+.014],[.300,top+.050],[.255,top+.050]],0,0,0,{n:24});if(!k.low)k.ball(M('soil',0x9b8262,{rough:1}),.10,top-.03,.292,[.034,.028,.026],8)
  spire(k,slate,.300,top+.045,H+.55-top,k.low?10:22);k.turn(lead,[[.034,H+.50],[.026,H+.56],[0,H+.60]],0,0,0,{n:10});vane(k,H+.58,.155,.7)
  // A dormer for the watchman.
  k.in(0,top+.20,.17,()=>{k.box(oak,0,.05,0,.11,.13,.16,{b:.004});k.box(M('soil',0x100e0c,{rough:1}),0,.055,.081,.066,.076,.004,{b:0});for(const s of [-1,1])k.box(slate,s*.036,.135,.01,.102,.012,.20,{b:0,rz:-s*.72})},{ry:-.5,rx:0})
  spots(k,i=>{const a=2.4*i,y=y0+.1+(top-y0-.15)*dice(i,2),q=r(y)+.016,s=sin(a),c=cos(a);return {p:[q*s,y,q*c],n:[s,.05,c]}},90,.018)
 });curtain(j,field,.62,1.12,.13);voussoirs(k,field[2],.262-.30,.60,.34,.44,.35,1.15,4,.02,.30);portcullis(j,.44,.24,.66,.20,.04)
 for(const [x,z,s] of [[.50,.30,.15],[.93,.34,.16],[.70,-.34,.17]] as const)tuft(j,x,z,s)
}
export function ruined(j:Job){
 const {k,l,H}=j,cx=.875,y0=.093,top=H-.01,r=(y:number)=>.330-.034*((y-y0)/(top-y0));sledge(j,.45,1.255,.37)
 k.in(cx,0,0,()=>{round_(k,{r,y0,top,tones:field,lime:mortar,seed:8,size:1.12,holes:[[.25,y0+.80,y0+1.06,.050],[-.45,y0+.36,y0+.60,.046],[.8,top-.42,top-.20,.050]]})
  // Battlements, two of them gone; what fell lies where it fell.
  k.turn(field[3],[[.18,top-.03],[.300,top-.02],[.322,top+.012],[.322,top+.036],[.20,top+.040]],0,0,0,{n:22});const n=k.low?6:9;for(let i=0;i<n;i++){if(!k.low&&(i===2||i===6))continue;k.in(0,0,0,()=>{const h=i===3?.10:.165+.02*dice(i,2);k.box(field[(i*3)%7],-.004,top+.04+h*.27,k.low?.236:.256,.118,h*.54,.090,{b:.014});if(i!==3)k.box(field[(i*5+1)%7],.004,top+.04+h*.78,k.low?.236:.256,.112,h*.44,.086,{b:.018,ry:.05*(dice(i,4)-.5)})},{ry:i*2*PI/n+.3})}
  // The flag of the town on a pole that leans a little, and a wallflower nobody has planted.
  k.rod(pale,[.02,top-.1,-.02],[.045,H+.72,-.03],.011,.008,7);k.skin(M('canvas',0xc9a03a,{rough:.9,wear:.3}),k.low?3:12,k.low?2:5,(u,v)=>[.045+.27*u,H+.70-.20*v-.05*u*u-.02*sin(u*4),-.03+.035*sin(u*7+v*1.5)*(.3+u)],{t:.002});k.skin(M('canvas',0x1c1c1e,{rough:.9,wear:.2}),k.low?3:12,1,(u,v)=>[.045+.27*u,H+.625-.05*v-.05*u*u-.02*sin(u*4),-.0275+.035*sin(u*7+(.375+.25*v)*1.5)*(.3+u)],{t:.006})
  spots(k,i=>{const a=2.4*i+1,y=y0+.1+(top-y0-.15)*dice(i,3),q=r(y)+.016,s=sin(a),c=cos(a);return {p:[q*s,y,q*c],n:[s,.05,c]}},90,.018)
 });l.dome('broad',[.80,top+.10,.16],[.09,.06,.05],k.low?3:8,.08,{from:-.4});l.dome('daisies',[.80,top+.13,.17],[.08,.05,.05],k.low?2:6,.06,{bloom:true,from:-.2})
 curtain(j,field,.62,.86,.13);for(const [x,z,s,q] of [[.40,.36,.075,.4],[.58,.40,.05,1.4],[.36,-.33,.06,2.2],[.98,.40,.055,.9]] as const)k.box(field[(x*50|0)%7],x,s*.86,z,s*2,s*1.4,s*1.7,{b:.02,ry:q,rz:.12});for(const [x,z,s] of [[.52,.30,.14],[.90,.36,.15],[.72,-.36,.16]] as const)tuft(j,x,z,s)
}
export type {P2}
