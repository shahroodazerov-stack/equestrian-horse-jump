// The shade under the lapel lies softly on the shirt: from one corner of the cloth to the next it never jumps, or the
// sun draws a frayed edge there. Two corners in one place are equally dark, or a seam opens.
//   npx tsx tests/costume/soft-shade.test.ts
import assert from 'node:assert/strict'
import * as T from 'three'
import {softShade} from '../../web/costume/soft-shade'
const side=24,at:number[]=[],tint:number[]=[],index:number[]=[]
// A sheet with a torn shadow, sewn from two halves: the middle column is there twice.
for(const half of [0,1])for(let y=0;y<=side;y++)for(let x=0;x<=side/2;x++){
 const px=half*side/2+x,dark=px+(y%2?3:-3)<side/2;at.push(px*.006,y*.006,0);tint.push(0,0,dark?.05:1,0)
 if(x<side/2&&y<side){const a=at.length/3-1,w=side/2+1;index.push(a,a+1,a+w,a+1,a+w+1,a+w)}
}
const cuff=at.length/3;at.push(9,0,0,9.006,0,0,9,.006,0);tint.push(0,0,0,1,0,0,1,1,0,0,0,1);index.push(cuff,cuff+1,cuff+2)
const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(at,3));g.setAttribute('color',new T.Float32BufferAttribute(tint,4));g.setIndex(index)
const jump=()=>{const c=g.attributes.color;let most=0;for(let i=0;i<index.length-3;i+=3)for(let k=0;k<3;k++)most=Math.max(most,Math.abs(c.getZ(index[i+k])-c.getZ(index[i+(k+1)%3])));return most}
const before=jump();softShade(g);const after=jump(),c=g.attributes.color
console.log(`the largest step between two corners: ${before.toFixed(2)} before, ${after.toFixed(2)} after`)
assert(before>.9&&after<.2)
const w=side/2+1;for(let y=0;y<=side;y++)assert.equal(c.getZ(y*w+side/2),c.getZ((side+1)*w+y*w),'the seam in the middle opens')
assert(c.getZ(0)<.1&&c.getZ((side+1)*w+side/2)>.9,'what lies deep under the lapel stays dark, and the open shirt light')
assert.deepEqual([0,1,2].map(i=>c.getZ(cuff+i)),[0,1,0],'the cuffs keep their own shade')
