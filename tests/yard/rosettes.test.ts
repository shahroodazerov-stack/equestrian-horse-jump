// The rosettes of a career: all of them, in the order they were won, with the
// numbers of the list of results.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {collection} from '../../web/yard/won'
import {classed,inWeek,placed,ridden} from '../../content/yard/rosettes'
import {moment} from '../../web/yard/life'
import type {Rec} from '../../web/career'

const rec=(s:number,w:number,n:number,more:Partial<Rec>={})=>({s,w,p:'paris',l:1,k:'speed',h:130,o:'Paperboat',n,of:40,f:0,t:60.5,e:n<9?90:0,q:0,...more}) as unknown as Rec
const log=[rec(2,9,1),rec(1,20,3),rec(1,20,1),rec(1,8,14),rec(1,30,2,{o:'Orion',k:'grandprix',h:145,j:1,t:38.41})]
const c={state:{log,horses:[{id:4,name:'Orion'},{id:1,name:'Paperboat'}],memory:{facts:[
 {k:'round',at:moment(1,30),place:'paris',level:1,cls:'grandprix',tall:145,stage:0,h:4,faults:0,time:71},
 {k:'round',at:moment(1,30),place:'paris',level:1,cls:'grandprix',tall:145,stage:1,h:4,faults:4,time:38.41}]}}}
const all=collection(c as never)
// Nobody has a rosette for coming fourteenth. The first season hangs first, and
// within one weekend the better place comes last.
assert.deepEqual(all.map(r=>[r.season,r.week,r.place]),[[1,20,3],[1,20,1],[1,30,2],[2,9,1]])
assert.deepEqual(all[2].faults,[0,4]);assert.equal(ridden(all[2].faults,all[2].time),'0 / 4, 38.41')
// A save from before there was a memory has the faults of the list and no more.
assert.deepEqual(collection({state:{log}} as never)[2].faults,[0]);assert.equal(ridden([4],0),'4')
assert.deepEqual(collection(undefined),[]);assert.deepEqual(collection({}),[])
// More than one season of a long career, and none of them falls out.
assert.equal(collection({state:{log:Array.from({length:400},(_,i)=>rec(1+Math.floor(i/50),1+i%50,1+i%3))}} as never).length,400)
assert.deepEqual([1,2,3,4,11,12,21].map(placed),['1st','2nd','3rd','4th','11th','12th','21st'])
assert.equal(classed('Paris','grandprix',145),'Paris, Grand Prix 1.45 m');assert.equal(inWeek(2,14),'Season 2, week 14')
// Week, stud book and rosettes all take commands for themselves. Whoever goes from
// one to the next and back again still ends at the game.
{
 const code=['week','stud','rosettes'].map(f=>readFileSync(new URL(`../../web/yard/pages/${f}.ts`,import.meta.url),'utf8'))
 for(const s of code){assert.match(s,/takes\(/);assert.doesNotMatch(s,/pass=input\.action/)}
}
