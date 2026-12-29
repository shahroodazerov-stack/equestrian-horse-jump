// The schooling ring behind the gate has lamps of its own at night. Where it lies travels in the colour of the distant light together with the
// ring, as numbers of 32 bits. Both have to come out again as they went in, and a place without such a ring keeps the numbers it had.
import assert from 'node:assert/strict'
import * as T from 'three'
import {mastFall} from '../../web/light/mastfall'
import {floods} from '../../web/light/floods'

// As the shader reads it.
const read=(l:T.DirectionalLight)=>{
 let [r,g,b]=[l.color.r,l.color.g,l.color.b].map(Math.fround);const yard=r>=100?[Math.floor(r/100)*2-52,Math.floor(b/100)*2+58]:undefined;r%=100;b%=100
 return {yard,mid:[r,b].map(v=>(v-Math.floor(v))*100-50),half:[Math.floor(r),Math.floor(b)],reach:-(g+4)*20}
}
for(const x of [[-39.5,39.5],[-51,51],[-20,20.6]] as const)for(const z of [[-55,55],[-41,41],[-33,33]] as const)for(const yard of [undefined,[2,93],[18,86],[-50,60],[48,130]] as const){
 const l=new T.DirectionalLight();mastFall(l,x,z,12,yard);const was=read(l)
 assert.deepEqual(was.half,[Math.floor((x[1]-x[0])/2),Math.floor((z[1]-z[0])/2)]);assert(Math.abs(was.mid[0]-(x[0]+x[1])/2)<.2&&Math.abs(was.mid[1]-(z[0]+z[1])/2)<.2,'the middle of the ring');assert(Math.abs(was.reach-12)<.01)
 if(!yard)assert.equal(was.yard,undefined);else assert(Math.abs(was.yard![0]-yard[0])<=1&&Math.abs(was.yard![1]-yard[1])<=1,'the middle of the schooling ring')
}
assert(T.ShaderChunk.lights_pars_begin.includes('yard_'))
for(const [name,own] of Object.entries(floods))if(own?.yard)assert(own.yard[1]>=60&&own.yard[1]<=258&&Math.abs(own.yard[0])<=50,name+': its schooling ring lies behind the gate')
console.log('The lamps behind the gate arrive where they were hung')
