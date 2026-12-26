// One line of advice at a time, and none in the last five strides before a fence.
import assert from 'node:assert/strict'
import {St} from '../../content/ride-events'
import {lineOf,quiet,trains} from '../../web/interface/one-line'
const s=new Float32Array(220),at=(left:number,air=-1)=>{s[6]=3;s[19]=air;s[St.Left]=left;return s},all={note:true,word:true,cue:true}
assert.equal(quiet(at(6),9),'');assert.equal(quiet(at(4.9),9),'before');assert.equal(quiet(at(-1,.4),9),'before')
assert.equal(quiet(at(-1),.5),'after');assert.equal(quiet(at(-1),1.1),'');assert.equal(quiet(at(4),.5),'before','A combination is quiet from one fence to the next')
for(const still of ['before','after'] as const)assert.equal(lineOf(all,still),'')
assert.equal(lineOf(all,''),'note');assert.equal(lineOf({...all,note:false},''),'word');assert.equal(lineOf({note:false,word:false,cue:true},''),'cue')
assert.equal(lineOf({...all,wrong:true},'before'),'note','Whoever is at the wrong fence hears it before he jumps')
assert.equal(lineOf({...all,teaches:true},'before'),'note');assert.equal(lineOf({...all,jump:true},'before'),'cue');assert.equal(lineOf({...all,jump:true},'after'),'')
assert.ok(trains(0,1,'before')&&trains(0,2,'after')&&!trains(0,2,'before')&&!trains(0,3,'after')&&trains(4,3,'before')&&!trains(-1,1,'before'))
s[29]=1;assert.equal(quiet(at(-1),.3),'');console.log('one line at a time')
