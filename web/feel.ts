import {clip} from './mesh'

// What the horse does to the lens that rides with him. It has some weight: it
// opens and falls back when he lengthens, runs up when he collects, is pushed on
// by the hind legs, dips with the forehand, drops on landing and shakes when a
// rail goes. All of it follows from the state of the ride and none of it from
// chance, so a replay repeats it. The view alone moves; the ride never reads it.
export type Lens={up:number,back:number,side:number,tilt:number,roll:number,wide:number}
export const still:Lens={up:0,back:0,side:0,tilt:0,roll:0,wide:0}
// Metres, radians and degrees at full strength. The setting stands at .6.
export type Life={up:number,push:number,sway:number,dip:number,roll:number, // each stride at a canter
 land:number,nod:number,run:number,                                        // the landing: down, look down, run up on him
 rough:number,                                                             // the bumps of open country at a gallop
 wide:number,fall:number,sink:number,lag:number,gather:number,over:number}  // pace: degrees wider, metres back and down, metres for each m/s he is ahead, metres closer on collecting, back in the air
export const life:Record<'follow'|'saddle',Life>={
 follow:{up:.05,push:.075,sway:.022,dip:.0085,roll:.0045,land:.36,nod:.034,run:.16,rough:.05,wide:8,fall:.25,sink:.16,lag:.32,gather:.3,over:.16},
 saddle:{up:.02,push:.03,sway:.012,dip:.0045,roll:.005,land:.2,nod:.03,run:0,rough:.028,wide:6,fall:0,sink:0,lag:0,gather:0,over:0}
}
const {sin,cos,exp,PI}=Math
// The ground under a galloping horse is never flat. The bumps belong to the place.
const bumps=(x:number,v:number)=>.5*sin(1.31*x+.62*v)+.36*sin(-.83*x+1.47*v+1.9)+.3*sin(2.1*x-1.63*v+4.1)
export function ridingLens(){
 let last=-1,pace=0,height=0,force=0,since=9,seed=0,speed=0,top=.5,up=0,push=0,sway=0,dip=0,grip=0,drift=0
 const ease=(v:number,to:number,rate:number,dt:number)=>v+(to-v)*(1-exp(-rate*dt))
 return {
  // A blow from outside, such as a hoof on a rail. 1 is as hard as it gets.
  jolt(amount:number){force=Math.max(force*exp(-since*9),amount);since=0;seed=(seed+1)%7},
  sample(s:Float32Array,touchdown:number,shake:number,of:Life=life.follow,open=false):Lens{
   const t=s[0]/120,step=t-last,snap=last<0||step<0||step>.6,dt=snap?0:step,v=s[4]
   last=t
   const rate=(r:number)=>snap?1e9:r,far=dt||(snap?1:0)
   pace=ease(pace,clip((v-5.4)/5.6),rate(2.6),far);height=ease(height,clip(s[17]/1.2),rate(9),far);speed=ease(speed,v,rate(1.7),far)
   if(snap){since=9;top=.5}
   since+=dt
   if(s[19]>=0)top=Math.max(s[19]<.1?0:top,s[17])
   // One turn of the phase is a stride. The hind feet push in its first half, the
   // forehand carries in the second.
   const ground=s[19]<0?1:0,a=2*PI*s[7],lead=s[8]<0?-1:1,gait=s[6]
   // In the air there is no stride. It fades out and in, so nothing jerks when he takes off or lands.
   grip=ease(grip,ground,rate(9),far)
   const k=grip*clip(v/6)*(1+.8*pace)*(1-.35*clip(s[13]-.35))*(open?1.2:1)
   const run=gait>=3?1:0,trot=gait===2?1:0,walk=gait===1?1:0
   // A soft mounting: it follows the horse a little late.
   const soft=rate(24)
   up=ease(up,k*(run*-cos(a-1.85)+trot*-.55*cos(2*a-1.8)+walk*.6*sin(2*a)),soft,far)
   push=ease(push,k*run*sin(a-1.3),soft,far)
   sway=ease(sway,k*(run*lead*sin(a-.9)+trot*.3*sin(a)+walk*sin(a)),soft,far)
   dip=ease(dip,k*(run*-cos(a-4.2)+trot*.2*cos(2*a)),soft,far)
   // It sinks into the landing. Without the last factor it would drop within one picture.
   const land=touchdown<1.1?1.12*exp(-touchdown*5.2)*sin(touchdown*8.6)*(1-exp(-touchdown*touchdown*180))*clip(v/5)*clip(.45+top):0
   const rough=open?bumps(s[1],s[2])*clip((v-5)/5)*ground:0
   // How far he runs ahead of it when he lengthens and comes back to it when he collects.
   drift=ease(drift,of.lag*clip(v-speed,-1.2,1.2)-of.gather*clip((s[13]-.45)/.5)*(1-pace),rate(5),far)
   const blow=force*exp(-since*9),shiver=(k:number)=>sin(since*(61+k*17)+seed*k)*blow
   return {
    up:shake*(of.up*up-of.land*land+of.rough*rough+.03*shiver(1))-of.sink*pace,
    back:of.fall*pace+drift+shake*(of.push*push+of.over*height-of.run*land),
    side:shake*of.sway*sway,
    tilt:shake*(of.dip*dip-of.nod*land+.12*of.rough*rough+.006*shiver(2)),
    roll:shake*(of.roll*sway+.005*shiver(3)),
    wide:of.wide*pace+1.6*height
   }
  }
 }
}
