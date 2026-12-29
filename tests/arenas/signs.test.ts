// Every name a ring prints finds room on its sheet, in the ring as it is built for a fast machine. tests/arenas/real.test.ts asks the
// same of the plain one, which prints less: Hamburg's tall flags hung there as grey boards and nothing said so.
// npx tsx tests/arenas/signs.test.ts SITE,SITE for other places than these nine.
import assert from 'node:assert/strict'
import * as T from 'three'
import {backlot} from '../rig-canvas'
import {coursesAt,stops,visit} from '../../content/circuit'
import {loadSkies} from '../../web/sky-atlas'
await Promise.all([backlot(),loadSkies()])
const {venue}=await import('../../web/venue'),{Print}=await import('../../web/arena/parts')
const list=process.argv[2]?.split(',').map(Number)??[1,2,3,10,14,15,16,20,21]
for(const site of list){venue(new T.Scene(),visit(coursesAt(site)[0],site,0,stops[site].sand),false,false);assert.deepEqual(Print.lost.splice(0),[],`${stops[site].name}: these signs found no room on their sheet and hang there grey`)}
console.log('All names of',list.length,'rings are printed')
