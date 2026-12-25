// The fingers of the nearest public are closed when the shapes arrive.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {closed,fingers,spread} from '../../web/people/crowd-hands'
import {unit,unpack} from '../../web/people/crowd-pack'

const raw=readFileSync('public/crowd/near.bin'),{people}=await unpack(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.length) as ArrayBuffer)
const middle=(l:number[])=>[...l].sort((a,b)=>a-b)[l.length>>1],before:number[]=[],after:number[]=[];let far=0,others=0,torn=0,moved=0
for(const {key,shape:s} of people.values()){
 for(const side of [0,1]){const f=fingers(s,side);assert.equal(f.length,4,key+' has '+f.length+' fingers');before.push(spread(s,side))}
 const was=s.position.slice(),mine=new Set([0,1].flatMap(side=>fingers(s,side).flatMap(f=>f.points)));closed(s)
 for(const side of [0,1])after.push(spread(s,side))
 const seen=new Map<number,string>()
 for(let i=0;i<s.n;i++){
  const d=Math.hypot(...[0,1,2].map(e=>s.position[i*4+e]-was[i*4+e]))/unit,p=s.point[i],at=s.position.slice(i*4,i*4+3).join(' ')
  if(mine.has(p)){far=Math.max(far,d);if(d>.004)moved++}else if(d)others++
  // Where the picture has a seam, two corners lie in one place, and there they have to stay.
  if(s.skin[i*8+3]===1){if(seen.has(p)&&seen.get(p)!==at)torn++;seen.set(p,at)}
 }
 const once=s.position.slice();closed(s);assert.deepEqual(s.position,once,'Closed twice')
}
console.log(`Tips against knuckles: ${middle(before).toFixed(2)} before, ${middle(after).toFixed(2)} after. The furthest point goes ${(far*100).toFixed(1)} cm`)
assert(middle(before)>1.35&&middle(after)<1.2,'The fingers are still a fan')
assert(moved>people.size*8&&far<.045,'A finger has gone too far')
assert.equal(others,0,'Something that is no finger has moved');assert.equal(torn,0,'A seam has opened')
