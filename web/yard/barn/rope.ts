// A cotton lead rope of three strands: from the ring under the chin, through
// the fist, and what is left over hangs down. It has a length, so it sags when
// there is some to spare and lies in one line when there is none.
import * as T from 'three'
import {V} from '../../mesh'
import {engineRope} from '../../engine/rope'

const {PI,sin,cos,sqrt,max,min,exp}=Math
const rope={thick:.0078,lay:.043,rows:560,ring:12,tail:.62}
export type Rope=ReturnType<typeof lay>
export function lay(world:T.Object3D,colour=new T.Color(.40,.34,.25),second=new T.Color(.045,.075,.10)){
 const {rows,ring,thick}=rope,nv=(rows+1)*(ring+1),pos=new T.BufferAttribute(new Float32Array(3*nv),3).setUsage(T.DynamicDrawUsage),nor=new T.BufferAttribute(new Float32Array(3*nv),3).setUsage(T.DynamicDrawUsage),col=new Float32Array(3*nv),idx:number[]=[]
 for(let i=0;i<rows;i++)for(let j=0;j<ring;j++){const k=i*(ring+1)+j;idx.push(k,k+1,k+ring+1,k+1,k+ring+2,k+ring+1)}
 const g=new T.BufferGeometry();g.setAttribute('position',pos);g.setAttribute('normal',nor);g.setAttribute('color',new T.BufferAttribute(col,3));g.setIndex(idx)
 const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.94}),mesh=new T.Mesh(g,m);
 // On the outline of a thin strand the colour is read a little outside of it, and there it can fall below nothing.
 m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>','diffuseColor.rgb*=clamp(vColor.rgb,0.,1.);')}
 mesh.castShadow=mesh.receiveShadow=true;mesh.frustumCulled=false;mesh.name='Rope';world.add(mesh)
 const p=V(),q=V(),t=V(),n=V(1,0,0),b=V(),line=Array.from({length:rows+1},()=>V())
 const own=engineRope(g,rows,ring,{thick,lay:rope.lay,hangs:rope.tail,colour,second})
 // `from` the ring, `into` and `out` the two ends of the fist, `long` the rope
 // between ring and hand. `clock` in seconds: with the engine the rope has a
 // weight, and swings on from where it was in the picture before.
 function set(from:T.Vector3,into:T.Vector3,out:T.Vector3,long:number,swing:T.Vector3,spare?:readonly [T.Vector3,T.Vector3],clock?:number){
  if(own){own.lay(from,into,out,long,swing,spare,clock);return}
  const d=from.distanceTo(into),L=max(long,d*1.0006),sag=d*sqrt(.375*(L/d-1)),knots:T.Vector3[]=[]
  // A hanging rope is close to a parabola as long as it is not very slack.
  for(let k=0;k<=9;k++){const u=k/10;knots.push(from.clone().lerp(into,u).add(V(0,-4*sag*u*(1-u),0)).addScaledVector(swing,L>d*1.01?4*u*(1-u)*.8:0))}
  knots.push(into.clone(),out.clone())
  const down=out.clone().sub(into).normalize()
  // What is left over lies in the other hand, in a bight that hangs between the two.
  if(spare){
   const [a,b]=spare,far=out.distanceTo(a);for(const u of [.12,.30,.52,.74,.90])knots.push(out.clone().lerp(a,u).add(V(0,-.62*far*(u*(1-u))**.8-.012,0)).addScaledVector(down,.085*max(0,1-u*3.2)).addScaledVector(swing,u*(1-u)*.8))
   const away=b.clone().sub(a).normalize();knots.push(a.clone(),b.clone());for(const s of [.05,.13,.22,.30])knots.push(b.clone().addScaledVector(away,.032*(1-exp(-s*22))).add(V(.012*sin(s*20),-s,.0)).addScaledVector(swing,s*s*2.2))
  }else for(const [s,w] of [[.07,.75],[.17,.32],[.32,.10],[.47,.03],[rope.tail,.0]])knots.push(out.clone().add(V(0,-s,0)).addScaledVector(down,.10*(1-w)).addScaledVector(swing,s*s*2.2))
  const curve=new T.CatmullRomCurve3(knots,false,'centripetal');curve.arcLengthDivisions=300
  const length=curve.getLength();for(let i=0;i<=rows;i++)curve.getPointAt(i/rows,line[i])
  n.set(1,0,0)
  for(let i=0;i<=rows;i++){
   t.subVectors(line[min(rows,i+1)],line[max(0,i-1)]).normalize();n.addScaledVector(t,-n.dot(t)).normalize();b.crossVectors(t,n)
   const s=length*i/rows,turn=2*PI*s/rope.lay,end=i>rows-3?.75:1
   for(let j=0;j<=ring;j++){
    const a=j/ring*2*PI,k=3*(i*(ring+1)+j),w=3*(a-turn/3*1),c=cos(w),r=thick*(1+.13*(c-.35*c*c))*end,slope=.13*3*sin(w)*(1-.7*c)
    q.copy(n).multiplyScalar(cos(a)).addScaledVector(b,sin(a));p.copy(n).multiplyScalar(-sin(a)).addScaledVector(b,cos(a))
    pos.array[k]=line[i].x+q.x*r;pos.array[k+1]=line[i].y+q.y*r;pos.array[k+2]=line[i].z+q.z*r
    // Each strand is round of its own and runs across the rope.
    q.addScaledVector(p,slope).addScaledVector(t,-slope*thick*2*PI/rope.lay).normalize();nor.array[k]=q.x;nor.array[k+1]=q.y;nor.array[k+2]=q.z
    const strand=((Math.floor((w+PI)/(2*PI))%3)+3)%3,o=strand===1?second:colour,f=.42+.58*Math.pow(.5+.5*c,.7),fuzz=.86+.28*((sin(k*12.9898)*43758.5)%1+1)%1
    col[k]=o.r*f*fuzz;col[k+1]=o.g*f*fuzz;col[k+2]=o.b*f*fuzz
   }
  }
  pos.needsUpdate=nor.needsUpdate=true;g.attributes.color.needsUpdate=true
 }
 return {mesh,set,dispose(){world.remove(mesh);g.dispose();m.dispose()}}
}
