// The hairs round the lips that one sees only when he eats out of the hand: short stiff ones
// close together on the edge of both lips, and between them the long feelers with which he
// finds what he cannot see, since his nose is in the way of his eyes. They grow out of the
// skin as it is drawn, go with it, and bend on whatever the lips lie on (horse/face-skin.ts).
import * as T from 'three'
import {V,rand} from '../../mesh'
import {single} from '../../hair'
import {withFace} from '../../horse/face-skin'
import {filmOf} from '../../hide'

const steps=7
export function feelers(horse:T.SkinnedMesh,pale:boolean,seed=1){
 const film=filmOf(horse.material as T.Material),g=horse.geometry,built=!!g.attributes.rest,rest=g.attributes.rest??g.attributes.position,at=g.attributes.position,nor=g.attributes.normal,I=g.attributes.skinIndex,W=g.attributes.skinWeight,jaw=horse.skeleton.bones.findIndex(b=>b.name==='Jaw')
 if(!film||jaw<0||!nor)return
 const r=rand(seed*13+7),p:number[]=[],n:number[]=[],c:number[]=[],si:number[]=[],sw:number[]=[],was:number[]=[],idx:number[]=[],places:{i:number,low:boolean,edge:number}[]=[]
 for(let i=0;i<rest.count;i++){
  const x=rest.getX(i),y=rest.getY(i);if(x<1.33||y>1.56)continue
  const a=(x-1.300)*.727-(y-1.522)*.687,o=(x-1.300)*.687+(y-1.522)*.727;if(a<.055||a>.175||o>.046||o<-.036)continue
  let w=0;for(let k=0;k<4;k++)if(I.getComponent(i,k)===jaw)w+=W.getComponent(i,k);places.push({i,low:w>.5,edge:Math.abs(o)})
 }
 if(!places.length)return
 const N=V(),D=V(),S=V(),A=V(),ahead=V(.727,-.687,0),down=V(-.687,-.727,0)
 const roots:T.Vector3[]=[]
 for(let q=0;q<900&&roots.length<150;q++){
  const s=places[Math.floor(r()*places.length)],long=roots.length<38,{i,low}=s,root=V().fromBufferAttribute(rest,i);if(roots.some(o=>o.distanceTo(root)<(long?.0085:.0034)))continue
  N.fromBufferAttribute(nor,i).normalize()
  // None grow on the inner side of the lips.
  if(N.dot(ahead)<-.35||(!low&&N.dot(down)>.55)||(low&&N.dot(down)<-.35))continue
  roots.push(root)
  const size=(long?.024+.026*r():.006+.011*r())*(s.edge>.03&&!long?.7:1),thick=long?.42:.27
  D.copy(N).multiplyScalar(.80).addScaledVector(ahead,.35+.25*r()).addScaledVector(down,low?.25:.10);D.x+=(r()-.5)*.7;D.y+=(r()-.5)*.7;D.z+=(r()-.5)*.9;D.normalize()
  S.crossVectors(D,N);if(S.lengthSq()<1e-4)S.set(0,0,1);S.normalize();const bend=(r()-.3)*.5,first=p.length/3
  for(let k=0;k<=steps;k++){
   const u=k/steps,h=.0006*thick*(1-.8*u);A.fromBufferAttribute(at,i).addScaledVector(D,size*u).addScaledVector(ahead,size*bend*u*u).addScaledVector(down,size*.22*u*u)
   for(const e of [-1,1]){p.push(A.x+S.x*h*e,A.y+S.y*h*e,A.z+S.z*h*e);n.push(S.x*e,S.y*e,S.z*e);c.push(1,u,0,thick*(1-.8*u));was.push(rest.getX(i)+A.x-at.getX(i),rest.getY(i)+A.y-at.getY(i),rest.getZ(i)+A.z-at.getZ(i));for(let j=0;j<4;j++){si.push(I.getComponent(i,j));sw.push(W.getComponent(i,j))}}
   if(k<steps){const b=first+2*k;idx.push(b,b+1,b+2,b+1,b+3,b+2)}
  }
 }
 const o=new T.BufferGeometry();for(const [k,v,m] of [['position',p,3],['normal',n,3],['color',c,4],['skinWeight',sw,4]] as const)o.setAttribute(k,new T.Float32BufferAttribute(v,m))
 o.setAttribute('skinIndex',new T.Uint16BufferAttribute(si,4));if(built)o.setAttribute('rest',new T.Float32BufferAttribute(was,3));o.setIndex(idx)
 const m=new T.SkinnedMesh(o,withFace(single(pale?0x9a8f84:0x3a2c23),film,jaw,built));(m.material as T.Material).side=T.DoubleSide;m.name='whiskers';m.bind(horse.skeleton,new T.Matrix4());m.frustumCulled=false;m.receiveShadow=true;return m
}
