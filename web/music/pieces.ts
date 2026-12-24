// The pieces that the game has and where one can cut them. They are written in
// tools/music/score.py, played by tools/music/render.py and coded by encode.py. The
// numbers here are those of the score, and tests/sound/music.test.ts compares them.
export type Name='menu'|'opening'|'opening-small'|'prize'|'sting'
// A stretch of a recording: when it is heard, where it begins, how long, how loud.
export type Part={at:number,from:number,long:number,gain?:number}
export const level:Record<Name,number>={menu:1.2,opening:1,'opening-small':1,prize:1,sting:1}
// The menu goes round. The file has a little more of the circle at both ends, so that
// the join lies inside the coded sound and no player can put a gap there. All of it is a
// whole number of samples at 44.1 and at 48 kHz, or the join would be heard. `starts` are
// the bars at which a voice begins. Whoever comes back to the menu comes in there.
export const circle={margin:.4,long:39643/300,starts:[0,13.37,39.69,65.87,91.29,118.13]}
// The opening is made for the seven seconds of the ride in. If a slow machine only has
// the still picture, the last of the three leaps is enough.
export const opening=(seconds:number):Part=>seconds>5?{at:0,from:0,long:7.6}:{at:0,from:4.21,long:3.39}
// The prize-giving. At 13 s the lap begins, eight bars of it. The last chord comes with
// the third beat of the eighth and rings to the end.
export const lap=13.9/8,start=13,close=start+7.5*lap,whole=29
// Which bars a shorter or a longer lap has. After the third the harmony can go on with
// the seventh, after the fourth with the first.
const laps:[bars:number,...stretches:[number,number][]][]=[[12,[0,4],[0,8]],[8,[0,8]],[5,[0,3],[6,8]]]
export function prize(seconds:number):{parts:Part[],last:number}{
 const room=seconds-start,way=laps.find(([n])=>n*lap<=room+.7)
 if(!way){
  // No lap: the last chord stands where the picture ends, after a bar that leads there.
  const last=seconds>=start-.6?start:seconds>=8.4?8.4:4.4
  return {parts:[{at:0,from:0,long:last},{at:last,from:close,long:whole-close,gain:.6}],last}
 }
 const parts:Part[]=[{at:0,from:0,long:start}];let at=start
 for(const [a,b] of way.slice(1) as [number,number][]){
  const from=start+a*lap,end=b===8,long=end?whole-from:(b-a)*lap,was=parts.at(-1)!
  if(Math.abs(was.from+was.long-from)<1e-6)was.long+=long;else parts.push({at,from,long})
  at+=(b-a)*lap
 }
 return {parts,last:at-.5*lap}
}
