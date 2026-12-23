// Nobody is introduced with the words of the neighbour, and what is said fits
// what the horse does.
import assert from 'node:assert/strict'
import {firstLine,lifeIn,stalls,type Stalls} from '../../web/yard/pages/stalls'
import {mannerOf} from '../../web/yard/manner'
import {again,greets} from '../../content/yard/words'

// The first line differs from box to box, whatever the week.
{
 const guests=stalls()
 for(let week=0;week<40;week++){
  const all:Stalls={...guests,at:guests.at+week},lines=all.list.map((_,i)=>firstLine(all,i))
  for(let i=1;i<lines.length;i++)assert.notEqual(lines[i].replaceAll(all.list[i].horse.name,'#'),lines[i-1].replaceAll(all.list[i-1].horse.name,'#'))
  lines.forEach((t,i)=>{const n=all.list[i].horse.name,door=mannerOf(lifeIn(all.list[i],all.at),all.at).door;assert.ok(greets[door].some(f=>t.startsWith(f(n))),`${t} does not say that it ${door}`);assert.ok(t.length<140,t)})
 }
 assert.equal(firstLine(guests,0,true),again[mannerOf(lifeIn(guests.list[0],guests.at),guests.at).door](guests.list[0].horse.name))
}
// Ten horses that greet alike do not share a line with the next.
{
 const guests=stalls(),first=guests.list[0],many:Stalls={...guests,list:Array.from({length:10},(_,i)=>({...first,horse:{...first.horse,name:'H'+i}}))},lines=many.list.map((_,i)=>firstLine(many,i).replaceAll('H'+i,'#'))
 for(let i=1;i<10;i++)assert.notEqual(lines[i],lines[i-1])
}
