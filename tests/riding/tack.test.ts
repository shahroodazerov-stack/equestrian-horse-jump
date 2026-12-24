// Bit, leathers, spurs and studs: each gives something and each has its price.
import assert from 'node:assert/strict'
process.env.RIDE22??='public/ride26.wasm'
const {choices,firm,flat,seat,wet}=await import('../../tools/riding/tack')
const tight={turn:1,own:true},still={hand:.5,held:true}
const plain=flat({}),mild=flat(choices['bit mild'],still),sharp=flat(choices['bit sharp'],still),even=flat({},still)
assert.ok(sharp.pace<even.pace-.3&&even.pace<mild.pace-.3,'the same hand holds more with a sharp bit')
assert.ok(sharp.against>even.against+.3&&sharp.tank<mild.tank,'and a sharp bit that never gives makes him pull')
const long=flat(choices['leathers long']),short=flat(choices['leathers short'])
assert.ok(long.pace>plain.pace+.05&&short.pace<plain.pace-.05,'the leg says more from a long stirrup')
const sat=seat({}),low=seat(choices['leathers long']),high=seat(choices['leathers short'])
assert.ok(high.over<sat.over*.9&&high.over<low.over*.9,'short leathers hold him over the fence')
assert.ok(high.between>low.between*1.1,'and hold him less between the fences')
const small=flat(choices['spurs small'],{ground:wet}),spur=flat(choices['spurs long'],{ground:wet}),bare=flat({},{ground:wet})
assert.ok(spur.pace>bare.pace+.1&&small.pace>bare.pace+.03,'spurs make more of the same leg')
assert.ok(spur.heat>small.heat+.05&&small.heat>bare.heat+.05,'and heat him')
const slick=flat(choices['studs none'],{...tight,ground:wet}),studs=flat({},{...tight,ground:wet}),bites=flat(choices['studs long'],{...tight,ground:wet})
assert.ok(slick.slips>studs.slips&&studs.slips>bites.slips,'studs hold on wet turf')
const hard=flat(choices['studs long'],{...tight,ground:firm}),usual=flat({},{...tight,ground:firm})
assert.ok(hard.tank<usual.tank-.015,'and on firm ground long ones tire him')
console.log({'slips on wet turf':[slick.slips,studs.slips,bites.slips],'strength on firm turf':[usual.tank.toFixed(2),hard.tank.toFixed(2)],'heat with spurs':[bare.heat.toFixed(2),small.heat.toFixed(2),spur.heat.toFixed(2)],'seat lost over fences, long to short':[low.over.toFixed(2),sat.over.toFixed(2),high.over.toFixed(2)]})
