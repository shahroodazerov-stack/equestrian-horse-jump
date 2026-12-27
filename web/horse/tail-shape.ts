// How the hair of a tail divides. Combed hair does not hang as one sheet: it falls into a few hanks of
// uneven thickness, and each of them moves for itself. The core goes with the dock, what hangs on
// the outside has the air to push away and comes later. A hank here knows where it hangs around the
// core, how many ticks it is late at its end, at which moment of the stride and to which side it opens,
// and how much of the full length it has.
import {clip} from '../mesh'
const ease=(x:number)=>{const u=clip(x);return u*u*(3-2*u)}
export type Hank={from:number,late:number,beat:number,side:number,long:number}
// from: shares of a turn. 0 is his left side, a quarter is above and behind, a half his right side.
export const hanks:readonly Hank[]=[
 {from:0,late:0,beat:0,side:0,long:1},
 {from:.03,late:12,beat:.4,side:-1,long:.92},
 {from:.17,late:20,beat:1.5,side:-.55,long:1.02},
 {from:.36,late:9,beat:2.7,side:.7,long:.86},
 {from:.48,late:17,beat:.9,side:1,long:.97},
 {from:.68,late:5,beat:3.4,side:.45,long:1.01},
 {from:.86,late:14,beat:2.1,side:-.6,long:.90}
]
export const hankOf=(turn:number)=>{let h=hanks.length-1;for(let i=1;i<hanks.length;i++)if(turn>=hanks[i].from)h=i;return h}
// Half the width and half the depth of the tail at a share of its length. Pulled at the dock, as for a show: no thicker than a
// forearm for the first 40 cm, full only from the stifle down, and thin again where most of the hair has ended. As broad as it was
// from the dock on it hung before both his hind legs like a curtain, and whoever rides behind him saw neither hock.
export function shapeOf(h:number,full:number,low:boolean){
 if(low)return {w:full*(.046+.022*ease((h-.28)/.34)),d:full*(.046+.018*ease((h-.28)/.34))}
 const wide=ease((h-.24)/.36),thin=ease((h-.60)/.40)
 return {w:full*(.021+.027*wide-.022*thin),d:full*(.028+.024*wide-.020*thin)}
}
