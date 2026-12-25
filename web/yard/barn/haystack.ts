// Loose hay on the floor of the barn, forked off the bales. The photograph of the barn has
// round bales there, and from where one grooms they are a third of the picture, green and
// smooth as a stone. These heaps stand in front of them: a core that is hay all the way
// through, and stalks that stick out of it, hang over the edge and lie about.
import * as T from 'three'
import {clip,mix,rand} from '../../mesh'
import {scanned} from './things'

const {PI,sin,cos,hypot,floor,sqrt,max}=Math
// Where they stand in the world, how wide they are and how high, in metres.
const heaps=[{x:1.46,z:-5.95,wide:1.42,deep:1.25,high:1.60,part:.66},{x:4.55,z:-7.15,wide:1.10,deep:1.05,high:1.50,part:.34}] as const
const h_=(x:number,y:number)=>{const v=sin(x*127.1+y*311.7)*43758.5453;return v-floor(v)}
const noise=(x:number,y:number)=>{const i=floor(x),j=floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g);return mix(mix(h_(i,j),h_(i+1,j),u),mix(h_(i,j+1),h_(i+1,j+1),u),v)}
export function haystacks(few=false){
 const root=new T.Group(),r=rand(907),parts:T.BufferGeometry[]=[],m=new T.MeshStandardMaterial({map:scanned('straw'),normalMap:scanned('straw-n'),normalScale:new T.Vector2(1.6,1.6),vertexColors:true,roughness:.95,color:new T.Color(.60,.49,.30)});root.name='Haystacks'
 // How high the heap is at a place: steep, and with shoulders where a forkful came down.
 const top=(k:number,u:number,v:number)=>{const e=hypot(u,v),a=Math.atan2(v,u),edge=1+.16*(noise(a*1.6+k*9,3)-.5)+.07*(noise(a*5+k*5,8)-.5),q=e/edge;return q>=1?0:heaps[k].high*(1-q**2.1)**.72*(.90+.20*noise(u*2.3+k*7,v*2.3))+.07*(noise(u*8,v*8+k)-.5)*(1-q)}
 heaps.forEach((h,k)=>{
  const n=few?34:72,g=new T.PlaneGeometry(2.4,2.4,n,n).rotateX(-PI/2),p=g.attributes.position as T.BufferAttribute,uv=g.attributes.uv as T.BufferAttribute,tone=new Float32Array(3*p.count)
  for(let i=0;i<p.count;i++){const u=p.getX(i),v=p.getZ(i),y=top(k,u,v),c=mix(.34,.95,clip(y/h.high))*mix(.75,1.1,noise(u*5+3,v*5));p.setXYZ(i,h.x+u*h.wide,y-.03,h.z+v*h.deep);uv.setXY(i,(u*h.wide+y*.6)/.9,(v*h.deep+y*.8)/.9);tone.set([c,c*.97,c*.90],3*i)}
  g.setAttribute('color',new T.BufferAttribute(tone,3));g.computeVertexNormals();parts.push(g);const core=new T.Mesh(g,m);root.add(core)
 })
 // A stalk is three faces round, a little bent.
 const s=new T.BufferGeometry(),at:number[]=[],to:number[]=[],idx:number[]=[];for(let i=0;i<=3;i++){const u=i/3-.5,y=.16*(.25-u*u);for(let j=0;j<3;j++){const a=j*2*PI/3+PI/2;at.push(u,y+.010*sin(a),.010*cos(a));to.push(0,.6+.6*sin(a),.7*cos(a))}}
 for(let i=0;i<3;i++)for(let j=0;j<3;j++){const a=3*i+j,b=3*i+(j+1)%3;idx.push(a,b,a+3,b,b+3,a+3)}
 s.setAttribute('position',new T.Float32BufferAttribute(at,3));s.setAttribute('normal',new T.Float32BufferAttribute(to,3));s.setIndex(idx)
 const count=few?2600:11000,dry=new T.MeshStandardMaterial({color:0xffffff,roughness:.80}),stalks=new T.InstancedMesh(s,dry,count),o=new T.Object3D(),c=new T.Color(),n=new T.Vector3(),along=new T.Vector3(),side=new T.Vector3(),basis=new T.Matrix4()
 for(let i=0;i<count;i++){
  const k=r()<heaps[0].part?0:1,h=heaps[k],loose=r()<.16,a=2*PI*r(),e=loose?.92+.55*r()**1.8:sqrt(r())*1.02,u=e*cos(a),v=e*sin(a),y=top(k,u,v),d=.03
  // They lie as the heap does there, mostly downhill, and some stand off it.
  n.set(-(top(k,u+d,v)-top(k,u-d,v))/(2*d*h.wide),1,-(top(k,u,v+d)-top(k,u,v-d))/(2*d*h.deep)).normalize()
  along.set(r()-.5,r()-.5,r()-.5).addScaledVector(n,-along.dot(n)).normalize();side.set(n.x,0,n.z);if(!loose&&side.lengthSq()>.02)along.addScaledVector(side.set(n.x*n.y,-(n.x*n.x+n.z*n.z),n.z*n.y).normalize(),.8*r()).normalize()
  along.addScaledVector(n,loose?.05*r():.55*r()**3).normalize();side.crossVectors(along,n).normalize();n.crossVectors(side,along)
  basis.makeBasis(along,n,side);const long=mix(.10,.42,r()**1.5),thick=mix(.16,.42,r());o.quaternion.setFromRotationMatrix(basis);o.position.set(h.x+u*h.wide,max(.006,y-.02)+.03*r()*Number(!loose),h.z+v*h.deep);o.scale.set(long,thick,thick);o.updateMatrix();stalks.setMatrixAt(i,o.matrix)
  // Dry grass, some of it bleached, a little of it brown. Hardly any is still green.
  const lit=mix(.40,1,clip(y/h.high+.25*Number(loose)))*mix(.55,1.05,r()),q=r();stalks.setColorAt(i,q<.10?c.setRGB(.30*lit,.180*lit,.080*lit):q<.13?c.setRGB(.36*lit,.31*lit,.145*lit):q<.40?c.setRGB(.80*lit,.63*lit,.37*lit):c.setRGB(.66*lit,.475*lit,.225*lit))
 }
 stalks.frustumCulled=false;root.add(stalks);root.visible=false
 return {root,show(on:boolean){root.visible=on},dispose(){root.removeFromParent();for(const g of parts)g.dispose();s.dispose();m.dispose();dry.dispose();stalks.dispose()}}
}
