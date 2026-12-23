// What makes one horse ride unlike another. Whole numbers from 0 to 100:
// 50 is a decent national horse, 90 a championship horse. No horse should have
// ninety of everything. The simulation reads them once, at the start of a ride.
export type Traits={
 power:number    // push from the quarters: how high he can go
 scope:number    // stretch over a spread, and what is left when the distance is wrong
 care:number     // how much he minds touching a rail. A careful horse saves you.
 courage:number  // goes when you are wrong, and past things he has never seen
 temper:number   // heat, not kindness. Gets stronger with every fence.
 stamina:number
 stride:number   // natural length of the canter
 trust:number    // in this rider. The only one that changes from day to day.
}
export const traitNames=['power','scope','care','courage','temper','stamina','stride','trust'] as const satisfies readonly (keyof Traits)[]
export const plainHorse:Traits={power:50,scope:50,care:50,courage:50,temper:50,stamina:50,stride:50,trust:50}
export const checkedTraits=(t:unknown):Traits|undefined=>{
 if(!t||typeof t!=='object')return
 const out={} as Traits
 for(const k of traitNames){
  const v=(t as Traits)[k]
  if(!Number.isInteger(v)||v<0||v>100)return
  out[k]=v
 }
 return out
}
