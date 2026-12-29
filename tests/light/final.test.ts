// The final in Geneva: wherever he rides, one group of lamps reaches him from the right and
// one from the left, steep enough to light the ring and never from straight overhead, and his
// two shadows turn slowly as he goes from bridge to bridge. And a lawn is lit like a lawn.
import assert from 'node:assert/strict'
import * as T from 'three'
import {stops,tracks,visit} from '../../content/circuit'
import type {Show} from '../../web/arena/real/rig'
import {asHarmonics,bridgeAxis,finalLight} from '../../web/light/nightfall'
import {venueLight} from '../../web/venue/light'
import {turfAt} from '../../web/nature/show-turf'
import {turfTone} from '../../web/light/places'
import {ringOf,toneOf} from '../../tools/light/ground-tone'

// A graphics card keeps the shaders of a night for the next place. Whoever begins in Geneva and goes on to
// a daylight ring needs the text for the clouds in them from the start, or fences and houses burn pink there.
{
 assert.ok(!T.ShaderChunk.lights_fragment_begin.includes('cloudShade'),'nobody has changed the shaders yet')
 const site=stops.findIndex(s=>s.hall==='palexpo'),show:Show={lamps:[],ground:.5,key:{from:[0,1,0],power:1},fill:{sky:0xffffff,ground:0x808080,power:.2},exposure:1}
 venueLight(new T.Scene(),visit(tracks[0],site,0,true),{show,low:true,rich:false} as never)
 assert.ok(T.ShaderChunk.lights_fragment_begin.includes('cloudShade'),'the shaders of the hall know the clouds of the next place')
 // The hall writes its soft light as harmonics, because eyes see nothing else. A floor, a wall and a
 // ceiling get from them what the hemisphere gave: the light of the lamps on the sand comes from below.
 const sky=new T.HemisphereLight(new T.Color(.9,1,1.1),new T.Color(3,2.65,2.05),.2),dark=new T.DataTexture(new Float32Array(4*32*16),32,16,T.RGBAFormat,T.FloatType)
 const probe=asHarmonics(dark,.2,sky),on=(y:number)=>probe.sh.getIrradianceAt(new T.Vector3(Math.sqrt(1-y*y),y,0),new T.Vector3())
 for(const y of [1,.4,0,-1]){const v=on(y);for(const [i,k] of (['r','g','b'] as const).entries())assert.ok(Math.abs(v.getComponent(i)-sky.intensity*(sky.groundColor[k]+(sky.color[k]-sky.groundColor[k])*(.5+.5*y)))<.002,'the same light')}
 assert.notEqual(probe.name,'Diffuse surround')
}

let low=90,high=0,turn=0
for(const g of [finalLight.right,finalLight.left])for(let x=-44;x<=44;x+=4){
 let before:T.Vector3|undefined
 for(let z=-59;z<=59;z+=1){
  const a=bridgeAxis(g,x,z,new T.Vector3()).normalize(),up=Math.asin(a.y)*180/Math.PI
  low=Math.min(low,up);high=Math.max(high,up);assert.equal(Math.sign(a.x),g.side)
  if(before)turn=Math.max(turn,a.angleTo(before)*180/Math.PI);before=a
 }
 // From one bridge to the next the light goes from ahead of him to behind him.
 const ways=Array.from({length:46},(_,i)=>bridgeAxis(g,x,-45+2*i,new T.Vector3()).z);assert.ok(Math.min(...ways)<-5&&Math.max(...ways)>5,'the light passes him')
}
assert.ok(low>34&&high<62,`the lamps stand ${low.toFixed(0)} to ${high.toFixed(0)} degrees high`)
assert.ok(turn<4,`his shadow turns ${turn.toFixed(1)} degrees in a metre`)

// 687 photographs of six shows on grass: 40 to 54 in the sun, 9 to 14 in the deepest twentieth of the shade. Lawns that July or
// salt has dried lie higher: the middle of 117 photographs of Chantilly is 65. A lawn is half of its
// green and half of its pale tips.
// Hamburg's old turf and Falsterbo's dry heath are paler than those six: 65 in 336 pictures of the one, 72 in 58 of the other.
// The lit lawn alone, taken picture by picture: Aachen 68 in 241, Hickstead 62 in 240, St. Gallen 60 in 187, La Baule 70 in 211,
// Mexico City 68 in 183, Cascais 65 in 73, Vejer 65 in 56 (from inside the ring at noon, 0182 and 0174 of its list: 71 and 80). Dublin in the late afternoon has 69 to 72 on two, and 52 under cloud, Calgary 64 to 75 on four in the sun. The shade on it keeps a third to two fifths of that brightness, 23 to 32.
// Calgary in the evening of its big Sunday in September: 66 and 67 on the two photographs from the end of the clubhouses. The lawn of Ballsbridge in the sun: 74 to 75 on three of them. Hickstead in high summer: 67 and 69 on two of three, 70 on the picture from the top of the open stand (162, 180, 81). Hamburg on the Sunday of the Derby, taken from the first row over the walk: 80.
// At Vejer this sum said 71 when the finished picture from the place of 0182 had 58 to 64 on its lawn, where the photograph has 69 to 73. So the sum may say 75 there.
// The lit lawn of Piazza di Siena, picture by picture: the middle of 178 photographs is 62, a quarter of them lie above 71. On 0279, a clear noon from the photographers' own place, it is 72 in two spots.
const pale:Record<string,number>={rome:66,hamburg:72,chantilly:69,falsterbo:72,aachen:68,hickstead:71,stgallen:62,labaule:70,mexico:68,cascais:65,vejer:75,dublin:77,calgary:67}
const say:string[]=[]
for(const s of stops)if(!s.sand&&s.place){
 const paint=turfAt(s.place).green.map((v,i)=>(v+turfAt(s.place).pale[i])/2*.88*turfTone[i]),t=toneOf(ringOf(s.place,false),paint)
 assert.ok(t.sun>37&&t.sun<(pale[s.place]??58),`${s.city}: turf in the sun has a lightness of ${t.sun.toFixed(0)}`);assert.ok(t.shade>8,`${s.city}: turf in the shade has ${t.shade.toFixed(0)}`)
 say.push(`${s.city} ${t.sun.toFixed(0)}/${t.shade.toFixed(0)}`)
}
console.log(`Final: lamps ${low.toFixed(0)} to ${high.toFixed(0)} degrees high. Turf in sun and shade: ${say.join(', ')}`)
