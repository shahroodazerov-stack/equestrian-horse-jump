// Two small pictures made once, when the place is built: how far the sun gets into the
// city, for the shadow of one tower on the next, and the city as the water sees it.
import * as T from 'three'
import type {Kit,P3,Solid} from './kit'
import type {Shadow} from './facade'

const {min,max,floor,ceil,abs,hypot,atan2,PI}=Math
export function sunMap(solids:Solid[],sun:T.Vector3,size:number):Shadow{
 const s=sun.clone().normalize();if(s.y<.03)return
 const ax=new T.Vector3(0,1,0).cross(s).normalize(),ay=s.clone().cross(ax),tris:number[][]=[]
 let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9
 const put=(p:P3)=>{const x=p[0]*ax.x+p[1]*ax.y+p[2]*ax.z,y=p[0]*ay.x+p[1]*ay.y+p[2]*ay.z;x0=min(x0,x);x1=max(x1,x);y0=min(y0,y);y1=max(y1,y);return [x,y,p[0]*s.x+p[1]*s.y+p[2]*s.z]}
 for(const o of solids){const n=o.c.length,a=o.c.map(p=>put([p[0],o.y0,p[2]])),b=o.c.map(p=>put([p[0],o.y1,p[2]]));for(let i=0;i<n;i++){const j=(i+1)%n;tris.push([...a[i],...a[j],...b[j]],[...a[i],...b[j],...b[i]]);if(i>1)tris.push([...b[0],...b[i-1],...b[i]])}}
 if(!tris.length)return
 const w=x1-x0,h=y1-y0,d=new Float32Array(size*size).fill(-1e6)
 for(const t of tris){
  const X=[0,3,6].map(i=>(t[i]-x0)/w*size),Y=[1,4,7].map(i=>(t[i]-y0)/h*size),D=(X[1]-X[0])*(Y[2]-Y[0])-(X[2]-X[0])*(Y[1]-Y[0]);if(abs(D)<1e-4)continue
  for(let j=max(0,floor(min(...Y)));j<=min(size-1,ceil(max(...Y)));j++)for(let i=max(0,floor(min(...X)));i<=min(size-1,ceil(max(...X)));i++){
   const u=i+.5,v=j+.5,b=((u-X[0])*(Y[2]-Y[0])-(X[2]-X[0])*(v-Y[0]))/D,c=((X[1]-X[0])*(v-Y[0])-(u-X[0])*(Y[1]-Y[0]))/D;if(b<0||c<0||b+c>1)continue
   const z=t[2]+b*(t[5]-t[2])+c*(t[8]-t[2]),q=j*size+i;if(z>d[q])d[q]=z}
 }
 const map=new T.DataTexture(d,size,size,T.RedFormat,T.FloatType);map.minFilter=map.magFilter=T.NearestFilter;map.needsUpdate=true
 return {map,ax,ay,frame:new T.Vector4(x0,y0,1/w,1/h)}
}
// Once round the horizon and up to twenty degrees. By night the lamps of the city, by day the
// share of each direction that is wall: that is all the harbour ever shows of it.
export const across={width:1024,height:64,top:.36,reach:860}
export function reflection(k:Kit,night:boolean){
 const {width:W,height:H,top}=across,d=new Float32Array(4*W*H)
 for(const o of k.solids.map(o=>({o,far:hypot(o.c[0][0],o.c[0][2])})).sort((a,b)=>b.far-a.far).map(v=>v.o)){
  const r=k.rows[o.skin],n=o.c.length;let cx=0,cz=0;for(const p of o.c){cx+=p[0]/n;cz+=p[2]/n}
  const mid=atan2(cx,-cz),D=hypot(cx,cz);let a0=9,a1=-9;for(const p of o.c){let a=atan2(p[0],-p[2])-mid;a=atan2(Math.sin(a),Math.cos(a));a0=min(a0,a);a1=max(a1,a)}
  const lit=r[20]>2.5?0:r[21]*(r[14]*r[15])/(r[13]*r[12])*(r[20]<.5?1.25:.8)*r[23],q=max(0,min(1,(r[22]-2.6)/2.4)),c=[1-.07*q,.55+.43*q**.72,.21+.75*q**.72],wall=[r[0],r[1],r[2]]
  for(let x=floor((mid+a0)/(2*PI)*W+W/2);x<=ceil((mid+a1)/(2*PI)*W+W/2);x++)for(let y=max(0,floor(o.y0/D/top*H));y<=min(H-1,floor(o.y1/D/top*H));y++){
   const j=4*(y*W+(x+W)%W),v=.35+1.3*abs(Math.sin(x*12.9898+floor(y/2)*78.233)*43758.5453)%1,low=y<2?.30:0,f=r[26]*Math.exp(-max(0,y/H*top*D-r[24])/max(1,r[25])*2.3)*(y/H*top*D>r[24]?1:0)
   for(let i=0;i<3;i++)d[j+i]=night?lit*c[i]*v+low*[1,.68,.38][i]+f*[1,.7,.4][i]*.5:wall[i]*.3+.03
   d[j+3]=1}
 }
 const h=new Uint16Array(d.length);for(let i=0;i<d.length;i++)h[i]=T.DataUtils.toHalfFloat(d[i])
 const t=new T.DataTexture(h,W,H,T.RGBAFormat,T.HalfFloatType);t.wrapS=T.RepeatWrapping;t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;return t
}
