// The fork of a running martingale. Two straps rise from the ring at the
// breast to the reins. Each carries a ring that slides, so the straps keep
// their length whatever the hands do and hang slack when there is some over.
// Slack, they swing by their own weight (engine/soft/cord.h). Without the engine, from
// far away and in the first picture they hang as a curve has them.
import * as T from 'three'
import {strap as flat,measured} from './horse/rein-strap'
import {mesh} from './mesh'
import {engineCord,type EngineCord} from './engine/cord'
import {byWeight} from './people/ride-skirts'

// Set by tools/assets/horse/tack.py, in the frame of the standing horse.
const root:[number,number,number]=[.8414,1.2625,0],length=.465
const {sin,cos,PI,sqrt,max}=Math
// Bridle leather, 14 mm wide.
const leather_={weight:.055,stiff:.006,thick:.003,rub:.3,clings:.4,inner:8,broad:.012}
type Along=(u:number,out:T.Vector3)=>T.Vector3
export function martingale(parent:T.Object3D,leather:string,brass:boolean,low:boolean){
 const n=low?6:14,metal=new T.MeshStandardMaterial({color:brass?new T.Color().setRGB(.72,.50,.20):new T.Color().setRGB(.60,.59,.565),roughness:.22,metalness:1})
 const arms=[-1,1].map(()=>{
  const {geometry:geo,lay,done,material}=flat(n,leather),strap=measured(mesh(parent,geo,material));strap.frustumCulled=false
  const ring=mesh(parent,new T.TorusGeometry(.0135,.0021,low?5:8,low?14:28),metal)
  return {cord:undefined as EngineCord|undefined,pos:geo.getAttribute('position') as T.BufferAttribute,lay,done,strap,ring}
 })
 const from=new T.Vector3(),to=new T.Vector3(),next=new T.Vector3(),d=new T.Vector3(),out=new T.Vector3(),p=new T.Vector3(),z=new T.Vector3(0,0,1)
 // Where the pair is in the world, and was in the picture before: the straps are counted from there, along the axes of the world.
 const turn=new T.Matrix4(),back=new T.Matrix4(),last=new T.Vector3(),up=new T.Vector3();let clock=NaN,tried=low,swings=false
 // ringed: how the skin under their ring goes. t: the second it is. wind: over the ground, along x and z, metres a second.
 function set(spine:T.Matrix4,reins:Along[],t=NaN,wind:readonly [number,number]=[0,0],ringed=spine){
  const dt=t-clock,runs=dt>=0&&dt<.12&&byWeight.loose;clock=t;parent.updateWorldMatrix(true,false);turn.extractRotation(parent.matrixWorld);back.copy(turn).invert()
  const x=parent.matrixWorld.elements,move=[x[12]-last.x,x[13]-last.y,x[14]-last.z] as const;last.set(x[12],x[13],x[14])
  if(!tried&&runs){tried=true;for(const a of arms)a.cord=engineCord(n+1)}
  const steps=runs&&swings;swings=runs&&!!arms[0].cord
  arms.forEach(({lay,done,ring,cord},side)=>{
   const along=reins[side],s=side?1:-1
   from.set(root[0]+.004,root[1]+.004,.009*s).applyMatrix4(ringed)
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
   if(cord&&steps){
    if(dt>0){
     // The breast is behind them: they swing away from it and to the sides, and not through it.
     up.set(.59,-.81,0).transformDirection(spine).applyMatrix4(turn)
     p.copy(from).applyMatrix4(turn);next.copy(to).applyMatrix4(turn);const goes=[move[0]/dt,move[1]/dt,move[2]/dt] as const
     cord.step(dt,{ends:[[p.x+move[0],p.y+move[1],p.z+move[2]],[next.x+move[0],next.y+move[1],next.z+move[2]]],goes,wind:[.4*goes[0]+.6*wind[0],0,.4*goes[2]+.6*wind[1]],plane:{up:[up.x,up.y,up.z],at:Math.min(up.dot(p),up.dot(next))-.008+up.x*move[0]+up.y*move[1]+up.z*move[2]},shift:move})
    }
    const at=cord.at;for(let i=0;i<=n;i++){const a=3*max(0,i-1),b=3*Math.min(n,i+1);d.set(at[b]-at[a],at[b+1]-at[a+1],at[b+2]-at[a+2]).applyMatrix4(back).normalize();lay(i,p.fromArray(at,3*i).applyMatrix4(back),d,out.set(0,0,s),{width:.0072,thick:.0018})}
    done();return
   }
   const span=from.distanceTo(to),droop=1.12*sqrt(max(0,length*length-span*span)*3/16)
   for(let i=0;i<=n;i++){
    const t=i/n,sag=droop*sin(PI*t),rate=droop*PI*cos(PI*t)
    p.lerpVectors(from,to,t);p.x+=sag*.55;p.y-=sag*.75
    d.subVectors(to,from);d.x+=rate*.55;d.y-=rate*.75;d.normalize()
    lay(i,p,d,out.set(0,0,s),{width:.0072,thick:.0018})
    if(cord&&swings)p.applyMatrix4(turn).toArray(cord.at,3*i)
   }
   if(cord&&swings)cord.begin(cord.at.slice(),leather_,dt>0?[move[0]/dt,move[1]/dt,move[2]/dt]:[0,0,0])
   done()
  })
 }
 return {set,arms}
}
