// The hanging logs of the country lie in clips. A hard blow breaks them: the log drops into its ropes or to the ground, the round costs eleven more, and
// nobody falls. A look back hangs it up again, and the replay breaks it at the same moment.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {trails} from '../../content/country'
import {groundAt} from '../../content/courses'
import {neutral} from '../../content/horse'
import {packAssists} from '../../content/ride-events'
import {Rider,skills} from '../../tools/riding/players'
import {countryJump,skins} from '../../web/country-fence'
import {hangOf,hangsOf,logCosts} from '../../web/nature/fence-names'
import {looseLog} from '../../web/nature/loose-log'
import {coreFile} from '../../web/riding-core'
import {Run} from '../../web/run'
import {checked,fresh,type Ride} from '../../web/vault'
const check=(r:Ride)=>checked({...fresh(),rides:[r]})
const v=36,wasm=new WebAssembly.Module(readFileSync('public/'+coreFile(v))),c=trails[0],hangs=hangsOf(c)
assert.ok(trails.filter(c=>hangsOf(c).some(h=>h.length)).length>=6,'nearly every country has one')
// ---- A good rider on the wrong foot ----------------------------------------------
const day={version:v,mount:neutral,ground:{grip:1,deep:0,seed:12}},r=new Run(wasm,c,0,packAssists(skills.good.help,v),0,3,undefined,day),man=new Rider(c,skills.good,12)
while(!r.finished&&!r.rec.events.some(e=>e.type===6)&&r.s[0]<120*330)r.step(man.ride(r.s))
const broke=r.rec.events.find(e=>e.type===6)!;assert.ok(broke,'no log gave way');assert.equal(broke.value,logCosts);assert.ok(hangs[broke.index].length,'only a log on clips gives way')
const before=r.s[27];for(let i=0;i<360;i++)r.step(man.ride(r.s))
assert.equal(r.s[27],before);assert.ok(!r.finished&&r.rec.events.filter(e=>e.index===broke.index&&e.type===6).length===1,'once, and he goes on')
const g=c.g[broke.index],hang=hangOf(c,g)!,lies=r.rails.at(broke.index,0,r.s[0])!,drop=hang.high-hang.thick/2-lies.y
assert.ok(drop>.15&&lies.y>hang.thick/2-.02,`it lies ${(100*drop).toFixed(0)} cm lower and not in the ground`);assert.equal(r.rails.at(broke.index,0,broke.tick-30),undefined,'before the blow nothing of it moves')
// ---- What is drawn ---------------------------------------------------------------
const node=new T.Group();node.position.y=groundAt(c,...g.p);countryJump(node,g,false,skins(),c);node.updateMatrixWorld(true)
const step=looseLog(node,broke.index,hang),mid=()=>{const b=new T.Box3();node.updateMatrixWorld(true);node.traverse(o=>{if(o instanceof T.Mesh&&o.userData.loose&&o.name.endsWith('log bark'))b.expandByObject(o,true)});return b.getCenter(new T.Vector3()).y-node.position.y}
step(r.rails,broke.tick-30);const rest=mid();step(r.rails,r.s[0]);const low=mid();assert.ok(Math.abs(rest-low-drop)<.06,`drawn ${(100*(rest-low)).toFixed(0)} cm lower, ridden ${(100*drop).toFixed(0)}`)
step(r.rails,broke.tick-30);assert.ok(Math.abs(mid()-rest)<1e-4,'it hangs again when the film is wound back')
// ---- The save and the replay -----------------------------------------------------
const done=JSON.parse(JSON.stringify(r.finish(6))) as Ride;check(done)
const again=new Run(wasm,done.c,0,done.help,0,3,done);again.seek(r.s[0]);assert.deepEqual([...again.s],[...r.s]);assert.deepEqual(again.rails.at(broke.index,0,r.s[0]),lies)
again.seek(broke.tick-60);again.seek(r.s[0]);assert.deepEqual(again.rails.at(broke.index,0,r.s[0]),lies,'another log after a look back')
const bad=structuredClone(done) as Ride;bad.hangs![broke.index]=[52,552,74];assert.throws(()=>check(bad),/hanging/)
console.log(`OK the log at ${g.num} gave way at ${(broke.tick/120).toFixed(1)} s and lies ${(100*drop).toFixed(0)} cm lower`)
