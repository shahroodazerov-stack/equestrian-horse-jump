// A few children of the pony club have painted a sign at the kitchen table: a
// horse's head on cardboard, no words. Everything is drawn here, stroke by stroke.
import * as T from 'three'

const wide=256,high=192,{sin,cos,min,max,hypot,floor,abs}=Math
type P=[number,number]
// Head and neck from the left, as a child draws them. From 0 to 1 across and down.
const head:P[]=[[.60,.10],[.575,.19],[.52,.235],[.45,.33],[.36,.46],[.285,.565],[.235,.625],[.225,.69],[.262,.745],[.325,.755],[.375,.72],[.43,.675],[.495,.66],[.55,.675],[.575,.74],[.575,.84],[.55,.99],[.93,.99],[.90,.80],[.85,.60],[.79,.42],[.72,.29],[.665,.20]]
const mane:P[]=[[.62,.13],[.70,.13],[.79,.24],[.87,.41],[.94,.62],[.985,.86],[.985,.99],[.88,.99],[.86,.80],[.80,.60],[.735,.42],[.67,.27]]
const blaze:P[]=[[.525,.245],[.455,.34],[.37,.47],[.30,.575],[.315,.60],[.39,.505],[.475,.375],[.545,.27]]
const within=(l:P[],x:number,y:number)=>{let c=false;for(let i=0,j=l.length-1;i<l.length;j=i++)if(l[i][1]>y!==l[j][1]>y&&x<(l[j][0]-l[i][0])*(y-l[i][1])/(l[j][1]-l[i][1])+l[i][0])c=!c;return c}
const away=(l:P[],x:number,y:number)=>{let d=1;for(let i=0,j=l.length-1;i<l.length;j=i++){const [ax,ay]=l[j],bx=l[i][0]-ax,by=l[i][1]-ay,k=max(0,min(1,((x-ax)*bx+(y-ay)*by)/(bx*bx+by*by)));d=min(d,hypot(x-ax-k*bx,(y-ay-k*by)*.75))}return d}
const grain=(x:number,y:number)=>{const n=sin(x*127.1+y*311.7)*43758.5453;return n-floor(n)}
const soft=(x:number,y:number)=>{const i=floor(x),j=floor(y),f=x-i,g=y-j,a=f*f*(3-2*f),b=g*g*(3-2*g);return (grain(i,j)*(1-a)+grain(i+1,j)*a)*(1-b)+(grain(i,j+1)*(1-a)+grain(i+1,j+1)*a)*b}
let painting:T.DataTexture|undefined
function paint(){
 if(painting)return painting
 const out=new Uint8Array(wide*high*4),put=(k:number,c:number[],v:number)=>{for(let i=0;i<3;i++)out[k+i]=max(0,min(255,c[i]*v));out[k+3]=255}
 for(let j=0;j<high;j++)for(let i=0;i<wide;i++){
  // The last fifth holds plain cardboard for the back, and wood for the stick.
  const k=((high-1-j)*wide+i)*4,u=i/(wide*.8);if(u>=1){put(k,i<wide*.9?[158,124,86]:[196,164,112],.92+.12*soft(i*.4,j*.05));continue}
  // A brush never follows a line quite.
  const x0=u,y0=j/high,x=x0+.016*(soft(x0*13,y0*13)-.5)+.006*(soft(x0*47,y0*47)-.5),y=y0+.020*(soft(x0*13+9,y0*13)-.5),brush=.86+.22*soft(x0*9+y0*60,y0*8-x0*34)
  let c=[238,232,216],v=.95+.07*soft(x0*30,y0*30);const edge=min(x,1-x,(y)*.75,(1-y)*.75)
  if(edge<.052&&edge>.020){c=[44,96,150];v=brush}
  const inside=within(head,x,y),hair=within(mane,x,y)
  if(inside&&edge>.052){c=[142,80,44];v=brush;if(within(blaze,x,y))c=[244,240,228]
   if(x<.30&&y>.64){c=[92,58,44]}}
  if(hair&&edge>.052){c=[42,30,28];v=.8+.5*soft(x*50-y*22,y*7)}
  if((inside||hair)&&edge>.052&&away(hair?mane:head,x,y)<.0085){c=[30,22,22];v=1}
  if(hypot((x-.50),(y-.40)*.75)<.026){c=hypot(x-.494,(y-.392)*.75)<.008?[250,250,245]:[20,16,18];v=1}
  if(hypot((x-.262)*1.1,(y-.675)*.75)<.013){c=[26,18,18];v=1}
  // A red bridle, because hers has one.
  const strap=(ax:number,ay:number,bx:number,by:number)=>{const dx=bx-ax,dy=by-ay,q=max(0,min(1,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy)));return hypot(x-ax-q*dx,(y-ay-q*dy)*.75)<.0105}
  if(inside&&(strap(.345,.475,.435,.675)||strap(.64,.23,.415,.60)||strap(.535,.235,.625,.27))){c=[190,38,42];v=brush}
  put(k,c,v)
 }
 painting=new T.DataTexture(out,wide,high);painting.colorSpace=T.SRGBColorSpace;painting.magFilter=T.LinearFilter;painting.minFilter=T.LinearMipmapLinearFilter;painting.generateMipmaps=true;painting.anisotropy=4;painting.needsUpdate=true
 return painting
}
export type Holder={grip:T.Vector3,yaw:number,phase:number,shade:number}
export function signs(sc:T.Object3D,list:Holder[]){
 const g=new T.BufferGeometry(),p:number[]=[],uv:number[]=[],n:number[]=[],w=.235,h=.176,y=.30
 // Corners from the lower left, seen from in front: x to the right of whoever looks, z towards the ring.
 const quad=(c:number[][],t:number[],z:number)=>{for(const i of [0,1,2,0,2,3]){p.push(...c[i]);uv.push([t[0],t[2],t[2],t[0]][i],[t[1],t[1],t[3],t[3]][i]);n.push(0,0,z)}}
 quad([[-w,y-h,.012],[w,y-h+.012,.012],[w-.006,y+h,.012],[-w+.004,y+h-.008,.012]],[.004,.01,.796,.99],1)
 quad([[w,y-h+.012,.008],[-w,y-h,.008],[-w+.004,y+h-.008,.008],[w-.006,y+h,.008]],[.81,.1,.89,.9],-1)
 for(const z of [.004,-.006])quad(z>0?[[-.011,-.12,z],[.011,-.12,z],[.011,y+.1,z],[-.011,y+.1,z]]:[[.011,-.12,z],[-.011,-.12,z],[-.011,y+.1,z],[.011,y+.1,z]],[.91,.05,.99,.95],Math.sign(z))
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 const mesh=new T.InstancedMesh(g,new T.MeshLambertMaterial({map:paint()}),list.length),m=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(0,0,0,'YXZ'),one=new T.Vector3(1,1,1),tone=new T.Color()
 mesh.name='Painted signs';mesh.receiveShadow=true;list.forEach((l,i)=>mesh.setColorAt(i,tone.setScalar(.30+.72*l.shade)))
 const update=(seconds:number,lift=0,still=0)=>{
  list.forEach((l,i)=>{const t=seconds*(1.5+.2*(l.phase%1))+l.phase*5,busy=(.03+.10*lift)*(1-still);e.set(.10+.34*still+.03*sin(t*.7),l.yaw,busy*sin(t*(1+1.4*lift))+.05*cos(l.phase*3));mesh.setMatrixAt(i,m.compose(l.grip,q.setFromEuler(e),one))});mesh.instanceMatrix.needsUpdate=true
 }
 update(0);mesh.computeBoundingSphere();mesh.boundingSphere!.radius+=.4;sc.add(mesh)
 return update
}
