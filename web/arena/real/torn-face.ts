// A bank that horses slide down: turf torn off in runs, clods of earth below them, and grass that nobody can mow at that angle.
import * as T from 'three'
import type {P3} from '../body'
import {bareAt,drift,ease} from '../sward'
const {sin,cos,min,max,abs}=Math
// Nobody can mow at that angle. Away from the runs the turf is fine and its leaves are drawn by the ground; between them stand tufts of
// real leaves a hand long that start upright and fall over downhill, dry and the colour of straw where they hang over the earth.
let blades:T.MeshLambertMaterial|undefined
type Scar=readonly [number,number,number,number]
// box: from x, to x, from z, to z. at: the point from which one counts the metres to the eye. fall: which way the slope goes down there.
export function hang(root:T.Object3D,h:(x:number,z:number)=>number,r:()=>number,hill:T.Mesh,o:{scar:Scar,box:readonly [number,number,number,number],tufts:number,at:P3,far?:number,fall?:(x:number,z:number)=>number|undefined,straw?:(x:number,z:number)=>number,light?:P3}){
 const {scar:torn,box}=o,[lr,lg,lb]=o.light??[1,1,1]
 if(!blades){blades=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,name:'Long grass on the wall'})
  // A leaf takes its light from the slope it lies on, whichever face it shows.
  blades.onBeforeCompile=e=>{e.fragmentShader=e.fragmentShader.replace('#include <normal_fragment_begin>','float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')};blades.customProgramCacheKey=()=>'wall-grass'}
 const spots:{x:number;z:number;s:number;c:T.Color;down:number}[][]=[[],[],[]]
 for(let i=0;i<o.tufts;i++){
  const x=box[0]+(box[1]-box[0])*r(),z=box[2]+(box[3]-box[2])*r(),down=o.fall?o.fall(x,z):0;if(down===undefined)continue;const t=bareAt(torn,x,z),out=t>.03;if(r()>(out?.62*(1-ease(.08,.55,t)):t>-.24?1:.80))continue
  // It grows in cushions: pale and lush where nobody has trodden for a week, thin and dark between them.
  const worn=max(ease(-.40,.15,t),o.straw?o.straw(x,z):0),lush=drift(x*1.5+9,z*1.2+4),dry=r()<.07+.62*worn,k=(.66+.52*r())*(dry?1:.92)*(.62+.80*lush),e=1-min(1,abs(t)/.3)
  spots[i%3]!.push({x,z,down,s:(out?.70:.80+.75*lush)+.50*r()+.38*e*(out?1:.4),c:dry?new T.Color().setRGB(.98*k*lr,.74*k*lg,.80*k*lb):new T.Color().setRGB((.56+.20*r())*k*lr,.79*k*lg,.62*k*lb)})}
 const all=new T.Group();all.name='Long grass on the wall';root.add(all)
 for(const [kind,list] of spots.entries()){
  // The leaves of a tuft do not stand in one point like a brush: their feet cover a hand's breadth, most lie down the slope, and one in six has dried.
  // One tuft in three has every bend of its leaves, the others stand behind and between with one less. All of them end in a point.
  const p:number[]=[],n:number[]=[],c:number[]=[],index:number[]=[],segments=kind?2:3
  for(let q=0;q<11;q++){
   const a=(r()+r()+r()-1.5)*.95,d=.115*Math.sqrt(r()),old=r()<.17,b=r()*6.283,l=.11+.15*r(),w=.0019+.0018*r(),k=.75+.5*r(),start=1.0+.55*r(),stop=-.92*cos(a)-.05+.35*r()*r();let x=d*cos(b),y=-.012,z=d*sin(b)
   for(let i=0;i<=segments;i++){const u=i/segments,o=p.length/3,tip=i===segments,wide=w*(1-.55*u*u),f=(.42+.58*min(1,u*2.2))*k
    if(tip)p.push(x,y,z);else p.push(x-wide*cos(a),y,z+wide*sin(a),x+wide*cos(a),y,z-wide*sin(a));for(let e=tip?1:0;e<2;e++){n.push(.18*sin(a),.80,.56);if(old)c.push(.330*f,.262*f,.118*f);else c.push(.232*f,.288*f,.066*f)}
    if(!tip){index.push(o,o+1,o+2);if(i<segments-1)index.push(o+2,o+1,o+3)}
    const turn=start+(stop-start)*min(1,(u+.5/segments)*1.25),step=l/segments;x+=step*cos(turn)*sin(a);z+=step*cos(turn)*cos(a);y+=step*sin(turn)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(index)
  const e=new T.InstancedMesh(g,blades,list.length),m=new T.Matrix4(),turn=new T.Quaternion(),up=new T.Vector3(0,1,0)
  list.forEach((q,i)=>{e.setMatrixAt(i,m.compose(new T.Vector3(q.x,h(q.x,q.z),q.z),turn.setFromAxisAngle(up,q.down+(r()+r()-1)*1.3),new T.Vector3(q.s*(r()<.5?-1:1),q.s,q.s)));e.setColorAt(i,q.c)})
  e.receiveShadow=true;e.computeBoundingSphere();all.add(e)}
 // From across the meadow nobody can tell them from the ground.
 const eye=new T.Vector3(),at=new T.Vector3(...o.at),far=o.far??55,seen=(lens:T.Camera)=>{if((lens as T.PerspectiveCamera).isPerspectiveCamera)all.visible=eye.setFromMatrixPosition(lens.matrixWorld).distanceTo(at)<far};all.userData.seen=seen;hill.onBeforeRender=(_r,_s,lens)=>seen(lens)
}
// What the hooves break out of the slope: clods as large as a fist, a few as a head, thickest at the foot of the strip.
export function clods(root:T.Object3D,m:T.Material,h:(x:number,z:number)=>number,r:()=>number,{scar:torn,wide,z0,deep,most}:{scar:Scar,wide:number,z0:number,deep:number,most:number}){
 const p:number[]=[],index:number[]=[],ball=new T.IcosahedronGeometry(1,1),v=ball.getAttribute('position'),n=v.count,turn=new T.Matrix4(),at=new T.Vector3()
 for(let i=0,q=0;i<4*most&&q<most;i++){
  const x=torn[0]+(r()-.5)*wide,z=z0+deep*r()**.7;if(bareAt(torn,x,z)<.12)continue
  const s=.009+.052*r()**4,seed=q++*7.3,y=h(x,z)+s*.05,o=p.length/3;turn.makeRotationFromEuler(new T.Euler(r()*6,r()*6,r()*6))
  for(let k=0;k<n;k++){at.fromBufferAttribute(v,k);const d=.72+.62*drift(at.x*1.7+seed,at.y*1.7+at.z*1.3+seed);at.multiplyScalar(s*d).applyMatrix4(turn);at.y*=.72;p.push(x+at.x*1.15,y+at.y,z+at.z);index.push(o+k)}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(index);g.computeVertexNormals()
 const e=new T.Mesh(g,m);e.name='Clods on the wall';e.castShadow=e.receiveShadow=true;root.add(e)
}
