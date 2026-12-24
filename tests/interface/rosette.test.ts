// Which ribbons hang on the door, and that there is one rule for their colours.
import assert from 'node:assert/strict'
import test from 'node:test'
import {most,placed,ribbons,won} from '../../web/interface/rosette-won'
type D=Parameters<typeof won>[0]
const thalia={name:'Thalia',look:0},log=(rows:[string,number,number][])=>({career:{season:1,cash:0,places:{},state:{log:rows.map(([o,n,of])=>({o,n,of}))}},rides:[]}) as unknown as D
const ride=(id:string,mount:number,status=1)=>({c:{id,circuit:{mount}},horse:mount%3,result:{status}})
test('Red is first, blue second, yellow third, green fourth, as in the notebook of the yard',()=>{
 assert.deepEqual(ribbons.map(r=>r.name),['red','blue','yellow','green','orange','pink'])
 assert.equal(new Set(ribbons.map(r=>r.cloth)).size,6)
})
test('Five are placed, or one in four of a long list, and none behind the sixth',()=>{
 assert.ok(placed(1,1));assert.ok(placed(5,12));assert.ok(!placed(6,20));assert.ok(placed(6,24));assert.ok(!placed(7,60));assert.ok(!placed(0,30))
 // The last of three has beaten nobody.
 assert.ok(!placed(3,3))
})
test('A new horse has a bare door',()=>{
 assert.deepEqual(won({rides:[]},thalia),[]);assert.deepEqual(won(log([]),thalia),[])
 assert.deepEqual(won(log([['Thalia',0,30],['Thalia',17,30]]),thalia),[])
})
test('In a career the last three classes of this horse count, the newest on top',()=>{
 assert.equal(most,3)
 assert.deepEqual(won(log([['Thalia',4,30],['Thalia',1,30],['Orion',1,30],['Thalia',9,30],['Thalia',3,30],['Thalia',2,30]]),thalia),[2,3,1])
})
test('Single rides give the best place of each class once, to the horse that was in it',()=>{
 const disk={career:{season:1,cash:0,places:{a1:2,a2:1,a3:11,a4:3}},rides:[ride('a1',0),ride('a1',0),ride('a2',3),ride('a3',0),ride('a4',0,3),ride('a2',0)]} as unknown as D
 assert.deepEqual(won(disk,thalia),[2,1]);assert.deepEqual(won(disk,{name:'Orion',look:3}),[1])
})
