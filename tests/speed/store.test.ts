// The layout of a picture is remembered and the card is not asked, everything else is, and
// after a lost context the values are those of a new one.
import assert from 'node:assert/strict'
import {remembered} from '../../web/view/store'
const real=new Map<number,unknown>([[1,0],[2,0],[3,0],[4,0],[5,0],[9,4],[70,'card']]);let asked=0
const gl={UNPACK_ROW_LENGTH:1,UNPACK_IMAGE_HEIGHT:2,UNPACK_SKIP_PIXELS:3,UNPACK_SKIP_ROWS:4,UNPACK_SKIP_IMAGES:5,getParameter(k:number){asked++;return real.get(k)},pixelStorei(k:number,v:number|boolean){real.set(k,v)}}
const canvas=new EventTarget();remembered(gl as never,canvas);asked=0
gl.pixelStorei(1,64);gl.pixelStorei(4,3)
assert.deepEqual([1,2,3,4,5].map(k=>gl.getParameter(k)),[64,0,0,3,0]);assert.equal(asked,0);assert.equal(real.get(1),64)
gl.pixelStorei(9,1);assert.equal(gl.getParameter(9),1);assert.equal(gl.getParameter(70),'card');assert.equal(asked,2)
canvas.dispatchEvent(new Event('webglcontextrestored'));assert.equal(gl.getParameter(1),0)
