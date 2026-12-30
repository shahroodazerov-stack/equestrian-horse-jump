import {wholeOf} from '../content/stretch'
import * as T from 'three'
import {stops} from '../content/circuit'
import {waterAt} from '../content/country'
import {asHome} from '../content/home'
import {Course} from '../content/courses'
import {answers} from './answer'
import {closeRing,openRing} from './arena/planters'
import {borders} from './borders'
import {clippings} from './clippings'
import {floorOf,inside} from '../content/small'
import {corners,islands} from './corners'
import {skins} from './country-fence'
import {cast,crowd,roster} from './crowd'
import {exposed,lightVenue,photographed} from './daylit'
import {fieldMargin} from './dressing'
import {fieldPrints} from './field-print'
import {flora,sown} from './flora'
import {Impression} from './footing'
import {closeTrees} from './forest'
import {homeland,homeMaterial} from './home'
import {homeWater} from './home/water'
import {wet} from './impacts'
import {jumpFlags} from './jump-flags'
import {lane} from './lane'
import {lawn,meadow} from './lawn'
import {castLight} from './mast'
import {clip,rand,V} from './mesh'
import {railFinish} from './rail-finish'
import type {Rails} from './rail-motion'
import {ringSoil,sandAhead} from './ring-soil'
import {wakes} from './shallows'
import {sandSpray} from './spray'
import {thrown} from './thrown'
import {sandAt} from './light/places'
import {turf} from './turf'
import {mergeCells} from './batches'
import {fencesAhead,obstacle} from './venue/fence'
import {gather,gatherArena,gatherShow,type ShowBatch} from './venue/gather'
import {illumination} from './venue/illumination'
import {cos,field,sin} from './venue/kit'
import {venueLight} from './venue/light'
import {clearing,fitsIn,ownMaterials,ringOf,staysHere} from './venue/one-ring'
import {parts} from './venue/parts'
import {inGate,rectangle} from './venue/ring'
import {contactShadows} from './venue/shade'
import {realStands} from './venue/real'
import {realCourse} from './arena/real/stage'
import {stands} from './venue/stands'
import {landscape} from './venue/surroundings'
import {margin} from './verge'
import {type Parts,whole} from './view/parts'
import {later} from './view/second'
import {groundOf,paintGround} from './soil-paint'
export {water,wet} from './impacts'
export {obstacle} from './venue/fence'
export {illumination} from './venue/illumination'
export {field,letters} from './venue/kit'
export const venue=(...of:Parameters<typeof venueInParts>)=>whole(venueInParts(...of))
// The same with pauses, see view/parts.ts.
export function* venueInParts(sc:T.Scene,asked:Course,performanceMode=false,cinematic=false){
 // What is ridden for training is drawn at home, see content/home.ts and web/home.
 const first=asHome(asked)
 // Where courses take turns in one ring, `c` is the one that stands there now,
 // and everything that reads it while the horse moves follows the change.
 const moves=staysHere(first),ring=moves?ringOf(first):first,c:Course=moves?{...first}:first
 roster.length=0;sown.length=0
 const photo=photographed(c),lit=!!photo&&!c.night
 castLight(lit)
 const home=c.home?yield* homeland(sc,c,performanceMode,photo):undefined
 const light=illumination(c)
 // The ground of the ring is painted by the second core while this one builds everything else.
 const jumped=c.mode===0||c.mode===3,ask=jumped&&(home||!c.land)?groundOf(ring,performanceMode,light.sun):undefined,ground=ask&&later('ground',ask)
 if(ask)sandAhead(ring,performanceMode)
 if(jumped)fencesAhead(wholeOf(c),performanceMode)
 const real=realCourse(first)
 const enter=home?home.enter:!real&&(c.mode===0||c.mode===3)?inGate(sc,ring,performanceMode):()=>{}
 const {sky,updateGround,grove,court,wild,open,crowns}=home?{...home,wild:undefined,open:undefined}:yield* landscape(sc,ring,performanceMode,photo)
 yield
 const arena=c.mode===2||home?undefined:yield* (real?realStands:stands)(sc,ring,performanceMode,cinematic,crowns),board=arena?.board??(()=>{})
 if(c.mode===1)rectangle(sc,performanceMode)
 const enamel=c.mode!==1&&c.g.some(g=>g.k===1)?railFinish(c.circuit?.site):undefined
 const roofed=['glass','hall'].includes(stops[c.circuit?.site??0].scene)
 yield
 // What belongs to the ring itself is planted first and stays.
 if(moves&&!home&&!real){openRing(sc,0,performanceMode);corners(sc,ring,performanceMode);closeRing(sc)}
 const steady=moves?flora(sc,performanceMode,!roofed):undefined
 let planted:ReturnType<typeof flora>,colours:ReturnType<typeof jumpFlags>,border:string|undefined,flowers:T.Object3D|undefined,obs:ReturnType<typeof obstacle>[]=[],others:ReturnType<typeof obstacle>[]=[],standing:T.Object3D[]=[],gathered:ReturnType<typeof gather>|undefined
 function* build():Parts<void>{
  const before=new Set(sc.children)
  border=!home&&(c.mode===0||c.mode===3)?borders(sc,c,performanceMode):undefined
  const skin=c.mode===2?skins():undefined
  yield
  const made:typeof obs=[]
  if(c.mode!==1)for(const [i,g] of c.g.entries()){
   made.push(c.home&&g.k===2?homeWater(sc,c,g,i,performanceMode,homeMaterial(performanceMode)):obstacle(sc,c,g,i,performanceMode,skin,enamel));yield
  }
  obs=made
  if(c.mode===2)obs.forEach((o,i)=>fieldMargin(o.local,c,c.g[i],performanceMode))
  // Around a part of a course stand all the other fences of it. Nobody jumps them, so they stay as they are.
  const whole=wholeOf(c);others=whole===c?[]:whole.g.flatMap((g,i)=>g.k&&!c.g.includes(g)?[obstacle(sc,whole,g,i,performanceMode,skin,enamel)]:[])
  yield
  if(!home){
   if(!moves&&!real)corners(sc,c,performanceMode)
   islands(sc,c,performanceMode)
  }
  planted=flora(sc,performanceMode,!roofed);colours=jumpFlags(sc,!roofed,real)
  gathered=c.mode===2?gather(sc,obs):undefined
  standing=sc.children.filter(o=>!before.has(o))
 }
 const seated=roster.length
 yield
 yield* build()
 yield
 // A ring where the course changes in a moment has nobody on the grass: the
 // public is seated once, and no groom may stand where the next line goes.
 if(moves)roster.length=seated
 // A long lens brings a tree as near as a walk does, so it gets the built form from farther away.
 const near=(camera:T.PerspectiveCamera)=>closeTrees(sc,camera,(performanceMode?0:cinematic?36:24)*Math.max(1,Math.min(3,.364/Math.tan(camera.fov*Math.PI/360))),cinematic?26:12)
 const beds={step:(t:number)=>{steady?.step(t);planted?.step(t);colours?.step(t)},select(camera:T.PerspectiveCamera,height:number){steady?.select(camera,height);planted?.select(camera,height);wild?.select(camera);near(camera);home?.select(camera)},near}
 sc.userData.punch=c.mode===2?undefined:c.night?[.3,.012]:[.5,.03]
 // Fixed casters are already in the full court projection. The light
 // travelling with the horse still handles the moving pair.
 if(c.mode===1)for(const root of sc.children)if(root.userData.gallerySeats||root.userData.courtCaster)
  root.traverse(o=>{if(o instanceof T.Mesh)o.castShadow=false})
 const bed=border||home||c.mode===1?yield* ringSoil(sc,ring,performanceMode,light.sun,moves?c:undefined,ground&&(()=>ground.or(()=>paintGround(ask!)))):undefined,grass=bed?.turf
 yield
 const measured=lit&&photo?lightVenue(sc,c,photo,performanceMode,cinematic):undefined
 const {main,sun}=venueLight(sc,c,{measured,light,sand:!!court,low:performanceMode,rich:cinematic,fords:obs,finish:()=>open?.finish(),show:arena&&'show' in arena?arena.show:undefined})
 home?.lit()
 yield
 const waves=c.mode===2?wakes():undefined
 const fragments=new T.InstancedMesh(new T.IcosahedronGeometry(.014,0),new T.MeshLambertMaterial(),360)
 fragments.count=0;fragments.frustumCulled=false;sc.add(fragments)
 let impacts:{x:number,y:number,z:number,t:number,vx:number,vy:number,vz:number}[]=[]
 const habitats=sc.children.filter((m):m is T.InstancedMesh=>m.userData.cell===true&&m instanceof T.InstancedMesh)
 const shade=contactShadows(sc,c,!!(border||court),!!court)
 const jumping=c.mode===0||c.mode===3,guide=lane(sc,c.mode===2?(x,v)=>field(c,x,-v):undefined,c.mode===2||jumping&&!c.circuit?.sand&&!c.home?'grass':'sand')
 const turfLayer=jumping&&!court?turf(sc,(x,v)=>wet(c,x,v)||inside(floorOf(ring),x,-v)<0):undefined
 const blades=turfLayer&&grass?lawn(sc,grass.map,grass.ground,(x,z)=>wet(c,x,-z)||inside(floorOf(ring),x,z)<.05?0:1-.55*clip(grass.wear(x,z)*1.1),turfLayer.records,performanceMode,light.sun):open?open.blades?.(light.sun):c.mode===2?meadow(sc,c,margin(c),[],performanceMode,light.sun):home?.blades
 const spray=c.circuit?.sand&&court?sandSpray(c.circuit.site,performanceMode,c.home,sandAt(c)):undefined
 const mow=turfLayer?clippings(grass):undefined
 if(mow)fragments.name='Loose grass'
 if(spray)fragments.name='Loose sand'
 const print=spray&&court?{
  stepAt(m:Impression){if(!wet(c,m.x,m.v)){court.stepAt(m);spray.strike(m)}},
  clear(){court.clear();spray.clear();fragments.count=0}
 }:court||turfLayer||(c.mode===2?fieldPrints(sc,c,performanceMode):undefined)
 const flung=thrown(performanceMode,c.circuit?.site??0,(x,v)=>wet(c,x,v)?{ground:'water',y:c.land?waterAt(c,x,v)!+.01:field(c,x,-v)+.062}:
  {ground:court||c.land==='shore'?'sand':'turf',y:field(c,x,-v)+(c.mode===2?.045:.004)},c.home,c.land==='shore'?[1.02,.92,.74]:sandAt(c))
 sc.add(flung.mesh)
 // Every contact marks the ground and throws some of it up.
 const footing=print&&{stepAt(m:Impression){print.stepAt(m);flung.strike(m);open?.tread(m)},clear(){print.clear();flung.clear();open?.settle()}}
 const lenses=roster.filter(p=>p.stand&&cast.lens.includes(p.who??-1)),seats=roster.filter(p=>!p.stand)
 const reply=home?()=>{}:answers(sc,c,{press:lenses.map(p=>({x:p.x,y:p.y+1.52,z:p.z})),crowd:seats.filter((_,i)=>i%Math.max(1,Math.round(seats.length/260))===0).map(p=>({x:p.x,y:p.y+.95,z:p.z})),night:c.night,low:performanceMode,open:!c.night&&!['hall','glass'].includes(stops[c.circuit?.site??0].scene),light:(sc.userData.white as number|undefined)??1,late:c.circuit?.hour==='evening'})
 yield
 const people=crowd(sc,roster.splice(0),c,performanceMode,c.night||light.soft?undefined:light.sun)
 yield
 let level=0,peopleFrame=-Infinity,treeFrame=-Infinity
 function load(pressure:number){
  level=pressure
  const span=pressure>=2?11:14
  Object.assign(main.shadow.camera,{left:-span,right:span,top:span,bottom:-span})
  main.shadow.camera.updateProjectionMatrix()
  peopleFrame=treeFrame=-Infinity
 }
 const pools=obs.flatMap(o=>o.pool?[o.pool]:[])
 const old=clearing(sc)
  function crossed(s:Float32Array,index:number,limb:number,plane:number){
  const pool=obs[index]?.pool
  if(!pool||limb<0||limb>3)return
  // The penalty refers to a board crossing. The hoof centre can be
  // beyond the edge by the end of this tick. Project to that board.
  const g=c.g[index],f=48+4*limb
  const x=s[1]+sin(s[3])*s[f]+cos(s[3])*s[f+2]-g.p[0]
  const v=s[2]+cos(s[3])*s[f]-sin(s[3])*s[f+2]-g.p[1]
  const u=clip(x*g.d[1]-v*g.d[0],.1-g.w/2,g.w/2-.1)
  const b=plane?g.l-.09:.09
  const px=g.p[0]+u*g.d[1]+b*g.d[0],pv=g.p[1]-u*g.d[0]+b*g.d[1]
  pool.add(px,pv,s[0])
  flung.splash(px,pv,s[3],s[0],limb,s[4])
 }
 const lastEye=new T.Vector3(0,2,0);let lastFocal=900
 const fragMat=new T.Matrix4(),fragScale=new T.Vector3(),fragCol=new T.Color()
 let showBatch:ShowBatch|undefined
 function selectSockets(camera:T.PerspectiveCamera,height:number){
  const focal=.5*height*camera.projectionMatrix.elements[5]
  lastEye.copy(camera.position);lastFocal=focal
  // The sky and the far hills stand round the lens, not round the horse: from a camera at the rail they slid past behind the ring as he
  // cantered by, and in the country their ring would cut through the park.
  sky.position.set(camera.position.x,0,camera.position.z)
  // The country hides the fences far from the horse. A lens that stands somewhere else needs those round it all the same:
  // the flags of the whole course are one piece, and would hang there without poles.
  for(let i=0;i<obs.length;i++){const o=obs[i],d=camera.position.distanceTo(o.local.position);if(c.mode===2&&d<235)o.local.visible=true;if(!showBatch)o.range?.(d,focal)}
  showBatch?.sync(lastEye,focal)
  gathered?.(camera.position)
 }
 const farShade=measured?.distant??sc.userData.lampDistant as NonNullable<typeof measured>['distant']|undefined
 const added=yield* parts({scene:sc,course:c,low:performanceMode,rich:cinematic,sun:main})
 mergeCells(sc)
 const batchFences=()=>{
  if(c.mode!==0&&c.mode!==3)return undefined
  const b=gatherShow(sc,others.length?[...obs,...others]:obs)
  if(b.meshes.length){standing.push(...b.meshes);return b}
  return undefined
 }
 showBatch=batchFences()
 const arenaBatches=c.mode!==2?gatherArena(sc):[]
 // Another course in the same ring. False when it needs a place of its own.
 function change(next:Course){
  if(!moves||home?.stale()||!fitsIn(ring,next))return false
  showBatch=undefined
  old.take(standing);Object.assign(c,asHome(next));whole(build());home?.change(c)
  roster.length=0;added.forEach(p=>p.change?.())
  showBatch=batchFences()
  exposed(ownMaterials(sc,standing),sc);bed?.renew?.();farShade?.stale();old.wait()
  return true
 }
 return {change,stale:()=>!!home?.stale(),dispose:()=>{showBatch?.dispose();for(const b of arenaBatches)b.dispose();old.empty();home?.dispose();added.forEach(p=>p.dispose?.())},distant:farShade,key:main,indirect:arena?.indirect,beds,selectSockets,crossed,load,board,relay:arena?.relay,guide,court,turfLayer,footing,blades,clear:()=>{load(0);blades?.clear();footing?.clear();guide?.();impacts.length=0;fragments.count=0;waves?.clear();pools.forEach(p=>p.clear());added.forEach(p=>p.clear?.())},step:(x:number,v:number,dir:number,tick:number,limb:number,speed=3.3,mark?:Impression)=>{
  if(wet(c,x,v)){
   flung.strike(mark||{x,v,dir,tick,limb,speed})
   waves?.add(x,-v,dir,tick,speed);pools.forEach(p=>p.add(x,v,tick));return
  }
  const r=rand(tick*13+limb)
  for(let i=0;i<(spray||mow?0:court?6:4);i++){
   const amp=.76
   impacts.push({x,y:field(c,x,-v)+(c.mode===2?.066:.02),z:-v,t:tick,vx:(r()-.5)*amp-sin(dir)*r(),vy:.55+1.52*r()*amp,vz:(r()-.5)*amp+cos(dir)*r()})
  }
  footing?.stepAt(mark||{x,v,dir,tick,limb,speed})
 },update:(s:Float32Array,cam=0,touchdown=Infinity,shoes?:number[],rails?:Rails,late=0)=>{
  old.drawn()
  beds.step(s[0]);turfLayer?.update(s)
  enter(s);updateGround(s);waves?.update(s[0])
  people(s,touchdown);reply(s,touchdown);arena?.step?.(s)
  if(!level||s[0]<peopleFrame||s[0]-peopleFrame>=6){
   arena?.seating(s);arena?.weather?.(s[0]);peopleFrame=s[0]
  }
  if(level<2||s[0]<treeFrame||s[0]-treeFrame>=8){
   grove?.(s);treeFrame=s[0]
  }
  const x=s[1],z=-s[2]
  let n=0
  flung.draw(s[0]+late)
  if(impacts.length){
   fragScale.set(court?.37:.33,court?.48:1.03,court?.35:.61)
   fragCol.setHex(court?0xe8cca6:0x829052)
   let write=0
   for(let i=0;i<impacts.length;i++){
    const o=impacts[i],t=(s[0]-o.t)/120,h=o.vy*t-4.905*t*t
    if(h<0||n>=360||t<0)continue
    fragMat.makeRotationZ(11*t).scale(fragScale).setPosition(o.x+o.vx*t,o.y+h,o.z+o.vz*t)
    fragments.setMatrixAt(n,fragMat);fragments.setColorAt(n++,fragCol)
    impacts[write++]=o
   }
   impacts.length=write
  }
  if(mow&&turfLayer)n=mow(fragments,turfLayer.records,s[0],n)
  if(spray)n=spray.draw(fragments,s[0],n)
  fragments.count=n;if(n){fragments.instanceMatrix.needsUpdate=true;fragments.instanceColor!.needsUpdate=true}
  if(c.mode===2){
   const reach=4*s[4],aheadX=x+sin(s[3])*reach,aheadZ=z-cos(s[3])*reach
   for(let i=0;i<habitats.length;i++){
    const m=habitats[i],a=m.boundingSphere!,r=a.radius+(performanceMode?128:212)
    m.visible=Math.hypot(x-a.center.x,z-a.center.z)<r||Math.hypot(aheadX-a.center.x,aheadZ-a.center.z)<r
   }
  }
  sky.position.set(x,0,z);const dx=sin(s[3]),dz=cos(s[3])
  sun(x+dx*5,s[33],z-dz*5)
  for(let i=0;i<others.length;i++){const o=others[i];o.local.visible=Math.hypot(x-o.local.position.x,z-o.local.position.z)<235}
  for(let i=0;i<obs.length;i++){
   const o=obs[i]
   o.local.visible=c.mode!==2||Math.hypot(x-o.local.position.x,z-o.local.position.z)<235
   if(o.local.visible)o.update(s,cam,rails)
  }
  showBatch?.sync(lastEye,lastFocal)
  shade(s,shoes)
  for(let i=0;i<added.length;i++)added[i].update?.(s,cam,rails,late)
  if(border){if(!flowers?.parent)flowers=sc.children.find(o=>o.userData.knocked);flowers?.userData.knocked(rails,s[0])}
 }}
}
