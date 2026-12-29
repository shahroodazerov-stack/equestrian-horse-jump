// The day keeps its depth. In 25 frames of real shows (Aachen, Calgary, Rome, Paris, Geneva, New York) the darkest tenth
// lies at .02 to .20 of the range and the middle at .38 to .55, with a lawn at .43 and sand at .60 to .78 beside it. In pictures
// of this year's best games the middle is lower, .28. Ours lay at .20 and .49 in every arena, and nothing was dark, because the meter put the middle of each
// picture a stop and a quarter over middle grey and the camera filled what shade was left. Nothing is drawn here: a plain
// picture from behind the pair is put together from the light of each place, the paint of its ground and the film.
import assert from 'node:assert/strict'
import * as T from 'three'
import {floodlit,stops,tracks,visit} from '../../content/circuit'
import {aim} from '../../web/broadcast'
import {nearAir} from '../../web/light/air'
import {floods} from '../../web/light/floods'
import {fromTheSide,lawnFor} from '../../web/light/lawn'
import {moodFor,moods} from '../../web/light/moods'
import {illumination} from '../../web/venue/illumination'
import {rigFor} from '../../web/photo-sky'
import {lightness,sandOf,toneOf} from '../../tools/light/ground-tone'

const {PI}=Math,lum=(l:number)=>{const y=l>8?((l+16)/116)**3:l/903.3;return y<=.0031308?y*12.92:1.055*y**(1/2.4)-.055},say:string[]=[]
// Turf gives back a ninth, and what stands round a ring a sixth. Under the roof of a stand a sixth of the sky is left (web/light/nooks.ts).
const turf=[.094,.106,.062],crowd=[.17,.165,.16],leaves=[.045,.06,.03]
for(const [site,s] of stops.entries()){
 const c=visit(tracks[0],site,0,s.sand);if(c.night)continue
 const m=moodFor(c)!,rig=rigFor(c),up=illumination(c).sun.clone().normalize().y,ground=s.sand?sandOf(c):turf,t=toneOf(c,ground)
 // A lawn gives the lens its own share of the sun, web/light/lawn.ts, and the meter above has counted it already.
 const share=fromTheSide(lawnFor(c)),inSun=ground.map((v,i)=>v*share[i])
 const seen=(paint:readonly number[],sun:number,sky:number)=>lum(lightness(paint.map((v,i)=>v*(sun*rig.sun*up*rig.tint[i]+sky*rig.sky)/PI*rig.exposure*t.iris),c))
 // How much of the picture each of them has, and how light it is there.
 const parts:[number,number][]=[[.26,seen(inSun,1,1)],[.15,seen(ground,0,.85)],[.15,seen(crowd,.8,.7)],[.07,seen(crowd,0,.20)],[.05,seen(leaves,.8,.6)],[.05,seen(leaves,0,.4)],[.05,seen([.8,.8,.8],1,1)],[.05,seen([.02,.014,.01],.3,.7)],[.17,seen([1,1,1],0,rig.filter??1)]]
 parts.sort((a,b)=>a[1]-b[1]);const at=(q:number)=>{let n=0;for(const [w,v] of parts)if((n+=w)>=q)return v;return 1},dark=at(.10),middle=at(.5)
 assert.ok(m.aim&&m.aim[0]<=.34,`${s.city}: the meter of the day puts the middle at ${m.aim?.[0]}`)
 // Before slice 25 the same sum gave .05 to .10 and .34 to .44. A drawn picture lies a tenth higher in its darks: hair, haze and the softness of a lens are not in it.
 assert.ok(dark<=.07,`${s.city}: the darkest tenth of a day lies at ${dark.toFixed(3)}, and nothing in it is dark`)
 // Under the white sky of Shanghai half of the picture is sky, sails and pale sand, and so it is on its photographs. Aachen's lawn lies
 // at 67 of 100 on 343 of them, and it is half of every picture there.
 assert.ok(middle<=.54,`${s.city}: the middle of a day lies at ${middle.toFixed(2)}`)
 // And it is a day: the sun is there, white is white, and the shade is no hole.
 assert.ok(t.sun-t.shade>=16,`${s.city}: only ${(t.sun-t.shade).toFixed(0)} between sun and shade`)
 assert.ok(t.white>=78,`${s.city}: white is grey, ${t.white.toFixed(0)}`);assert.ok(t.shade>=6,`${s.city}: the shade is a hole, ${t.shade.toFixed(0)}`)
 say.push(`${s.city} ${dark.toFixed(2)}/${middle.toFixed(2)} L ${t.sun.toFixed(0)}:${t.shade.toFixed(0)}:${t.white.toFixed(0)}`)
}
// Lamps keep the old middle: there half of the picture is black. Where the masts of a place were counted, its own pictures say where the middle lies.
for(const site of stops.keys())if(floodlit(site)){const c=visit(tracks[0],site,0,stops[site].sand,true);assert.deepEqual(moodFor(c)?.aim,floods[stops[site].place??'']?.aim,stops[site].city+' at night')}
assert.equal(aim[0],.43);for(const m of Object.values(moods))assert.equal(m.aim,undefined)
// The air over the ring hides nothing. A wood behind the stands has lost a little of its black to it, and one a kilometre off a good part, blue before red.
nearAir()
const [,from,share,...k]=/far-([\d.]+)\)\*haze\*([\d.]+)\*vec3\(([\d.]+),([\d.]+),([\d.]+)\)/.exec(T.ShaderChunk.fog_pars_fragment)!.map(Number)
const lost=(far:number,haze:number)=>k.map(v=>{const h=Math.max(0,far-from)*haze*share*v*1e-5;return 1-Math.exp(-h/(1+2.4*h))})
assert.ok(T.ShaderChunk.fog_fragment.includes('airTaken_(vFogDepth,-fogDensity)'))
// A night may be hung before the first day. What it says of the haze comes after the line of the day, so only the blend may read it, or the ring is black.
assert.ok(T.ShaderChunk.fog_fragment.includes('fogDensity<0.?haze_:vec3(fogFactor)')&&!/haze_=[^;]*fogFactor/.test(T.ShaderChunk.fog_fragment))
for(const haze of [.0004,.0008]){
 assert.ok(Math.max(...lost(60,haze))<.02,'something at the far end of the ring stands in mist')
 const wood=lost(200,haze),far=lost(1000,haze);assert.ok(wood[2]>.03&&wood[2]<.10&&wood[0]<wood[2],'a wood at 200 metres is a cut-out, or lost');assert.ok(far[0]>.10&&far[2]<.32,'a kilometre off')
}
console.log('Depth of the day, darkest tenth/middle, L of ground in sun:shade:white '+say.join(', '))
