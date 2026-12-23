import {clip} from './mesh'

// What the horse does to the camera behind it. The lens opens with the pace,
// sways with the canter, gives on landing and shakes when a rail goes. The
// view alone moves; the ride never reads any of it.
export type Lens={up:number,back:number,tilt:number,roll:number,wide:number}
export const still:Lens={up:0,back:0,tilt:0,roll:0,wide:0}
export function ridingLens(){
 let last=-1,pace=0,height=0,force=0,since=9,seed=0
 const ease=(v:number,to:number,rate:number,dt:number)=>v+(to-v)*(1-Math.exp(-rate*dt))
 return {
  // A blow from outside, such as a hoof on a rail. 1 is as hard as it gets.
  jolt(amount:number){force=Math.max(force*Math.exp(-since*9),amount);since=0;seed=(seed+1)%7},
  sample(s:Float32Array,touchdown:number,shake:number):Lens{
   const t=s[0]/120,step=t-last,dt=step<0||step>.6?0:step
   last=t
   if(!dt&&step){pace=clip((s[4]-5.6)/4.4);height=clip(s[17]/1.2);since=9}
   pace=ease(pace,clip((s[4]-5.6)/4.4),2.6,dt);height=ease(height,clip(s[17]/1.2),9,dt);since+=dt
   const ground=s[19]<0?1:0,stride=s[6]>=3?ground*clip(s[4]/6):0,beat=2*Math.PI*s[7]
   const land=touchdown<.7?Math.exp(-touchdown*6.5)*Math.sin(touchdown*13)*clip(s[4]/5):0
   const blow=force*Math.exp(-since*9),rough=(k:number)=>Math.sin(since*(61+k*17)+seed*k)*blow
   return {
    up:shake*(-.024*Math.cos(beat-.5)*stride-.13*land+.03*rough(1)),
    back:.34*pace+.16*height*shake,
    tilt:shake*(.0021*Math.sin(beat)*stride-.011*land+.006*rough(2)),
    roll:shake*(.0024*Math.sin(beat*.5+.4)*stride+.005*rough(3)),
    wide:6.5*pace*pace+1.6*height
   }
  }
 }
}
