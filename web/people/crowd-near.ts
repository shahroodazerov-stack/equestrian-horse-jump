// Who is near enough to be a figure. Each frame the guests closest to the lens
// give up their cards. Where that ends is one distance for everybody, found so
// that no more than the wanted number of figures are in the picture. On both
// sides of it card and figure ask the same function how much of them to show,
// so each person is there exactly once.
export type Lens={x:number,y:number,z:number,
 zoom:number,// how much nearer a long lens brings things: 1 at 40 degrees
 planes:Float32Array}// four sides of the picture, a b c d each, inside is positive
export const cellSize=4,reachMost=80
export const near={reach:24,sharp:12,most:140,
 // How many of them get every triangle. The rest have
 // less than half, and do not tell the camera how they move.
 fine:60}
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
 const bins=new Int32Array(97),found=new Int32Array(n),far=new Float32Array(n)
 const out={edge:0,band:1,sharp:0,count:0,who:new Int32Array(n),distance:new Float32Array(n)}
 // Distances here are those of the eye behind the lens: metres times zoom.
 return (lens:Lens,most:number)=>{
  out.count=0;out.edge=0;out.band=1
  if(most<=0||!(lens.y<400))return out
  const {x,y,z,zoom,planes:q}=lens,limit=near.reach,metres=Math.min(reachMost,limit/zoom),step=limit/96;let m=0
  bins.fill(0)
  for(const c of cells){
   const dx=c.x-x,dy=c.y-y,dz=c.z-z,r=c.r+metres;if(dx*dx+dy*dy+dz*dz>r*r)continue
   let out_=false;for(let k=0;k<16;k+=4)if(q[k]*c.x+q[k+1]*c.y+q[k+2]*c.z+q[k+3]<-c.r-1.15){out_=true;break}
   if(out_)continue
   for(const i of c.list){
    const px=at[i*3],py=at[i*3+1],pz=at[i*3+2],d=Math.hypot(px-x,py-y,pz-z);if(d>metres)continue
    let hid=false;for(let k=0;k<16;k+=4)if(q[k]*px+q[k+1]*py+q[k+2]*pz+q[k+3]<-1.15){hid=true;break}
    if(hid)continue
    found[m]=i;far[m]=d*zoom;bins[Math.min(96,Math.floor(d*zoom/step))]++;m++
   }
  }
  // The distance within which the wanted number stands. It moves as smoothly as the camera.
  const within=(wanted:number)=>{let sum=0;for(let b=0;b<96;b++){if(sum+bins[b]>wanted)return step*(b+(wanted-sum)/bins[b]);sum+=bins[b]}return limit}
  const edge=Math.min(within(most),metres*zoom);out.edge=edge;out.sharp=Math.min(near.sharp,within(near.fine));out.band=bandOf(edge)
  for(let k=0;k<m;k++)if(far[k]<edge){out.who[out.count]=found[k];out.distance[out.count++]=far[k]}
  return out
 }
}
