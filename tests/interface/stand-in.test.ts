// Before there is a picture of his own, the ring stands there without anybody rather than with
// somebody else. Only a place without such a picture shows the one of the game.
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
const nothing:unknown=new Proxy(()=>nothing,{get:(_,k)=>k===Symbol.toPrimitive?()=>'':nothing,apply:()=>nothing,set:()=>true})
Object.assign(globalThis,{document:nothing})
const {gateOf,ownAt,standIn}=await import('../../web/interface/taken')
for(const kind of ['pair','before'] as const){
 assert.equal(standIn('5','Thalia',kind),gateOf('5'))
 assert.equal(standIn('3','Thalia',kind),'./venues/3.webp')
}
assert.ok(existsSync('public'+gateOf('5')!.slice(1)))
// The evening after a win says so itself, and the page of any other place keeps its own picture.
assert.equal(ownAt('5','Thalia'),gateOf('5'));assert.equal(ownAt('3','Thalia'),undefined)
