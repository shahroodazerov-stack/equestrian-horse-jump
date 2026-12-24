// The shadows of clouds: the same at the same tick, soft, and never dark enough to hide a fence.
import assert from 'node:assert/strict'
import * as T from 'three'
import {stops,tracks,visit} from '../../content/circuit'
import {cloudShade,cloudShader,cloudsOf,placeClouds} from '../../web/light/clouds'
import {moodOf,moods} from '../../web/light/moods'
import {spotFor} from '../../web/light/places'
import {shareSun,windowShade} from '../../web/sun-shadow'

const day=(site:number,evening=false)=>visit(tracks[0],site,0,stops[site].sand,false,evening)
for(const [site,s] of stops.entries()){
 if(s.scene==='hall'||s.scene==='crescent')continue
 const c=day(site),k=cloudsOf(c)!
 // A clear sky throws no shade. All the others have clouds by day.
 if(spotFor(c)?.clouds===false){assert.equal(k,undefined);continue}
 assert.ok(k,s.city+' has clouds by day')
 assert.deepEqual(cloudsOf(day(site)),k,s.city+' has the same ones again')
 // Rails stay readable: at least a quarter of the sun is left.
 assert.ok(k.depth<=.75&&k.cover<.6)
 let shaded=0,steepest=0
 for(let i=0;i<4000;i++){
  const t=i*.5,x=-45+i%91,z=-60+i%121,a=cloudShade(k,t,x,z)
  assert.ok(a>=1-k.depth-1e-9&&a<=1)
  if(a<1-k.depth*.5)shaded++
  // Riding at 7 m/s through a cloud's edge: the light turns, it doesn't flicker.
  steepest=Math.max(steepest,Math.abs(cloudShade(k,t+1/60,x,z+7/60)-a))
 }
 assert.ok(shaded>150&&shaded<2400,s.city+' is neither bare nor closed: '+shaded)
 assert.ok(steepest<.02,s.city+' flickers: '+steepest)
}
assert.equal(cloudsOf(day(4,true)),undefined,'the evening keeps its clear low sun')
assert.equal(moodOf(day(4,true)),'late')
assert.ok(moods[moodOf(day(1))!])
// What travels in the colour of the light comes out again as it went in, in 32 bits.
{
 const k=cloudsOf(day(3))!,light=new T.DirectionalLight()
 for(const t of [0,17.3,600]){
  placeClouds(light,k,t)
  const [r,g,b]=[light.color.r,light.color.g,light.color.b].map(Math.fround),part=(v:number)=>v-Math.floor(v)
  assert.ok(g<0&&Math.abs(-1/g-k.size)<1e-3)
  assert.ok(Math.abs(part(r)-k.cover)<1/60&&Math.abs(part(b)-k.depth)<1/60)
  assert.ok(Math.abs(Math.floor(r)/16-(k.from[0]+k.drift[0]*t))<.1&&Math.abs(Math.floor(b)/16-(k.from[1]+k.drift[1]*t))<.1)
 }
}
// The barn was open first, and is closed again: a ride after it still finds the far shade.
windowShade(false)()
assert.ok(T.ShaderChunk.shadowmap_pars_fragment.includes('float highShade(')&&!T.ShaderChunk.shadowmap_pars_fragment.includes('paneShade'))
shareSun()
assert.ok(T.ShaderChunk.lights_pars_begin.includes(cloudShader))
assert.ok(T.ShaderChunk.lights_fragment_begin.includes('cloudShade('))
console.log('Clouds: the same at the same tick, soft edges, rails stay readable')
