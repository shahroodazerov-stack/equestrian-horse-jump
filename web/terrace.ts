// Who sits where in the stands, and who has come with a flag.
import * as T from 'three'
import {cast,roster,type Role,type Watcher} from './crowd'
import {clip} from './mesh'

const {sin,cos}=Math
export function response(age:number,metres:number,phase:number){
 // A short delay for perception and a longer one toward distant blocks.
 // Weight the local reaction by distance and the individual's attention.
 const t=age-.124-metres*.0073-.154*(.5+.5*sin(phase*4))
 if(!Number.isFinite(t)||t<=0||t>=1.76)return 0
 const strength=(.62+.38*cos(7*phase))/(1+(metres/37)**2)
 return strength*clip(t/.19)*clip((1.76-t)/1.3)**2
}
export type Patron={x:number,y:number,z:number,yaw:number,size:number,width:number,kind:number,shirt:number,phase:number,lean:number,shade:number,row:number,rise?:number,/* on the ground (web/people/on-grass.ts) */lawn?:number,brazil?:boolean,sweden?:boolean,supporter?:boolean,team?:number,corner?:-1|1,grip?:T.Vector3,seated?:boolean,bareheaded?:boolean,role?:Role,watches?:Watcher}
export type Bay={x:number,z:number,people:Patron[]}

// Hands closed round a staff, seated and standing: ahead, up from the
// tread and to the right, in metres.
const seatedGrip=[.11,1.385,.327],standingGrip=[.14,1.92,.31]
export function terraces(bays:Bay[],guests:Patron[]=[],balconies:Patron[]=[]){
 for(const {people} of bays)for(const p of people){
  const stand=(p.rise??0)>.3,holds=p.team!==undefined||p.corner!==undefined
  const pick=(a:number[])=>a[Math.floor((p.phase*7.31%1)*a.length)]
  const who=holds?pick(stand?cast.wave:cast.flags):stand&&p.supporter?pick(cast.cheer):undefined
  const size=.93+.11*(p.phase*3.7%1)
  roster.push({x:p.x,y:p.y,z:p.z,yaw:p.yaw,size,phase:p.phase,shade:p.shade,stand,who,follow:holds?0:1})
  if(!holds)continue
  // The outer hand of each supporter takes a corner of a banner.
  const [ahead,up,side]=stand?standingGrip:seatedGrip,s=sin(p.yaw),c=cos(p.yaw),k=p.corner?p.corner*.10:-side
  p.grip=new T.Vector3(p.x+size*(ahead*s+k*c),p.y+size*up,p.z+size*(ahead*c-k*s))
 }
 for(const p of [...guests,...balconies])roster.push({x:p.x,y:p.y,z:p.z,yaw:p.yaw,size:.94+.1*(p.phase*3.7%1),phase:p.phase,shade:p.shade,stand:!p.seated,...(p.role?{role:p.role}:p.watches?{watches:p.watches}:{}),...(p.lawn===undefined?{}:{lawn:p.lawn}),...(p.bareheaded?{bareheaded:true}:{})})
}
