// Before there is a picture of his own, the ring stands there without anybody rather than with
// somebody else. Only a place without such a picture shows the one of the game.
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
const nothing:unknown=new Proxy(()=>nothing,{get:(_,k)=>k===Symbol.toPrimitive?()=>'':nothing,apply:()=>nothing,set:()=>true})
Object.assign(globalThis,{document:nothing})
const {gateOf,standIn}=await import('../../web/interface/taken')
for(const kind of ['pair','before'] as const){
 assert.equal(standIn('5','Thalia',kind),gateOf('5'))
 assert.equal(standIn('3','Thalia',kind),'./venues/3.webp')
}
assert.ok(existsSync('public'+gateOf('5')!.slice(1)))
// And there nobody can be known in it.
const {groundClass,groundOf}=await import('../../web/interface/pictures')
assert.equal(groundClass('./venues/3.webp'),'ground stranger');assert.equal(groundClass('./venues/land-autumn.webp'),'ground stranger')
assert.equal(groundClass(gateOf('5')!),'ground');assert.equal(groundClass('blob:mine'),'ground')
assert.match(groundOf('3',.74,standIn('3','Thalia','pair')),/class="ground stranger"/)
// A page that is not about him keeps the picture of the place as it is.
assert.doesNotMatch(groundOf('3',.74),/stranger/)
