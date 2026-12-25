// Names, times and results as a show office writes them. Start lists, the
// strap, the standings, the report and the career all ask here. In a sentence
// a name stays as it is: Elena Vardis.
//
//   rider('Elena Vardis')                     Elena VARDIS
//   rider('Anna van der Berg')                Anna VAN DER BERG
//   seconds(76.95)                            76.95
//   minutes(402.4)                            6:42
//   timeOf(course,t)                          the one of the two that counts there
//   allowed(course)                           76 s, or 6:42 across country
//   result({faults:[0,4],time:41.2})          0/4 41.20
//   result({faults:[],out:'EL'})              EL
//
// Nothing here knows the page.

// What stands in front of a family name belongs to it.
const before=new Set('van von vom zu zum zur de del della delle dello degli di da das do dos du des der den het ten ter te la le las los el al ap af av bin ibn bint ben abu mac mc st saint'.split(' '))
// Two parts, so that a page can set them in two weights.
export function parts(name:string):{first:string,family:string}{
 const words=name.trim().split(/\s+/)
 if(words.length<2)return {first:'',family:words[0]}
 let at=words.length-1
 // Rider 2, Anna B: a number or a letter alone is nobody's name. The whole of it stays.
 if(/^[\p{L}\d]\.?$|^\d+$/u.test(words[at]))return {first:'',family:words.join(' ')}
 // A second or a third of the name is not a family name.
 if(at>1&&/^(jr|sr|ii|iii|iv)\.?$/i.test(words[at]))at--
 while(at>1&&before.has(words[at-1].toLowerCase()))at--
 return {first:words.slice(0,at).join(' '),family:words.slice(at).join(' ')}
}
// ß becomes SS. An apostrophe and a hyphen stay.
export const capitals=(t:string)=>t.toLocaleUpperCase('en')
export function rider(name:string){const {first,family}=parts(name);return first?first+' '+capitals(family):family}
// Only the family, for the strap in the ring.
export const surname=(name:string)=>capitals(parts(name).family)

const two=(n:number)=>String(n).padStart(2,'0')
// Rounded once, or 59.999 becomes 60.00 in one place and 59.99 in another.
export const seconds=(t:number)=>(Math.round(t*100)/100).toFixed(2)
// Across country the clock counts whole seconds. One that has begun is not over.
export const minutes=(t:number)=>{const n=Math.floor(t+1e-6);return Math.floor(n/60)+':'+two(n%60)}
type Timed={mode:number,limit:number}
export const timeOf=(c:Timed,t:number)=>c.mode===2||c.mode===1?minutes(t):seconds(t)
export const allowed=(c:Timed)=>c.mode===2?minutes(c.limit):Math.ceil(c.limit-1e-6)+' s'

// 4, 12.4, never 4.00.
export const faults=(n:number)=>String(+n.toFixed(2))
export type Out='EL'|'RT'|'WD'
// The states of the simulation, web/app/state.ts `endings`.
export const outOf=(status:number):Out|undefined=>status<2?undefined:status===6?'RT':status===7?'WD':'EL'
// One round after the other, and the time of the last one.
export function result(r:{faults:number[],time?:number,out?:Out}){
 const all=[...r.faults.map(faults),...(r.out?[r.out]:[])].join('/')
 return r.time===undefined||r.out?all:all+' '+seconds(r.time)
}
// Tenths while the clock runs, hundredths when it stands: more can not be read.
export function clockOf(r:{seconds:number,running:boolean,minutes:boolean}){
 if(r.minutes)return minutes(r.seconds)
 if(!r.running)return seconds(r.seconds)
 const tenths=Math.floor(r.seconds*10+1e-6);return Math.floor(tenths/10)+'.'+tenths%10
}
