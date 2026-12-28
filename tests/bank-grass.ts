// The grass of the banks has no direction and no seam.
import assert from 'node:assert/strict'
import {thatch} from '../web/bank'

const tile=new Uint8ClampedArray(256*256*4)
thatch(tile)
let dx=0,dy=0,wrapX=0,wrapY=0
const green=(x:number,y:number)=>tile[4*((y&255)*256+(x&255))+1]
for(let y=0;y<256;y++)for(let x=0;x<256;x++){
 const u=Math.abs(green(x,y)-green(x+1,y)),v=Math.abs(green(x,y)-green(x,y+1))
 dx+=u;dy+=v
 if(x===255)wrapX+=u
 if(y===255)wrapY+=v
}
console.log('Tile gradient and wrap',dx/dy,256*wrapX/dx,256*wrapY/dy)
assert.ok(dx/dy>.95&&dx/dy<1.05&&256*wrapX<1.3*dx&&256*wrapY<1.3*dy)
