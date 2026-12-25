// Behind the page of a result the ring goes on: its people and its air, but neither at home, where nobody watches,
// nor across the country, where nobody stands.
import assert from 'node:assert/strict'
import {ArenaAudio} from '../../web/audio'
import {coursesAt,stops,visit} from '../../content/circuit'
import {trails} from '../../content/country'
import {atHome} from '../../content/home'
import {intro} from '../../content/courses'
const heard=(c:Parameters<ArenaAudio['linger']>[1],state='running')=>{
 const a=new ArenaAudio(),got:string[]=[]
 Object.assign(a,{a:{state},nature:{ride:()=>got.push('air')},bed:{ride:(_s:unknown,_c:unknown,share:number)=>{assert.ok(share<1,'softer than in the round');got.push('people')}}})
 a.linger(new Float32Array(192),c);return got
}
const paris=visit(coursesAt(5)[0],5,0,stops[5].sand)
assert.deepEqual(heard(paris),['air','people']);assert.deepEqual(heard(trails[0]),['air']);assert.deepEqual(heard(paris,'suspended'),[])
if(atHome(intro))assert.deepEqual(heard(intro),[])
console.log('the ring goes on behind the result')
