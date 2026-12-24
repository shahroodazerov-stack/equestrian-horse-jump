// What a press does. Every button of the interface carries data-act, and keys
// and controller send the same names. The file that builds a button also says
// here what it does, so a new page needs no change anywhere else.
//   on('circuit',…)   answers "circuit"
//   on('city*',…)     answers "city0", "city12" … with the number
// An exact name goes before a family, a longer family before a shorter one.
export type Act=(n:number,a:string)=>void
const exact=new Map<string,Act>(),families:[string,Act][]=[]
export function on(names:string,run:Act){
 for(const name of names.split(' ')){
  const open=name.endsWith('*'),key=open?name.slice(0,-1):name
  if(open?families.some(f=>f[0]===key):exact.has(key))throw Error('Two answers to the action '+name)
  if(open){families.push([key,run]);families.sort((a,b)=>b[0].length-a[0].length)}else exact.set(key,run)
 }
}
// Whether anybody answers to it. A button for something that is not there yet
// can offer something else.
export const answers=(a:string)=>exact.has(a)||families.some(([key])=>a.startsWith(key))
export function answer(a:string){
 const run=exact.get(a)??families.find(([key])=>a.startsWith(key))?.[1]
 run?.(parseInt(a.match(/\d+$/)?.[0]||'0'),a)
 return !!run
}
