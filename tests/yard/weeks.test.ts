// The best week for one horse is not the best for the next. The weeks below were
// found by tools/yard/best-week.ts, by trying two days at once until nothing got
// better. Here they are held against each other, and what costs is made to cost.
import assert from 'node:assert/strict'
import {brings,kinds,sixth,weeks,at0,climb} from '../../tools/yard/best-week'
import type {Seven} from '../../content/yard/work'
import {railsAt} from '../../web/yard/gains'
import {paysOf,readiness,stale,train} from '../../web/yard/training'
import {sound,type Life} from '../../web/yard/life'

const print=process.argv.includes('--print')
const found:Record<string,Seven>={'Hot':[1,0,3,9,4,2,8],'Heavy':[8,8,5,9,4,1,1],'Timid':[4,8,1,6,9,2,1],'Quick':[7,8,5,9,4,2,1],'Slow and quiet':[2,5,1,8,4,1,9],'Bold and careless':[8,8,9,5,1,4,1]}
const horses=kinds.map(q=>({q,l:sixth(q)}))
for(const {q,l} of horses){
 assert.ok(sound(l),q.name);const mine=brings(weeks(l,[found[q.name]]),at0+1),than=kinds.filter(o=>o!==q).map(o=>mine-brings(weeks(l,[found[o.name]]),at0+1)),groom=mine-brings(weeks(l,[[0,2,2,0,3,2,0]]),at0+1)
 if(print)console.log(q.name,mine.toFixed(1),'better than the week of the others by',than.map(n=>n.toFixed(1)).join(' '),'and than the groom by',groom.toFixed(1))
 assert.ok(than.every(n=>n>.1)&&than.reduce((a,b)=>a+b,0)/5>.6,q.name+' needs its own week: '+than);assert.ok(groom>1&&groom<7,q.name+' '+groom)
}
// One of them is searched for anew, from its own week: nobody finds a better one next door.
{const {l}=horses[3],again=climb(l,1,[found.Quick]);assert.ok(again.value-brings(weeks(l,[found.Quick]),at0+1)<.25,'A better week next door: '+again.plan)}
// --- What costs whom ---------------------------------------------------------------------------
const of=(name:string)=>horses.find(h=>h.q.name===name)!.l,legs=(l:Life,d:number[])=>train(l,d,at0).body.legs-l.body.legs,sour=(l:Life,d:number[])=>train({...l,sour:20},d,at0).sour-20,calm=of('Slow and quiet')
assert.ok(legs(of('Heavy'),[5,0,3])<legs(calm,[5,0,3])-1.5,'The heavy one pays with its legs')
assert.ok(sour(of('Hot'),[2,4,2])>sour(calm,[2,4,2])+4&&sour(of('Hot'),[2,8,2])<sour(of('Hot'),[2,4,2])-4,'The hot one goes sour in the arena and forgets it in the lanes')
{const t=of('Timid'),up=(d:number[])=>train(t,d,at0).skill[5]-t.skill[5];assert.ok(up([4,8,6])>up([8,8,6])+.1&&up([0,0,6])<0,'The timid one needs the pieces before the whole')}
assert.ok(sour(of('Quick'),[2,2,2,2])>sour(calm,[2,2,2,2])+3,'The quick one is bored by the third day of the same')
assert.ok(legs(calm,[5,3])<legs(calm,[5,0,0,3])-1.5&&readiness(train(calm,[5,4,0,0],at0),at0).score<readiness(train(calm,[5,0,4,0],at0),at0).score+9,'Two hard days in a row are felt')
// The fourth hard week costs more than the second, and a quiet one gives it back.
{const tough=[0,5,2,4,8,3,2],run=[1,2,3,4].map(n=>stale(weeks(calm,Array.from({length:n},()=>tough)),at0+n));assert.ok(run[3]>run[1]+.2&&run[3]>run[2],'weeks behind one another '+run);assert.ok(stale(weeks(calm,[tough,tough,tough,[0,2,8,0,2,8,0]]),at0+4)<run[3]*.6)
 if(print)console.log('Hard weeks behind one another',run.map(n=>n.toFixed(2)).join(' '))}
for(const {l} of horses)assert.ok(Object.values(paysOf(l)).every(n=>n>=0&&n<=1));assert.ok(railsAt(0)===0&&railsAt(.4)>railsAt(.2)&&railsAt(.9)<4)
console.log('Six horses, six different weeks, and each pays in its own coin')
