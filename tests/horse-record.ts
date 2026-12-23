// The record of a horse: always made the same, complete, and never a reason to
// lose a save.
import assert from 'node:assert/strict'
import {checkedMount,checkedRecord,loci,mountNames,mountOf,recordOf} from '../content/horse'
import {Happens,Ends,lastEnd,lastHappening,meaning,mostHelp,packAssists,presets,unpackAssists,validDetail} from '../content/ride-events'
import {checkedState,found,newHorse,recordFor} from '../web/career'
import {horseOf} from '../content/wardrobe'
for(let look=0;look<6;look++)for(let id=1;id<40;id++){
 const o={id,name:'Test',look,sex:id%3,age:4+id%12,grade:110+id%50,scope:125+id%40},h=recordOf(o,99)
 assert.deepEqual(h,recordOf(o,99));assert.deepEqual(checkedRecord(JSON.parse(JSON.stringify(h))),h)
 for(const k of mountNames)assert(Number.isInteger(mountOf(h)[k])&&mountOf(h)[k]>=0&&mountOf(h)[k]<=100,k)
 assert.deepEqual(Object.keys(h.genes).sort(),Object.keys(loci).sort())
}
assert.notDeepEqual(mountOf(recordOf({id:1,name:'A',look:0,sex:0,age:8})),mountOf(recordOf({id:2,name:'A',look:0,sex:0,age:8})))
const tall=(scope:number)=>recordOf({id:3,name:'A',look:1,sex:0,age:8,scope}).traits
assert(tall(165).scope>tall(125).scope+40&&tall(165).power>tall(125).power)
// Damage costs the part that is damaged and nothing else.
const good=recordOf({id:4,name:'A',look:2,sex:0,age:0})
for(const bad of [null,7,{},{...good,v:2},{...good,name:'<b>'},{...good,genes:{}},{...good,traits:{...good.traits,power:101}},{...good,health:undefined}])assert.equal(checkedRecord(bad),undefined)
assert.equal(checkedRecord({...good,life:'x'})!.life,undefined)
assert.deepEqual(checkedRecord({...good,life:{v:1,diary:[1]},looks:{coat:'black',mane:'nonsense'}}),{...good,life:{v:1,diary:[1]},...(horseOf(undefined,2).coat==='black'?{}:{looks:{coat:'black'}})})
assert.equal(checkedMount({}),undefined)
const y=found({name:'Test Rider',team:'GER',rider:0,look:0,horse:'Star',hard:1,seed:5}).state!
assert.equal(y.horses[0].record,undefined)
const record=recordFor(y,y.horses[0]);assert.deepEqual(record,recordFor(y,y.horses[0]))
y.horses.push({...newHorse(2,1,1),record:{...good,id:2,trust:81}},{...newHorse(3,1,1),record:{v:1} as never});y.yard={v:1,foals:[1]}
const back=checkedState(structuredClone(y))
assert.equal(back.horses[1].record!.trust,81);assert.equal(back.horses.length,3);assert(!back.horses[2].record);assert.deepEqual(back.yard,{v:1,foals:[1]})
assert(!checkedState({...structuredClone(y),yard:'broken' as never}).yard)
const codes=Object.values(Happens)
assert.equal(new Set(codes).size,codes.length);assert(codes.every(n=>n<=lastHappening&&meaning[n]));assert(Object.values(Ends).every(n=>n<=lastEnd))
// What a ride sends beside its numbers is kept when it makes sense.
assert(validDetail({})&&validDetail({cause:3,side:0,jump:{index:2,call:'deep',off:-.4,cause:'fast',aid:null,saved:true}}))
for(const bad of [{side:2},{cause:-1},{cause:1.5},{jump:{off:NaN}},{jump:{call:'far' as never}},{jump:null as never}])assert(!validDetail(bad))
for(let n=0;n<=mostHelp(22);n++)assert.equal(packAssists(unpackAssists(n)),n)
assert.deepEqual([presets.guided,presets.club,presets.expert].map(packAssists),[23,13,0])
console.log('Horse record, slots in the save and',codes.length,'ride events agree')
