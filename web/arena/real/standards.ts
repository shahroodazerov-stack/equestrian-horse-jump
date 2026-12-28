// Flags on tall poles, as they stand along a ring, each in its own wind (flag-cloth.ts). step(tick) moves them.
import {group} from '../../mesh'
import type {P3} from '../body'
import {paint} from '../surfaces'
import {fly} from './flag-cloth'
import type {Works} from './works'

export type Standard={x:number,z:number,h:number,team:string,wide?:number,ground?:number,pole?:number,lean?:number}
// A pole with an empty `team` stands bare.
// `own` paints the flags that no nation has: that of a club, of a town, on 60 by 40.
export function standards(k:Works,list:readonly Standard[],wind=.9,own_:Record<string,(c:CanvasRenderingContext2D)=>void>={}){
 const {b,low,stage:{root}}=k,flown=list.filter(f=>f.team)
 for(const f of list){const y=f.ground??0,c=paint('steel',f.pole??0xeceeec),top=y+f.h,l=f.lean??0,at=(v:number):P3=>[f.x+l*(v-y)/f.h,v,f.z];b.pipe(c,[at(y),at(y+f.h*.5),at(top)],.055,low?5:9,.03);b.turn(paint('zinc',0xc9cdcf),f.x+l,f.z,[[0,top+.01],[.05,top+.05],[.055,top+.09],[0,top+.14]],low?5:8);b.slab(paint('zinc',0x9aa0a3),f.x,y+.02,f.z,.3,.04,.3,'b');if(!low)b.pipe(paint('fibre',0xdcdcd6),[at(y+1.1),at(top-.1)],.006,3)}
 // The wind of these places blows to the right and towards the gate.
 const blow=fly(group(root),flown.map(f=>({at:[f.x+(f.lean??0),(f.ground??0)+f.h-.12,f.z] as P3,w:f.wide??1.8,team:f.team,dir:.55,force:wind})),{low,own:own_})
 return (tick:number)=>blow(tick/120)
}
