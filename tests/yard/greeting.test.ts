// What stands under the name of a horse is the note of the groom. It is there
// when something is wrong with this horse, it names the finding, and a horse
// that needs nothing has no line.
import assert from 'node:assert/strict'
import {firstLine,lifeIn,stalls,store,type Stalls} from '../../web/yard/pages/stalls'
import {noteOn} from '../../content/yard/box'
import {ills,troubles} from '../../content/yard/health'
import type {Life} from '../../web/yard/life'

const guests=stalls(),first=guests.list[0],at=guests.at,well=(l:Life):Life=>({...l,signs:[],body:{...l.body,shod:at-2,hurt:undefined}})
assert.equal(noteOn(well(lifeIn(first,at)),at),'','A sound horse needs no note')
// Every finding is told apart from the others, and none has a hole in it.
{const said=new Set<string>()
 for(const t of troubles){const n=noteOn({...well(lifeIn(first,at)),signs:[[t.key,at,1]]},at);assert.ok(n.length>8&&n.length<80&&!/undefined|NaN/.test(n),n);said.add(n)}
 for(const k of Object.keys(ills)){const l=well(lifeIn(first,at)),n=noteOn({...l,body:{...l.body,hurt:[k,at+3,1]}},at);assert.ok(/3 weeks/.test(n)&&!/undefined|NaN/.test(n),n);said.add(n)}
 assert.equal(said.size,troubles.length+Object.keys(ills).length)
 // An answered finding is off the door, and old shoes are on it.
 assert.equal(noteOn({...well(lifeIn(first,at)),signs:[['heat',at,1,1]]},at),'');assert.match(noteOn({...well(lifeIn(first,at)),body:{...well(lifeIn(first,at)).body,shod:at-8}},at),/Farrier/)}
// The line belongs to the horse of this box and to no other.
{const l=well(lifeIn(first,at)),sick={...l,signs:[['cough',at,-1]]} as Life;guests.list.forEach(s=>store(s,well(lifeIn(s,at)),at));store(guests.list[2],{...sick},at)
 const all:Stalls=stalls(),lines=all.list.map((_,i)=>firstLine(all,i));assert.ok(lines[2]);assert.ok(lines.every((t,i)=>i===2||t===''),JSON.stringify(lines))
 assert.equal(firstLine({...all,list:[{...all.list[2],away:'Ghent'}]},0),'')}
