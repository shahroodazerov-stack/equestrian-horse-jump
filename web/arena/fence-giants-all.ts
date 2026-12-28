// What stands at the great fence of each place (fence-giants.ts says which one that is).
import type {Job} from './fences-parts'
import {falcon,pot} from './fence-giants-doha'
import {cups,teapot} from './fence-giants-london'
import {kerb,ta,xi} from './fence-giants-newyork'
import {bows,head,quarters} from './fence-giants-paris'
import {daruma,taiko} from './fence-giants-tokyo'
import {bridge,gatehouse,keep} from './fence-giants-towers'
// Both hands are drawn outwards like every wing. `floor` lies between the uprights, behind the
// ground pole. `filler` takes the place of what else would stand there and is as high as that.
export type Giant={right:(j:Job)=>void,left:(j:Job)=>void,floor?:(j:Job)=>void,filler?:(j:Job)=>void}
export const giants:Partial<Record<number,Giant>>={
 5:{right:head,left:quarters,floor:bows},
 7:{right:pot,left:falcon},
 8:{right:gatehouse,left:keep,floor:bridge},
 9:{right:teapot,left:cups},
 21:{right:xi,left:ta,floor:kerb},
 25:{right:daruma,left:taiko}
}
