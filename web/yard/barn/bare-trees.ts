// Old oaks in January. Nothing hangs on them any more: a short trunk, limbs that go out
// wide and twist, and twigs that get finer towards the edge of the crown. Snow lies on
// whatever is not steep. Each tree is grown from its number and is always the same.
import * as T from 'three'
import {V,clip,mix,rand} from '../../mesh'

const {PI,sin,cos,max,min,hypot,abs}=Math
type Limb={p:T.Vector3,d:T.Vector3,long:number,r:number,level:number}
const most=5200                 // bits of a limb to a tree
export function bareTree(high:number,wide:number,seed:number,few=false){
 const r=rand(seed*911+7),pos:number[]=[],nor:number[]=[],col:number[]=[],idx:number[]=[],todo:Limb[]=[{p:V(0,-.15,0),d:V(.05*(r()-.5),1,.05*(r()-.5)).normalize(),long:high*.20,r:high*.036,level:0}],deep=few?6:8
 const q=V(),n=V(),b=V(),t=V(),a=V();let bits=0
 // A ring round the limb. Bark is grey and brown and greener to the north, and snow lies on top.
 const ring=(p:T.Vector3,d:T.Vector3,radius:number,sides:number)=>{
  n.set(abs(d.y)>.9?1:0,abs(d.y)>.9?0:1,0).addScaledVector(d,-(abs(d.y)>.9?d.x:d.y)).normalize();b.crossVectors(d,n)
  for(let j=0;j<sides;j++){const w=j/sides*2*PI;q.copy(n).multiplyScalar(cos(w)).addScaledVector(b,sin(w));const rough=radius>.05?1+.10*sin(w*5+p.y*3)+.07*(r()-.5):1;pos.push(p.x+q.x*radius*rough,p.y+q.y*radius*rough,p.z+q.z*radius*rough);nor.push(q.x,q.y,q.z)
   const lies=clip((q.y-.30)/.35)*(radius>.012?1:.55)*(.75+.4*r()),bark=.75+.5*r(),moss=clip(-q.z*.5+.1)*clip(1-p.y/high*1.6);col.push(mix(mix(.078,.060,moss)*bark,.80,lies),mix(mix(.066,.068,moss)*bark,.84,lies),mix(mix(.056,.036,moss)*bark,.90,lies))}
 }
 while(todo.length&&bits<most){
  // The thick ones first, so that whatever is left out is a twig.
  const l=todo.shift()!,sides=l.level<2?9:l.level<4?5:3,parts=l.level<2?5:l.level<5?3:2,p=l.p.clone(),d=l.d.clone(),end=l.level===0?.80:.62;let from=pos.length/3;ring(p,d,l.r*(l.level===0?1.45:1),sides)
  for(let k=1;k<=parts;k++){
   const u=k/parts,turns=l.level===0?.07:.34;bits++
   // It grows to the light, and an old limb hangs a little under its own weight.
   d.add(a.set((r()-.5)*turns,(r()-.5)*turns+(l.level>4?.07:l.level>1?.02:0),(r()-.5)*turns)).normalize();p.addScaledVector(d,l.long/parts);const here=pos.length/3,radius=max(.0035,l.r*mix(1,end,u));ring(p,d,radius,sides)
   for(let j=0;j<sides;j++){const j1=(j+1)%sides;idx.push(from+j,from+j1,here+j,from+j1,here+j1,here+j)}from=here
   if(l.level>=1&&k<parts&&r()<.80&&l.level<deep)shoot(p,d,l,radius,.55+.35*r(),l.level+(r()<.5?1:2),.75+.5*r())
  }
  if(l.level<deep){const many=l.level===0?4:r()<.30?3:2,spin=r()*2*PI;for(let k=0;k<many;k++)shoot(p,d,l,l.r*end,l.level===0?1.05+.35*r():.72+.24*r(),l.level+1,l.level===0?.70+.35*r():.32+.42*r(),spin+k/many*2*PI)}
 }
 function shoot(p:T.Vector3,d:T.Vector3,l:Limb,radius:number,share:number,level:number,opens:number,spin=r()*2*PI){
  t.set(abs(d.y)>.8?1:0,abs(d.y)>.8?0:1,0).cross(d).normalize();b.crossVectors(d,t);const way=d.clone().multiplyScalar(cos(opens)).addScaledVector(t,sin(opens)*cos(spin)).addScaledVector(b,sin(opens)*sin(spin))
  // The crown is round and wide. What would grow out of it grows short, and back up.
  const out=hypot(p.x/(wide*.5),p.z/(wide*.5),(p.y-high*.55)/(high*.47)),long=l.long*share*clip(1.75-out);if(long<.05)return
  if(level<4){const f=hypot(p.x,p.z);if(f>.2)way.add(a.set(p.x/f*.25,.10,p.z/f*.25));way.y=max(way.y,-.10)}
  todo.push({p:p.clone(),d:way.normalize(),long,r:max(.004,radius*(level-l.level>1?.45:.74)),level})
 }
 void min
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);return g
}
export function bareTrees(root:T.Object3D,plan:readonly {x:number,y:number,z:number,w:number,h:number,yaw:number}[],few:boolean){
 const group=new T.Group(),m=new T.MeshStandardMaterial({vertexColors:true,roughness:.95});group.name='Bare trees'
 plan.forEach((t,i)=>{const o=new T.Mesh(bareTree(t.h,t.w,i+3,few),m);o.position.set(t.x,t.y,t.z);o.rotation.y=t.yaw;o.castShadow=o.receiveShadow=true;o.name='Bare oak';group.add(o)})
 root.add(group);return {group,dispose(){root.remove(group);for(const o of group.children)(o as T.Mesh).geometry.dispose();m.dispose()}}
}
