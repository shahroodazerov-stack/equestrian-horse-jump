// The moor in broad patches: ling in flower, bracken gone to rust, and pale bent between them, each as long as a farm yard
// and up to the hoof on one side while it stays back on the other. So the way is never as wide as it was a moment ago.
// Read where the plants around the horse are set (wild.ts, ground): how much more of a kind grows at a place.
import {noise,smooth,type Relief} from '../wild-relief'
import {wayOf} from './progress'

const moors:Partial<Record<string,readonly [from:number,to:number,quiet:readonly (readonly [number,number])[]]>>={heather:[1300,2050,[[1526,1636]]]}
type Moor={from:number,to:number,quiet:readonly (readonly [number,number])[]}
// Which of the three it is at a place: ling above .5, bracken below .45, and the pale bent of the open moor between them.
const kindAt=(m:number,side:number,x:number,v:number,off:number)=>noise(m*.024+side*11.3+off*.011,side*3.7+9+off*.026)+.16*(noise(x*.19,v*.19)-.5)
// How far the way is kept clear here: on one side the plants come to the hoof while they stay back on the other.
const clearAt=(o:Moor,m:number,side:number)=>o.quiet.some(([a,z])=>m>a&&m<z)?5.2:2.7+3.6*smooth(.46,.58,noise(m*.031+side*5.1,7.3))
const land=(r:Relief):Moor|undefined=>{const o=moors[r.c.land??''];return o&&{from:o[0],to:o[1],quiet:o[2]}}
// Before a fence and behind it the grass is mown wide, and nothing lies on it.
const apron=(r:Relief,x:number,v:number)=>{let k=1;for(const g of r.c.g){if(!g.k)continue;const a=x-g.p[0],e=v-g.p[1],on=a*g.d[0]+e*g.d[1];if(on<-62||on>30)continue;const side=Math.abs(a*g.d[1]-e*g.d[0]);k=Math.min(k,Math.max(smooth(9.5,14.5,side),smooth(-44,-62,on),smooth(14,30,on)))}return k}
// The same patches for the cloth that is laid over the ground (drape.ts), which reaches further than the plants do.
export function moorOf(r:Relief){
 const o=land(r);if(!o)return undefined
 return {from:o.from,to:o.to,share:(m:number,off:number,x:number,v:number,y:number):readonly [number,number,number]=>{const side=off>0?1:-1,a=Math.abs(off),n=kindAt(m,side,x,v,a),near=clearAt(o,m,side),here=smooth(near+.2,near+1.8,a)*smooth(o.from,o.from+24,m)*(1-smooth(o.to-24,o.to,m))*(r.near(x,v)<3?0:1),wet=noise(x*.047+61,v*.047+13)*.7+noise(x*.15,v*.15+4)*.3,open=here*apron(r,x,v);void y;return [.92*open*smooth(.485,.545,n),.90*open*smooth(.465,.405,n),.95*open*smooth(.655,.70,wet)]}}
}
export function driftOf(r:Relief):((kind:string,x:number,v:number,off:number)=>number)|undefined{
 const o=land(r);if(!o)return undefined
 const way=wayOf(r),line:[number,number,number,number][]=[],p:[number,number,number]=[0,0,0];for(let m=o.from;m<=o.to;m+=4){way.point(m,0,p);line.push([p[0],p[1],p[2],m])}
 return (kind,x,v,off)=>{
  if(off<2.4||off>36||kind!=='heather'&&kind!=='bracken')return 0
  let b=36**2,k=-1;for(let i=0;i<line.length;i++){const d=(line[i][0]-x)**2+(line[i][1]-v)**2;if(d<b){b=d;k=i}}if(k<0)return 0
  const [X,V,t,m]=line[k],side=(x-X)*Math.sin(t)-(v-V)*Math.cos(t)>0?1:-1,n=kindAt(m,side,x,v,Math.sqrt(b)),near=clearAt(o,m,side)
  const here=smooth(near,near+1.2,off)*smooth(36,24,off)*smooth(o.from,o.from+20,m)*(1-smooth(o.to-20,o.to,m));return 5*here*(kind==='heather'?smooth(.50,.535,n):smooth(.45,.415,n))}
}
