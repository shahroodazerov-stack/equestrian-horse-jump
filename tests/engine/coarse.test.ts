// The list of pictures that are not pressed: it is about the pictures as they are now, and says the truth.
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import test from 'node:test'
import {mark,tooCoarse,wake} from '../../tools/assets/coarse'
import coarse from '../../web/view/coarse.json'
const names=Object.keys(coarse)
test('none of them was made anew since',()=>{
 for(const [n,h] of Object.entries(coarse))assert.ok(existsSync('public/'+n)&&mark(n)===h,n+' has changed: npx tsx tools/assets/coarse.ts')
})
test('a listed one is too coarse, and one that is not listed is not',async()=>{
 await wake();assert.ok(names.length)
 assert.equal(await tooCoarse(names[0]),true)
 assert.ok(!('land/calgary.webp' in coarse));assert.equal(await tooCoarse('land/calgary.webp'),false)
})
