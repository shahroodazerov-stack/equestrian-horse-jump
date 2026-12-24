// Vibration for a controller. Each pattern is short, and the light motor
// carries the footfalls so that hands feel the rhythm of the canter.
type Beat=[ms:number,strong:number,weak:number]
const beats={hind:[26,.16,.10],leg:[24,0,.5],dull:[60,.12,0],hoof:[22,0,.16],lead:[30,.05,.24],spot:[34,0,.42],takeoff:[90,.34,.3],land:[120,.62,.2],water:[90,.2,.35],rail:[170,.42,.95],stop:[240,.8,.3],bell:[60,0,.5]} satisfies Record<string,Beat>
export type Feel=keyof typeof beats
let quiet=0
// `hands` is what the left and the right rein weigh at this footfall. Triggers that can
// move give it to the finger that holds the rein, others put it under the footfall.
export function rumble(index:number,kind:Feel,amount:number,hands?:readonly [number,number]){
 if(amount<=0||index<0)return
 const now=performance.now(),[ms,strong,weak]=beats[kind],small=kind==='hoof'||kind==='lead'||kind==='hind'
 // A footfall never cuts short a landing or a knock.
 if(small&&now<quiet)return
 if(!small)quiet=now+ms
 try{
  const motor=navigator.getGamepads?.()[index]?.vibrationActuator as (GamepadHapticActuator&{effects?:string[]})|undefined
  const fingers=!!hands&&!!motor?.effects?.includes('trigger-rumble'),under=hands&&!fingers?Math.max(...hands)*.5:0
  const effect={duration:hands?Math.max(ms,45):ms,strongMagnitude:Math.min(1,(strong+under)*amount),weakMagnitude:Math.min(1,weak*amount),...fingers?{leftTrigger:Math.min(1,hands[0]*amount),rightTrigger:Math.min(1,hands[1]*amount)}:{}}
  motor?.playEffect((fingers?'trigger-rumble':'dual-rumble') as 'dual-rumble',effect).catch(()=>{})
 }catch{} // A motor that is missing or busy changes nothing in the ride.
}
