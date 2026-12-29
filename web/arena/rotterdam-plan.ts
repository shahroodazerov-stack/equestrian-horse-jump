// The ring in the Kralingse Bos in the week of the show, in metres of the ring: x to the right, which is west, -z ahead,
// which is south. The wood, the paths, the canal and the houses are OpenStreetMap (ODbL). The five corners of the ring, the stand,
// the masts, the lanes and the big trees were measured in the air photo of the Dutch survey, what is put up for the week in
// photographs of 2022 to 2026 and in the plans of the course builders. See arenas/real/rotterdam in the project files.
import {rand} from '../mesh'
import {height,placeOf} from '../estate'
import type {Plant} from '../groves'
import {lie,type Spot} from './real/ground'
import type {Walk} from './real/terrace'

const {abs,floor,hypot,max,min}=Math
// The survey leaves this box to us (`own` in tools/assets/places/sites.py).
export const box=[-94,-42,84,104] as const
type Q=readonly [number,number]
// The corners, named as the course builders draw them: A beside the gate, then east about.
export const A:Q=[31.7,60.8],B:Q=[-50,50.8],C:Q=[-50.2,10.2],D:Q=[37.3,-10.4],E:Q=[50.2,41.3]
// The front of the stand, from its west end to its east end.
export const stand={x0:22,z0:57,x1:-51.9,z1:54.3} as const
export const masts:readonly Q[]=[[23.3,58.3],[51.4,40.2],[-51.0,50.9],[-51.2,11.0],[39.5,-12.4]]
export const island=[32,44.4] as const
// Along the south side: u from the corner C towards D, o out of the picture towards the ring.
const so:Q=[.9733,-.2291],si:Q=[.2291,.9733]
export const south=(u:number,o:number):[number,number]=>[C[0]+so[0]*u+si[0]*o,C[1]+so[1]*u+si[1]*o]
export const southYaw=.2312
// The young birches in black tubs that the gardeners set out for the week, one or two between the parasols, and a few at the ends of the stand.
export const birches:readonly (readonly [x:number,z:number,h:number])[]=(()=>{const r=rand(1930),at:[number,number,number][]=[[23.6,59.4,5.2],[-52.7,52.1,4.9],[24.6,60.4,4.1],[42.2,55.6,4.8]];for(let i=0;i<=14;i++)if(i%2===1||r()<.3)at.push([...south(1.9+5*i+.5*(r()-.5),-2.2-.4*r()),3.3+1.4*r()]);return at})()
// Along the west side: u from D towards E.
const wo:Q=[.2421,.9702],wi:Q=[-.9702,.2421]
export const west=(u:number,o:number):[number,number]=>[D[0]+wo[0]*u+wi[0]*o,D[1]+wo[1]*u+wi[1]*o]
export const westYaw=-1.3262
type Line=readonly Q[]
const off=(p:Line,x:number,z:number)=>{let d=1e9;for(let i=1;i<p.length;i++){const [a,b]=p[i-1],e=p[i][0]-a,f=p[i][1]-b,t=max(0,min(1,((x-a)*e+(z-b)*f)/(e*e+f*f||1)));d=min(d,hypot(x-a-t*e,z-b-t*f))}return d}
// The paths of the wood behind the stand and behind the gate, the lane from the gate to the warm-up, the concrete lane on the west side.
const paths:readonly (readonly [Line,number])[]=[
 [[[4.5,85.8],[-5.5,88.2],[-22.8,94.8],[-40,103],[-44,110]],3.2],[[[4.5,85.8],[16,83.6],[27,82],[40,79],[52,68],[70,50],[90,26]],3.4],[[[31.2,60],[30.4,66],[33,72],[41,77]],6.2],
 [[[38.9,-12.5],[52.4,41.5],[41,55],[33,63]],3.4],[[[-57.4,54],[-58.2,28],[-57,4],[-52,-9]],3.8],[[[-52,-9],[0,-20],[40,-29],[84,-36]],5.4]]
const fence:Line=[[84,9.6],[74.3,21.6],[36.9,68.1]]
// Metres beyond the fence of the wood on the west side, negative on this side of it.
const wood=(x:number,z:number)=>((x-74.3)*46.5+(z-21.6)*37.4)/59.7
// The bridle path of the Kralingse Bos comes out of the wood straight before the gate: a round begins on it (web/show/ride-in.ts).
const bridle:readonly [Line,number]=[[[31.3,66],[31.3,78],[31.2,90],[29.4,100],[22,111]],3.6]
export {fence,paths}
export type Tree=Omit<Plant,'y'>&{up?:number}
// The wood round the ring at the end of June: a cool green, oaks that are nearly black between maples, a willow or a lime here and there that is lighter and yellower.
// Measured on five photographs from across the sand (0349, 1674, 0440, 0353, 1298): red a good deal below green, and more blue than a lawn.
export const greens=(x:number,z:number):readonly [number,number,number]=>{
 const q=Math.sin(x*12.9898+z*78.233)*43758.5453,k=q-floor(q),f=.66+.32*((k*7.3)%1),c=k<.10?[1.18,1.06,.90]:k<.34?[.76,.86,1.0]:[.90,.96,1.20];return [c[0]*f,c[1]*f,c[2]*f]}
export function trees():Tree[]{
 const r=rand(1928),list:Tree[]=[],put=(x:number,z:number,h:number,name:string,wide=.5,kind:Plant['kind']='olive')=>{list.push({kind,name,x,z,h,w:h*wide*(.92+.16*r()),yaw:6.283*r(),tint:(name[0]==='p'?1.46:z<4?1.24:1.04)+.40*r()})}
 const south_=(u:number,o:number,h:number,name:string,wide?:number)=>{const [x,z]=south(u,o);put(x,z,h,name,wide)}
 // Behind the long tent, as one sees them from the stand: two old maples, the full crowns of the oaks, three grey poplars whose
 // heads touch, a dark one, and then black poplars in two groups that end in points, before the gap where the towers of the town show on a clear day.
 for(const [u,h,n,w,o] of [[-15,17,'oak2+',.56,-25],[-9.5,15,'maple2+',.6,-22],[-3.6,24.5,'maple1+',.56,-23.5],[3.4,23.5,'oak1+',.62,-26],[10,20.5,'maple1+',.50,-22],[15,22.5,'oak1+',.55,-27],[19.6,25.8,'abele2',.45,-23],[23.1,20.4,'abele1',.50,-25.8],[26.4,27.2,'abele1',.40,-22.2],[30.6,11.5,'maple1+',.62,-26.8],[33.2,22.9,'poplar3+',.33,-23.4],[36.3,24.3,'poplar1+',.27,-24.6],[39.7,25.4,'poplar4+',.43,-23.0],[43.1,23.6,'poplar3+',.37,-24.2],[47.4,9.8,'oak2+',.72,-26.2],[51.6,26.4,'poplar4+',.44,-23.4],[54.9,28.0,'poplar3+',.31,-24.8],[59.0,25.2,'poplar3+',.38,-22.9],[62.1,27.1,'poplar1+',.27,-25.1],[65.7,25.0,'poplar4+',.43,-23.2],[69.4,12.2,'maple2+',.62,-26.4],[73.2,24.7,'poplar3+',.37,-24.6],[76.9,23.2,'poplar4+',.42,-23.4]] as const)south_(u,o,h,n,w)
 for(let i=0;i<6;i++)r() // the wood behind the stand keeps the places it was given
 // One Lombardy poplar stands alone in the south west and is seen from every seat.
 put(66.5,-31.5,30,'abele0',.36,'cypress');list.at(-1)!.dye=[.36,.43,.45]
 // What has come up by itself along the ditch, and the young limes along the red cycle path.
 for(let i=0;i<34;i++){const u=-34+132*r(),o=-27-11*r(),h=6+7*r();if(u>79&&u<88)continue;south_(u,o,h,['maple2+','oak2+','maple1+'][floor(3*r())],.58)}
 for(let i=0;i<30;i++){const [x,z]=south(-36+130*r(),-24-13*r());if(x>82||z<-41)continue;put(x,z,1.6+2.4*r(),'hazel'+floor(2*r()),.85,'scrub')}
 for(let u=-30;u<96;u+=7.5+1.5*r())south_(u,-40.6+.6*r(),5.2+1.4*r(),'maple2+',.46)
 // The wood itself comes to within ten metres of the stand. Young trunks grew up thin in it, everything reaches for the light.
 const grow=(x0:number,z0:number,x1:number,z1:number,n:number,ok:(x:number,z:number)=>boolean,h0:number,h1:number)=>{for(let i=0;i<n;i++)for(let t=0;t<9;t++){const x=x0+(x1-x0)*r(),z=z0+(z1-z0)*r();if(!ok(x,z)||paths.some(([p,w])=>off(p,x,z)<w/2+1)||list.some(q=>q.h>6&&hypot(q.x-x,q.z-z)<4.6))continue;const h=h0+(h1-h0)*r();put(x,z,h,['maple1+','oak1+','maple2+','poplar2+','oak2+','maple1+','oak1+'][floor(7*r())],.44+.16*r());break}}
 for(const [x,z,h] of [[36.4,76.4,27],[24.6,72.4,24],[-15.4,97.3,30],[-11.7,90.3,27.5],[-34.4,83.6,28.5],[-43.6,81.5,26],[-19.1,84.4,29],[8,83.2,25.5],[-59.6,75.4,22]] as const)put(x,z,h,r()<.5?'maple1+':'oak1+',.54)
 grow(-62,81,84,103,64,(x,z)=>!(x<-60&&z<104)&&(z>81.5),22,30);grow(38,14,84,82,58,(x,z)=>wood(x,z)>2.2,21,28.5)
 // Past the end of the stand it goes on to the east, and closes the view over the tents.
 grow(-154,72,-66,130,60,(x,z)=>z>104||z>72&&x<-88,22,29)
 // Elder and bramble along its edge.
 for(let i=0;i<64;i++){const t=r(),k=r()<.45;const [x,z]:[number,number]=k?[-58+110*t,80.6+3.4*r()]:[84-46*t+4*r(),9.6+57.5*t+2+3*r()];if(paths.some(([p,w])=>off(p,x,z)<w/2+.7)||!k&&wood(x,z)<.9)continue;put(x,z,1.4+2.2*r()*r()+.8,'hazel'+floor(2*r()),.9,'scrub')}
 // A few on the grass between the lanes and the paddocks, and one by the stables.
 for(const [x,z,h] of [[58.6,42.8,9],[63.4,31.6,11],[66.2,-20.6,15],[-78.6,63.6,8.5],[-84,-18,17],[-73,-22,20],[-88,2,15]] as const)put(x,z,h,r()<.5?'maple2+':'oak2+',.55)
 // No stem and no bush stands on the bridle path: what grew there grows beside it.
 for(const p of list){const d=p.x-31.3;if(p.z>62&&p.z<99&&abs(d)<(p.h>6?4.7:3.1))p.x=31.3+(d<0?-1:1)*(p.h>6?4.8+.5*abs(d):3.4)}
 birches.forEach(([x,z,h],i)=>list.push({kind:'olive',name:i%3?'birch1+':'birch2+',x,z,h,w:h*(.34+.05*(i%3)),yaw:i*2.4,tint:1.05+.12*(i%4)/3,dye:[1.12,1.14,.82],up:.47}))
 return list
}
// Everything lies on one level, two metres below the sea. Only the rim takes up what the survey says.
export function rise(x:number,z:number){const land=placeOf('rotterdam'),e=min(x-box[0],box[2]-x,z-box[1],box[3]-z),t=max(0,min(1,e/10)),w=1-t*t*(3-2*t);return land&&w>0?height(land,x,z)*w+.02*w:0}
export function ground(sc:Parameters<typeof lie>[0],rail:Walk,low:boolean){
 const n=low?110:200,L=rail.length,base=Array.from({length:n},(_,k)=>L*k/n),[x0,z0,x1,z1]=box,r=rand(1929)
 const lines:Spot[][]=[-.35,.9,2.6,5,9].map(d=>base.map((s):Spot=>rail.at(s,d))),last=lines[lines.length-1],mid:Q=[0,24]
 const rim=base.map((_,k):Spot=>{const [x,z]=last[k],a=(x-mid[0])/60,b=(z-mid[1])/46,l=hypot(a,b),u=a/l,v=b/l,t=min(u>0?(x1-x)/u:u<0?(x0-x)/u:1e9,v>0?(z1-z)/v:v<0?(z0-z)/v:1e9);return [x+u*t,z+v*t]})
 for(const [x,z] of [[x0,z0],[x1,z0],[x1,z1],[x0,z1]]){let best=0,e=1e9;rim.forEach((p,k)=>{const q=hypot(p[0]-x,p[1]-z);if(q<e){e=q;best=k}});rim[best]=[x,z]}
 for(const u of low?[.4,.7]:[.2,.4,.6,.8])lines.push(last.map((p,k):Spot=>[p[0]+(rim[k][0]-p[0])*u,p[1]+(rim[k][1]-p[1])*u]));lines.push(rim)
 type Pen=CanvasRenderingContext2D
 const area=(c:Pen,p:Line)=>{c.beginPath();p.forEach(([x,z],i)=>i?c.lineTo(x,z):c.moveTo(x,z));c.closePath();c.fill()},stroke=(c:Pen,p:Line,w:number)=>{c.lineWidth=w;c.lineCap=c.lineJoin='round';c.beginPath();p.forEach(([x,z],i)=>i?c.lineTo(x,z):c.moveTo(x,z));c.stroke()},all=trees()
 const strip=(u0:number,u1:number,o0:number,o1:number):Line=>[south(u0,o0),south(u1,o0),south(u1,o1),south(u0,o1)]
 // The inner edge lies under the sand of the ring. At its own height the grass came through wherever a hoof had pressed the sand down.
 const under=new Set(lines[0].map(([x,z])=>x+','+z))
 return lie(sc,{lines,box:[...box],rise:(x,z)=>rise(x,z)-(under.has(x+','+z)?.07:0),low,name:'Ground of the Kralingse Bos',tones:{grass:0x5d7a33,dry:0x857f4c,gravel:0xc4b192,paving:0x8f8b86,litter:0x5f4a34},
  paint:c=>{
   for(const p of all)if(p.h>6){const q=p.w*.85,g=c.createRadialGradient(p.x,p.z,q*.1,p.x,p.z,q);g.addColorStop(0,'rgba(0,225,0,.85)');g.addColorStop(1,'rgba(0,150,0,0)');c.fillStyle=g;c.fillRect(p.x-q,p.z-q,2*q,2*q)}
   // The car park under the long tent and the yard before the stables: clinker, laid loose, with weeds in its joints.
   c.fillStyle='#00f';area(c,strip(-8,92,-2,-20));area(c,[[-52,-6],[-94,2],[-94,-14],[-50,-24]]);area(c,[[-52,52],[-94,50],[-94,56],[-66,57],[-66,68],[-57,82],[-54,80]])
   // Paddocks of sand on both sides, and the lanes.
   c.fillStyle='#f00';area(c,[[-61.4,54.2],[-60.5,17],[-94,12],[-94,51]]);area(c,[[55,-12],[78,-8],[80,14],[66,34],[58.4,38]]);c.strokeStyle='#f00';for(const [p,w] of [...paths.slice(0,3),bridle])stroke(c,p,w)
   c.strokeStyle='#00f';for(const [p,w] of paths.slice(3))stroke(c,p,w)
   // Before the gate forty horses a day wait their turn, and nothing is left of the grass.
   c.fillStyle='#f00';area(c,[[24,60],[36,60.4],[41,66],[37,76],[26,76],[23.6,66]])
   for(let i=0;i<40;i++){const [x,z]:[number,number]=i%2?[24+18*r(),61+15*r()]:west(54*r(),-3-9*r()),q=.6+1.6*r(),g=c.createRadialGradient(x,z,0,x,z,q);g.addColorStop(0,'rgba(120,150,0,.8)');g.addColorStop(1,'rgba(0,140,0,0)');c.fillStyle=g;c.fillRect(x-q,z-q,2*q,2*q)}
  },
  shade:c=>{
   for(const p of all)if(p.h>5){const q=p.w*.72,g=c.createRadialGradient(p.x,p.z,0,p.x,p.z,q);g.addColorStop(0,'rgba(0,0,0,.6)');g.addColorStop(.6,'rgba(0,0,0,.34)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(p.x-q,p.z-q,2*q,2*q)}
   c.fillStyle='rgba(0,0,0,.72)';area(c,strip(2,72,-5.4,-19));c.fillRect(-75.5,9.5,14.4,39);area(c,[[21.6,59],[21.4,77],[-52,74],[-51.6,56]]);c.fillStyle='rgba(0,0,0,.4)';area(c,strip(72,90,-5,-14))
  }})
}

