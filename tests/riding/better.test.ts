// After a round the game says one thing that got better, and only what the riding
// can prove: enough fences, the same help, no lower fences, and more than luck.
import assert from 'node:assert/strict'
import test from 'node:test'
import {Happens} from '../../content/ride-events'
import {better,betterOver,checkedRounds,noteRound,type Past} from '../../web/ride/better'
const round=(off:number,along=12,help=1,version=30)=>({version,help,events:Array.from({length:12},(_,i)=>({type:Happens.Jumped,tick:i,index:i,value:.6,
 jump:{index:i,off:off+(i%3-1)*.05,landed:.8,fold:i<along?.05:-.6,mouth:0,fore:.05,hind:.05}}))}) as any
const ridden=(...list:[ReturnType<typeof round>,number,number][])=>{let all:Past[]|undefined;for(const [r,tall,day] of list)all=noteRound(all,r,tall,day);return all!}
test('a second evening is held against the first, once for each thing',()=>{
 // 20 November 2024 was a Wednesday, day 20047.
 const now=round(.16),again=round(.15)
 const all=ridden([round(.31),120,20047],[now,120,20048],[again,120,20048])
 assert.equal(betterOver(now),'16\u00a0cm off the spot on average. Yesterday it was 31.')
 assert.equal(betterOver(again),'')
 assert.equal(all.length,3)
 const friday=round(.31,12);ridden([round(.31,5),120,20047],[friday,120,20049])
 assert.equal(betterOver(friday),'You went with the horse over 12 of 12 fences. On Wednesday it was 5 of 12.')
})
test('on the first evening the last two rounds stand against the first two',()=>{
 const last=round(.12);ridden([round(.4),110,9],[round(.4),110,9],[round(.2),110,9],[last,110,9])
 assert.match(betterOver(last),/In your first two rounds it was 40\.$/)
})
test('nothing is said that the riding cannot prove',()=>{
 for(const [why,before,now,tall] of [['luck',round(.2),round(.19),120],['worse',round(.1),round(.3),120],['more help',round(.31),round(.16,12,47),120],
  ['another riding',round(.31,12,1,25),round(.16),120],['lower fences',round(.31),round(.16),110]] as const){
  ridden([before,120,5],[now,tall,6]);assert.equal(betterOver(now),'',why)
 }
 const few=round(.1);few.events.length=3;assert.equal(noteRound(undefined,few,120,3),undefined)
})
test('it lives in the save, and damage costs a round and not the save',()=>{
 const all=ridden([round(.31),120,5],[round(.16),120,6])
 assert.deepEqual(checkedRounds(JSON.parse(JSON.stringify(all))),all)
 assert.deepEqual(checkedRounds([{...all[0],n:-1},null,{...all[1],off:NaN},all[0]]),[all[0]])
 assert.equal(checkedRounds('no'),undefined);assert.equal(better([]),undefined)
})
