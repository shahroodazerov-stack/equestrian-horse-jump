// Local counter-rotation keeps the bearing edge pointing along the
// heading at touchdown. Update at the riding clock, even on skipped
// frames. Let the unloaded leg realign over the next 100 ms.
// stood: ticks since each foot touched, -1 while it is off the ground (horse/touchdown.ts).
// x, v: where each foot is ahead of him and how far it came in the last tick. turns: by how much too hard it was turned round in each of the last ticks.
// on, last: metres by which it is carried on, now and a tick ago (carried).
export type Plant={angle:number[],before:number[],release:number[],stood:number[],x:number[],v:number[],turns:number[][],on:number[],last:number[],down:number}
export type Shoes=number[]&{stood?:number[],on?:number[]}
// The riding core moves a foot through the air as it likes: at a gallop it drags it on behind him with the ground for some ticks after it has left it, and stops it dead in
// the next, by ten metres a second. No leg does that. Whatever is harder than SOFT in one tick is spread over the next ones: the foot goes on the way that
// it was going, comes round and is back on the path of the core after LONG ticks. A foot that touches or stands is left alone, and so are all
// four in the air, and the forefeet until he has landed on both of them: their way is that of jump/flight.ts and jump/landing.ts.
// down: ticks since he was last in the air.
const SOFT=.015,LONG=10,FAR=.16,BOTH=9
export const carried=(turns:readonly number[])=>{let on=0;turns.forEach((a,k)=>on-=a*(k+1)*(1-(k+1)/LONG)**2);return Math.max(-FAR,Math.min(FAR,on))}
export const tooHard=(a:number)=>Math.abs(a)>SOFT?a-Math.sign(a)*SOFT:0
export function newPlant():Plant{
 return {angle:[0,0,0,0],before:[0,0,0,0],release:[0,0,0,0],stood:[9,9,9,9],x:[],v:[0,0,0,0],turns:[[],[],[],[]],on:[0,0,0,0],last:[0,0,0,0],down:99}
}
// s: the state of the ride, from which the feet are read. Without it only the shoes are turned.
export function plantStep(p:Plant,oldMask:number,mask:number,turn:number,s?:ArrayLike<number>){
 if(s)p.down=s[19]>=0?0:p.down+1
 for(let i=0;i<4;i++){
  const bit=1<<i
  const a=p.before[i]=p.angle[i]
  p.stood[i]=mask&bit?oldMask&bit?p.stood[i]+1:0:-1
  if(s){
   const x=s[48+4*i],v=p.x.length>i?x-p.x[i]:p.v[i]
   p.turns[i].unshift(mask&bit||p.down<(i%2?BOTH:1)?0:tooHard(v-p.v[i]));if(p.turns[i].length>=LONG)p.turns[i].pop()
   p.x[i]=x;p.v[i]=v;p.last[i]=p.on[i];p.on[i]=carried(p.turns[i])
  }
  if(mask&bit){
   // An abnormally long support in a pivot may exceed the
   // available joint travel. Allow the shoe to turn at the limit.
   p.angle[i]=oldMask&bit?Math.max(-.26,Math.min(.26,a+turn)):0
   p.release[i]=0
  }else if(a){
   const n=++p.release[i]
   const weight=(k:number)=>1-k*k*(36-2*k)/1728
   p.angle[i]=n>=12?0:a*weight(n)/weight(n-1)
  }
 }
}
export function plantAt(p:Plant,lag:number):Shoes{
 return Object.assign(p.angle.map((a,i)=>a+(p.before[i]-a)*lag),{stood:p.stood.map(n=>n<0?n:n-lag),on:p.on.map((a,i)=>a+(p.last[i]-a)*lag)})
}
