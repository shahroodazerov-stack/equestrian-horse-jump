// The sand of the rings: its colour, where horses have been, and the one
// function that takes a print.
import assert from 'node:assert/strict'
import * as T from 'three'
import {coursesAt,stops,visit} from '../../content/circuit'
import {dressage} from '../../content/courses'
import {dyed,harrow,soil} from '../../web/harrow'
import {arenaSand,earlier,layFor,layout,rakedOver,sandOf,most} from '../../web/nature/arena-sand'

const bed={width:90,length:120,mid:0,base:[.6,.5,.4] as [number,number,number],colour:[.5,.42,.34] as [number,number,number],sun:new T.Vector3(1,2,1)}
// Quartz with felt in it is grey-beige. Most places take their light into account,
// so there the paint is not the colour that is seen.
stops.forEach((s,i)=>{
 if(!s.sand)return
 // With its light put back the paint of every ring is judged, the halls and the blue evening as well.
 const paint=harrow(i),by=dyed(i)??[1,1,1],[red,green,blue]=[paint.red,paint.green,paint.blue].map((v,k)=>255*((v/255)**2.2*by[k])**(1/2.2))
 assert.ok(red>=green&&green>=blue,s.city+' is not a warm grey')
 // The earth of some countries has a colour of its own: AlUla is red by nature, the bullrings of
 // Andalusia are yellow. It has to stay the colour of an earth, and every other ring is grey-beige.
 const own=soil[s.place??s.scene]
 assert.ok(red-green<=(own?62:22)&&red-blue<=(own?110:52),s.city+' is brown: '+[red,green,blue].map(Math.round))
})
for(const site of [5,7]){
 const c=visit(coursesAt(site)[3],site,0,true)
 const marks:number[][]=[]
 earlier(c,(...m)=>marks.push(m.map(Number)))
 const again:number[][]=[];earlier(c,(...m)=>again.push(m.map(Number)))
 assert.deepEqual(marks,again,'The prints are not the same twice')
 let corner=0,fence=0
 for(const [x,z,fx,fz,depth,shear] of marks){
  assert.ok(Math.abs(x)<=45&&Math.abs(z)<=60,'A print outside the ring')
  assert.ok(Math.abs(Math.hypot(fx,fz)-1)<1e-5&&depth>0&&depth<=1.05&&shear>=0&&shear<.2)
  if(Math.abs(x)>36&&Math.abs(z)>51)corner++
  if(c.g.some(g=>g.k&&Math.hypot(x-g.p[0],z+g.p[1])<6))fence++
 }
 // Four corners of 81 square metres against the ground around the fences.
 const area=c.g.filter(g=>g.k).length*113
 assert.ok(corner/324<.35*fence/area,`corners ${corner/324} against ${fence/area} at the fences`)
 assert.ok(marks.length>9000&&marks.length<most,marks.length+' prints')
 const t=performance.now(),lay=layout(c,bed),ms=performance.now()-t,{data,width,height}=lay.image as {data:Uint16Array,width:number,height:number}
 assert.equal(data.length,width*height*4)
 for(let i=0;i<data.length;i++){const v=T.DataUtils.fromHalfFloat(data[i]);assert.ok(Number.isFinite(v)&&Math.abs(v)<8)}
 console.log(stops[site].city,{prints:marks.length,corner,fence,ms:Math.round(ms)})
}
// Both presets take the same road, and only the rich one has the fine sheet.
const map=new T.Texture(),sheets={albedo:map,ridden:map},c=visit(coursesAt(5)[0],5,0,true)
const rich=new T.MeshStandardMaterial(),plain=new T.MeshLambertMaterial()
assert.equal(arenaSand(rich,bed,sheets),false,'Sand without a course')
layFor(rich,c);layFor(plain,c)
assert.ok(arenaSand(rich,bed,sheets)&&arenaSand(plain,bed,sheets))
assert.ok(sandOf(rich)&&!sandOf(plain),'Performance has no fine sheet')
const reads=(m:T.Material,lib:string)=>{
 const s=T.ShaderLib[lib as 'standard'],shader={uniforms:{} as Record<string,T.IUniform>,vertexShader:s.vertexShader,fragmentShader:s.fragmentShader}
 m.onBeforeCompile(shader as never,undefined as never)
 assert.ok(!/undefined|NaN/.test(shader.fragmentShader),'A hole in the shader')
 for(const hook of ['#include <lights_physical_fragment>','#include <opaque_fragment>'])if(lib==='standard')assert.ok(shader.fragmentShader.includes(hook),hook)
 return shader.fragmentShader.match(/texture(2D|Grad|Lod)\(/g)!.length
}
// A fence that is carried out takes the torn ground before and behind it along, and brings it back.
{
 const s=T.ShaderLib.standard,shader={uniforms:{} as Record<string,T.IUniform>,vertexShader:s.vertexShader,fragmentShader:s.fragmentShader};rich.onBeforeCompile(shader as never,undefined as never)
 const {data,width}=shader.uniforms.sandLay.value.image as {data:Uint16Array,width:number},was=data.slice(),g=c.g.find(g=>g.k)!
 const torn=()=>Math.max(...Array.from({length:49},(_,i)=>{const a=(i-24)/4+g.l/2,x=g.p[0]+g.d[0]*a,z=-g.p[1]-g.d[1]*a;return T.DataUtils.fromHalfFloat(data[4*(Math.round((z+60)*4)*width+Math.round((x+45)*4))+3])}))
 assert.ok(torn()>.4,`nobody jumped here: ${torn()}`)
 rakedOver(rich,[g]);assert.ok(torn()<.02,`still torn: ${torn()}`)
 rakedOver(rich,[]);assert.deepEqual(data,was)
}
const near=reads(rich,'standard'),low=reads(plain,'lambert')
console.log('Reads of a texture',{near,low})
assert.ok(near<=11&&low<=5)
// One of them is asked again and again, along the look down into the relief: only beside the lens, and never more than nine times.
{const s=T.ShaderLib.standard,shader={uniforms:{},vertexShader:s.vertexShader,fragmentShader:s.fragmentShader};rich.onBeforeCompile(shader as never,undefined as never)
 const [,n]=shader.fragmentShader.match(/if\(stand_>0\.[\s\S]*?for\(int i=0;i<(\d+);/)!;assert.ok(+n<=9,`${n} steps`)}
// The sun of the hour is drawn into the tile and not into the shader, so two hours share one. Under lamps it is another
// one, and whoever has the same key has the same shader.
{const made=(sun:T.Vector3,lamps=false)=>{const m=new T.MeshStandardMaterial(),s=T.ShaderLib.standard,shader={uniforms:{},vertexShader:s.vertexShader,fragmentShader:s.fragmentShader};layFor(m,c);arenaSand(m,{...bed,sun,lamps},sheets);m.onBeforeCompile(shader as never,undefined as never);const key=m.customProgramCacheKey();m.dispose();return {code:shader.fragmentShader,key}}
 const all=[made(new T.Vector3(1,.55,0)),made(new T.Vector3(0,1,.3)),made(new T.Vector3(1,.55,0),true)]
 for(const a of all)for(const b of all)assert.equal(a.key===b.key,a.code===b.code,'One key, two shaders')
 assert.equal(all[0].code,all[1].code);assert.notEqual(all[0].code,all[2].code)}
// A print is taken, and a new round starts without it.
const sand=sandOf(rich)!
sand.press(0,0,0,-1,.7,.03,false);sand.clear()
// A hoof that slides ploughs on for as long as it does. The furrow lies in a place that was kept free
// for it, under the prints of the ride, and more of them than there are places take the oldest.
{const n=sand.count,q={x:3,v:4,dir:.4,tick:100,speed:3.6,rate:9,seconds:.4};for(let i=0;i<40;i++)sand.plough({...q,x:i*.1})
 for(const t of [90,100,112,148,400,120,90])sand.slide(t);assert.equal(sand.count,n,'A furrow costs no print');sand.clear();sand.slide(500);assert.equal(sand.count,n)}
rich.dispose()
// The dressage court has its own prints and its own middle.
{const d=dressage('test','Schooling test');let n=0,out=0;earlier(d,(x,z)=>{n++;if(Math.abs(x)>10||z>0.01||z< -60)out++});assert.ok(n>2000&&out===0,`${out} of ${n} beside the court`)}
