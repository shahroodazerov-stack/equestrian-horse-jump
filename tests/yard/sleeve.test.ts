// The wool on your own arm. The cloth that was laid on it ran round the arm in rings and left the
// upper arm as smooth as a ball. What is worn over it afterwards has to break those rings, must not
// come through the arm, and must not leave a smooth place that one sees close to the lens.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import test from 'node:test'
import {readFolds} from '../../web/yard/barn/sleeve'

const file=readFileSync('public/stable/sleeve.bin'),{wool}=readFolds(file.buffer.slice(file.byteOffset,file.byteOffset+file.length) as ArrayBuffer),ring=64,rows=wool.mean.length-1
const far=(f:Float32Array,i:number,j:number)=>Math.hypot(f[4*(i*ring+j)+1],f[4*(i*ring+j)+2])
test('The wool lies outside the arm and does not stand off it like a pipe',()=>{
 for(const f of wool.at)for(let i=0;i<=rows;i++)for(let j=0;j<ring;j++){const r=far(f,i,j);assert.ok(r>.030&&r<.092,`${r.toFixed(3)} m in row ${i}`);const o=f[4*(i*ring+j)+3];assert.ok(o>=0&&o<=1)}
})
test('No side of the upper arm is smooth, however far the elbow is bent',()=>{
 for(const [e,f] of wool.at.entries())for(let q=0;q<4;q++){
  let sum=0,n=0;for(let i=3;i<=rows-3;i++){if(wool.mean[i]<.16)continue;for(let j=q*16;j<q*16+16;j++){const mid=(far(f,i-3,j)+far(f,i+3,j))/2;sum+=(far(f,i,j)-mid)**2;n++}}
  const rough=Math.sqrt(sum/n)*1e3;assert.ok(rough>.55,`bend ${e}, side ${q}: ${rough.toFixed(2)} mm`)
 }
})
