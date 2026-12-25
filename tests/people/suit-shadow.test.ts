// What the suit throws as a shadow: the light list for the first lamp, a quarter of it for every other
// and for a lamp that covers the whole ring, and no sewn skirts under somebody who has got down.
import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {stage} from './jolt-kit'
import {afoot} from '../../web/people/afoot'
test('the first lamp gets the light list, the others a quarter',async()=>{
 const {actor,show}=await stage(false,0),suit=actor.root.getObjectByName('Rider suit') as T.SkinnedMesh,g=suit.geometry,full=g.index
 const lamp=(w:number)=>new T.OrthographicCamera(-w,w,w,-w),near=lamp(14),second=lamp(14),wide=lamp(110)
 const thrown=(l:T.Camera)=>{(suit.onBeforeShadow as (...a:unknown[])=>void)(null,suit,null,l,suit.geometry,null,null);const {count:n,array:at}=suit.geometry.index!;(suit.onAfterShadow as ()=>void)();return {n,at}}
 show({type:99,still:true},1)
 const a=thrown(near),t=performance.now(),b=thrown(second),ms=performance.now()-t,c=thrown(wide)
 if(process.env.SHOW)console.log('triangles',a.n/3,'second lamp',b.n/3,'wide',c.n/3,'made in',ms.toFixed(0),'ms')
 assert.ok(b.n<=a.n/4&&b.n>a.n/12,`${b.n/3} of ${a.n/3}`);assert.equal(b.at,c.at);assert.equal(thrown(second).at,b.at);assert.equal(thrown(near).at,a.at);assert.equal(g.index,full)
 // The coarse list covers the same body: its box is the box of the fine one, to a centimetre and a half.
 const box=(at:ArrayLike<number>)=>{const o=new T.Box3(),v=new T.Vector3();for(let i=0;i<at.length;i++)o.expandByPoint(v.fromBufferAttribute(g.attributes.position,at[i]));return o},p=box(a.at),q=box(b.at)
 assert.ok(p.min.distanceTo(q.min)<.03&&p.max.distanceTo(q.max)<.03,`${p.min.distanceTo(q.min)} ${p.max.distanceTo(q.max)}`)
 afoot(actor,'rest',2);show({type:99,still:true},2);const d=thrown(near)
 if(process.env.SHOW)console.log('on foot',d.n/3,'second',thrown(second).n/3)
 assert.ok(d.n<a.n&&d.n>a.n*.6)
})
