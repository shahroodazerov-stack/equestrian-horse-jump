import assert from 'node:assert/strict'
import * as T from 'three'
import {answers,perches,prized} from '../web/answer'
import {applaud} from '../web/crowd'
import {stirred} from '../web/flora'
import {schooling} from '../content/courses'
import {visit,tracks} from '../content/circuit'

// Something to cheer for: one fence after the other, and nothing once a rail is down.
{const watch=applaud(schooling),s=new Float32Array(400);s[24]=1
 assert.equal(watch(s).fence,-1);s[0]=240;s[24]=2;let a=watch(s);assert.deepEqual([a.fence,a.age,a.clear],[1,0,true])
 s[0]=360;a=watch(s);assert.deepEqual([a.fence,a.age],[1,1])
 s[64+2]=370;s[0]=380;s[24]=3;a=watch(s);assert.equal(a.clear,false);assert.equal(a.fence,1)
 s[0]=10;s[24]=1;s[64+2]=0;assert.equal(watch(s).fence,-1)}
for(const track of tracks.slice(0,40)){
 const c=visit(track,3,0,false,false,false),worth=prized(c);assert.equal(worth[c.g.length-2],1);assert(worth.every(w=>w>0&&w<=1))
 // A flock keeps clear of the fences and of the straight way between them.
 for(const {x,z} of perches(c)){assert(Math.abs(x)<41&&Math.abs(z)<56);for(const g of c.g)assert(Math.hypot(x-g.p[0],z+g.p[1])>=7)}
}
// Pigeons walk about in a ring at home. In those of the real shows none stay on the ground.
const sc=new T.Scene(),c={...visit(tracks[0],3,0,true,false,false),home:true as const},spots=perches(c);assert(spots.length>1)
const step=answers(sc,c,{press:[{x:46,y:1.5,z:0}],crowd:[{x:52,y:3,z:0}],night:false,low:false,open:true,light:1,late:false})
const birds=sc.getObjectByName('Pigeons') as T.Mesh<T.BufferGeometry,T.ShaderMaterial>,flash=sc.getObjectByName('Flashes') as T.Mesh<T.BufferGeometry,T.ShaderMaterial>
const s=new Float32Array(400);s[19]=-1;s[24]=1;s[4]=6;s[1]=spots[0].x+60;s[2]=-spots[0].z;step(s);assert.equal(birds.material.uniforms.up.value.x,-1);assert.equal(flash.visible,false)
s[0]=120;s[1]=spots[0].x+9;step(s);assert.equal(birds.material.uniforms.up.value.x,0);s[0]=240;step(s);assert.equal(birds.material.uniforms.up.value.x,1)
s[0]=250;s[19]=.1;step(s);assert.equal(flash.visible,true);s[0]=320;s[19]=-1;step(s);assert.equal(stirred.landed.value.z,0);s[0]=332;step(s);assert(Math.abs(stirred.landed.value.z-.1)<1e-6)
// Paper flies for the winner only, not before the finish and not for a clear round that somebody can still beat.
const paper=sc.getObjectByName('Paper')!;s[24]=c.g.length-1;step(s,2);assert.equal(paper.visible,false);s[24]=1;sc.userData.paper=.8;step(s,2);assert.equal(paper.visible,false);s[24]=c.g.length-1;s[0]=400;step(s,2);assert.equal(paper.visible,true);s[64+3]=300;step(s,2.1);assert.equal(paper.visible,false);s[64+3]=0
// Winding a replay back puts the flock on the sand again.
s[0]=60;s[1]=spots[0].x+60;step(s);assert.equal(birds.material.uniforms.up.value.x,-1);assert.equal(stirred.landed.value.z,-1)
console.log('answers',spots,(birds.geometry as T.InstancedBufferGeometry).instanceCount)
