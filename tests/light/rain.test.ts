// Rain in the air: where the drops are follows from the record and the tick.
import assert from 'node:assert/strict'
import * as T from 'three'
import {schooling} from '../../content/courses'
import {blown,weatherAt,wetAt,type Conditions} from '../../web/light/conditions'
import {moodFor} from '../../web/light/moods'
import {rainfall,type Fall} from '../../web/light/rain'
import {puddleAt} from '../../web/light/soak'
const pour:Conditions={seed:77,hour:14,cloud:1,rain:.8,wet:.9,mist:0,wind:[6,.6]}
// The way of the wind is the sum of its gusts.
for(const t of [0,3.3,61,480]){
 const d=.001,speed=(blown(pour,t+d)-blown(pour,t))/d,{gust}=weatherAt(pour,t+d/2)
 assert.ok(Math.abs(speed-gust)<.01,`at ${t} s the air moves with ${speed}, the gust is ${gust}`)
}
const sun=new T.DirectionalLight(0xffffff,2),state=(tick:number)=>{const s=new Float32Array(160);s[0]=tick;s[4]=6;return s}
const build=(conditions?:Conditions,low=false)=>{const sc=new T.Scene();sc.fog=new T.FogExp2(0x888888,.001);return {sc,part:rainfall(sc,{...schooling,conditions},low,sun)}}
// A dry ride has no rain to draw, and a shower to come is there from the start.
const dry=build(),later=build({...pour,rain:0,wet:0,change:{from:20,to:30,rain:.7,cloud:1}})
assert.equal(dry.part,undefined);assert.equal(dry.sc.userData.fall,undefined)
assert.equal(dry.sc.children.length,0)
const fall=later.sc.userData.fall as Fall
fall.draw({autoClear:true,setRenderTarget(){},render(){}} as unknown as T.WebGLRenderer,new T.PerspectiveCamera(),new T.WebGLRenderTarget(4,4),new T.Texture(),{focus:5,strength:0,widest:9,calm:false})
later.part!.update(state(0),0);assert.equal(fall.falling(),false)
later.part!.update(state(40*120),0);assert.equal(fall.falling(),true)
// Never a drop on the glass while somebody rides behind it.
for(const cam of [0,1,2,4]){later.part!.update(state(40*120),cam);assert.equal(fall.glass.x,0)}
later.part!.update(state(40*120),3);assert.ok(fall.glass.x>.2)
later.part!.dispose();assert.equal(later.sc.userData.fall,undefined)
// Triangles: the budget is sixty thousand.
let triangles=0
const count=(o:T.Object3D)=>o.traverse(m=>{if(m instanceof T.Mesh)triangles+=m.geometry.index!.count/3*(m.geometry as T.InstancedBufferGeometry).instanceCount})
const wet=build(pour);let drawn=0
;(wet.sc.userData.fall as Fall).draw({autoClear:true,setRenderTarget(){},render(world:T.Scene){count(world);drawn=world.children.length}} as unknown as T.WebGLRenderer,new T.PerspectiveCamera(),new T.WebGLRenderTarget(4,4),new T.Texture(),{focus:5,strength:0,widest:9,calm:false})
assert.ok(drawn<=3&&triangles<=60000,`${drawn} draws, ${triangles} triangles`)
// Puddles lie where the ground is soaked, and only on part of it.
let under=0;for(let i=0;i<2000;i++)under+=puddleAt(i%50*1.7-40,Math.floor(i/50)*2.3-50,.95,'sand')
assert.ok(under/2000>.08&&under/2000<.75,`${under/2000} of the ring under water`)
assert.equal(puddleAt(3,4,.3,'sand'),0)
assert.ok(wetAt(pour,0)===.9)
// The camera leaves wet ground dark: under the same rain it is less open once the ground is soaked. A dry grey day has a setting of its own.
const c={...schooling,circuit:{site:1,mount:0,sand:false}},before=moodFor({...c,conditions:{...pour,wet:0}})!,poured=moodFor({...c,conditions:pour})!
assert.ok(poured.open<before.open*.9)
console.log(`rain: ${triangles} triangles in ${drawn} draws, ${(under/20).toFixed(0)} % puddles in standing water`)
