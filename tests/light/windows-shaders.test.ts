// What Microsoft's compiler is slow at, and what every shader with a shadow or a noise once had.
// tools/windows/shaders.mjs measures it; this keeps the two repairs.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {shareSun} from '../../web/sun-shadow'
import {creases} from '../../web/horse/creases'
import {windShader} from '../../web/nature/wind'
import {noiseShader} from '../../web/wild-ground'

// A look at a shadow map inside a loop names its size, or the loop is written out in full.
shareSun()
const chunk=T.ShaderChunk.shadowmap_pars_fragment
assert.ok(chunk.includes('textureLod( depths, uv, 0. )')&&chunk.includes('textureLod(map,'))
assert.ok(!/texture2D\s*\(/.test(chunk))
for(const file of ['faces/face-shadow.ts','sun-shadow.ts'])assert.ok(!/unpackRGBAToDepth\(texture2D|\*texture2D\(faceDark/.test(readFileSync(new URL('../../web/'+file,import.meta.url),'utf8')),file)
// A noise asks for its corners four at a time and not one by one.
for(const [name,text] of Object.entries({noiseShader,windShader:String(windShader),creases}))assert.ok(!/mix\(mix\((mix\()?(h1|h2|dh|windHash)\(/.test(text),name)
console.log('Shadows and noises are written so that Windows builds them quickly')
