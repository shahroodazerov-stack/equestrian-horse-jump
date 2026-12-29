// What goes to the card in every picture is only what is drawn from there: the old prints round the horse and the lines of the
// people near the ring. Here a card is played that takes what three.js would send, and it must always hold what is drawn.
import {backlot} from '../rig-canvas'
import assert from 'node:assert/strict'
import * as T from 'three'
import {courtSurface} from '../../web/footing'
import {canvasTexture} from '../../web/mesh'
import {byRows} from '../../web/view/first-lines'
await backlot()
{
 const court=courtSurface(new T.Scene(),canvasTexture(8,8,()=>{}),false),a=court.far.instanceMatrix,all=a.array as Float32Array,card=new Float32Array(all.length)
 let version=a.version,sent=0,pictures=0,most=0
 for(let k=0;k<1500;k++){
  const x=9*Math.sin(k*.011),v=9*Math.cos(k*.011)
  if(k%3===0)court.stepAt({x,v,dir:k*.011,tick:k*12,limb:k%4,speed:4})
  court.update(x,v)
  // Now and then nobody looks that way, and what is new waits.
  if(k%7===3||k>600&&k<640)continue
  pictures++
  if(a.version!==version){version=a.version;assert.equal(a.updateRanges.length,1);for(const {start,count} of a.updateRanges){card.set(all.subarray(start,start+count),start);sent+=count*4}a.clearUpdateRanges()}
  const n=16*court.far.count;assert.deepEqual(card.subarray(0,n),all.subarray(0,n),'picture '+k);most=Math.max(most,court.far.count)
 }
 assert.ok(most>200,'there are old prints: '+most);assert.ok(sent/pictures<60e3,'half a million bytes before, now '+Math.round(sent/pictures))
 console.log(`Old prints: up to ${most}, ${Math.round(sent/pictures/1024)} KB for a picture instead of 512`)
}
{
 const t=new T.DataTexture(new Float32Array(72*200*4),72,200,T.RGBAFormat,T.FloatType),send=byRows(t)
 // As three.js does it: the room is made from the size at the first time, and it tells when a picture has gone.
 let room=0,version=0;const card=()=>{if(t.version===version)return 0;version=t.version;const h=t.image.height;room||=h;assert.ok(h<=room);t.onUpdate!(t);return h}
 send(12);assert.equal(card(),200,'the first time makes room for all');assert.equal(card(),0)
 send(12);assert.equal(card(),12);assert.equal(t.image.height,200,'nobody else sees the short table')
 send(3);send(40);assert.equal(card(),40);send(0);assert.equal(card(),1);send(900);assert.equal(card(),200)
 send(5);send();assert.equal(card(),200);t.needsUpdate=true;assert.equal(card(),200)
}
