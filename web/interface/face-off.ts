// Where the two stand before a ride: your pair at the left and the one to beat at the right, both
// half turned to the lens and to each other, with the ring, the stands and what the place is
// known for far behind them. Pure geometry, one rule for every ring. A point is (x, v) as in a
// course, the eye is in the world, where z is −v. The page is before.ts, the scene before-scene.ts.
import type {Course} from '../../content/courses'
import {floorOf} from '../../content/small'
import {landmark} from '../show/opening/sights'
import {alone,open} from '../show/ground'
import {sight} from '../show/replay/shots'
import {alike} from '../view/parts'
import type {Stand,V3} from './before-view'
export type Spot={at:[number,number],yaw:number}
// `back` is where the shade hangs that takes the light off everything behind the two.
export type FaceOff={stand:Stand,mine:Spot,his?:Spot,focus:number,yaw:number,back:number}
// Two jumping courses in one ring on one evening: a round and its jump-off.
export const sameRing=(a:Course,b:Course)=>[a,b].every(c=>c.mode===0||c.mode===3)&&!!a.circuit&&alike(a.circuit,b.circuit)&&!a.night===!b.night
const {sin,cos,tan,hypot,abs,min,max,atan2,PI}=Math
const turned=(a:number)=>abs(atan2(sin(a),cos(a)))
// Metres from the lens to the line on which the two stand, and how it looks at them. A long lens: the
// stands are large behind them, and no horse has a big nose. It looks up a little, so that the heads
// stay clear of the title, and what the place is known for stands over them.
const long=24,eyes=1.62,middle=1.9
// Half the way between the two, and how far each has turned from the lens towards the other.
const apart=1.56,half=.66
const by=(p:readonly number[],yaw:number,ahead:number,left:number):[number,number]=>[p[0]+sin(yaw)*ahead-cos(yaw)*left,p[1]+cos(yaw)*ahead+sin(yaw)*left]
// How wide the picture has to be where they stand. An upright window shows your pair alone.
export const away=(aspect:number)=>max(5.25,(aspect<1?1.9:3.75)/2/tan(long*PI/360)/aspect)
// sun: the way the light comes from, in the plane of the ring, or nothing under a roof.
export function faceOff(c:Course,aspect:number,two:boolean,sun?:readonly [number,number]):FaceOff|undefined{
 const f=floorOf(c),D=away(aspect),pair=two&&aspect>=1,known=landmark(c)
 const spots=(m:readonly number[],yaw:number):Spot[]=>pair?[{at:by(m,yaw,0,apart),yaw:yaw+PI-half},{at:by(m,yaw,0,-apart),yaw:yaw+PI+half}]:[{at:by(m,yaw,0,aspect<1?.25:apart*.8),yaw:yaw+PI-half}]
 let best:{m:[number,number],yaw:number}|undefined,least=Infinity
 for(let x=4-f.half;x<=f.half-4;x+=1.5)for(let v=5-f.south;v<=f.north-5;v+=1.5){
  if(alone(c,x,v)<.7)continue
  for(let k=0;k<20;k++){
   const m:[number,number]=[x,v],yaw=k*PI/10,eye=by(m,yaw,-D,0)
   // How much ring lies behind them: the further, the softer it is.
   let deep=0;while(deep<60){const q=by(m,yaw,deep+6,0);if(abs(q[0])>f.half||q[1]>f.north||q[1]<-f.south)break;deep+=6}
   let cost=.03*(60-deep)+.012*hypot(x-c.spawn[0],v-c.spawn[1])
   if(known)cost+=1.6*min(1,turned(atan2(known.at[0]-eye[0],-known.at[2]-eye[1])-yaw)/.6)
   // Light on their faces, a little from the side.
   if(sun)cost+=1.5*max(0,turned(atan2(sun[0],sun[1])-(yaw+PI))-1)
   if(cost>=least)continue
   const room=min(...spots(m,yaw).flatMap(q=>[1.7,0,-1.5].map(d=>{const p=by(q.at,q.yaw,d,0);return alone(c,p[0],p[1])})))
   if(room<.55)continue
   if(abs(eye[0])>f.half+3||eye[1]>f.north+3||eye[1]<-f.south-3)continue
   cost+=2*max(0,1.3-room)+3*max(0,.5-alone(c,...by(m,yaw,-D*.5,0)))
   const from=[eye[0],eyes,-eye[1]] as V3
   const clear=min(...spots(m,yaw).map(q=>{const p=[q.at[0],1.5,-q.at[1]] as V3;return min(sight(c,from,p),open(c,from,p))}))
   cost+=30*max(0,.35-clear)
   if(cost<least){least=cost;best={m,yaw}}
  }
 }
 if(!best||least>9)return
 const {m,yaw}=best,eye=by(m,yaw,-D,0),to=by(m,yaw,20,0),[mine,his]=spots(m,yaw)
 return {stand:{at:[eye[0],eyes,-eye[1]],to:[to[0],eyes+(middle-eyes)*(D+20)/D,-to[1]],fov:long},mine,...(his?{his}:{}),focus:D-.7,yaw,back:D+3.2}
}
