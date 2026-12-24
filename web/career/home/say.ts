// One try over the line of the next show in a few words, for the ring and for the page.
import {tr} from '../../../content/text'
import type {Try} from './weeks'
export const sayTry=(t:Try)=>{const k=t.strides.filter(k=>k>0),n=k.length>1?tr`${k.slice(0,-1).join(', ')} and ${k.at(-1)}`:k.join('');return t.stop?tr`Stopped`:t.rail?n?tr`${n} strides, a rail`:tr`A rail`:n?tr`${n} strides, clear`:tr`Clear`}
const seconds=(n:number)=>tr`${Math.abs(n).toFixed(2)} s`
// From your side: how far in front of the guest, or behind.
export function gapOf(f:{won?:0|1|2,mine?:[number,number],theirs?:[number,number]}):string{
 const [a,b]=[f.mine!,f.theirs!];if(a[0]>=99)return tr`Not home`
 const by=a[0]===b[0]?seconds(b[1]-a[1]):Math.abs(a[0]-b[0])===1?tr`1 fault`:tr`${Math.abs(a[0]-b[0])} faults`
 return f.won===2?tr`The same time`:f.won?tr`${by} ahead`:tr`${by} behind`
}
