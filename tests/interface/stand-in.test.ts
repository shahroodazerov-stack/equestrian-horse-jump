// Before there is a picture of his own, the ring stands there without anybody rather than with
// somebody else. Only a place without such a picture shows the one of the game.
import assert from 'node:assert/strict'
import {existsSync,readdirSync} from 'node:fs'
const nothing:unknown=new Proxy(()=>nothing,{get:(_,k)=>k===Symbol.toPrimitive?()=>'':nothing,apply:()=>nothing,set:()=>true})
Object.assign(globalThis,{document:nothing})
const {gateOf,standIn}=await import('../../web/interface/taken')
for(const kind of ['pair','before'] as const){
 assert.equal(standIn('5','Thalia',kind),gateOf('5'))
 assert.equal(standIn('3','Thalia',kind),'./venues/3.webp')
}
assert.ok(existsSync('public'+gateOf('5')!.slice(1)))
// And of that only the side without the rider is seen, whichever side it is.
const {groundOf,horseAt,ownGround}=await import('../../web/interface/pictures')
for(const {name} of readdirSync('public/venues').map(f=>({name:f.replace('.webp','')})).filter(q=>!/small|gate/.test(q.name))){
 const q=/transform-origin:(\d+)% .*scale:([\d.]+)/.exec(ownGround(`./venues/${name}.webp`))!,wide=1/+q[2],[from,to]=+q[1]?[1-wide,1]:[0,wide],him=horseAt(name)
 assert.ok(him+.16<from||him-.16>to,name+' is still in the picture')
 assert.ok(wide>.3,name+' is drawn too large')
}
for(const own of ['blob:mine',gateOf('5')!])assert.doesNotMatch(ownGround(own),/scale/)
assert.match(groundOf('3',.74,standIn('3','Thalia','pair')),/scale/)
// A page that is not about him keeps the picture of the place as it is.
assert.doesNotMatch(groundOf('3',.74),/scale:\d/)
