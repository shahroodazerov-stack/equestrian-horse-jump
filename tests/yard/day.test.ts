// The hour of the yard: a deed moves the sun on and never back, a day stays a
// day, and whoever stands across the way is not the horse in front of you.
import assert from 'node:assert/strict'
import {daylight,hourOf,outside,sets} from '../../web/yard/barn/hour'
import {spare} from '../../web/yard/barn/still'
import {besides,dressed,spent,stalls} from '../../web/yard/pages/stalls'

const seen=new Set<string>();let wet=0
for(let week=0;week<104;week++){
 let last=0
 for(let deeds=0;deeds<40;deeds++){const h=hourOf(week,deeds,4177);assert.ok(h.at>last,`week ${week}, deed ${deeds}`);assert.ok(h.at>=7&&h.at<22.5);last=h.at;const d=daylight(h,week);assert.ok([d.tone,d.pane,d.around,d.sun].flat().every(v=>v>=0&&v<2)&&d.lamp>=0&&d.lamp<=1)
  // It never grows so dark that the horse cannot be seen.
  assert.ok(.2126*d.around[0]+.7152*d.around[1]+.0722*d.around[2]+.55*d.lamp>.40,`too dark at ${h.at}`)}
 const first=hourOf(week,0,4177),left=sets(week%52)-first.at;seen.add(left<.25?'lamp':left<2.6?'evening':first.at<9.4?'morning':'day');wet+=+(first.wet>0)
 assert.ok(outside(hourOf(week,30,1)).at<=15.5&&outside(first).wet===0)
}
assert.ok(seen.has('morning')&&seen.has('day')&&seen.has('evening'),[...seen].join());assert.ok(wet>12&&wet<48,`${wet} wet weeks of 104`)
{
 const all=stalls(),looks=new Map(all.list.map(s=>[s,dressed(s.horse)]))
 assert.equal(spent(all),0)
 for(let i=0;i<all.list.length;i++){const two=besides(all,i,s=>looks.get(s)!);assert.equal(two.length,2);assert.ok(two.every(q=>q.look!==looks.get(all.list[i])));assert.notEqual(two[0].look,two[1].look)}
 // A yard with one horse of its own is not empty either, and nobody stands there twice.
 const one={...all,list:all.list.slice(0,1)},two=besides(one,0,s=>looks.get(s)!);assert.equal(two.length,2);assert.equal(besides(one,0,s=>looks.get(s)!)[0].look,two[0].look)
}
assert.equal(spare(undefined),false);assert.equal(spare({saveData:true}),true);assert.equal(spare({effectiveType:'3g'}),true);assert.equal(spare({effectiveType:'4g'}),false);assert.equal(spare({type:'cellular'}),true)
