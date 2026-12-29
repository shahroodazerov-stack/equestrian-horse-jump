// AlUla: the ring of AlFursan Equestrian Village in the desert north of the old town, 120 by 45 metres of pale sand between boards, a timber
// terrace down its right side, cliffs on the left. No Grand Prix has been ridden there; the place itself stands as in the winters of 2024
// to 2026. Every measure comes from aerial pictures and photographs (arenas/real/alula/venue.md).
import {group} from '../mesh'
import {ring} from './alula-ring'
import {Signs} from './alula-signs'
import {terrace} from './alula-terrace'
import {yard} from './alula-yard'
import type {Setting} from './places'
import {crags} from './real/crags'
import {atWork} from './real/crew'
import type {Built,Stage} from './real/stage'

function* whole(s:Stage):Generator<undefined,Built,undefined>{
 const q=new Signs();crags(s.sc,'alula',{low:s.low,murk:1.3,suns:[[-61,33],[-38,14]],late:.42,stone:[.350,.236,.150],bare:[.252,.177,.097],top:[.40,.265,.15],scree:[.62,.48,.33]});yield
 ring(s,q);yield
 terrace(s,q);yield
 const screens=yard(s,q);q.print.into(group(s.sc),'Boards and cloths');yield
 return {screens,things:atWork(s)}
}
const render=2,gravel=9
export const alula:Setting={fair:null,whole,land:{earth:0xcbaa7c,field:0xbf9a67,house:{kind:0,walls:[[render,0xc9a57c]],roofs:[[gravel,0xc4a077]],trim:[0xd9bb92],storey:3.2,pitch:.02}}}
