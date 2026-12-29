// The painted ground of a ring goes to the card in blocks of four by four points. Both of its sides have to come out even,
// or the whole picture lies there four times as large (web/soil-paint.ts).
import assert from 'node:assert/strict'
import {coursesAt,stops,visit} from '../../content/circuit'
import {sizeOf,wholeBlocks} from '../../web/soil-paint'
const odd:string[]=[]
for(const [site] of stops.entries())for(const low of [false,true]){
 const c=visit(coursesAt(site)[0],site,0,stops[site].sand),{w,h,width,length,density}=sizeOf(c,low),was=Math.round((low?12:20)*Math.min(1,Math.sqrt(10800/(width*length))))
 assert.ok(density>=was&&density<=1.06*was,`${stops[site].place}: ${density} points to the metre`)
 assert.ok(Math.abs(w-width*density)<1e-6&&Math.abs(h-length*density)<1e-6,`${stops[site].place} is stretched`)
 if(w%4||h%4)odd.push(`${stops[site].place} ${w} by ${h}`)
}
assert.deepEqual(odd,[])
assert.deepEqual([wholeBlocks(17,90,165)*90,wholeBlocks(17,90,165)*165].map(Math.round),[1536,2816])
// One that has no even size near by keeps its own.
assert.equal(wholeBlocks(20,90.1,123.457),20)
console.log('the ground of every ring ends with a block')
