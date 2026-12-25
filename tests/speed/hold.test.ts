// The shaders of a place stay for the next one and the one after it, each is counted
// back as often as it was counted up, and what nobody uses any more leaves the card.
import assert from 'node:assert/strict'
import {hold} from '../../web/view/warm'
type P={name:string,usedTimes:number,gone:boolean,destroy():void}
const programs:P[]=[],r={info:{programs}} as never
const take=(name:string)=>{let p=programs.find(q=>q.name===name);if(!p)programs.push(p={name,usedTimes:0,gone:false,destroy(){assert.ok(!this.gone,'Twice');this.gone=true}});p.usedTimes++;return p}
const drop=(p:P)=>{if(--p.usedTimes===0){programs.splice(programs.indexOf(p),1);p.destroy()}}
let last:ReturnType<typeof hold>|undefined,older:typeof last,made=0,here:P[]=[]
const go=(names:string)=>{older?.release();older=last;last=hold(r);here.forEach(drop);const before=programs.length;here=[...names].map(take);made=programs.length-before}
go('abc');assert.equal(made,3)
go('abd');assert.equal(made,1)          // the jump-off without the water of the first course
go('abc');assert.equal(made,0)          // and back: nothing is made again
go('xyz');go('xyz');assert.equal(made,0)
go('xyz');assert.deepEqual(programs.map(p=>p.name).sort(),['x','y','z'])
for(const p of programs)assert.equal(p.usedTimes,3) // the place itself and two holds
last!.release();older!.release();here.forEach(drop);assert.equal(programs.length,0)
console.log('hold: ok')
