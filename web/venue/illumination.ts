// Sun, sky and haze of a place, before a photograph of the sky is measured.
import {stops} from '../../content/circuit'
import {Course} from '../../content/courses'
import {bridgeKey} from '../bridge-light'
import {bankAxis} from '../floodlights'
import {lampAxis,spotFor,spotOf} from '../light/places'
import {frontOf,skyKind} from '../light/skies'
import {daylightAxis,eveningAxis} from '../mast'
import {V} from '../mesh'
import {landSun} from '../wild'
export function illumination(c:Course){
 if(c.land)return {sun:landSun(c.land),late:false,soft:false,sky:0xfff4d9,mid:0x88bfe9,zenith:0x245a9a,key:0xffefd6,fill:0xe0eeff,fog:0xdde4e5}
 const site=c.circuit?.site??0,scene=stops[site].scene,evening=c.circuit?.hour==='evening'
 // A place whose hour isn't the one of the survey. On a wet day the clouds hide the
 // sun, but it stands where it stands on a dry one.
 const spot=spotFor(c),wet=(c.mode===0||c.mode===3)&&!c.night&&!!skyKind(c),low=!!stops[site].place&&(evening||wet&&!!frontOf(c).low)
 const at=c.night?undefined:(spot?.sun??(wet&&!low?spotOf(site)?.sun:undefined))?.map(v=>v*Math.PI/180)
 const late=spot?!!at&&at[1]<.36:evening||['alpine','villa','royal'].includes(scene),soft=!evening&&scene==='glass'
 const sun=scene==='hall'?bridgeKey():c.night?spot?.row==='lamps'||spot?.row==='blue'?lampAxis(1,-1):bankAxis(1,-1):low&&!at?eveningAxis(site):at?V(44*Math.sin(at[0])*Math.cos(at[1]),44*Math.sin(at[1]),-44*Math.cos(at[0])*Math.cos(at[1])):daylightAxis(site,c.mode===1)
 return {sun,late,soft,dust:spot?.dust??1,
  sky:c.night?scene==='crescent'?0x795576:0x303960:late?0xffc286:soft?0xe2e8ee:0xfff4d9,
  mid:c.night?0x121e3b:late?0xf7c9b0:soft?0xc3d4dd:0x88bfe9,
  zenith:c.night?0x050a1b:late?0x4973a0:soft?0x748ba6:0x245a9a,
  key:c.night?0xe6f1ff:late?0xffce88:soft?0xfffaf1:0xffefd6,
  fill:c.night?0xb4d0fc:late?0xd6deff:0xe0eeff,
  fog:c.night?0x1b2538:late?0xf4ceaf:0xdde4e5}
}
