// Is he riding beside his line? Nobody at the microphone praises a horse that has just gone
// past the next fence. A tighter turn of one's own is no mistake, so it takes some metres, some
// time, and a nose that does not point at the fence.
import type {Course} from '../../content/courses'
import {angle} from '../sim'
export const far=[7,13],patience=1.2
export class Beside{
 private tick=-1;private for_=0;private gate=-1
 // `p` is the point of the line that is next to him.
 look(s:Float32Array,p:readonly number[]|undefined,c:Course):boolean{
  const dt=this.tick<0?0:Math.min(.2,Math.max(0,(s[0]-this.tick)/120)),g=c.g[s[24]];this.tick=s[0]
  if(!p||!g||s[25]<0||s[19]>=0)return this.for_>patience
  if(this.gate!==s[24]){this.gate=s[24];this.for_=0}
  const away=Math.hypot(p[0]-s[1],p[1]-s[2]),x=g.p[0]-s[1],y=g.p[1]-s[2]
  const there=x*g.d[0]+y*g.d[1]>3&&Math.abs(angle(Math.atan2(x,y)-s[3]))<.5
  this.for_=away>far[+(c.mode===2)]&&!there?Math.min(patience+1,this.for_+dt):Math.max(0,this.for_-2*dt)
  return this.for_>patience
 }
}
