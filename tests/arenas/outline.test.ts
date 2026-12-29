// How far inside a drawn ring a point lies, against the plain way of working it out.
import test from 'node:test'
import assert from 'node:assert/strict'
import {floors,inside} from '../../content/small'
test('every point of every drawn ring lies as far from the rail as the plain sum says',()=>{
 const plain=(o:readonly (readonly [number,number])[],x:number,z:number)=>{
  let near=Infinity,odd=false
  for(let i=0,j=o.length-1;i<o.length;j=i++){
   const [a,b]=o[j],[c,d]=o[i],e=c-a,g=d-b,t=Math.max(0,Math.min(1,((x-a)*e+(z-b)*g)/(e*e+g*g||1))),u=x-a-t*e,v=z-b-t*g
   near=Math.min(near,u*u+v*v)
   if(b>z!==d>z&&x<a+e*(z-b)/g)odd=!odd
  }
  return odd?Math.sqrt(near):-Math.sqrt(near)
 }
 let rings=0
 for(const f of Object.values(floors)){
  if(!f.outline)continue
  rings++
  for(let z=-170;z<75;z+=2.25)for(let x=-75;x<75;x+=1.75)assert.equal(inside(f,x,z),plain(f.outline,x,z))
  // The corners themselves, and right beside them.
  for(const [a,b] of f.outline)for(const by of [-1e-9,0,1e-9])assert.equal(inside(f,a+by,b),plain(f.outline,a+by,b))
 }
 assert.ok(rings>15)
})
