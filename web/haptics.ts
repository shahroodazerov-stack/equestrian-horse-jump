// Vibration for a controller. Each pattern is short, and the light motor
// carries the footfalls so that hands feel the rhythm of the canter.
type Beat=[ms:number,strong:number,weak:number]
const beats={hoof:[22,0,.16],lead:[30,.05,.24],spot:[34,0,.42],takeoff:[90,.34,.3],land:[120,.62,.2],water:[90,.2,.35],rail:[170,.42,.95],stop:[240,.8,.3],bell:[60,0,.5]} satisfies Record<string,Beat>
export type Feel=keyof typeof beats
let quiet=0
export function rumble(index:number,kind:Feel,amount:number){
 if(amount<=0||index<0)return
 const now=performance.now(),[ms,strong,weak]=beats[kind],small=kind==='hoof'||kind==='lead'
 // A footfall never cuts short a landing or a knock.
 if(small&&now<quiet)return
 if(!small)quiet=now+ms
 try{
  const motor=navigator.getGamepads?.()[index]?.vibrationActuator
  motor?.playEffect('dual-rumble',{duration:ms,strongMagnitude:Math.min(1,strong*amount),weakMagnitude:Math.min(1,weak*amount)}).catch(()=>{})
 }catch{} // A motor that is missing or busy changes nothing in the ride.
}
