// The best ride on each cross-country course, as the save holds it: penalties and seconds.
// What can't be read is left out, and nothing else is lost with it.
import {trails} from '../../content/country'
export type Kept=[faults:number,time:number]
const good=(m:unknown):m is Kept=>Array.isArray(m)&&m.length===2&&m.every(x=>typeof x==='number'&&Number.isFinite(x))&&m[0]>=0&&m[0]<2000&&m[1]>30&&m[1]<3000
export function checkedTrails(x:unknown):Record<string,Kept>|undefined{
 if(!x||typeof x!=='object'||Array.isArray(x))return
 const out=Object.entries(x).filter(([id,m])=>trails.some(c=>c.id===id)&&good(m)).map(([id,m])=>[id,[m[0],m[1]] as Kept] as const)
 return out.length?Object.fromEntries(out):undefined
}
