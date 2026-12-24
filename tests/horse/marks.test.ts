// No two horses in the yard are alike, and each stays itself: the marks of a horse come from
// its number and its name alone, lie on the body and are small enough to be found, not seen.
import assert from 'node:assert/strict'
import {known,marksFor,marksOf,none,owned} from '../../web/horse/marks'

const near=(a:readonly number[],b:readonly number[])=>Math.hypot(...a.map((v,i)=>v-b[i]))
// The six have theirs by name, whatever number the save gives them, and no two share one.
for(const [i,name] of ['Thalia','Orion','Sienna','Selene','Mistral','Vesper'].entries())assert.equal(marksOf(1000+i,name),known[i])
for(const a of known)for(const b of known)if(a!==b)for(const w of a.whorls)assert.ok(b.whorls.every(v=>near(w,v)>.002),'two of the six share a whorl')
const all=Array.from({length:400},(_,i)=>marksOf(i+7))
assert.deepEqual(marksOf(31),marksOf(31));assert.equal(new Set(all.map(m=>JSON.stringify(m))).size,all.length)
for(const m of [...all,...known]){
 assert.ok(m.whorls.length>=3&&m.whorls.length<=6&&m.scars.length<=4&&m.rubs.length<=4,'more than the coat has room for')
 for(const [x,y,z,w] of m.whorls)assert.ok(x>-.5&&x<1.36&&y>1.2&&y<2&&Math.abs(z)<.27&&Math.abs(w)<.06)
 for(const [x,y,,long,wide] of m.scars)assert.ok(x>-.95&&x<1.4&&y>.25&&y<1.8&&long<.10&&Math.abs(wide)<=.0091)
 for(const v of m.socks)assert.ok(Math.abs(v)<=.05)
 for(const v of [...m.spots,m.rubbed,m.bleach])assert.ok(v>=0&&v<=1)
 for(const [a,b] of m.other)assert.ok(a<b&&a>=0&&b<=1)
}
// Left and right are not the same.
for(const m of all)for(const w of m.whorls)assert.ok(!m.whorls.some(v=>v!==w&&near(v,[w[0],w[1],-w[2],-w[3]])<1e-6))
// Some have a nick in an ear and most do not, some manes fall to one side only.
const share=(f:(m:typeof none)=>boolean)=>all.filter(f).length/all.length
assert.ok(share(m=>!!m.nick)>.12&&share(m=>!!m.nick)<.35);assert.ok(share(m=>!m.other.length)>.2&&share(m=>!m.other.length)<.5)
const body={};assert.equal(marksFor(body),none);owned(body,all[3]);assert.equal(marksFor(body,2),all[3]);assert.equal(marksFor(undefined,2),known[2])
console.log('marks ok')
