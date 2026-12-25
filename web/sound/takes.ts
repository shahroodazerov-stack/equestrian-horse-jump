// Which take of a sound plays. The tick decides, so a replay and a seek sound
// like the ride did, and no take ever follows itself.
export const mix=(n:number)=>{n=Math.imul(n^n>>>16,0x45d9f3b);n=Math.imul(n^n>>>16,0x45d9f3b);return (n^n>>>16)>>>0}
export class Takes{
 // What each moment of this ride was given, in the order of the ride. It
 // outlives a seek: going back finds the same takes again.
 private given=new Map<string,{at:number,take:number}[]>()
 private from=-1
 // A ride is known by the tick on which it crosses the start line.
 start(tick:number){if(tick!==this.from){this.from=tick;this.given.clear()}}
 // One of `count` takes from `first` on, `wish` if that one is free. `at` is the
 // tick times eight, plus a number below eight for what shares a tick.
 pick(group:string,at:number,count:number,first=0,wish=mix(at+group.length*7919+group.charCodeAt(0)*131)%count){
  let list=this.given.get(group)
  if(!list)this.given.set(group,list=[])
  let i=list.length
  while(i&&list[i-1].at>at)i--
  if(i&&list[i-1].at===at)return list[i-1].take
  const before=list[i-1]?.take,after=list[i]?.take
  // Nor does a take sound twice on one tick, however many share it, or on the ticks before
  // and after, where the one next to it in this list need not be the only one.
  const tick=(k:number)=>Math.floor(list[k].at/8),own=Math.floor(at/8),used=new Set([before,after])
  for(let k=i;k&&tick(k-1)>=own-1;k--)used.add(list[k-1].take)
  for(let k=i;k<list.length&&tick(k)<=own+1;k++)used.add(list[k].take)
  let n=wish
  for(let k=0;k<count&&used.has(first+n);k++)n=(n+1)%count
  list.splice(i,0,{at,take:first+n})
  return first+n
 }
}
