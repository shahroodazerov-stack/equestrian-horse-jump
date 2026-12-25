// Post and rail that has stood for some years, a gate, and a water trough.
import * as T from 'three'
import {thrifty} from '../../lite'
import {V,rand} from '../../mesh'
import type {Skins} from '../../country-fence'
import {field} from './meadow-plan'

// A beam of split wood between two points: a box with a grain along it, a
// little thicker and thinner, and never quite straight.
// `s` is a shorter list of triangles for its shade.
export type Wood={p:number[],n:number[],u:number[],c:number[],i:number[],s?:number[]}
export function beam(out:Wood,a:T.Vector3,b:T.Vector3,w:number,h:number,tone:number,q:()=>number,parts=1){
 const d=b.clone().sub(a),l=d.length();d.normalize();const side=V().crossVectors(d,abs_(d.y)>.8?V(1,0,0):V(0,1,0)).normalize(),up=V().crossVectors(side,d),from=q()*3,row=q()
 const ring:[number,number][]=[[-.5,-.38],[-.38,-.5],[.38,-.5],[.5,-.38],[.5,.38],[.38,.5],[-.38,.5],[-.5,.38]],first=out.p.length/3,bow=(q()-.5)*.03*parts,m=ring.length
 for(let k=0;k<=parts;k++){const t=k/parts,s=1+.10*(q()-.5),c=a.clone().addScaledVector(d,l*t).addScaledVector(up,bow*4*t*(1-t));for(let j=0;j<=m;j++){const [x,y]=ring[j%m],v=c.clone().addScaledVector(side,x*w*s).addScaledVector(up,y*h*s),f=side.clone().multiplyScalar(x/Math.max(w,.01)).addScaledVector(up,y/Math.max(h,.01)).normalize();out.p.push(v.x,v.y,v.z);out.n.push(f.x,f.y,f.z);out.u.push(row+j/m*.35,from+l*t*.42);const g=tone*(.90+.2*q());out.c.push(g,g*.985,g*.95)}}
 for(let k=0;k<parts;k++)for(let j=0;j<m;j++){const o=first+k*(m+1)+j;out.i.push(o,o+m+1,o+1,o+1,o+m+1,o+m+2)}
 if(out.s)for(let k=0;k<parts;k+=2)for(let j=0;j<m;j+=2){const o=first+k*(m+1)+j,e=first+Math.min(parts,k+2)*(m+1)+j;out.s.push(o,e,o+2,o+2,e,e+2)}
 for(const k of [0,parts]){const o=out.p.length/3,c=k?b:a,f=k?d:d.clone().negate();for(let j=0;j<m;j++){const e=3*(first+k*(m+1)+j);out.p.push(out.p[e],out.p[e+1],out.p[e+2]);out.n.push(f.x,f.y,f.z);out.u.push(row+ring[j][0]*.1,from+ring[j][1]*.1);out.c.push(tone*.9,tone*.86,tone*.78)}void c;for(let j=1;j<m-1;j++)k?out.i.push(o,o+j+1,o+j):out.i.push(o,o+j,o+j+1)}
}
const abs_=Math.abs
export function furniture(root:T.Object3D,ground:(x:number,z:number)=>number,skin:Skins,low:boolean){
 const q=rand(77),sides:Wood[]=[],{x0,x1,z0,z1,gate,trough}=field,gap=2.75
 const run=(ax:number,az:number,bx:number,bz:number,open?:[number,number])=>{
  // Each side is a thing of its own, so that nobody pays for the rails behind his back.
  const out:Wood={p:[],n:[],u:[],c:[],i:[],s:[]};sides.push(out)
  const l=Math.hypot(bx-ax,bz-az),n=Math.round(l/gap),posts=Array.from({length:n+1},(_,i)=>{const t=i/n,x=ax+(bx-ax)*t,z=az+(bz-az)*t;return V(x,ground(x,z),z)}).filter(p=>!open||p.x<open[0]+.1||p.x>open[1]-.1)
  posts.forEach((p,i)=>{
   const lean=V((q()-.5)*.07,1.30+.06*q(),(q()-.5)*.07);beam(out,p.clone().add(V(0,-.2,0)),p.clone().add(lean),.125,.115,.62+.2*q(),q)
   const next=posts[i+1];if(!next||next.distanceTo(p)>gap*1.6)return
   for(const h of [.48,.84,1.19])beam(out,p.clone().add(V(0,h+(q()-.5)*.035,0)),next.clone().add(V(0,h+(q()-.5)*.035,0)),.045,.105,.66+.24*q(),q,low?1:4)
  })
 }
 const open:[number,number]=[gate-1.85,gate+1.85]
 run(x0,z1,open[0],z1);run(open[1],z1,x1,z1);run(x1,z1,x1,z0);run(x1,z0,x0,z0);run(x0,z0,x0,z1)
 for(const out of sides){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(out.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(out.n,3));g.setAttribute('uv',new T.Float32BufferAttribute(out.u,2));g.setAttribute('color',new T.Float32BufferAttribute(out.c,3));g.setIndex(out.i);g.userData.lite=new T.BufferAttribute(new Uint32Array(out.s!),1)
  const rails=new T.Mesh(g,skin.timber);rails.name='Post and rail';rails.castShadow=rails.receiveShadow=true;root.add(rails);thrifty(rails)
 }
 // --- a gate of galvanised tube, and the trough of the same stuff
 const zinc=new T.MeshStandardMaterial({color:0x8d9492,roughness:.46,metalness:.75}),tubes:T.BufferGeometry[]=[],y=ground(gate,z1),tube=(a:T.Vector3,b:T.Vector3,r:number)=>{const c=new T.CylinderGeometry(r,r,a.distanceTo(b),10,1);c.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize())).translate((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2);tubes.push(c)}
 for(const h of [.18,.42,.66,.90,1.18])tube(V(gate-1.75,y+h,z1),V(gate+1.75,y+h,z1),h>1?.024:.019);for(const x of [-1.75,0,1.75])tube(V(gate+x,y+.18,z1),V(gate+x,y+1.18,z1),.021);tube(V(gate-1.75,y+.18,z1),V(gate,y+1.18,z1),.017)
 const swing=new T.Group(),bars=new T.Mesh(join(tubes.splice(0)),zinc);swing.position.set(gate-1.75,0,z1);bars.position.set(1.75-gate,0,-z1);bars.name='Gate';bars.castShadow=bars.receiveShadow=true;swing.add(bars);root.add(swing)       // it hangs on its left post and can be opened
 const [tx,tz]=trough,ty=ground(tx,tz),wall=(x:number,h:number,z:number,w:number,t:number,d:number)=>tubes.push(new T.BoxGeometry(w,t,d).translate(tx+x,ty+h,tz+z))
 wall(0,.34,-.31,1.9,.44,.012);wall(0,.34,.31,1.9,.44,.012);wall(-.95,.34,0,.012,.44,.62);wall(.95,.34,0,.012,.44,.62);wall(0,.13,0,1.9,.012,.62);wall(0,.565,-.32,1.96,.03,.035);wall(0,.565,.32,1.96,.03,.035);wall(-.965,.565,0,.035,.03,.66);wall(.965,.565,0,.035,.03,.66);for(const x of [-.7,.7])wall(x,.06,0,.09,.13,.56)
 const merged=join(tubes);const metal=new T.Mesh(merged,zinc);metal.name='Trough';metal.castShadow=metal.receiveShadow=true;root.add(metal)
 const water=new T.Mesh(new T.PlaneGeometry(1.88,.60).rotateX(-Math.PI/2).translate(tx,ty+.49,tz),new T.MeshStandardMaterial({color:0x141a16,roughness:.04,metalness:0,envMapIntensity:1}));water.name='Water';root.add(water)
 for(const k of ['bark','stone','birch','ends','earth'] as const)skin[k].dispose()
 return {trough:V(tx,ty+.49,tz-.1),gate:swing}
}
function join(list:T.BufferGeometry[]){
 const p:number[]=[],n:number[]=[],i:number[]=[];for(const g of list){const o=p.length/3;p.push(...g.attributes.position.array);n.push(...g.attributes.normal.array);for(const k of g.index!.array)i.push(k+o);g.dispose()}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setIndex(i);return g
}
