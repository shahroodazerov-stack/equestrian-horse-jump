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
// What is behind them: the breast, broad and flat in front, and the root of the neck as it rises out of it. Bars with round ends in the standing
// horse, measured on his skin: both ends and how thick there, and with which of the places below each end goes.
const breast:readonly (readonly number[])[]=[[.729,1.08,0,.728,1.27,0,.106,.106],[.728,1.08,-.06,.722,1.27,-.055,.107,.103],[.728,1.08,.06,.722,1.27,.055,.107,.103],[.728,1.27,0,.782,1.56,0,.108,.112],
 [.728,1.11,-.108,.723,1.29,-.108,.095,.093],[.728,1.11,.108,.723,1.29,.108,.095,.093]],with_=[[2,0],[3,0],[4,0],[0,1],[5,6],[7,8]]
// The ring, the root of the neck, the lower breast in the middle, left and right, and the point of the shoulder low and high (pinned in horse/strap-skin.ts).
export const HOLDS:readonly (readonly [number,number,number])[]=[[.8414,1.2625,0],[.90,1.50,0],[.83,1.11,0],[.83,1.11,-.07],[.83,1.11,.07],[.82,1.13,-.12],[.81,1.27,-.12],[.82,1.13,.12],[.81,1.27,.12]]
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
 const turn=new T.Matrix4(),back=new T.Matrix4(),last=new T.Vector3(),bars=breast.map(b=>b.slice());let clock=NaN,tried=low,swings=false
 // skin: how it goes at each of the HOLDS. t: the second it is. wind: over the ground, along x and z, metres a second.
 function set(spine:T.Matrix4,reins:Along[],t=NaN,wind:readonly [number,number]=[0,0],skin:readonly T.Matrix4[]=[]){
  const ringed=skin[0]??spine
  const dt=t-clock,runs=dt>=0&&dt<.12&&byWeight.loose;clock=t;parent.updateWorldMatrix(true,false);turn.extractRotation(parent.matrixWorld);back.copy(turn).invert()
  const x=parent.matrixWorld.elements,move=[x[12]-last.x,x[13]-last.y,x[14]-last.z] as const;last.set(x[12],x[13],x[14])
  if(!tried&&runs){tried=true;for(const a of arms)a.cord=engineCord(n+1)}
  const steps=runs&&swings;swings=runs&&!!arms[0].cord
  // Until now a flat plane was behind them, through the ring and the rein. With the neck drawn back over a fence it went back too, and the straps hung
  // up to six centimetres inside the breast.
  if(steps&&dt>0)breast.forEach((b,i)=>{for(const e of [0,3]){p.fromArray(b,e).applyMatrix4(skin[with_[i][e/3]]??spine).applyMatrix4(turn);for(let k=0;k<3;k++)bars[i][e+k]=p.getComponent(k)+move[k]}})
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
     p.copy(from).applyMatrix4(turn);next.copy(to).applyMatrix4(turn);const goes=[move[0]/dt,move[1]/dt,move[2]/dt] as const
     cord.step(dt,{ends:[[p.x+move[0],p.y+move[1],p.z+move[2]],[next.x+move[0],next.y+move[1],next.z+move[2]]],goes,wind:[.4*goes[0]+.6*wind[0],0,.4*goes[2]+.6*wind[1]],bars,shift:move})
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
