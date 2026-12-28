// The ring at home, put together. web/venue.ts asks for it once, for every course
// that stands here (content/home.ts), and otherwise works as in any arena of sand.
import * as T from 'three'
import type {Course} from '../../content/courses'
import {asHome} from '../../content/home'
import {Craft,craftMaterial,loadCraft} from '../arena/fences-craft'
import {loadCountry} from '../country-fence'
import {courtSurface} from '../footing'
import {layFor,sandOf} from '../nature/arena-sand'
import type {Photo} from '../daylit'
import {loadPlate,plateFor,plateReady} from '../photo-sky'
import {soil} from '../venue/soil'
import {buildBarn} from './barn'
import {gear,things} from './gear'
import {atWork,circleAt,loadAtWork} from './at-work'
import {middle} from './middle'
import {puddle} from './puddle'
import {country,loadLand} from './land'
import {airAt,asItWas,daylightAtHome,hazeAt,lampsOn,lookOut} from './light'
import {homeFooting,weathered} from './footing'
import {lampsAt} from './gear'
import {gateAtHome,rails} from './rail'
import {slates} from './slates'
import {strip} from './strip'
import {winter} from './winter'
import {weather} from './sand'
import {moveTrainer,turnToHorse} from './people'
import {doorHorses,loadDoorHorses,slateNames} from './horses'
import {catAtHome,loadHomeCat} from './cat'
import {standsAt} from './people'

// --- what has to be loaded first --------------------------------------------------------
let going:Promise<void>|undefined,there=false
export const homeReady=(c:Course)=>!!lookOut()&&there&&plateReady(plateFor(asHome(c)))
export const loadHome=(c:Course)=>lookOut()&&Promise.all([going??=Promise.all([loadLand(),loadCountry(),loadCraft(),loadDoorHorses(),loadHomeCat()]).then(()=>{there=true}).catch(e=>{going=undefined;throw e}),loadAtWork(),loadPlate(plateFor(asHome(c)))]).then(()=>{})

// Another yard has other names on its slates, so it gets a sheet of its own.
let edition=900,written=''
export const homeMaterial=(low:boolean)=>craftMaterial(edition,low,false,()=>slates(slateNames()))
// With pauses, so that the menu answers while the yard is built behind it, and whoever rides at once does not wait for the rest of it.
export function* homeland(sc:T.Scene,c:Course,low:boolean,photo:Photo|undefined){
 const who=slateNames().join(),built=asItWas();if(who!==written){written=who;edition++}
 const o=daylightAtHome(),plate=photo?.plate??{id:o.sky.plate,image:undefined as never,azimuth:Math.atan2(o.sun.z,o.sun.x),bias:0},air=airAt(plate,o.sky.rig,o)
 const land=yield* country(sc,o,plate,air,low),material=homeMaterial(low)
 yield
 // --- the sand
 weather.wet=o.wet
 const tex=soil(true,false);if(low)tex.anisotropy=1
 const court=courtSurface(sc,tex,low,true),floor=sc.getObjectByName('Competition surface') as T.Mesh,bed=floor.material as T.MeshStandardMaterial
 // The fine sheet with every single print, as in every other ring of sand (web/venue/ground.ts).
 layFor(bed,c);if(!low)floor.onBeforeRender=(r,_s,lens)=>sandOf(bed)?.update(r,lens)
 yield
 // --- wood, tiles, iron and everything else that people have carried here
 const near=new Craft(low,17,low?.45:.85),far=new Craft(low,23,.5)
 const posts=rails(land.root,near,land.ground,land.skin.timber,low)
 gear(near,far,land.ground,low,posts,lampsOn());winter(near,far,land.ground,low,lampsAt,lampsOn(),land.root,o.cold);strip(far,land.ground,low,lampsOn(),o.wet>.3);yield;buildBarn(far,land.ground,low);yield
 for(const [k,name,depth] of [[near,'Gear at the ring',true],[far,'Barn and yard',false]] as const){const m=k.build(material,depth);m.name=name;m.userData.courtCaster=true;land.root.add(m);yield}
 const about=[...things],stands=middle(land.root,material,c,low,about,circleAt),other=atWork(sc,c,low)
 yield
 // Who begins inside the ring finds the gate shut.
 const gate=gateAtHome(sc,material,low,()=>c.spawn[1]>-62)
 // What never moves is in the shadow map of the whole place. The one that goes with
 // the horse is for him, for the rail and for what he comes close to.
 land.root.traverse(q=>{if(q.castShadow&&!['Rail of the ring','Gear at the ring'].includes(q.name)){q.castShadow=false;q.userData.castFar=true}})
 const wet=puddle(land.root,{wood:land.wood,air,trainer:standsAt(c)},low)
 const door=yield* doorHorses(land.root,low),puss=catAtHome(land.root,c,low)
 sc.userData.ringThings={things:about}
 return {
  sky:land.sky,court,crowns:undefined,
  updateGround(s:Float32Array){land.step(s);court.update(s[1],s[2],s[0]);turnToHorse(s);door.step(s);wet.step(s);puss.step(s);other.step(s)},
  grove:(s:Float32Array)=>land.wave(s[0]),
  select:land.select,blades:land.blades,enter:gate,
  // Called when the lamps are up: the haze has the colour of this hour.
  lit(){homeFooting(bed,o,weathered(o,lampsOn()),lampsAt);const fog=sc.fog as T.FogExp2|null;if(fog){fog.color.copy(air);fog.density=hazeAt(o)}},
  stale(){lookOut();return asItWas()!==built},
  change(next:Course){moveTrainer(next);const p=standsAt(next);wet.stand(p.x,p.z);puss.change(next);stands.change(next);other.change(next)},
  dispose(){land.dispose();door.dispose();puss.dispose();other.dispose()}
 }
}
