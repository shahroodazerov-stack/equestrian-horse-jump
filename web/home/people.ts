// Who is there: Hanneke Boswinkel on the sand beside the line, turning with the
// horse, and far off by the barn somebody with a broom. Nobody else.
import type {Course} from '../../content/courses'
import {freeId,rising} from '../../content/home'
import type {Guest} from '../people/crowd-parties'
import {barn} from './plan'
const {atan2,abs,cos,hypot,min,sin}=Math
type Spot={x:number,z:number}
const cut=(x:number,z:number,a:readonly number[],b:readonly number[])=>{const dx=b[0]-a[0],dz=a[1]-b[1],t=Math.max(0,min(1,((x-a[0])*dx+(z+a[1])*dz)/(dx*dx+dz*dz||1)));return hypot(x-a[0]-t*dx,z+a[1]-t*dz)}
// Where a trainer stands: near enough to be heard, never in the way, and where he
// who has just ridden in can see her.
export function standsAt(c:Course):Spot{
 // In the free ride she stands at the wing of the fence that goes up: somebody has to do it.
 if(c.id===freeId){const g=c.g[rising];return {x:g.p[0]+g.d[1]*(g.w/2+1.95),z:-(g.p[1]-g.d[1]*.35)}}
 const at=c.spawn,r=c.route,way=r.filter(p=>abs(p[0])<44&&abs(p[1])<59),mid=way.reduce((s,p)=>[s[0]+p[0]/way.length,s[1]+p[1]/way.length],[0,0])
 const from=[Math.max(-44,min(44,at[0])),Math.max(-57,at[1])],turn=c.yaw,want=[from[0]+sin(turn)*10.5+cos(turn)*4.7,from[1]+cos(turn)*10.5-sin(turn)*4.7]
 let best=-1e9,out:Spot={x:0,z:0}
 for(let x=-38;x<=38;x+=.95)for(let v=-50;v<=50;v+=1.05){
  let room=99;for(let i=1;i<r.length;i+=1)room=min(room,cut(x,-v,r[i-1],r[i]))
  if(room<4.2)continue
  let fences=99;for(const g of c.g){const dx=x-g.p[0],dv=v-g.p[1],along=dx*g.d[0]+dv*g.d[1],across=abs(dx*g.d[1]-dv*g.d[0]);if(across<g.w/2+2.2&&along>-14&&along<14)fences=0;else fences=min(fences,hypot(dx,dv))}
  if(fences<3)continue
  // The first ten seconds are hers: beside the way out from the gate, some lengths ahead.
  const score=min(room,5)*.3-.16*hypot(x-want[0],v-want[1])-.01*hypot(x-mid[0],v-mid[1]);if(score>best){best=score;out={x,z:-v}}
 }
 return out
}
const guest=(x:number,z:number,yaw:number,more:Partial<Guest>):Guest=>({x,y:0,z,yaw,size:1,phase:1.7,shade:1,stand:true,follow:1.3,sheet:'standing',cloth:0xcfccc3,mirror:false,tilt:0,packed:0,sky:1,...more} as Guest)
let trainer:Guest|undefined
export function peopleAtHome(c:Course):Guest[]{
 const {x,z}=standsAt(c)
 trainer=guest(x,z,atan2(c.spawn[0]-x,-c.spawn[1]-z),{job:'trainer',figure:'job2',who:25,cloth:0x4a5546,phase:4.1} as Partial<Guest>)
 return [trainer,guest(barn.door+2.9,barn.z1+3.1,.9,{job:'hand',figure:'standing27',who:27,phase:2.2,follow:.5} as Partial<Guest>)]
}
// She turns on the spot, a little late, and does not spin when he passes close by.
export function turnToHorse(s:Float32Array){
 if(!trainer)return
 const x=s[1]-1.1*s[4]*sin(s[3])*.5,z=-s[2]+1.1*s[4]*cos(s[3])*.5,dx=x-trainer.x,dz=z-trainer.z
 if(hypot(dx,dz)>1.5)trainer.yaw=atan2(dx,dz)
}
export function moveTrainer(c:Course){if(trainer){const p=standsAt(c);trainer.x=p.x;trainer.z=p.z}}
