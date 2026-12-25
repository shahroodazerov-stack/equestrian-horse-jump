// The photographer: which moments of a ride he has, where he stands, and what is kept. Half of the rings are
// here, the other half in photos-far.test.ts. Run: npx tsx tests/career/photos.test.ts
import assert from 'node:assert/strict'
import {ridden} from '../../tools/shoot/scripted'
import {shots,type Shot} from '../../web/career/photos/moments'
import {caption} from '../../web/career/photos/words'
import {photographed} from './photo-rounds'
photographed(0)
// A rail and a stop go before a good jump, and a stop is told as one.
const stop=shots(ridden({rider:'stop',seed:'1',version:25}).rec);assert.equal(stop[0]?.kind,'stop');assert.match(caption(stop[0]),/refusal$/)
const made=(s:Partial<Shot>):string=>caption({tick:1,kind:'effort',gate:1,num:'8',fence:'oxer',tall:1.45,wide:1.5,...s})
assert.equal(made({}),'Number 8, the oxer, 1.45\u00a0m');assert.equal(made({kind:'rail',num:'7B',fence:'vertical'}),'Number 7B, the upright, 1.45\u00a0m, rail down')
assert.equal(made({kind:'last',last:1}),'Number 8, the oxer, 1.45\u00a0m, the last');assert.equal(made({fence:'water',wide:3.8}),'Number 8, the water, 3.80\u00a0m')
assert.equal(made({kind:'turn',from:'4',seconds:2.9}),'The turn from 4 to 8, 2.9 s')
