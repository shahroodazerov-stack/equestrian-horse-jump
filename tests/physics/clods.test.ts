// What the hoofs tear loose stays: every lump comes out of a print, weighs no more than the print lost, comes down
// on the ground and lies there for the rest of the round. A replay that jumps to and fro shows the same ones.
//   npx tsx tests/physics/clods.test.ts
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {setWorld} from '../../web/physics/module'
setWorld(new WebAssembly.Module(readFileSync('public/world.wasm')))
import {ridden} from '../../tools/shoot/scripted'
import {clods,under} from '../../web/clods/clods'
import {at,litresOf,lumpsOf,sod,wedge} from '../../web/clods/flight'
for(const [name,ask] of [['ring',{site:0}],['country',{land:207,most:9000}]] as const){
 const run=ridden({rider:'good',...ask}),c=run.course,u=under(c);run.seek(1e6);const end=run.s[0],g=run.ground
 let back=0,lost=0,flew=0,sods=0,n=0;assert.ok(g.count>400)
 for(let k=0;k<g.count;k++){
  const p=g.print(k),all=lumpsOf(p,u);if(!p.to){assert.equal(all.length,0);continue}
  assert.deepEqual(lumpsOf(p,u),all)
  if(p.surface!=='water')lost+=p.litres*wedge(p.surface)
  for(const l of all){
   n++;flew+=litresOf(l);sods+=Number(l.kind===sod)
   assert.ok(l.tick>=p.to&&Math.hypot(l.x-p.x,l.z+p.v)<.2,'it comes out of its print')
   // He rides ahead, so most of what he throws goes back. What sat in the shoe comes after him, slower than he goes.
   const on=l.vx*p.ax-l.vz*p.av;back+=Number(on<0);assert.ok(on<1.2*Math.hypot(p.tx,p.tv)&&l.vy**2/(2*9.81)<2.2,`${on.toFixed(1)} m/s ahead, ${l.vy.toFixed(1)} up`)
   const down=at(l,l.falls),lies=at(l,60);assert.ok(l.gone||Math.abs(down.y-u.height(down.x,-down.z))<.04,'it falls onto the ground')
   if(!l.gone){const over=lies.y-u.height(lies.x,-lies.z);assert.ok(over>0&&over<.06,`it lies ${over} m over the ground`)}
   assert.ok(Math.hypot(l.rx-l.x,l.rz-l.z)<14)
  }
 }
 assert.ok(back>.5*n&&back<.85*n,`${back} of ${n} go back`);assert.ok(flew<lost&&flew>.4*lost,`${flew} of ${lost} litres`);assert.ok(sods>g.count/20&&sods<g.count,`${sods} sods`)
 // What the card is given: the same after a jump as after riding there.
 const sun=new T.DirectionalLight();sun.position.set(3,5,2)
 const shown=(o:ReturnType<typeof clods>,tick:number)=>o.sets.flatMap(s=>{const [h,p,r,t]=s.data,out:string[]=[];for(let i=0;i<s.used;i++)if(h.getW(i)<=tick)out.push([h,p,r,t].flatMap(a=>[a.getX(i),a.getY(i),a.getZ(i),a.getW(i)]).join());return out}).sort()
 for(const low of [false,true]){
  const on=clods(new T.Scene(),c,low,sun),to=clods(new T.Scene(),c,low,sun),first=1500
  for(let t=first;t<=first+900;t+=3)on.update(g,t)
  to.update(g,first+2600);to.update(g,first+900)
  const have=new Set(shown(to,first+900)),want=shown(on,first+900),there=want.filter(k=>have.has(k)).length
  assert.ok(want.length>(low?60:300),`${want.length} lumps`);assert.ok(there>=want.length*(low?.5:.999),`${name} ${low}: ${there} of ${want.length} after a jump`)
  for(let t=first+900;t>first+400;t-=7)on.update(g,t)
  assert.ok(shown(on,first+400).every(k=>want.includes(k)),'nothing new comes up on the way back')
  for(const s of on.sets)assert.ok(s.used<=s.room);on.dispose();to.dispose()
 }
 const o=clods(new T.Scene(),c,false,sun);let worst=0;o.update(g,900);for(let t=901;t<end;t+=2){const a=performance.now();o.update(g,t);worst=Math.max(worst,performance.now()-a)}
 console.log(name,n,'lumps of which',sods,'sods,',flew.toFixed(0),'of',lost.toFixed(0),'litres; longest step',worst.toFixed(1),'ms')
}
