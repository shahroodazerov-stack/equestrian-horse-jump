// What was done for him this week, as it shows in the ring. The yard keeps two numbers of
// the brush in the life of a horse, bloom and dirt, and how long ago the smith was there
// (web/yard/life.ts). Whoever took the brush in hand rides in on a horse that shines, with a
// tail that has been run through with the fingers and oil on the hooves. One that nobody
// looked at is dull, has dust between the hairs where he lay, a straw in the tail and grey,
// dry horn. It is quiet. A judge does not see it, whoever groomed him does.
import * as T from 'three'
import {clip,rand} from '../mesh'

// bloom, oil: below nought neglected, above nought cared for. dust 0 to 1. straw how many.
export type Care={bloom:number,dust:number,oil:number,straws:number,seed:number}
export const usual:Readonly<Care>=Object.freeze({bloom:0,dust:0,oil:0,straws:0,seed:0})
type Body={shine?:unknown,dirt?:unknown,shod?:unknown}
const num=(x:unknown,or:number)=>typeof x==='number'&&Number.isFinite(x)?x:or
// Groomed every week a coat stands near 65, left alone it sinks to 46. A horse that comes
// home from the field has dirt 30 and more, one that was brushed nearly none.
export function careFrom(h:{id:number,life?:unknown}):Readonly<Care>{
 const body=(h.life as {body?:Body}|undefined)?.body;if(!body)return usual
 const shine=num(body.shine,54),dirt=num(body.dirt,14),bloom=clip((shine-54)/14,-1,1)*(1-.5*clip((dirt-20)/20)),dust=clip((dirt-14)/27)
 return {bloom:bloom-.35*dust,dust,oil:clip(.65*bloom+.55-1.5*dust,-1,1),straws:dust>.42?1+Math.floor(4*(dust-.42)/.58):0,seed:h.id}
}
const whose=new WeakMap<object,Readonly<Care>>()
export const keptAs=<B extends object>(build:B,c:Readonly<Care>)=>{whose.set(build,c);return build}
export const careOf=(build:object|undefined):Readonly<Care>=>build&&whose.get(build)||usual

// Straws that hang in the tail. Each lies along one lock and goes with it: at is the picture
// of the locks in tail-strands.ts, as numbers.
export function straws(parent:T.Object3D,{straws:many,seed}:Readonly<Care>,of:{readonly data:Float32Array},wide:number,locks:number,knots:number){
 if(!many)return
 const r=rand(700+seed%97),g=new T.CylinderGeometry(.0013,.0011,1,5,3)
 // A straw is bent once where a hoof stood on it.
 {const p=g.attributes.position;for(let i=0;i<p.count;i++)if(p.getY(i)>.1)p.setX(i,p.getX(i)+.10*(p.getY(i)-.1));p.needsUpdate=true;g.computeVertexNormals()}
 const o=new T.InstancedMesh(g,new T.MeshStandardMaterial({color:0xc2a25e,roughness:.55}),many),m=new T.Matrix4(),q=new T.Quaternion(),a=new T.Vector3(),b=new T.Vector3(),n=new T.Vector3(),y=new T.Vector3(0,1,0),s=new T.Vector3()
 const all=Array.from({length:many},()=>({lock:Math.floor(locks*(.6+.4*r())),knot:Math.floor(knots*(.28+.42*r())),long:.06+.09*r(),lean:.5*(r()-.5),out:.006+.010*r()}))
 o.name='Straw';o.frustumCulled=false;o.castShadow=false;o.receiveShadow=true;parent.add(o)
 const set=()=>{const at=of.data
  all.forEach(({lock,knot,long,lean,out},i)=>{
   const k=4*(wide*lock+knot),e=k+4,f=4*(wide*lock+knots+1+knot)
   a.set(at[k],at[k+1],at[k+2]);b.set(at[e],at[e+1],at[e+2]);n.set(at[f],at[f+1],at[f+2]);b.sub(a).normalize().addScaledVector(n,lean*.6).normalize()
   q.setFromUnitVectors(y,b);m.compose(a.addScaledVector(n,out),q,s.set(1,long,1));o.setMatrixAt(i,m)
  });o.instanceMatrix.needsUpdate=true
 }
 return {mesh:o,set}
}
export const careUniforms=(c:Readonly<Care>)=>({careNow:{value:new T.Vector4(c.bloom,c.dust,c.oil,c.seed%13)}})
