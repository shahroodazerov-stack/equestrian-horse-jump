import type {Course} from './courses'
// How large the ring of a show is, in metres from the middle: `half` to a long side,
// `north` to the far end, `south` to the end with the gate, as far as a horse can go.
// The rail stands a metre further out. `gate` says where the gate is across the ring.
export type Floor={half:number,north:number,south:number,gate:number}
const field:Floor={half:44,north:59,south:59,gate:-30}
// A hall is as large as it is. In the great nave a horse has 44 by 100 m, a field
// has 88 by 118. The gate end stays where every ring has it, the others come nearer.
export const floors:Record<number,Floor>={5:{half:22,north:41,south:59,gate:-13}}
// Geneva follows as soon as its courses fit.
export const planned:Record<number,Floor>={...floors,8:{half:25,north:31,south:59,gate:-16}}
export const floorAt=(site?:number):Floor=>site===undefined?field:floors[site]??field
export const floorOf=(c?:Pick<Course,'circuit'|'home'>):Floor=>floorAt(c?.home?undefined:c?.circuit?.site)
