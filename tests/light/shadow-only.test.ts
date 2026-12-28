// What only throws a shadow is seen by the maps of the sun and by nothing else (web/view/shadow-only.ts).
import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {SHADE,shadowOnly,watchShadows} from '../../web/view/shadow-only'
test('On the usual layer while the maps are drawn, and only then',()=>{
 const lens=new T.PerspectiveCamera(),a=shadowOnly(new T.Mesh()),b=shadowOnly(new T.Mesh()),c=new T.Mesh(),seen:boolean[]=[];let trouble=false
 const map={enabled:true,render(...of:unknown[]){assert.equal(this,map);assert.equal(of.length,2);seen.push(a.layers.test(lens.layers),b.layers.test(lens.layers),c.layers.test(lens.layers));if(trouble)throw Error('x')}}
 watchShadows({shadowMap:map} as unknown as T.WebGLRenderer);b.layers.mask=0 // somebody has hidden it altogether
 assert.ok(!a.layers.test(lens.layers));map.render(1,2);assert.deepEqual(seen,[true,false,true]);assert.deepEqual([a,b,c].map(o=>o.layers.mask),[SHADE,0,1])
 trouble=true;assert.throws(()=>map.render(1,2));assert.equal(a.layers.mask,SHADE)
})
