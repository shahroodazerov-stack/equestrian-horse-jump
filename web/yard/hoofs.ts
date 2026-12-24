// The foot of a horse that somebody holds in the hand. In the body the line
// where the wall of a hoof meets its sole runs up and down by a centimetre, and
// from below that looks like a saw. Here it is rasped flat and round, as a
// farrier leaves it, and the iron goes on: the body has always stood eight and a
// half millimetres above the ground, which is the height of a shoe.
import * as T from 'three'
import {landmarks} from '../anatomy'
import {V,clip,mix} from '../mesh'
import {made} from './barn/things'

const {PI,sin,cos,atan2,hypot,exp,abs,min,max}=Math
export const iron=.0085                                       // height of a shoe, in metres
const steps=96,turn=(k:number)=>2*PI*k/steps-PI,rims:number[][]=[]
// How far the edge of the wall is from the middle of the foot, by direction.
const reach=(rim:number[],a:number)=>{const u=((a+PI)/(2*PI)*steps%steps+steps)%steps,k=Math.floor(u);return mix(rim[k],rim[(k+1)%steps],u-k)}
const middle=(k:number)=>{const m=landmarks(k)[4];return [m.x,m.z] as const}
const footOf=(x:number,z:number)=>(z<0?0:2)+(x>0?1:0)

// Straightens the rim of all four hoofs of a body that stands. Everything else
// is shared with the geometry that came in.
const filed=new WeakMap<T.BufferGeometry,T.BufferGeometry>()
export function rasped(g:T.BufferGeometry,scale:T.Vector3){
 let out=filed.get(g);if(!out)filed.set(g,out=rasp(g,scale));return out
}
function rasp(g:T.BufferGeometry,scale:T.Vector3){
 const from=g.attributes.position,n=from.count,low:number[]=[],uv=g.attributes.uv
 for(let v=0;v<n;v++)if(from.getY(v)*scale.y<.034)low.push(v)
 // Where the skin was cut for its picture, one place has two or three corners.
 const places=new Map<string,number[]>(),key=(v:number)=>[0,1,2].map(k=>Math.round(from.getComponent(v,k)*5e4)).join()
 for(const v of low){const k=key(v),had=places.get(k);if(had)had.push(v);else places.set(k,[v])}
 const edge:{on:number[],foot:number,a:number,r:number}[]=[],known=rims.length>0
 for(const on of places.values()){
  if(on.length<2||from.getY(on[0])*scale.y>.026||uv&&on.every(v=>hypot(uv.getX(v)-uv.getX(on[0]),uv.getY(v)-uv.getY(on[0]))<.02))continue
  const x=from.getX(on[0])*scale.x,z=from.getZ(on[0])*scale.z,foot=footOf(x,z),[X,Z]=middle(foot);edge.push({on,foot,a:atan2(z-Z,x-X),r:hypot(x-X,z-Z)})
 }
 if(edge.length<60)return g
 // The outline, evened out over a finger's width.
 if(!known)for(let foot=0;foot<4;foot++)rims.push(Array.from({length:steps},(_,k)=>{
  let sum=0,all=0;for(const e of edge)if(e.foot===foot){let d=abs(e.a-turn(k));d=min(d,2*PI-d);const w=exp(-d*d/.030)+1e-9;sum+=w*e.r;all+=w}
  return sum/all
 }))
 const position=new T.BufferAttribute(new Float32Array(from.array as Float32Array),3),normal=new T.BufferAttribute(new Float32Array(3*n),3),was=g.attributes.normal
 for(let v=0;v<n;v++)normal.setXYZ(v,was.getX(v),was.getY(v),was.getZ(v))
 const moved=new Set<number>()
 for(const e of edge){const [X,Z]=middle(e.foot),r=reach(rims[e.foot],e.a);for(const v of e.on){position.setXYZ(v,(X+r*cos(e.a))/scale.x,iron/scale.y,(Z+r*sin(e.a))/scale.z);moved.add(v)}}
 // What lies between the old line and the new one lets its light be worked out
 // again, the wall and the sole each for itself.
 const fresh=new Set(low.filter(v=>from.getY(v)*scale.y<.024)),sum=new Map<number,T.Vector3>(),index=g.index!,p=[V(),V(),V()],a=V(),b=V()
 for(let i=0;i<index.count;i+=3){
  const t=[0,1,2].map(k=>index.getX(i+k));if(!t.some(v=>fresh.has(v)))continue
  t.forEach((v,k)=>p[k].fromBufferAttribute(position,v).multiply(scale));a.subVectors(p[1],p[0]).cross(b.subVectors(p[2],p[0]))
  for(const v of t)if(fresh.has(v))(sum.get(v)??sum.set(v,V()).get(v)!).add(a)
 }
 for(const [v,d] of sum){if(places.get(key(v))!.length>1&&!moved.has(v))continue;d.normalize();normal.setXYZ(v,d.x,d.y,d.z)}
 const out=new T.BufferGeometry();for(const [name,at] of Object.entries(g.attributes))out.setAttribute(name,at)
 out.setAttribute('position',position);out.setAttribute('normal',normal);out.setIndex(g.index);out.boundingSphere=g.boundingSphere;out.boundingBox=g.boundingBox;out.userData=g.userData;out.setDrawRange(g.drawRange.start,g.drawRange.count)
 return out
}

// A shoe for each foot, in the frame of its sole: open at the heels, a groove
// for the nails, bright where it meets the stones.
const profile=[[.0002,iron],[.0002,.0022],[.0022,0],[.0074,0],[.0084,.0026],[.0112,.0026],[.0122,0],[.0190,0],[.0212,.0020],[.0204,iron]] as const
const gap=.60
function shoe(k:number){
 const rim=rims[k],at:number[]=[],index:number[]=[],long=56,put=(a:number,d:number,y:number)=>{const r=reach(rim,a)-d;at.push(r*cos(a),y,r*sin(a));return at.length/3-1}
 // Towards the heels the web grows narrow and round.
 const web=(u:number)=>{const e=min(u,1-u);return mix(.62,1,clip(e/.30))*Math.sqrt(clip(e/.018+.12))},angle=(u:number)=>-PI+gap+(2*PI-2*gap)*u
 const size=(u:number,d:number)=>.0106+(d-.0106)*web(u)
 for(let q=1;q<profile.length;q++){
  const row:number[][]=[]
  for(let i=0;i<=long;i++){const u=i/long,a=angle(u);row.push([put(a,size(u,profile[q-1][0]),profile[q-1][1]),put(a,size(u,profile[q][0]),profile[q][1])])}
  for(let i=1;i<=long;i++)index.push(row[i-1][0],row[i][0],row[i-1][1],row[i][0],row[i][1],row[i-1][1])
 }
 for(const u of [0,1]){const ring=profile.map(([d,y])=>put(angle(u),size(u,d),y));for(let i=1;i<ring.length-1;i++)index.push(...(u?[ring[0],ring[i],ring[i+1]]:[ring[0],ring[i+1],ring[i]]))}
 // Seven nails, four outside and three inside, their heads worn level.
 const inner=k<2?1:-1
 for(const [side,places] of [[-inner,[.62,.92,1.22,1.50]],[inner,[.66,.98,1.30]]] as const)for(const p of places){
  const a=side*p,d=.0098,w=.0021/reach(rim,a),c=[[-1.7,-.0019,.0003],[1.7,-.0019,.0003],[1.7,.0019,.0003],[-1.7,.0019,.0003],[-1.7,-.0019,.0030],[1.7,-.0019,.0030],[1.7,.0019,.0030],[-1.7,.0019,.0030]].map(([s,o,y])=>[a+s*w,d-o,y] as const)
  for(const f of [[0,1,2,3],[0,4,5,1],[1,5,6,2],[2,6,7,3],[3,7,4,0]]){const v=f.map(i=>put(...c[i]));index.push(v[0],v[2],v[1],v[0],v[3],v[2])}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(at,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(at.length/3*2),2));g.setIndex(index);g.computeVertexNormals()
 const m=made(g,'iron',.3),normal=g.attributes.normal,colour=g.attributes.color
 for(let v=0;v<at.length/3;v++)if(normal.getY(v)<-.7&&at[3*v+1]<.001)colour.setW(v,max(.8,1-.25*abs(sin(v*1.7))))
 m.name='shoe';return m
}
export function shod(feet:T.Object3D[]){
 if(rims.length<4)return()=>{}
 const own=feet.map((f,k)=>{const m=shoe(k);f.add(m);return m})
 return()=>own.forEach((m,k)=>{feet[k].remove(m);m.geometry.dispose()})
}
