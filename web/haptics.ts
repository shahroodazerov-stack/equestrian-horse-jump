// Vibration for a controller. Each pattern is short, and the light motor
// carries the footfalls so that hands feel the rhythm of the canter.
//   A motor is a weight on a shaft. It takes 40 to 100 ms to come up to speed, and with a tenth of
// its voltage it does not even start. Until Christmas 2026 a footfall was 22 to 30 ms long at a
// tenth of the strength, and by that reckoning nobody has ever felt one. So a footfall is a short firm
// push that gets the weight going, and ends early enough for it to be slow again before the next one:
// at a canter that is .15 s. tests/feel/motor.test.ts rides a canter on such a motor.
type Beat=[ms:number,strong:number,weak:number]
export const beats={hind:[52,.62,.12],leg:[90,.52,.25],dull:[34,0,.75],hoof:[42,.22,.46],lead:[56,.40,.62],tug:[90,.72,.30],spot:[40,0,.6],takeoff:[100,.6,.4],land:[150,.8,.3],water:[140,.45,.6],rail:[190,.95,1],stop:[260,1,.4],bell:[60,0,.5],
 lift:[170,.7,0],touch:[50,.1,.8],knock:[80,.8,.3],slip:[110,.5,.35],pull:[180,.7,.1],fade:[170,.1,.4],doubt:[140,.5,.2],pat:[80,.45,.7],breath:[240,.12,.34]} satisfies Record<string,Beat>
export type Feel=keyof typeof beats
type Motor=GamepadHapticActuator&{effects?:string[]}
type Pull=readonly [number,number]
const often=40,lasts=90 // milliseconds between two looks at the reins, and for how long one holds
// One controller. Two can ride at once, and what one of them feels is nothing to the other.
class Hands{
 private quiet=0;private loud=0;private last=0
 private beat={until:0,strong:0,weak:0};private held:Pull=[0,0];private steady=false
 constructor(private index:number){}
 private get motor(){try{return navigator.getGamepads?.()[this.index]?.vibrationActuator as Motor|undefined}catch{return}}
 private get fingers(){return !!this.motor?.effects?.includes('trigger-rumble')}
 rumble(kind:Feel,amount:number,hands?:Pull,much=1){
  const now=performance.now(),[ms,strong,weak]=beats[kind],small=kind==='hoof'||kind==='lead'||kind==='hind'||kind==='tug'
  // A footfall never cuts short a landing or a knock, and neither does anything weaker.
  const force=Math.max(strong,weak*.6)*much
  if(now<this.quiet&&(small||force<this.loud))return
  if(!small){this.quiet=now+ms;this.loud=force}
  // Without triggers that move, what the reins weigh lies under the footfall.
  const fingers=this.fingers,under=hands&&!fingers?Math.max(...hands)*.5:0
  this.beat={until:now+ms,strong:Math.min(1,(strong*much+under)*amount),weak:Math.min(1,weak*much*amount)}
  if(!this.steady)this.held=hands&&fingers?[Math.min(1,hands[0]*amount),Math.min(1,hands[1]*amount)]:[0,0]
  this.send(ms)
 }
 // What the triggers do between the footfalls: his head goes forward and back in every stride, and a
 // hand that stays where it is feels each rein come and go.
 reins(pull:Pull|undefined,amount:number){
  this.steady=!!pull&&amount>0&&this.fingers;if(!this.steady)return
  const to:Pull=[Math.min(1,Math.max(0,pull![0])*amount),Math.min(1,Math.max(0,pull![1])*amount)]
  // Loose reins say nothing, once.
  if(performance.now()-this.last<often||!Math.max(...to,...this.held))return
  this.held=to;this.send(lasts)
 }
 // A new effect takes the place of the one before, so what is left of a footfall goes along in it.
 private send(ms:number){
  const now=performance.now(),{beat}=this,on=beat.until>now,fingers=this.fingers;this.last=now
  const effect={duration:on?beat.until-now:ms,strongMagnitude:on?beat.strong:0,weakMagnitude:on?beat.weak:0,...fingers?{leftTrigger:this.held[0],rightTrigger:this.held[1]}:{}}
  try{this.motor?.playEffect((fingers?'trigger-rumble':'dual-rumble') as 'dual-rumble',effect).catch(()=>{})}catch{} // A motor that is missing or busy changes nothing in the ride.
 }
}
const all=new Map<number,Hands>()
const of=(index:number)=>{let h=all.get(index);if(!h)all.set(index,h=new Hands(index));return h}
// `hands` is what the left and the right rein weigh at this footfall. Triggers that can
// move give it to the finger that holds the rein, others put it under the footfall.
export function rumble(index:number,kind:Feel,amount:number,hands?:Pull,much=1){if(amount>0&&index>=0)of(index).rumble(kind,amount,hands,much)}
export function reins(index:number,pull:Pull|undefined,amount:number){if(index>=0)of(index).reins(pull,amount)}
