// A refusal at speed, for the ear. He throws his hocks under his belly, sits down on
// them and ploughs through the ground until he stands; web/jump/stop.ts draws the same.
const clip=(t:number)=>Math.max(0,Math.min(1,t))
const smooth=(t:number)=>{const x=clip(t);return x*x*(3-2*x)}
// from: metres a second at the refusal, far: metres to the fence. Seconds until he stands
// at the rate of the core, and 0 to 1 how much way there was to lose.
export function plough(from:number,far:number){
 if(far<=0||far>20)return
 const long=from/Math.max(4.8,Math.min(15,from*from/(2*Math.max(.36,far-1.05)))),hard=smooth((from-2.6)/2)
 return hard>.1?{long,hard}:undefined
}
// The hind feet are in the ground this long after he has said no.
export const digs=.19
// The pieces of the scrape, one over the other: when each begins, how far down he has
// slowed by then, 0 to 1. Every piece swells for a tenth before it is there.
export function drags(long:number){
 const way=Math.max(.06,long-digs),n=Math.max(2,Math.ceil(way/.13))
 return Array.from({length:n},(_,i)=>({after:Math.max(0,digs-.1+way*i/n),slow:i/n}))
}
