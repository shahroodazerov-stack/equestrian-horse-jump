// THE EIGHT LANDSCAPES NEVER CHANGE, so what a wood, a herd or a room under trees takes to be planned is worked out once
// (web/engine/kept.ts): on our machine for the eight courses of the game, and on the player's for a course of his own.
//
//   ofLand('woods',r,[keep,low],()=>...)       the answer depends on the course, on what is in the list, and on nothing else
//   planted('rooms',r,keep,[firm,low],()=>...) the same for work that also writes down what it takes of the ground
import type {Course} from '../../content/courses'
import {derived,keyOf,type Plain} from '../engine/kept'
import {engine} from '../engine/engine'
import type {Relief} from '../wild-relief'
// What of a course has nothing to do with the ground: who rides there today and on what, how the weather is, and what it is called.
const talk=new Set(['id','name','question','limit','entry','len','conditions','lent'])
const keys=new WeakMap<Course,string>()
function courseKey(c:Course){
 const e=engine();if(!e)return ''
 let k=keys.get(c);if(!k)keys.set(c,k=keyOf(e,Object.fromEntries(Object.entries(c).filter(([n])=>!talk.has(n))) as Plain));return k
}
export const ofCourse=<X>(kind:string,c:Course,of:unknown,make:()=>X):X=>derived(kind+' '+c.land,[courseKey(c),of as Plain],make)
export const ofLand=<X>(kind:string,r:Relief,of:unknown,make:()=>X):X=>ofCourse(kind,r.c,of,make)
export function planted<X,K>(kind:string,r:Relief,keep:K[],of:unknown,make:()=>X):X{
 let done=false
 const [x,more]=ofLand(kind,r,of,():[X,K[]]=>{const at=keep.length,x=make();done=true;return [x,keep.slice(at)]})
 if(!done)keep.push(...more);return x
}
// Thirty thousand trees as rows of numbers: one array for each thing that is said of a tree, and each word once. Numbers have
// the seven digits of the card, a hundredth of a millimetre here. What is not said of a tree comes back unsaid.
type Table={rows:number,words:string[],columns:[name:string,kind:'number'|'word'|'flag',values:Float32Array|Uint16Array|Uint8Array][]}
export function tableOf(list:readonly object[]):Table{
 const words:string[]=[],known=new Map<string,number>(),names=[...new Set(list.flatMap(o=>Object.keys(o)))],rows=list as readonly Record<string,unknown>[]
 const columns=names.map((n):Table['columns'][number]=>{
  const first=rows.find(o=>o[n]!==undefined)?.[n],kind=typeof first==='string'?'word':typeof first==='boolean'?'flag':'number'
  for(const o of rows)if(o[n]!==undefined&&typeof o[n]!==typeof first)throw Error(n+' is not always a '+typeof first)
  if(first!==undefined&&!/^(string|boolean|number)$/.test(typeof first))throw Error(n+' has no place in a table')
  if(kind==='number')return [n,kind,Float32Array.from(rows,o=>o[n]===undefined?NaN:o[n] as number)]
  if(kind==='flag')return [n,kind,Uint8Array.from(rows,o=>o[n]===undefined?2:+(o[n] as boolean))]
  return [n,kind,Uint16Array.from(rows,o=>{const w=o[n] as string|undefined;if(w===undefined)return 65535;let k=known.get(w);if(k===undefined)known.set(w,k=words.push(w)-1);return k})]
 })
 return {rows:list.length,words,columns}
}
export function fromTable<X extends object>({rows,words,columns}:Table):X[]{
 const out:Record<string,unknown>[]=Array.from({length:rows},()=>({}))
 for(const [n,kind,v] of columns)for(let i=0;i<rows;i++){const x=v[i];if(kind==='number'?x===x:kind==='flag'?x<2:x<65535)out[i][n]=kind==='number'?x:kind==='flag'?!!x:words[x]}
 return out as X[]
}
