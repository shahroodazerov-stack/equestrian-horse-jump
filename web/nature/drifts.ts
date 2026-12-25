// The moor in broad patches: ling in flower, bracken gone to rust, and pale bent between them, each as long as a farm yard
// and up to the hoof on one side while it stays back on the other. So the way is never as wide as it was a moment ago.
// Read where the plants around the horse are set (wild.ts, ground): how much more of a kind grows at a place.
import {noise,smooth,type Relief} from '../wild-relief'
import {wayOf} from './progress'

const moors:Partial<Record<string,readonly [from:number,to:number,quiet:readonly (readonly [number,number])[]]>>={heather:[1300,2050,[[1526,1636]]]}
export function driftOf(r:Relief):((kind:string,x:number,v:number,off:number)=>number)|undefined{
 const o=moors[r.c.land??''];if(!o)return undefined
 const [from,to,quiet]=o,way=wayOf(r),line:[number,number,number,number][]=[],p:[number,number,number]=[0,0,0];for(let m=from;m<=to;m+=4){way.point(m,0,p);line.push([p[0],p[1],p[2],m])}
 return (kind,x,v,off)=>{
  if(off<2.4||off>36||kind!=='heather'&&kind!=='bracken')return 0
  let b=36**2,k=-1;for(let i=0;i<line.length;i++){const d=(line[i][0]-x)**2+(line[i][1]-v)**2;if(d<b){b=d;k=i}}if(k<0)return 0
  const [X,V,t,m]=line[k],side=(x-X)*Math.sin(t)-(v-V)*Math.cos(t)>0?1:-1,n=noise(m*.024+side*11.3,side*3.7+9)+.16*(noise(x*.19,v*.19)-.5),hug=noise(m*.031+side*5.1,7.3),near=quiet.some(([a,z])=>m>a&&m<z)?5.2:2.7+3.6*smooth(.46,.58,hug)
  const here=smooth(near,near+1.2,off)*smooth(36,24,off)*smooth(from,from+20,m)*(1-smooth(to-20,to,m));return 5*here*(kind==='heather'?smooth(.50,.535,n):smooth(.45,.415,n))}
}
