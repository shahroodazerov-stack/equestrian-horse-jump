// The headcollar in your hand. Whoever brushes a neck holds the horse by the strap at his
// cheek: the fingers go in behind it from the nose, the thumb lies along it. Leather that
// is held stands off him a little, and gives when he moves his head before your arm does.
import * as T from 'three'
import {V} from '../../mesh'
import type {Loose} from '../loose'
import {thing} from './things'

// Where one takes hold, on the head of the standing horse, a good hand's breadth over the lower
// ring, so that the fist leaves ring and noseband free, and the way the strap runs up from there.
const where=[1.236,1.751,.108] as const,runs=[-.275,.924,.265] as const
const feel={stands:.0200,wide:.056,far:.135} // metres it stands off him, how far that goes along it, and beyond which nothing moves
// The headcollar goes with the bone of the head, and the skin behind his jaw with the neck. When he
// turns, a finger's breadth of skin comes over the strap there and it ended in the middle of his
// cheek. So it is drawn as if it lay that much nearer, except where a hand goes round it. Behind his jaw,
// where the strap comes round to its ring, the skin of the throat is thicker, and there it is some more.
const over=.024,jaw=.020,buckles=new WeakMap<T.Material,T.Material>()
function above(m:T.Material){
 const had=buckles.get(m);if(had)return had
 const c=m.clone(),key=m.customProgramCacheKey;buckles.set(m,c)
 const made=m.onBeforeCompile;c.onBeforeCompile=(s,r)=>{made.call(m,s,r);s.vertexShader=s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
  {float far_=distance(vec3(position.xy,abs(position.z)),vec3(${where.map(v=>v.toFixed(3)).join()})),free_=smoothstep(.11,.17,far_)*${over.toFixed(3)}+smoothstep(.15,.21,far_)*${jaw.toFixed(3)}*smoothstep(1.24,1.17,position.x);vec4 near_=projectionMatrix*vec4(mvPosition.xyz*(1.-free_/max(.1,length(mvPosition.xyz))),1.);gl_Position.z=near_.z/near_.w*gl_Position.w;}`)}
 c.customProgramCacheKey=()=>key.call(m)+'-worn';return c
}
// One for his own head, and on it.
export function buckled(l:Loose,leather='oak'){
 const c=thing('collar',leather);c.traverse(o=>{if(o instanceof T.Mesh){o.geometry=l.bent(o.geometry,true);o.material=above(o.material as T.Material)}});l.head.add(c);return c
}
export type Held={at:T.Vector3,out:T.Vector3,up:T.Vector3,nose:T.Vector3}
type Part={mesh:T.Mesh,old:T.BufferGeometry,own:T.BufferGeometry,index:number[],much:Float32Array,slope:Float32Array,at:Float32Array,normal:Float32Array}
export type Halter=ReturnType<typeof halter>
export function halter(l:Loose){
 type Side={at:T.Vector3,out:T.Vector3,up:T.Vector3,nose:T.Vector3,parts:Part[],now:T.Vector3}
 const sides=new Map<number,Side>(),whole=new T.Matrix4(),p=V(),n=V(),d=V();let collar:T.Object3D|undefined,geometry=new Map<T.Mesh,{old:T.BufferGeometry,own:T.BufferGeometry}>()
 function forget(){for(const [m,g] of geometry){if(m.geometry===g.own)m.geometry=g.old;g.own.dispose()}geometry=new Map();sides.clear()}
 function find(side:1|-1):Side|undefined{
  const c=l.head.getObjectByName('collar');if(c!==collar){forget();collar=c}
  if(!c||!c.visible)return
  const known=sides.get(side);if(known)return known
  const about=V(where[0],where[1],where[2]*side),up=V(runs[0],runs[1],runs[2]*side).normalize(),mid=V(),out=V();let many=0
  const meshes=c.children.filter((m):m is T.Mesh=>m instanceof T.Mesh),leather=meshes.find(m=>m.name==='collar-leather');if(!leather)return
  {const a=leather.geometry.attributes.position,b=leather.geometry.attributes.normal;for(let i=0;i<a.count;i++){d.subVectors(p.fromBufferAttribute(a,i),about);if(Math.abs(d.dot(up))>.008||d.length()>.04)continue;mid.add(p);n.fromBufferAttribute(b,i);if(n.z*side>0)out.add(n);many++}}
  if(!many)return
  mid.divideScalar(many);out.addScaledVector(up,-out.dot(up)).normalize()
  const nose=V().crossVectors(up,out);if(nose.x<0)nose.negate()
  let top=0;const parts:Part[]=[]
  for(const mesh of meshes){
   let g=geometry.get(mesh);if(!g){const own=mesh.geometry.clone();g={old:mesh.geometry,own};geometry.set(mesh,g);mesh.geometry=own}
   const a=g.own.attributes.position,b=g.own.attributes.normal,index:number[]=[],much:number[]=[],slope:number[]=[],at:number[]=[],normal:number[]=[]
   for(let i=0;i<a.count;i++){
    d.subVectors(p.fromBufferAttribute(a,i),mid);const far=d.length();if(far>feel.far)continue
    const s=d.dot(up);if(mesh===leather&&Math.abs(s)<.008&&far<.03)top=Math.max(top,d.dot(out))
    // Another strap that only passes near by does not go along.
    const w=Math.exp(-((far/feel.wide)**2))*(1-(far/feel.far)**4);index.push(i);much.push(w);slope.push(-2*s/feel.wide**2*w);at.push(p.x,p.y,p.z);n.fromBufferAttribute(b,i);normal.push(n.x,n.y,n.z)
   }
   if(index.length)parts.push({mesh,...g,index,much:Float32Array.from(much),slope:Float32Array.from(slope),at:Float32Array.from(at),normal:Float32Array.from(normal)})
  }
  const own={at:mid.addScaledVector(out,top),out,up,nose,parts,now:V()};sides.set(side,own);return own
 }
 return {
  // Where the strap is now, in the barn, as it lies when nobody holds it.
  at(side:1|-1,o:Held):Held|undefined{
   const s=find(side);if(!s)return
   whole.multiplyMatrices(l.root.matrix,l.head.matrix);o.at.copy(s.at).applyMatrix4(whole);o.out.copy(s.out).transformDirection(whole);o.up.copy(s.up).transformDirection(whole);o.nose.copy(s.nose).transformDirection(whole);return o
  },
  // `shut` is how far the fingers are round it, `pull` what the hand takes with it, in metres in the barn.
  give(side:1|-1,shut:number,pull?:T.Vector3){
   const s=sides.get(side);if(!s)return 0
   const go=d.copy(s.out).multiplyScalar(feel.stands*shut);if(pull)go.add(p.copy(pull).transformDirection(whole.multiplyMatrices(l.root.matrix,l.head.matrix).invert()).multiplyScalar(pull.length()*shut))
   if(go.distanceTo(s.now)<2e-5)return s.now.dot(s.out);s.now.copy(go);const high=go.dot(s.out)
   for(const q of s.parts){
    const a=q.own.attributes.position as T.BufferAttribute,b=q.own.attributes.normal as T.BufferAttribute
    q.index.forEach((i,k)=>{
     const w=q.much[k];a.setXYZ(i,q.at[3*k]+go.x*w,q.at[3*k+1]+go.y*w,q.at[3*k+2]+go.z*w)
     n.set(q.normal[3*k],q.normal[3*k+1],q.normal[3*k+2]);n.addScaledVector(s.up,-n.dot(s.out)*high*q.slope[k]).normalize();b.setXYZ(i,n.x,n.y,n.z)
    });a.needsUpdate=b.needsUpdate=true
   }
   return high
  },
  dispose(){forget();collar=undefined}
 }
}
