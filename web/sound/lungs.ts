// No two horses sound alike. A deep chest and a long windpipe blow low and dark, a small hot
// horse blows high and with an edge. By eye they are told apart at once, and after a few rides
// by ear as well. The recordings are of three horses. What makes another one of them is the pitch,
// the edge, and which of the recordings are his.
import {mix} from './takes'
export type Lungs={rate:number,edge:number,own:number}
export const nobody:Lungs={rate:1,edge:1,own:0}
// By build, in the order of `mounts` in content/circuit.ts: even, long and full, compact, broad with
// a deep barrel, long and lean, a broad chest.
const builds:readonly [rate:number,edge:number][]=[[1,1],[.93,.9],[1.11,1.22],[.86,.76],[.98,1.1],[.91,.86]]
export function lungsOf(build:number,name:string):Lungs{
 let h=7;for(let i=0;i<name.length;i++)h=Math.imul(h,31)+name.charCodeAt(i)|0
 const n=mix(h>>>0),[rate,edge]=builds[((build%builds.length)+builds.length)%builds.length]
 // A name of his own moves him a little, so that two of one build in a stable differ too.
 return {rate:rate*(.965+.07*((n>>>4)%256)/255),edge:edge*(.93+.14*((n>>>12)%256)/255),own:n>>>20}
}
// Three of six: a horse blows out in one or two ways, and these are his.
export const his=(own:number,at:number,count:number)=>(own%count+(mix(at*5+3)>>>7)%3*(1+(own>>>3)%2))%count
