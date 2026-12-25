// Which sky the weather brings, and what it leaves of the sun.
import assert from 'node:assert/strict'
import {stops,tracks,visit} from '../../content/circuit'
import type {Conditions} from '../../web/light/conditions'
import {forecast,dry} from '../../web/light/conditions'
import {moodOf,moods,type Mood} from '../../web/light/moods'
import {frontOf,mistHaze} from '../../web/light/skies'
import {afterTurn,mixMood} from '../../web/light/turn'
import {ShaderChunk} from 'three'
import {plateFor,rigFor,shareDiffuse} from '../../web/photo-sky'

const at=(site:number,evening:boolean,conditions?:Conditions)=>visit(tracks[0],site,0,stops[site].sand,false,evening,conditions)
const like=(o:Partial<Conditions>):Conditions=>({...dry,hour:14,wind:[4,.6],...o})
for(const [site,s] of stops.entries())for(const evening of [false,true]){
 if(s.scene==='hall'||s.scene==='crescent'||!s.place)continue
 const bare=at(site,evening),plate=plateFor(bare),rig=rigFor(bare)
 // A dry record and no record are the same picture.
 assert.equal(plateFor(at(site,evening,dry)),plate);assert.deepEqual(rigFor(at(site,evening,dry)),rig)
 const rain=at(site,evening,like({rain:.6,wet:.8,cloud:1})),grey=at(site,evening,like({cloud:.9})),passed=at(site,evening,like({wet:.6,cloud:.5}))
 assert.equal(plateFor(rain),30);assert.equal(plateFor(grey),31);assert.equal(plateFor(passed),evening?21:frontOf(bare).plate)
 assert.ok(rigFor(rain).sun<.2&&rigFor(grey).sun<.6,'no sun through a closed sky')
 assert.ok(rigFor(passed).sun>3,'after the shower the sun is back')
 // How far the clouds are drawn out belongs to one plate, and the rain brings another.
 assert.ok(rigFor(rain).relief===undefined&&(rigFor(grey).relief??1)>1)
 // Rain takes away the view, but where haze is the mood of the place there is little left to take.
 assert.ok(rigFor(rain).haze>Math.max(.0012,Math.min(rig.haze*1.5,.0015))&&moodOf(rain)==='grey')
 // Light on the ground, as the camera sees it: rain is dimmer than sun but never night.
 const seen=(c:typeof bare)=>{const r=rigFor(c);return (r.sun*.6+r.sky)*r.exposure}
 assert.ok(seen(rain)<seen(bare)&&seen(rain)>.25*seen(bare),s.city+' in the rain '+(seen(rain)/seen(bare)).toFixed(2))
}
assert.ok(mistHaze(1,0)>.009&&mistHaze(0,0)===0&&mistHaze(.3,0)<.002)
// Night and halls keep their light.
const night=visit(tracks[0],7,0,true,false,false,like({rain:.6,wet:.8,cloud:1}))
assert.equal(plateFor(night),plateFor(visit(tracks[0],7,0,true)))
// A turn in the weather ends exactly where a ride in that weather starts.
{
 const c=at(3,false,like({rain:.6,wet:.8,cloud:1,change:{from:10,to:40,rain:0,cloud:.4}})),after=afterTurn(c)!
 assert.equal(plateFor(c),30);assert.ok(rigFor(c).sun<.2)
 assert.ok(rigFor(after).sun>3&&after.conditions!.change===undefined&&after.conditions!.wet>.3)
 const a=moods.grey,b=moods.midday,out:Mood=structuredClone(a)
 assert.deepEqual(mixMood(a,b,0,out),a);assert.deepEqual(mixMood(a,b,1,out),b)
 assert.equal(afterTurn(at(3,false)),undefined)
}
// Every sky that a forecast can bring exists.
for(const site of [0,1,3,11,27])for(let seed=0;seed<300;seed++){const c=at(site,seed%2>0,forecast(at(site,seed%2>0),seed));assert.ok(rigFor(c).exposure>1);const d=afterTurn(c);if(d)assert.ok(rigFor(d).exposure>1)}
// A hall looks the same before and after a sunny ring: only a scene with a
// light probe leaves out the diffuse part of its surround.
shareDiffuse()
assert.match(ShaderChunk.lights_fragment_maps,/#ifndef USE_LIGHT_PROBES\s+iblIrradiance \+= getIBLIrradiance\( geometryNormal \);\s+#endif/)
console.log('Skies: dry is as before, rain has no sun, a turn ends where the other weather starts')
