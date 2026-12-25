// The first evening, as it is remembered: with which horse, how it ended, and who was next to
// the player. The morning after speaks of it, and a career that begins later may as well. One
// evening is kept, the first that was ridden to its end.
export type Rider={name:string,team:string,horse:string,faults:number,time:number,off?:{faults:number,time:number}}
// `place` is 0 for whoever did not come home. `rival` was right ahead, or right behind the winner.
export type Evening={look:number,horse:string,place:number,of:number,faults:number,time:number,off?:{faults:number,time:number},rival?:Rider,at:number,
 // Where it was, and the id of the course.
 site?:number,c?:string}
const number=(n:unknown,b=1e7):n is number=>typeof n==='number'&&Number.isFinite(n)&&n>=0&&n<=b
const text=(s:unknown):s is string=>typeof s==='string'&&s.length>0&&s.length<=60&&!/[<>&\0]/.test(s)
const jump=(o:unknown):{faults:number,time:number}|undefined=>{const q=o as {faults:number,time:number};return q&&number(q.faults)&&number(q.time)?{faults:q.faults,time:q.time}:undefined}
// From a save. What cannot be read is left out, and nobody is remembered then.
export function checkedEvening(x:unknown,flags:readonly string[]):Evening|undefined{
 const q=x as Evening;if(!q||typeof q!=='object'||!number(q.look,5)||!Number.isInteger(q.look)||!text(q.horse)||!number(q.place,99)||!number(q.of,99)||!number(q.faults)||!number(q.time)||!number(q.at,1e15))return
 const r=q.rival,off=jump(q.off),its=r&&jump(r.off)
 return {look:q.look,horse:q.horse,place:q.place,of:q.of,faults:q.faults,time:q.time,at:q.at,...(off?{off}:{}),...(number(q.site,99)&&Number.isInteger(q.site)?{site:q.site}:{}),...(text(q.c)?{c:q.c}:{}),
  ...(r&&text(r.name)&&flags.includes(r.team)&&typeof r.horse==='string'&&r.horse.length<=60&&!/[<>&\0]/.test(r.horse)&&number(r.faults)&&number(r.time)?{rival:{name:r.name,team:r.team,horse:r.horse,faults:r.faults,time:r.time,...(its?{off:its}:{})}}:{})}
}
