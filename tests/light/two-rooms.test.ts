import assert from 'node:assert/strict'
import * as T from 'three'
import {windowShade} from '../../web/sun-shadow'

// The yard can be opened while the barn of the first page is still being built. Both ask for
// the light of a window; with the filter in the shader twice, floor and walls stay black.
const now=()=>T.ShaderChunk.shadowmap_pars_fragment
const times=(word:string)=>now().split(word).length-1

const barn=windowShade(false),one=now()
assert.equal(times('float paneShade('),1,'one room: the filter is there once')
const yard=windowShade(false)
assert.equal(times('float paneShade('),1,'two rooms: still once')
assert.equal(now(),one,'two rooms: the same shader as one')
barn()
assert.equal(times('float paneShade('),1,'the first room closed: the other one keeps its light')
barn()
assert.equal(times('float paneShade('),1,'closed twice: counts once')
yard()
assert.equal(times('float paneShade('),0,'both closed: no shader of the ride carries it')
const again=windowShade(true)
assert.equal(times('float paneShade('),1,'opened again')
again()
assert.equal(times('float paneShade('),0,'and closed again')
console.log('Two rooms with one window light: once in the shader, gone when both are closed')
