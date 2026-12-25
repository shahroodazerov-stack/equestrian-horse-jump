// The cheekpieces of the bridle on a head of its own. web/horse/build.ts bends one head into others and takes bridle
// and all along, and there a strap that crosses a round cheek and the corner of a large eye got the waves of both. But a
// cheekpiece hangs from the headpiece and carries the bit: it is a straight line from one to the other, and the skin
// slides under it. So it is laid anew here, straight between its two ends and tight over the head that is there.
import * as T from 'three'

// Seen from the side on the first horse. The one of the bit hangs from the browband to the ring, and below `under` its
// loop goes with the ring. The one of the noseband ends in the noseband.
const lines={cheek:{low:[1.289,1.5595],high:[1.1435,1.960],under:[1.550,1.564]},halter:{low:[1.2455,1.632],high:[1.1275,1.958],under:[1.56,1.57]}} as const
const over=[1.945,1.968] as const
type Which=keyof typeof lines
type Hung=Partial<Record<Which,Uint32Array>>
const hung=new WeakMap<T.BufferGeometry,Hung>()
// The points of both cheekpieces with their buckles and keepers.
export function hanging(g:T.BufferGeometry):Hung{
 const known=hung.get(g);if(known)return known
 const {pieces=[]}=g.userData as {pieces?:[string,number,number][]},p=g.attributes.position,out:Hung={}
 for(const which of Object.keys(lines) as Which[]){
  const all=new Set<number>();for(const [name,from,count] of pieces)if(name===which)for(let k=from;k<from+count;k++){const i=g.index!.getX(k);if(p.getY(i)<over[1])all.add(i)}
  out[which]=Uint32Array.from(all)
 }
 hung.set(g,out);return out
}
// How far out the skin of one side of the head stands, over a grid seen from the side.
const STEP=.004,X0=1.02,Y0=1.44,NX=140,NY=176
function relief(p:T.BufferAttribute|T.InterleavedBufferAttribute,index:T.BufferAttribute,side:number){
 const h=new Float32Array(NX*NY)
 for(let f=0;f<index.count;f+=3){
  const a=index.getX(f),b=index.getX(f+1),c=index.getX(f+2),ax=(p.getX(a)-X0)/STEP;if(ax<0||ax>NX)continue
  const ay=(p.getY(a)-Y0)/STEP;if(ay<0||ay>NY)continue
  const az=p.getZ(a)*side,bz=p.getZ(b)*side,cz=p.getZ(c)*side;if(az<.015||bz<.015||cz<.015)continue
  const bx=(p.getX(b)-X0)/STEP,by=(p.getY(b)-Y0)/STEP,cx=(p.getX(c)-X0)/STEP,cy=(p.getY(c)-Y0)/STEP,area=(bx-ax)*(cy-ay)-(cx-ax)*(by-ay);if(Math.abs(area)<1e-6)continue
  for(let j=Math.max(0,Math.ceil(Math.min(ay,by,cy)));j<=Math.min(NY-1,Math.max(ay,by,cy));j++)for(let i=Math.max(0,Math.ceil(Math.min(ax,bx,cx)));i<=Math.min(NX-1,Math.max(ax,bx,cx));i++){
   const u=((bx-i)*(cy-j)-(cx-i)*(by-j))/area,v=((cx-i)*(ay-j)-(ax-i)*(cy-j))/area,w=1-u-v;if(u<-1e-4||v<-1e-4||w<-1e-4)continue
   h[j*NX+i]=Math.max(h[j*NX+i],u*az+v*bz+w*cz)
  }
 }
 return (x:number,y:number)=>{
  const s=Math.min(NX-1.001,Math.max(0,(x-X0)/STEP)),t=Math.min(NY-1.001,Math.max(0,(y-Y0)/STEP)),i=s|0,j=t|0,u=s-i,v=t-j,k=j*NX+i
  return (h[k]*(1-u)+h[k+1]*u)*(1-v)+(h[k+NX]*(1-u)+h[k+NX+1]*u)*v
 }
}
// A strap that is pulled tight over a line of heights: it lies on what stands out and goes straight across what does not.
// Leather gives, so it never stands further off than GIVES, in metres.
const GIVES=.005,N=84,tight=(line:number[])=>{const w=[...line];for(let k=0;k<1500;k++)for(let i=1;i<N;i++)w[i]=Math.max(line[i],(w[i-1]+w[i+1])/2);return w}
type Lay=(x:number,y:number)=>[number,number,number]
const laid=new WeakMap<T.BufferGeometry,Record<Which,Lay[]>>()
function layOn(skin:T.BufferGeometry){
 const known=laid.get(skin);if(known)return known
 const {position:is,rest:was}=skin.attributes as Record<string,T.BufferAttribute>,out:Record<Which,Lay[]>={cheek:[],halter:[]}
 for(const side of [-1,1]){
  const before=relief(was,skin.index!,side),now=relief(is,skin.index!,side)
  // How the head has moved under an end.
  const went=([x,y]:readonly number[])=>{let dx=0,dy=0,all=0;for(let i=0;i<was.count;i++){const z=was.getZ(i)*side;if(z<.03)continue;const far=Math.hypot(was.getX(i)-x,was.getY(i)-y);if(far>.016)continue;const by=1-far/.016;all+=by;dx+=by*(is.getX(i)-was.getX(i));dy+=by*(is.getY(i)-was.getY(i))}return all?[dx/all,dy/all]:[0,0]}
  for(const which of Object.keys(lines) as Which[]){
   const {low,high}=lines[which],a=went(low),b=went(high),dx=high[0]-low[0],dy=high[1]-low[1],long=dx*dx+dy*dy
   const to=(x:number,y:number,u:number)=>[x+a[0]+(b[0]-a[0])*u,y+a[1]+(b[1]-a[1])*u] as const,at=(l:number[],u:number)=>{const s=Math.min(N-1e-6,u*N),i=s|0;return l[i]+(l[i+1]-l[i])*(s-i)}
   const R:number[]=[],M:number[]=[];for(let i=0;i<=N;i++){const u=i/N,x=low[0]+dx*u,y=low[1]+dy*u;R.push(before(x,y));M.push(now(...to(x,y,u)))}
   const W=tight(M).map((w,i)=>M[i]+GIVES*(1-Math.exp((M[i]-w)/GIVES)))
   out[which].push((x,y)=>{
    const u=Math.min(1,Math.max(0,((x-low[0])*dx+(y-low[1])*dy)/long)),[X,Y]=to(x,y,u)
    // As high over the skin as on the first horse, and higher where it goes across a hollow.
    return [X,Y,side*(now(X,Y)-before(x,y)+at(W,u)-at(M,u))]
   })
  }
 }
 laid.set(skin,out);return out
}
const ease=(y:number,[a,b]:readonly [number,number])=>{const t=Math.min(1,Math.max(0,(y-a)/(b-a)));return t*t*(3-2*t)}
const done=new WeakSet<T.BufferGeometry>()
// Tack that has gone through shaped() of build.ts with this skin.
export function straight(g:T.BufferGeometry,skin:T.BufferGeometry){
 const {hangs}=g.userData as {hangs?:Hung},was=g.attributes.rest;if(!hangs||!was||!skin.attributes.rest||!skin.index||done.has(g))return
 done.add(g);const p=g.attributes.position,lay=layOn(skin)
 for(const which of Object.keys(hangs) as Which[])for(const i of hangs[which]!){
  const x=was.getX(i),y=was.getY(i),z=was.getZ(i),by=(1-ease(y,over))*ease(y,lines[which].under);if(by<=0||Math.abs(z)<.03)continue
  const [X,Y,out]=lay[which][z<0?0:1](x,y);p.setXYZ(i,p.getX(i)+(X-p.getX(i))*by,p.getY(i)+(Y-p.getY(i))*by,p.getZ(i)+(z+out-p.getZ(i))*by)
 }
}
