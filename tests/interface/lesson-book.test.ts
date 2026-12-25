// How long the horse keeps to the line by himself in the rides that a new player is offered:
// until lesson 2 has told him that he steers, or until he has shown that he does.
import assert from 'node:assert/strict'
import {formerly,lessons,walkBefore} from '../../content/lessons'
import {firstNight} from '../../web/interface/first-class'
import {led} from '../../web/interface/lesson-book'
type Seen=Parameters<typeof led>[0]
const ride=(c:Seen['rides'][number]['c'],follow:boolean,status=1)=>({c,follow,result:{status}}) as Seen['rides'][number]
const best=(...all:{id:string}[])=>Object.fromEntries(all.map(c=>[c.id+'-a0-1',4000])),night=firstNight()
assert.ok(led({best:{},rides:[]}),'Nothing ridden')
assert.ok(led({best:best(lessons[0]),rides:[ride(lessons[0],false),ride(walkBefore,false),ride(night,true)]}),'The first evening')
assert.ok(led({best:best(lessons[0],night),rides:[ride(night,true),ride(night,false,2)]}),'A round that did not come home shows nothing')
assert.ok(!led({best:best(lessons[0]),rides:[ride(night,false)]}),'He took the reins and came home')
assert.ok(!led({best:best(lessons[0],lessons[1]),rides:[]}),'Lesson 2');assert.ok(!led({best:best(formerly[1]),rides:[]}),'And as it was called before')
