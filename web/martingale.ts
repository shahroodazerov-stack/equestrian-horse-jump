// The fork of a running martingale. Two straps rise from the ring at the
// breast to the reins. Each carries a ring that slides, so the straps keep
// their length whatever the hands do and hang slack when there is some over.
import * as T from 'three'
import {bridleLeather} from './keeper'
import {mesh} from './mesh'

// Set by tools/assets/horse/tack.py, in the frame of the standing horse.
const root:[number,number,number]=[.8414,1.2625,0],length=.45
const {sin,cos,PI,sqrt,max}=Math
type Along=(u:number,out:T.Vector3)=>T.Vector3
export function martingale(parent:T.Object3D,leather:string,brass:boolean,low:boolean){
 const n=low?6:14,sides=6,metal=new T.MeshStandardMaterial({color:brass?new T.Color().setRGB(.72,.50,.20):new T.Color().setRGB(.60,.59,.565),roughness:.22,metalness:1})
 const arms=[-1,1].map(()=>{
  const geo=new T.BufferGeometry(),idx:number[]=[],pos=new T.BufferAttribute(new Float32Array((n+1)*sides*3),3).setUsage(T.DynamicDrawUsage)
  for(let i=0;i<n;i++)for(let j=0;j<sides;j++){const a=i*sides+j,b=i*sides+(j+1)%sides;idx.push(a,b,a+sides,b,b+sides,a+sides)}
  geo.setIndex(idx);geo.setAttribute('position',pos)
  const strap=mesh(parent,geo,bridleLeather(leather));strap.frustumCulled=false
  const ring=mesh(parent,new T.TorusGeometry(.0135,.0021,low?5:8,low?14:28),metal)
  return {geo,pos,strap,ring}
 })
 const from=new T.Vector3(),to=new T.Vector3(),next=new T.Vector3(),d=new T.Vector3(),broad=new T.Vector3(),thin=new T.Vector3(),p=new T.Vector3(),z=new T.Vector3(0,0,1)
 function set(spine:T.Matrix4,reins:Along[]){
  arms.forEach(({geo,pos,strap,ring},side)=>{
   const along=reins[side],s=side?1:-1
   from.set(root[0]+.004,root[1]+.004,.009*s).applyMatrix4(spine)
   // The ring rests a third of the way to the hand. If the strap is too short
   // for that, it slides to where the strap reaches, or to the nearest point.
   const far=(v:number)=>from.distanceTo(along(v,next))
   let u=.34
   if(far(u)>length){
    let a=.12,b=.56
    for(let k=0;k<14;k++){const m=a+(b-a)*.382,q=a+(b-a)*.618;if(far(m)<far(q))b=q;else a=m}
    let short=(a+b)/2,long=u
    if(far(short)<length)for(let k=0;k<12;k++){const m=(short+long)/2;if(far(m)<length)short=m;else long=m}
    u=short
   }
   along(u,to)
   along(u+.01,next);d.subVectors(next,to).normalize()
   ring.position.copy(to);ring.quaternion.setFromUnitVectors(z,d)
   to.y-=.0125
   const span=from.distanceTo(to),droop=1.12*sqrt(max(0,length*length-span*span)*3/16)
   for(let i=0;i<=n;i++){
    const t=i/n,sag=droop*sin(PI*t),rate=droop*PI*cos(PI*t)
    p.lerpVectors(from,to,t);p.x+=sag*.55;p.y-=sag*.75
    d.subVectors(to,from);d.x+=rate*.55;d.y-=rate*.75;d.normalize()
    broad.set(-d.y,d.x,0).normalize();thin.crossVectors(d,broad)
    for(let j=0;j<sides;j++){
     const a=j*2*PI/sides,x=.0074*cos(a),y=.0021*sin(a)
     pos.setXYZ(i*sides+j,p.x+broad.x*x+thin.x*y,p.y+broad.y*x+thin.y*y,p.z+broad.z*x+thin.z*y)
    }
   }
   pos.needsUpdate=true;geo.computeVertexNormals()
  })
 }
 return {set,arms}
}
