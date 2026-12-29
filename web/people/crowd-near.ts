// Who is near enough to be a figure. Each frame the guests who are tall in the
// picture give up their cards. A long lens sees few people but large ones, so
// it is the size in the picture that counts and not the metres. Where that ends
// is one distance for everybody, found so that no more than the wanted number of
// figures are in the picture. On both
// sides of it card and figure ask the same function how much of them to show,
// so each person is there exactly once.
import type * as T from 'three'

export type Lens={x:number,y:number,z:number,
 zoom:number,// how much nearer a long lens brings things: 1 at 40 degrees
 tall?:number,// the picture has so many lines
 planes:Float32Array}// four sides of the picture, a b c d each, inside is positive
export const cellSize=4,reachMost=130
export const near={sharp:12,most:500,
 // From this many pixels on somebody who sits is a figure, and up to that many
 // one of the light level, with a fifth of the triangles.
 smallest:54,light:90,
 // How many of them get every triangle, and how many the first two levels.
 // Only the first tell the camera how they move.
 fine:46,close:134,
 // Those beside the lens, and how many of them at most, are drawn with their corners rounded (crowd-smooth.ts).
 beside:6,finest:()=>20,
 // How many figures the picture may hold with the present setting. feature.ts knows.
 wanted:()=>500}
// The distance, for the eye behind the lens, at which 1.3 metres cover so many pixels.
export const reachOf=(pixels:number,tall=720)=>Math.min(56,Math.max(16,1.786*tall/pixels))
// How much of a person is a figure at this distance. The rest is the card.
export function share(distance:number,edge:number,band:number){const k=(edge-distance)/band;return k<=0?0:k>=1?1:k}
export const bandOf=(edge:number)=>Math.min(2.4,.18*edge)
type Cell={x:number,y:number,z:number,r:number,list:Int32Array}
export function neighbourhood(people:{x:number,y:number,z:number}[]){
 const n=people.length,at=new Float32Array(n*3),cells:Cell[]=[],map=new Map<string,number[]>()
 people.forEach((p,i)=>{at.set([p.x,p.y+.8,p.z],i*3);const k=Math.floor(p.x/cellSize)+','+Math.floor(p.y/cellSize)+','+Math.floor(p.z/cellSize),l=map.get(k);if(l)l.push(i);else map.set(k,[i])})
 for(const list of map.values()){
  let x=0,y=0,z=0,r=0;for(const i of list){x+=at[i*3];y+=at[i*3+1];z+=at[i*3+2]}x/=list.length;y/=list.length;z/=list.length
  for(const i of list)r=Math.max(r,Math.hypot(at[i*3]-x,at[i*3+1]-y,at[i*3+2]-z))
  cells.push({x,y,z,r,list:Int32Array.from(list)})
 }
 const bins=new Int32Array(193),found=new Int32Array(n),far=new Float32Array(n)
 const out={edge:0,band:1,sharp:0,light:0,round:0,count:0,who:new Int32Array(n),distance:new Float32Array(n)}
 // Distances here are those of the eye behind the lens: metres times zoom.
 return (lens:Lens,most:number)=>{
  out.count=0;out.edge=0;out.band=1
  if(most<=0||!(lens.y<400))return out
  const {x,y,z,zoom,planes:q}=lens,limit=reachOf(near.smallest,lens.tall),metres=Math.min(reachMost,limit/zoom),step=limit/192;let m=0
  bins.fill(0)
  for(const c of cells){
   const dx=c.x-x,dy=c.y-y,dz=c.z-z,r=c.r+metres;if(dx*dx+dy*dy+dz*dz>r*r)continue
   let out_=false;for(let k=0;k<16;k+=4)if(q[k]*c.x+q[k+1]*c.y+q[k+2]*c.z+q[k+3]<-c.r-1.15){out_=true;break}
   if(out_)continue
   for(const i of c.list){
    const px=at[i*3],py=at[i*3+1],pz=at[i*3+2],d=Math.hypot(px-x,py-y,pz-z);if(d>metres)continue
    let hid=false;for(let k=0;k<16;k+=4)if(q[k]*px+q[k+1]*py+q[k+2]*pz+q[k+3]<-1.15){hid=true;break}
    if(hid)continue
    found[m]=i;far[m]=d*zoom;bins[Math.min(192,Math.floor(d*zoom/step))]++;m++
   }
  }
  // The distance within which the wanted number stands. It moves as smoothly as the camera,
  // also over a gap between two rows, and when the last of them leaves the picture and all the rest have a place.
  const within=(wanted:number)=>{let sum=0,last=0;for(let b=0;b<192;b++){if(sum+bins[b]>wanted)return last+(step*(b+1)-last)*(wanted-sum)/bins[b];sum+=bins[b];if(bins[b])last=step*(b+1)}return last+(limit-last)*Math.min(1,(wanted-sum)/(.2*wanted))}
  // Full rows have many people at nearly the same distance, and the line falls among them: so it aims a few lower.
  // Where a stair leaves a gap the line would leap across it: the mean of four crosses in four steps.
  const wants=(k:number)=>within(Math.max(1,most-6-5*k)),edge=Math.min((wants(0)+wants(1)+wants(2)+wants(3))/4,metres*zoom);out.edge=edge;out.sharp=Math.min(near.sharp,within(near.fine));out.round=Math.min(near.beside,within(near.finest()));out.light=Math.min(reachOf(near.light,lens.tall),within(near.close));out.band=bandOf(edge)
  for(let k=0;k<m;k++)if(far[k]<edge){out.who[out.count]=found[k];out.distance[out.count++]=far[k]}
  return out
 }
}
// Calls `choose` before each picture of the place, but not before one that is made in the middle of another. When the
// ground is wet, the mirror in the puddles is drawn from under the ring just before the sand is. It shows the same
// people as the picture around it. When the crowd chose anew for that eye, the rest of the picture was drawn with
// the choice of the mirror, and in the rain the stands were empty.
export function eachPicture(sc:T.Scene,choose:(r:T.WebGLRenderer,eye:T.Camera)=>void){
 const before=sc.onBeforeRender,after=sc.onAfterRender;let within=0
 sc.onBeforeRender=(...all)=>{
  before.apply(sc,all);const [r,,eye]=all
  // A picture that broke off leaves its mark behind. An eye above the ground is never that of the mirror.
  if(within>0&&eye.matrixWorld.elements[13]<0){within++;return}
  within=1;choose(r,eye)
 }
 sc.onAfterRender=(...all)=>{within=Math.max(0,within-1);after.apply(sc,all)}
}
