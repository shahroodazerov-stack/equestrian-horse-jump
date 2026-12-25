// The hand on his neck that the player asks for after the finish: it is there at once, it meets the neck
// exactly when the hands feel it, and the first press gives it while the next one goes on.
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {actOf,claps,lasts} from '../../web/people/ride-moments'
import {beats} from '../../web/haptics'
const palm=(t:number,who=0)=>actOf({name:'pat',t},who)!.hands[1]
test('the palm lies on the neck at each clap, and is off it before and between',()=>{
 for(const at of claps){assert.ok(palm(at+.01).neck>.9,`the hand is there at ${at}`);assert.ok(palm(at+.005).on[2]<.012,`and touches at ${at}`)}
 assert.ok(palm(.2).on[2]>.03);assert.ok(palm((claps[0]+claps[1])/2).on[2]>.05)
})
test('it is over soon, with the rein in the hand again',()=>{const h=palm(lasts.pat);assert.ok(h.off<.02&&h.neck<.02)})
test('it never jumps: from picture to picture the hand goes less than three centimetres off the skin',()=>{
 for(let t=0;t<lasts.pat;t+=1/60)assert.ok(Math.abs(palm(t+1/60).on[2]-palm(t).on[2])<.03,`at ${t.toFixed(2)}`)
})
test('one feels it',()=>assert.ok(beats.pat[0]>=50&&beats.pat[1]>=.4))
test('the big button pats first, and Escape goes on at once',()=>{
 const flow=readFileSync('web/app/flow.ts','utf8');assert.match(flow,/if\(a==='sheet'\|\|a==='enter'\)press\(\)/);assert.match(flow,/\['back','padstart','pause'\]\.includes\(a\)\)goOn\(\)/)
})
