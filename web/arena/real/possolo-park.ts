// What stands in the park round the hippodrome of Cascais while the show is there: the white tents of the village on the lawn, the café behind the
// walk, the horse lorries of the riders nose to tail along the lane, and the stables under blue-green cloth. All of it lies where the aerial picture of
// 2018 has it (Direção-Geral do Território), which was taken in the week of the show.
import type {Corner} from '../../../content/small'
import {lot,washed} from '../lived'
import type {P3} from '../body'
import type {Work} from '../parts'
import {Face} from '../joinery'
import {paint} from '../surfaces'
import {facing,lorry} from './bits'
import {cabin} from './cabins'
import {pagoda,parasol} from './marquee'
import type {Parked} from './cars'
import type {Lit} from './town-lamps'

const {sin,cos,PI,hypot,max,min,round,floor}=Math
// Middle of each tent, which way it is turned, and how wide it is.
const tents:readonly (readonly [number,number,number,number])[]=[[-77.4,-99.2,.62,6.2],[-74.6,-102.9,.62,6.2],[-92.8,-86.0,.70,5.8],[-89.4,-89.6,.70,5.8],[-86.2,-92.8,.70,5.8],[-90.0,-74.8,.72,6.0],[-79.0,-77.8,.55,6.1],[-74.4,-81.2,.55,6.1],[-71.0,-76.8,.50,6.1],[-68.4,-72.0,.44,6.1],[-65.7,-67.0,.40,6.1],[-63.5,-61.9,.34,6.1],[-61.4,-56.4,.22,6.1]]
// The long roofs of the stables, from one gable to the other.
const roofs:readonly (readonly [Corner,Corner])[]=[[[64.2,-79.4],[69.9,-60.2]],[[70.8,-59.6],[76.4,-42.6]],[[74.4,-79.4],[80.0,-60.6]],[[80.0,-60.2],[85.6,-46.4]],[[84.6,-79.4],[94.4,-50.4]],[[78.2,-39.2],[87.4,-17.4]],[[88.4,-44.2],[96.2,-21.2]],[[89.5,-15.6],[96.2,11.2]],[[97.2,-18.9],[102.8,-3.6]],[[106.6,-22.6],[112.2,-5.2]]]
// Lorries: x, z, and where the cab points.
const down=-1.007,lorries:readonly (readonly [number,number,number])[]=[[13.1,-122.3,1.12],[30.2,-113.0,down],[33.7,-111.3,down],[39.5,-110.2,down],[43.6,-108.8,down],[47.2,-107.1,down],[52.5,-105.8,down],[56.9,-103.4,down],[61.5,-102.7,down],[66.5,-100.7,down],[70.9,-99.4,down],[75.3,-97.2,down],[79.1,-95.6,down],[83.3,-93.7,down],[89.2,-92.3,down],
 [26.1,-104.4,1.25],[34.3,-95.4,.295+PI],[39.5,-92.9,.295+PI],[43.4,-92.6,.295+PI],[49.4,-88.8,.295+PI],[53.5,-87.9,.295+PI],[56.6,-87.6,.295+PI],[67.0,-88.2,1.25],[106.6,-81.4,1.2-PI],[106.4,-77.2,1.2-PI],[107.5,-72.3,1.2-PI],[111.0,-64.5,1.2-PI],[113.2,-59.3,1.2-PI],[115.7,-28.8,.3]]
const cafe:readonly (readonly [number,number,number,number])[]=[[-47.3,-50.3,14,-7],[-54.9,-43.9,9,-9]]
// Where nothing can grow because something stands there.
export const taken=(x:number,z:number)=>tents.some(t=>hypot(t[0]-x,t[1]-z)<t[3]*.75)||x<-53&&x>-84&&z>-56&&z<-33||roofs.some(([a,c])=>{const l=hypot(c[0]-a[0],c[1]-a[1]),u=((x-a[0])*(c[0]-a[0])+(z-a[1])*(c[1]-a[1]))/l,o=Math.abs(((x-a[0])*(c[1]-a[1])-(z-a[1])*(c[0]-a[0]))/l);return u>-3&&u<l+3&&o<5.5})||lorries.some(q=>{const u=(x-q[0])*sin(q[2])+(z-q[1])*cos(q[2]),o=(x-q[0])*cos(q[2])-(z-q[1])*sin(q[2]);return u>-8&&u<8&&Math.abs(o)<2.6})
// How the park rises towards the lane, in decimetres, every 14.58 m from (-116.67, -131.25): the heights of the survey.
const rise=[[15,13,11,9,8,7,6,6,6,7,8,11,14,19,25,32,39,46],[14,11,8,6,4,3,3,2,2,3,4,5,9,13,19,26,33,42],[12,8,5,3,2,1,1,0,0,1,1,2,4,8,13,20,28,36],[10,6,3,2,1,0,0,0,0,0,0,0,1,4,8,14,22,31],[9,5,2,1,0,0,0,0,0,0,0,0,0,2,5,10,17,27],[8,4,1,0,0,0,0,0,0,0,0,0,0,0,2,7,14,23],[7,3,1,0,0,0,0,0,0,0,0,0,0,0,1,5,11,20],[6,2,0,0,0,0,0,0,0,0,0,0,0,0,1,4,10,18],[6,2,0,0,0,0,0,0,0,0,0,0,0,0,1,3,8,16],[6,2,0,0,0,0,0,0,0,0,0,0,0,0,1,3,7,14],[6,2,0,0,0,0,0,0,0,0,0,0,0,0,0,2,6,13],[5,2,0,0,0,0,0,0,0,0,0,0,0,0,0,2,6,12],[5,2,0,0,0,0,0,0,0,0,0,0,0,0,0,2,6,11],[6,2,1,0,0,0,0,0,0,0,0,0,0,0,0,2,6,11],[7,3,1,0,0,0,0,0,0,0,0,0,0,0,1,3,6,12]]
export const ground=(x:number,z:number)=>{const u=max(0,min(rise[0].length-1.001,(x+116.667)/14.583333333333334)),v=max(0,min(rise.length-1.001,(z+131.25)/14.583333333333334)),i=floor(u),j=floor(v),f=u-i,g=v-j;return ((rise[j][i]*(1-f)+rise[j][i+1]*f)*(1-g)+(rise[j+1][i]*(1-f)+rise[j+1][i+1]*f)*g)/10}
const grey=(t:number):P3=>[t,t*.995,t*.98]
export function showGround(k:Work){
 const {b,low}=k,far={...k,low:true},D=paint('steel',0x1c1f22),white=paint('canvas',0xe6e6e0),post=paint('zinc',0xa9aeae)
 // ---- the village: tents joined side to side, open to the lawn, counters and tables in them
 tents.forEach(([x,z,yaw,s],i)=>{const y=ground(x,z),f=new Face(b,x,y,z,yaw+(i<6?PI/2:-PI/2)),r=(j:number)=>lot([i,j,61]);pagoda(k,f,{u:0,o:s/2,s:s-.1,h:2.55,rise:2.7+.2*r(1),hem:.38,walls:r(2)<.7?'k':'',wall:[0xe8e7e2,0x24427f,0xe3ddd0][floor(3*r(3))]})
  f.box(paint('timber',0xa58a66),-s/2,s/2,0,.09,-s/2,s/2,'b');f.box(paint('timber',[0xe9e6dc,0x24427f,0x7d5a3c][floor(3*r(4))]),-1.7,1.7,.09,1.12,-1.5,-.85,'b');f.box(paint('timber',0xd8cdb8),-1.8,1.8,1.12,1.17,-1.55,-.75,'')
  if(!low)for(let j=0;j<3;j++)k.person(...f.at(-1.4+1.3*j+.4*r(5+j),.09,-.2+1.6*r(8+j)),false,yaw+6*r(11+j));k.person(...f.at(.4,.09,-2.1),false,yaw+(i<6?PI/2:-PI/2))})
 // The square before the café: two wide brown parasols, small white ones, vans that sell coffee and ice.
 for(const [x,z] of [[-73.4,-48.3],[-76.4,-36.9]] as const)parasol(k,x,ground(x,z),z,3.3,3.1,0x6b4636,11+x);for(const [x,z] of [[-70.5,-43.9],[-67.6,-45.4],[-64.1,-46.7],[-65.4,-50.4],[-71.2,-40.3]] as const)parasol(k,x,ground(x,z),z,1.35,2.4,0xeeeee8,x)
 // The café: two low blocks with flat roofs laid in felt, glass to both sides.
 cafe.forEach(([x,z,w],i)=>cabin(k,new Face(b,x,ground(x,z)-.05,z,-2.50),{w,d:i?8.4:6.2,h:3.35,wall:0xc9c4b8,skin:'plaster',trim:0x3b4045,plinth:.3,seed:611+i,machines:i?2:3,front:[{kind:'glazed',at:-w*.24,w:w*.40,v:.05,h:2.6,panes:4},{kind:'glazed',at:w*.24,w:w*.40,v:.05,h:2.6,panes:4}],back:[{kind:'glazed',at:0,w:w*.7,v:.05,h:2.6,panes:5}],left:[{kind:'window',at:0,w:2.2,v:1,h:1.2}],right:[{kind:'door',at:1.2,w:1,colour:0x3b4045}]}))
 // ---- the stables: rows of boxes back to back under one roof of cloth, sagging between the hoops, doors to both lanes
 roofs.forEach(([a,c],i)=>{const y=min(ground(...a),ground(...c)),{f,L}=facing(b,a,c,y),n=max(2,round(L/(low?7:3.6))),w=3.1,r=(j:number,e=0)=>lot([i*40+j,e,62]),/* 25 to 60, 85 to 110, 105 to 125 from above */hues=[0x245f69,0x1f5663,0x2f6b72,0x1b4c59],T=paint('canvas',hues[floor(4*r(0))]),roof=(u:number,o:number)=>3.75-1.15*Math.abs(o)/w-.10*sin(PI*((u/L*n)%1))**2
  for(let j=0;j<n;j++){const u0=L*j/n,u1=L*(j+1)/n,um=(u0+u1)/2,t=.86+.24*r(floor(j/2),1);washed(b,grey(t),()=>{for(const e of [-1,1])for(const [p,q] of (low?[[u0,u1]]:[[u0,um],[um,u1]]) as [number,number][]){const A=f.at(p,roof(p+.001,0),0),B=f.at(q,roof(q-.001,0),0),C=f.at(q,roof(q-.001,w),e*w),E=f.at(p,roof(p+.001,w),e*w);b.leaf(T,...(e>0?[E,C,B,A]:[C,E,A,B]) as [P3,P3,P3,P3])}})
   for(const e of [-1,1]){f.box(post,u0-.04,u0+.04,0,2.6,e*w-.04,e*w+.04,'bt');const g=f.turned(um,0,e*(w-.45),e>0?0:PI),h=(u1-u0)/2;g.box(D,-h,h,.02,2.45,-.06,0,'kb');g.box(white,-h+.06,h-.06,.05,1.28,0,.05,'kb')
    if(!low&&r(j,2+e)<.45)g.box(paint('timber',[0x8a5a34,0x2c3a55,0xb3202a,0x5b6a48][floor(4*r(j,5+e))]),-h+.5,-h+1.3,.02,.62,.35,.85,'b');if(!low&&r(j,7+e)<.35)g.box(paint('canvas',[0x24427f,0x6b1f28,0xd8d2c0][floor(3*r(j,9+e))]),.1,.9,.62,1.32,.05,.09,'k')}}
  for(const [u,s] of [[0,-1],[L,1]] as const){const p:P3[]=[f.at(u,.02,-w),f.at(u,.02,w),f.at(u,2.6,w),f.at(u,3.75,0),f.at(u,2.6,-w)],q=s>0?p.slice().reverse():p;b.quad(white,q[0],q[1],q[2],q[4]);b.quad(white,q[4],q[4],q[2],q[3]);b.leaf(white,p[0],p[1],p[2],p[4]);b.tri(white,p[4],p[2],p[3]);b.tri(white,p[4],p[3],p[2])}})
 // ---- the lorries
 lorries.forEach(([x,z,yaw],i)=>{const r=(j:number)=>lot([i,j,63]),c=[0xecebe6,0xe2e1da,0xf0efe9,0xd9dcdc,0xe9e6dc,0x8d8376,0x2f3a4c][floor(7*r(1)**1.6)],q:number[]=[0xe6e6e1,0x24282d,0x7a2028,0x2a3f68];lorry(far,x-4*sin(yaw)*-1,ground(x,z)+.03,z+4*cos(yaw),yaw,c,q[floor(4*r(2)**1.3)])
  // An awning on the side with chairs under it.
  if(!low&&r(3)<.4){const f=new Face(b,x,ground(x,z),z,yaw+PI/2);b.leaf(paint('canvas',[0xd8d2c0,0x3b4a63,0x7a2028][floor(3*r(4))]),f.at(-3,2.9,1.3),f.at(1.6,2.9,1.3),f.at(1.6,2.45,3.4),f.at(-3,2.45,3.4));for(const u of [-3,1.6])b.pipe(post,[f.at(u,0,3.4),f.at(u,2.45,3.4)],.03,4);k.person(...f.at(-.6,.03,2.6),false,6*r(5))}})
 for(let i=0;i<(low?8:34);i++){const r=(j:number)=>lot([i,j,64]);const x=i%2?-84+26*r(1):66+36*r(1),z=i%2?-98+44*r(2):-80+70*r(2);if(!taken(x,z))k.person(x,ground(x,z)+.02,z,false,6.283*r(3))}
}
// Vans of the grooms between the stables and the lane, and those of the caterers on the square.
export const grooms=():Parked[]=>[[98.4,-45.2,.4,2],[97.5,-39,1.7,2],[100.2,-36.2,1.9,1],[106.4,-38.4,.2,2],[105.2,-30,1.2,2],[105.4,-26.8,1.3,2],[103.6,-46,.3,1],[-71.6,-52.4,1.5,2],[-72.4,-34.7,1.3,2],[-63.9,-40.2,1.2,1],[-80.6,-47.4,.1,2],[-81.8,-41.2,.05,2],[-55.4,-90.9,.9,1],[-37.5,-71.8,.5,1]].map(([x,z,yaw,kind],i)=>({x,z,yaw,kind,tone:i===10?0x9a2a26:undefined}))
// In the evening a lamp hangs in every tent, and tubes burn in the lanes of the stables.
export const parkLamps=():Lit[]=>[...tents.map(([x,z],i)=>({at:[x,ground(x,z)+2.5,z] as [number,number,number],dye:i%3?[1,.72,.42] as const:[1,.86,.66] as const,size:1.15})),...roofs.flatMap(([a,c],i)=>[.15,.5,.85].filter(t=>lot([i,t,65])<.72).map(t=>({at:[a[0]+(c[0]-a[0])*t-3.4,ground(...a)+2.5,a[1]+(c[1]-a[1])*t] as [number,number,number],dye:[.92,.96,1] as const,size:.7}))),...cafe.map(([x,z])=>({at:[x-2,ground(x,z)+2.6,z-3] as [number,number,number],dye:[1,.74,.46] as const,size:1.1}))]
