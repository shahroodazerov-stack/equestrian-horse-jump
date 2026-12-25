// The clippers in the hand, and the hair that falls from them. Steel head, a body as
// thick as a wrist, a cable that hangs down behind. The hair comes off in locks, tumbles
// down the side of the horse and stays where it lands, on the floor of the aisle.
import * as T from 'three'
import {V,clip,mix,rand} from '../../mesh'
import {grip} from './grip'
import {blade,felted} from './shear'

const {PI,sin,cos}=Math
// Off the horse it is the colour of the winter coat: dull, and lighter than the horse looks if it is a dark one.
export const shorn=(tone:T.Color)=>{const v=tone.r*.3+tone.g*.6+tone.b*.1,up=mix(1.75,1.35,clip(v/.32));return new T.Color(mix(tone.r,v*1.20,.44)*up+.010,mix(tone.g,v,.44)*up+.0075,mix(tone.b,v*.82,.44)*up+.0050)}
export type Clippers=ReturnType<typeof clippers>
export function clippers(world:T.Object3D,hair:T.Color){
 const hand=grip(world),tool=new T.Group(),steel=new T.MeshStandardMaterial({color:0xb9bcbe,roughness:.30,metalness:1}),dark=new T.MeshStandardMaterial({color:0x24272b,roughness:.46}),rubber=new T.MeshStandardMaterial({color:0x0d0e10,roughness:.72})
 hand.take('dandy');for(const g of hand.root.children.slice(1))g.visible=false
 const put=(g:T.BufferGeometry,m:T.Material,x=0,y=0,z=0,rx=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.rotation.x=rx;o.castShadow=o.receiveShadow=true;tool.add(o);return o}
 // The body, turned on a lathe and pressed flat a little. Its front end is at the head.
 const shape=[[0,-.205],[.013,-.204],[.0175,-.198],[.0195,-.17],[.0205,-.12],[.0225,-.085],[.0245,-.062],[.0235,-.050],[.0205,-.044],[0,-.044]].map(([r,z])=>new T.Vector2(r,z)),body=new T.LatheGeometry(shape,28).rotateX(PI/2);body.scale(1.10,.92,1);put(body,dark,0,.021,0)
 for(const z of [-.186,-.180,-.174])put(new T.TorusGeometry(.0196,.0011,6,28).scale(1.10,.92,1),rubber,0,.021,z)
 put(new T.CylinderGeometry(.0065,.0052,.030,14).rotateX(PI/2),rubber,0,.021,-.218)
 // The steel neck that widens to the blades, a screw on it, and two combs that work against each other.
 const neck=new T.Shape([[-.021,-.050],[.021,-.050],[.027,-.034],[blade*.93,-.019],[blade*.93,-.009],[-blade*.93,-.009],[-blade*.93,-.019],[-.027,-.034]].map(([x,z])=>new T.Vector2(x,z)))
 put(new T.ExtrudeGeometry(neck,{depth:.010,bevelEnabled:true,bevelSize:.0016,bevelThickness:.0016,bevelSegments:2}).rotateX(PI/2),steel,0,.020,0)
 put(new T.CylinderGeometry(.0085,.0092,.010,20),steel,0,.0245,-.030);put(new T.BoxGeometry(.012,.0012,.0018),rubber,0,.0298,-.030)
 const teeth=(n:number,y:number,long:number)=>{const g=new T.CylinderGeometry(.0009,.0017,long,5).rotateX(PI/2),o=new T.InstancedMesh(g,steel,n),m=new T.Matrix4();for(let i=0;i<n;i++)o.setMatrixAt(i,m.makeTranslation((i/(n-1)-.5)*2*(blade-.003),y,-.010+long/2));o.castShadow=true;tool.add(o);return o}
 teeth(27,.0035,.024);const upper=teeth(14,.0080,.016)
 // What has just come off rides on the head until it slides down.
 const lock=locks(rand(77)),heap=new T.Group(),fluff=new T.MeshStandardMaterial({color:shorn(hair),roughness:.95,vertexColors:true,side:T.DoubleSide}),q=rand(5);for(let i=0;i<9;i++){const o=new T.Mesh(lock,fluff);o.position.set((q()-.5)*blade*1.5,.016+.006*q(),-.004-.018*q());o.rotation.set(.4*q(),PI*2*q(),.5*(q()-.5));heap.add(o)}tool.add(heap)
 // Held over the top of the body, the thumb on one side. The head points the way it goes.
 hand.root.add(tool);const palm=hand.root.children[0];palm.position.add(V(0,.012,-.128));tool.rotation.x=.19
 // The cable swings out of the picture below.
 const line=new T.BufferGeometry(),n=26,ring=7,at=new Float32Array(3*(n+1)*(ring+1)),nor=new Float32Array(at.length),idx:number[]=[];for(let i=0;i<n;i++)for(let j=0;j<ring;j++){const a=i*(ring+1)+j;idx.push(a,a+ring+1,a+1,a+1,a+ring+1,a+ring+2)}
 line.setAttribute('position',new T.BufferAttribute(at,3).setUsage(T.DynamicDrawUsage));line.setAttribute('normal',new T.BufferAttribute(nor,3).setUsage(T.DynamicDrawUsage));line.setIndex(idx);const cable=new T.Mesh(line,rubber);cable.castShadow=true;cable.frustumCulled=false;world.add(cable)
 const a=V(),b=V(),c=V(),d=V(),p=V(),t=V(),u=V(),v=V(),end=V(),ride=V();let still=true
 function hang(){
  a.set(0,.021,-.230).applyEuler(tool.rotation).applyMatrix4(hand.root.matrix);b.set(0,.0,-.40).applyEuler(tool.rotation).applyMatrix4(hand.root.matrix);d.set(a.x*.6+b.x*.4,Math.max(-.1,a.y-1.15),a.z*.6+b.z*.4);if(still)end.copy(d);end.lerp(d,.06);still=false;c.copy(end).setY(end.y+.55)
  for(let i=0;i<=n;i++){const s=i/n,r=1-s;p.copy(a).multiplyScalar(r*r*r).addScaledVector(b,3*r*r*s).addScaledVector(c,3*r*s*s).addScaledVector(end,s*s*s);t.copy(b).sub(a).multiplyScalar(r*r).addScaledVector(u.copy(c).sub(b),2*r*s).addScaledVector(v.copy(end).sub(c),s*s).normalize();u.set(-t.y,t.x,.001).normalize();v.crossVectors(t,u)
   for(let j=0;j<=ring;j++){const w=j/ring*2*PI,k=3*(i*(ring+1)+j),x=u.x*cos(w)+v.x*sin(w),y=u.y*cos(w)+v.y*sin(w),z=u.z*cos(w)+v.z*sin(w);nor[k]=x;nor[k+1]=y;nor[k+2]=z;at[k]=p.x+.0042*x;at[k+1]=p.y+.0042*y;at[k+2]=p.z+.0042*z}}
  line.attributes.position.needsUpdate=line.attributes.normal.needsUpdate=true
 }
 return {
  hand,tool,
  lay(spot:T.Vector3,normal:T.Vector3,elbow:T.Vector3,shoulder:T.Vector3,press:number,load:number,time:number,skate=0){
   // With the hair the teeth find nothing: the head rides up on the coat, tips back and chatters.
   if(skate>.01)spot=ride.copy(spot).addScaledVector(normal,skate*(.013+.004*Math.abs(sin(time*27))));
   hand.lay(spot,normal,elbow,shoulder,press);tool.rotation.x=.19-skate*(.26+.05*sin(time*41));tool.rotation.z=.05*skate*sin(time*33+1);upper.position.x=.0018*sin(time*310);tool.position.set(.0003*sin(time*290),-.044+.004*(1-press),.0003*sin(time*331));const full=clip(load);heap.visible=full>.05;heap.scale.set(.5+.5*full,.25+.9*full,.5+.6*full);hang()
  },
  show(on:boolean){hand.show(on);cable.visible=on},
  dispose(){world.remove(cable);line.dispose();tool.traverse(o=>{if(o instanceof T.Mesh)o.geometry.dispose()});for(const m of [steel,dark,rubber,fluff])m.dispose();hand.dispose()}
 }
}
// One lock: some sixty hairs that were cut together and still lie together, all bent the
// same way, thick at the cut and thin at the tips. A few have come loose from it.
function locks(r:()=>number,hairs=58){
 const p:number[]=[],n:number[]=[],c:number[]=[],f:number[]=[],common=(r()-.5)*.5
 for(let i=0;i<hairs;i++){
  const off=i%9===8,x=(r()+r()-1)*.0125,y=.007*r()*r(),long=.030+.022*r(),from=.018*r(),turn=common+(r()-.5)*(off?1.5:.34),curl=.003+.010*r()*r(),w=.00045+.00035*r(),base=p.length/3,tone=.82+.36*r()
  for(let k=0;k<=4;k++){const u=k/4,z=from+u*long,q=w*(1-u*.8),sx=x*(.45+.55*sin(PI*(.18+.70*u)))+sin(turn)*z+.012*u*u,sy=y*(1-.4*u)+curl*u*u+.0015*sin(u*5+i);p.push(sx-q,sy,z,sx+q,sy,z);n.push(-.35,.93,0,.35,.93,0);const v=tone*(.80+.42*u);c.push(v,v*(.98+.02*u),v*(.95+.02*u),v,v,v*.96);if(k<4){const e=base+2*k;f.push(e,e+2,e+1,e+1,e+2,e+3)}}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(f);return g
}
export type Fallen=ReturnType<typeof fallen>
// What has fallen a while ago is a soft heap: a cloth of felt with a hill wherever locks have
// landed, and the last ones lie loosely on top of it.
const cell=.05,side_=56
// Where it gets thin only single tufts of it are left, and the floor shows between them.
const feathered=(m:T.MeshStandardMaterial)=>{
 m.onBeforeCompile=s=>{
  s.vertexShader='varying float thick_;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nthick_=position.y;')
  s.fragmentShader='varying float thick_;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
   float felt_=texture2D(map,vMapUv*2.7).g*.6+texture2D(map,vMapUv*.63+.4).g*.4,holds_=smoothstep(.000,.030,thick_);if(holds_<1.12*(1.-felt_)+.02)discard;diffuseColor.rgb*=.72+.28*holds_;`)
 }
 m.customProgramCacheKey=()=>'heap-of-hair';return m
}
function heap(world:T.Object3D,hair:T.Color,middle:T.Vector3){
 const n=side_+1,g=new T.PlaneGeometry(side_*cell,side_*cell,side_,side_).rotateX(-PI/2),map=felted(),m=new T.MeshStandardMaterial({color:hair.clone().multiplyScalar(1.45),roughness:1,map,bumpMap:map,bumpScale:3}),o=new T.Mesh(g,feathered(m)),at=g.attributes.position as T.BufferAttribute,high=new Float32Array(n*n),r=rand(91),lump=Float32Array.from({length:n*n},r);let dirty=false
 const lies=(k:number)=>high[k]*(.35+1.1*lump[k])-.013       // thin places are bare floor, so its edge is torn
 const uv=g.attributes.uv as T.BufferAttribute;for(let i=0;i<n*n;i++){uv.setXY(i,at.getX(i)*2.6,at.getZ(i)*2.6);at.setY(i,-.02);at.setX(i,at.getX(i)+(r()-.5)*.02);at.setZ(i,at.getZ(i)+(r()-.5)*.02)}
 o.position.copy(middle);o.receiveShadow=o.castShadow=true;o.name='Heap of hair';o.visible=false;world.add(o)
 const where=(x:number,z:number)=>[(x-middle.x)/cell+side_/2,(z-middle.z)/cell+side_/2]
 return {
  // How high it lies here, over the floor.
  at(x:number,z:number){const [u,v]=where(x,z),i=Math.round(u),j=Math.round(v);return i<0||j<0||i>=n||j>=n?0:Math.max(0,lies(j*n+i))},
  add(x:number,z:number,size:number){
   const [u,v]=where(x,z);for(let j=Math.max(0,Math.floor(v-2));j<=Math.min(n-1,v+3);j++)for(let i=Math.max(0,Math.floor(u-2));i<=Math.min(n-1,u+3);i++){const d=(i-u)**2+(j-v)**2,k=j*n+i;high[k]=Math.min(.085,high[k]+.0050*size*Math.exp(-d*.62)*(1-high[k]/.10))}
   dirty=true},
  send(){if(!dirty)return;dirty=false;o.visible=true;for(let k=0;k<n*n;k++)at.setY(k,lies(k));at.needsUpdate=true;g.computeVertexNormals()},
  dispose(){world.remove(o);g.dispose();m.dispose();map.dispose()}
 }
}
export function fallen(world:T.Object3D,hair:T.Color,most=1000,middle=V()){
 const felt=heap(world,shorn(hair),middle)
 const r=rand(1213),g=locks(r),m=new T.MeshStandardMaterial({color:shorn(hair),roughness:.95,vertexColors:true,side:T.DoubleSide}),o=new T.InstancedMesh(g,m,most),at=Array.from({length:most},()=>({p:V(),v:V(),turn:V(),spin:V(),size:1,state:0})),mat=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),s=V()
 o.castShadow=o.receiveShadow=true;o.frustumCulled=false;o.name='Hair on the floor';o.count=0;world.add(o);let next=0,owed=0,live=0
 const write=(i:number)=>{const h=at[i];o.setMatrixAt(i,mat.compose(h.p,q.setFromEuler(e.set(h.turn.x,h.turn.y,h.turn.z)),s.setScalar(h.size)))}
 return {
  mesh:o,get count(){return o.count},
  // So many locks for so much of the coat, from the blade outwards.
  drop(from:T.Vector3,out:T.Vector3,push:T.Vector3,area:number){
   owed+=area*1500
   while(owed>=1){owed-=1;const h=at[next%most];h.p.copy(from).addScaledVector(out,.015+.02*r()).add(s.set((r()-.5)*.06,(r()-.5)*.03,(r()-.5)*.06));h.v.copy(out).multiplyScalar(.15+.35*r()).addScaledVector(push,.18*r()).add(s.set((r()-.5)*.16,.05*r(),(r()-.5)*.16));h.turn.set(6*r(),6*r(),6*r());h.spin.set((r()-.5)*9,(r()-.5)*7,(r()-.5)*9);h.size=.9+1.1*r()*r();h.state=1;next++;o.count=Math.min(most,Math.max(o.count,next))}
   live=1
  },
  step(dt:number,floor=.004){
   if(!live)return
   live=0
   for(let i=0;i<o.count;i++){
    const h=at[i];if(h.state!==1)continue
    // A lock is light: it falls no faster than a feather that is wet.
    live=1;const k=Math.exp(-dt*4.6);h.v.x*=k;h.v.z*=k;h.v.y=h.v.y*k-9.8*dt*.92;h.p.addScaledVector(h.v,dt);h.p.x+=.05*dt*sin(h.p.y*9+i);h.p.z+=.05*dt*cos(h.p.y*8+i*2);h.turn.addScaledVector(h.spin,dt)
    const high=floor+felt.at(h.p.x,h.p.z);if(h.p.y<=high){h.p.y=high;h.state=2;h.turn.set((r()-.5)*.5,h.turn.y,(r()-.5)*.5);felt.add(h.p.x,h.p.z,h.size)}
    write(i)
   }
   o.instanceMatrix.needsUpdate=true;felt.send()
  },
  // As if somebody had already clipped for an hour: for the picture at the end.
  strew(middle:T.Vector3,wide:number,count:number){
   for(let i=0;i<count*2;i++){
    // It lies in drifts and not in a round spot, most of it under the belly.
    const a=2*PI*r(),d=wide*Math.sqrt(-Math.log(1-r()*.97))*(i%3?.42:.80),x=middle.x+cos(a)*d*1.5+(i%3-1)*.26,z=middle.z+sin(a)*d*.8+(i%3-1)*.12+.07*sin(x*9);if(i%2){felt.add(middle.x+(x-middle.x)*.62,middle.z+(z-middle.z)*.62,.8);continue}
    const h=at[next%most];h.p.set(x,.005+felt.at(x,z),z);h.turn.set((r()-.5)*.5,6*r(),(r()-.5)*.5);h.size=1.1+1.5*r();h.state=2;next++;o.count=Math.min(most,Math.max(o.count,next));write((next-1)%most)
   }
   o.instanceMatrix.needsUpdate=true;felt.send()},
  dispose(){felt.dispose();world.remove(o);g.dispose();m.dispose();o.dispose()}
 }
}
