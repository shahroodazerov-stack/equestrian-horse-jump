// The horse keeps step with the ground. Worked out from the light of each place by day, the paint
// of its sand, the dye of a dark bay and the film, and nothing drawn: a shoulder in the shade is
// never the dark hole it was, five stops under the sand, black legs stay black and a grey stays under white.
import assert from 'node:assert/strict'
import * as T from 'three'
import {stops,tracks,visit} from '../../content/circuit'
import {coats} from '../../content/coats'
import {rigFor} from '../../web/photo-sky'
import {illumination} from '../../web/venue/illumination'
import {hair,offTheHair} from '../../web/light/coat'
import {litByPlace} from '../../web/light/bounce'
import {lightness,sandOf,toneOf} from '../../tools/light/ground-tone'

const {PI,sqrt}=Math,say:string[]=[],most=(d:readonly number[])=>Math.max(...d)
// A patch of the coat on the side that has no sun. Half of what it sees is sky and stand, half is the
// ring, a third of that in the shade. `flat` says how far the eye skims along it, `high` how far it faces the sky (a shoulder is round, and most of what one sees of it a little), `dye` as in content/coats.ts.
function seen(dye:readonly number[],site:number,flat:number,high:number,much=1){
 const c=visit(tracks[0],site,0,true),rig=rigFor(c),up=illumination(c).sun.clone().normalize().y,t=toneOf(c)
 const all=sandOf(c).map((v,i)=>(.5*.75*rig.sky+.5*v*(.67*rig.sun*up*rig.tint[i]+rig.sky))/PI)
 const own=dye.map((d,i)=>all[i]*1.5*1.38*d),s=Math.min(1,Math.max(0,(high+.45)/1.3)),lay=s*s*(3-2*s),of=(k:'straight'|'skim')=>hair[k]*(hair.under[k]+(hair.over[k]-hair.under[k])*lay),back=of('straight'),skim=of('skim')*flat**2.5
 const off=all.map((v,i)=>{const q=dye[i]/most(dye);return much*v*(back*q+skim*(.20+.80*sqrt(q)))})
 return {coat:lightness(own.map((v,i)=>(v+off[i])*rig.exposure*t.iris),c),sand:t.sun}
}
const bay=coats.darkbay.coat
for(const [site,s] of stops.entries()){
 const c=visit(tracks[0],site,0,true);if(c.night)continue
 const shoulder=seen(bay,site,.25,.12),croup=seen(bay,site,.85,.8),old=seen(bay,site,.25,.12,0)
 // The films that were fitted to photographs (mood.film) take a point and a half out of the deepest shade.
 assert.ok(shoulder.coat>=9.7,`${s.city}: the shoulder of a bay in the shade has a lightness of ${shoulder.coat.toFixed(0)}, beside sand of ${shoulder.sand.toFixed(0)}`)
 assert.ok(shoulder.sand-shoulder.coat<=70,`${s.city}: ${(shoulder.sand-shoulder.coat).toFixed(0)} between him and the sand`)
 assert.ok(shoulder.sand-shoulder.coat>=22,`${s.city}: a dark bay as pale as his ground`)
 assert.ok(croup.coat-shoulder.coat>=6,`${s.city}: no light along back and croup, ${croup.coat.toFixed(0)} and ${shoulder.coat.toFixed(0)}`)
 assert.ok(shoulder.coat-old.coat>=6,`${s.city}: nothing comes off the hair`)
 say.push(`${s.city} ${old.coat.toFixed(0)}>${shoulder.coat.toFixed(0)}/${croup.coat.toFixed(0)}:${shoulder.sand.toFixed(0)}`)
}
// It is only in a coat, once, and it finds all the words of the coat's shader that it leans on.
const coat=()=>{const m=new T.MeshPhysicalMaterial();m.customProgramCacheKey=()=>'hide-49';return m}
const build=(m:T.Material)=>{const s={uniforms:{} as Record<string,T.IUniform>,vertexShader:'',fragmentShader:T.ShaderLib.physical.fragmentShader};m.onBeforeCompile(s as never,undefined as never);return s},times=(s:string)=>s.split('hairMuch*').length-1
const m=coat();offTheHair(m);litByPlace(m,new T.Texture(),false);offTheHair(m)
assert.equal(times(build(m).fragmentShader),1);assert.ok(m.customProgramCacheKey().includes('-hair'));assert.match(build(m).fragmentShader,/^#define PLACE_ 1\.5/)
const other=m.clone();other.onBeforeCompile=m.onBeforeCompile;other.customProgramCacheKey=m.customProgramCacheKey;litByPlace(other,new T.Texture(),false);assert.equal(times(build(other).fragmentShader),1)
const cloth=new T.MeshPhysicalMaterial();cloth.customProgramCacheKey=()=>'tack-sleeve-wool';litByPlace(cloth,new T.Texture(),false);assert.equal(times(build(cloth).fragmentShader),0)
console.log('Coat beside sand, shade before>now/croup:sand  '+say.join(', '))
