// The figures of the speed report, from frames whose result is known.
import assert from 'node:assert/strict'
import {figures,share,summary,verdict,type Cell} from '../../web/speed/sums'
const cell=(intervals:number[]):Cell=>({place:'<Rome>',preset:'Balanced',load:3,intervals,cpu:[4,5,6],held:0,calls:900,triangles:2e6,textures:80,geometries:200,width:1920,height:1080})
assert.equal(share([3,1,2],.5),2);assert.equal(share([1,2,3,4],.95),4);assert(Number.isNaN(share([],.5)))
const even=cell(Array(200).fill(10)),f=figures(even)
assert.deepEqual([f.rate,f.median,f.p99,f.worst,f.stalls,f.cpu],[100,10,10,10,0,5])
assert.equal(verdict(even),'smooth at 60')
assert.equal(verdict(cell([...Array(97).fill(16),40,40,40])),'fine at 30')
assert.equal(verdict(cell([...Array(80).fill(20),...Array(20).fill(60)])),'uneven')
assert.equal(verdict(cell(Array(9).fill(90))),'too slow');assert.equal(verdict(cell([])),'no picture')
const m={game:'1',gpu:'Card',software:false,threads:8,memory:8,system:'x',browser:'y',window:'1 × 1',ratio:1,display:60,unlimited:false}
const r=summary(m,[even],['Oslo: gone'],true)
assert(r.text.includes('Failed: Oslo: gone')&&r.text.includes('smooth at 60')&&r.text.includes('about 60 a second')&&!r.table.includes('<Rome>'))
assert.equal(JSON.parse(r.text.split('\nData\n')[1]).cells[0].intervals.length,200)
assert(summary({...m,software:true},[],[],false).text.includes('NO GRAPHICS CARD'))
console.log('Speed report: figures, verdicts and data agree')
