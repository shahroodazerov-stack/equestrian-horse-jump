// A place that is left and visited again opens its packed files again.
import assert from 'node:assert/strict'
import test from 'node:test'
import {setTimeout as wait} from 'node:timers/promises'
import {openPacks,packsAway,packsOpen} from '../../web/engine/packs'
const a=['start','rings','ring-3'],b=['start','country','land-alps','ring-alps']
test('open is what was opened last, until it is shut',async()=>{
 assert.equal(packsOpen(a),false)
 const going=openPacks(a);assert.equal(packsOpen(a),false);await going;assert.equal(packsOpen(a),true)
 await openPacks(b);assert.equal(packsOpen(a),false);assert.equal(packsOpen(b),true)
 packsAway(1);await wait(20);assert.equal(packsOpen(b),false)
 await openPacks(b);assert.equal(packsOpen(b),true);packsAway(0);await wait(20)
})
test('who changes his mind on the way gets the last place',async()=>{
 const first=openPacks(a),second=openPacks(b);await Promise.all([first,second])
 assert.equal(packsOpen(a),false);assert.equal(packsOpen(b),true);packsAway(0);await wait(20)
})
