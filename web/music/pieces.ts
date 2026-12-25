// The pieces that the game has and where one can cut them. They are written in
// tools/music/score.py, played by tools/music/render.py and coded by encode.py. The
// numbers here are those of the score, and tests/sound/music.test.ts compares them.
export type Name='menu'|'opening'|'opening-small'|'prize'|'hymn'|'lap'|'arrival'|'sting'
// A stretch of a recording: when it is heard, where it begins, how long, how loud.
export type Part={at:number,from:number,long:number,gain?:number}
// All numbers lie in times.json. Whoever brings other music brings other numbers, and
// tools/music/encode.py holds the files against them.
import times from './times.json'
export const level:Record<Name,number>={menu:times.menu.level,opening:times.opening.level,'opening-small':times['opening-small'].level,prize:times.prize.level,hymn:times.hymn.level,lap:times.lap.level,arrival:times.arrival.level,sting:times.sting.level}
// The menu goes round. The file has a little more of the circle at both ends, so that
// the join lies inside the coded sound and no player can put a gap there. All of it is a
// whole number of samples at 44.1 and at 48 kHz, or the join would be heard. `starts` are
// the bars at which a voice begins. Whoever comes back to the menu comes in there.
export const circle={margin:times.menu.margin,long:times.menu.long,starts:times.menu.starts}
// The opening is made for the seven seconds of the ride in. If a slow machine only has
// the still picture, the last of the three leaps is enough. It begins at `late`.
export const opening=(seconds:number,name:'opening'|'opening-small'='opening'):Part=>{const {long,late}=times[name];return seconds>5?{at:0,from:0,long}:{at:0,from:late,long:long-late}}
// The prize-giving. After `lap` seconds the lap begins, eight bars of it. The last chord
// comes at `close` and rings to the end.
export const {bar:lap,lap:start,close,long:whole}=times.prize
// Which bars a shorter or a longer lap has. After the third the harmony can go on with
// the seventh, after the fourth with the first.
const laps=times.prize.ways as unknown as [bars:number,...stretches:[number,number][]][]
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
// The hymn for the winner, from its first note until it has rung.
export const hymn:Part[]=[{at:0,from:0,long:times.hymn.long}]
// One arrives at a show. The last chord lands with the whole ring in the picture, after
// `seconds`. If the pictures are shorter, it begins later in the piece.
export const {lands,hands}=times.arrival
export const arrival=(seconds=lands):Part[]=>{const from=Math.max(0,lands-seconds);return [{at:Math.max(0,seconds-lands),from,long:times.arrival.long-from}]}
// The lap that somebody rides goes round: from bar `out` back to bar `back`, for both
// follow the same four bars. The closing bar and its chord stand behind `out`.
export const round=times.lap
const line=(bar:number)=>round.lead+bar*round.bar
export function rounds(seconds:number):Part[]{
 const parts:Part[]=[{at:0,from:0,long:line(round.out)}],long=line(round.out)-line(round.back)
 for(let at=line(round.out);at<seconds;at+=long)parts.push({at,from:line(round.back),long})
 return parts
}
// After so many seconds of the lap: when the next bar begins, which is the closing one.
export const closes=(played:number)=>line(Math.max(1,Math.ceil((played+.25-round.lead)/round.bar)))
export const closing=(early:number):Part=>({at:0,from:line(round.out)-early,long:round.long-line(round.out)+early})
