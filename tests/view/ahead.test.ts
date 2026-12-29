// A picture that is unpacked ahead: its copy goes when it has been sent, or when nobody has shown it for long, and comes again.
import assert from 'node:assert/strict'
import {test} from 'node:test'
import * as T from 'three'
const here=globalThis as Record<string,unknown>;let copies=0
class Picture{naturalWidth=8;naturalHeight=8}
here.HTMLImageElement=Picture;here.fetch=async()=>({blob:async()=>({})})
here.createImageBitmap=async()=>{copies++;let shut=false;return {width:8,height:8,close(){if(!shut)copies--;shut=true}}}
const {aheadFor,decoded,putAway,soonShown}=await import('../../web/view/ahead')
const card=new Map<T.Texture,object>();aheadFor({properties:{get:(t:T.Texture)=>card.get(t)??{}}} as never)
const soon=()=>new Promise(go=>setTimeout(go,5)),image=new Picture
const make=()=>{const t=new T.Texture(image as never);t.needsUpdate=true;return t}
const send=(t:T.Texture)=>{card.set(t,{__webglTexture:{},__version:t.version});t.onUpdate?.(t)}
test('sent once, and the copy is gone',async()=>{
 const t=decoded(make(),'a.webp');await soon();assert.equal(copies,1);assert.notEqual(t.image,image);assert.equal(t.flipY,false)
 send(t);assert.equal(copies,0);assert.equal(t.image,image);assert.equal(t.flipY,true);putAway();assert.equal(t.image,image)
})
test('never shown, it lets go, and is unpacked again for whoever puts it on',async()=>{
 const t=decoded(make(),'a.webp');await soon();putAway();assert.equal(copies,0);assert.equal(t.image,image);assert.equal(t.flipY,true)
 soonShown(t);await soon();assert.equal(copies,1);send(t);assert.equal(copies,0)
 // On the card there is nothing more to do, and a picture that was never put away is left alone.
 soonShown(t);soonShown(make());await soon();assert.equal(copies,0)
})
