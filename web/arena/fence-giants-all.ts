// What stands at the great fence of each place (fence-giants.ts says which one that is).
import type {Job} from './fences-parts'
import {elevator,mural,pump} from './fence-giants-calgary'
import {falcon,pot} from './fence-giants-doha'
import {cross,tower} from './fence-giants-dublin'
import {boots,lunch} from './fence-giants-hickstead'
import {cups,teapot} from './fence-giants-london'
import {kerb,ta,xi} from './fence-giants-newyork'
import {bows,head,quarters} from './fence-giants-paris'
import {foot,hand} from './fence-giants-rome'
import {daruma,taiko} from './fence-giants-tokyo'
import {bridge,gatehouse,keep,roofed,ruined} from './fence-giants-towers'
import {frog,sun} from './fence-giants-versailles'
// Both hands are drawn outwards like every wing. `floor` lies between the uprights, behind the
// ground pole. `filler` takes the place of what else would stand there and is as high as that.
export type Giant={right:(j:Job)=>void,left:(j:Job)=>void,floor?:(j:Job)=>void,filler?:(j:Job)=>void}
export const giants:Partial<Record<number,Giant>>={
 1:{right:roofed,left:ruined},
 2:{right:elevator,left:pump,filler:mural},
 3:{right:tower,left:cross},
 4:{right:foot,left:hand},
 5:{right:head,left:quarters,floor:bows},
 7:{right:pot,left:falcon},
 8:{right:gatehouse,left:keep,floor:bridge},
 9:{right:teapot,left:cups},
 10:{right:boots,left:lunch},
 11:{right:frog,left:sun},
 21:{right:xi,left:ta,floor:kerb},
 25:{right:daruma,left:taiko}
}
