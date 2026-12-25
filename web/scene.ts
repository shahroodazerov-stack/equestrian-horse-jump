import * as T from 'three'
import './view/plain'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {stops} from '../content/circuit'
import {asHome} from '../content/home'
import {Course} from '../content/courses'
import {joinedInstances} from './batches'
import {relief} from './budget'
import {broadcast,subject,tagSubject,type Shot} from './broadcast'
import {cover} from './cover'
import {crosslight} from './crosslight'
import {daylight} from './daylight'
import {exposeUnlit} from './daylit'
import {deposit} from './deposit'
import {groundDetail} from './ground-scan'
import {pupil} from './lens'
import {shutter} from './view/shutter'
import {onlySeen} from './in-sight'
import {economy,thrifty} from './lite'
import {soakPair} from './light/soak'
import {separate,withDetail} from './mesh'
import {pair} from './pair'
import type {Things} from './ride/core'
import type {Rails} from './rail-motion'
import {renderer} from './render'
import {receiveLight} from './riding-light'
import {headless} from './saddle-view'
import {currentRevision} from './sim'
import {spot} from './spot'
import {surfaceView} from './surface-view'
import {venue} from './venue'
import {cameraman,type Optics} from './view/cameras'
import type {Fallen} from './view/fallen'
import {ghost} from './view/ghost'
import {presetFor,type Preset} from './view/presets'
import {loadModels} from './view/load'
import {letGo,warm} from './view/warm'
import {picturesFor,pictureSize} from './view/textures'
import {fitting} from './wardrobe'
import {waterMirror} from './water-mirror'
export {cameras} from './view/cameras'
export async function gameView(canvas:HTMLCanvasElement){
 const {r,gpu,software,backend}=await renderer(canvas)
 picturesFor(r)
 const smooth=software
 // The camera that takes the picture. One is kept per quality tier.
 let picture:ReturnType<typeof broadcast>|undefined
 tagSubject()
 const surface=surfaceView()
 const backdrop=document.createElement('div');canvas.before(backdrop);backdrop.id='behind';backdrop.hidden=true
 let saved=false,masked=0
 const loader=new GLTFLoader()
 const model=await loadModels(loader)
 let lightModel:T.Group|undefined
 const optional=loader.loadAsync('./horse/body-lite.glb').then(asset=>{lightModel=asset.scene}).catch(()=>{})
 if(software)await optional
 const camera=new T.PerspectiveCamera(46,innerWidth/innerHeight,.04,1800)
 let sc:T.Scene,land:ReturnType<typeof venue>,actor:ReturnType<typeof pair>,course:Course,horse=-1,low=false,fitted=-1
 let reflection:ReturnType<typeof waterMirror>
 const rival=ghost()
 // `who` is somebody who rides at your home, and `taken` the coat of your own horse.
 const prepareGhost=(who?:Parameters<typeof rival.prepare>[3],taken?:string[])=>rival.prepare(sc,lightModel||model,course,who,taken,land.indirect)
 const showGhost=(s?:Float32Array,player?:Float32Array,turn?:number)=>rival.show(sc,lightModel||model,course,s,player,turn,camera.position)
 let banks:ReturnType<typeof crosslight>|undefined
 let canopy:ReturnType<typeof cover>|undefined
 let restoreIndirect:(()=>void)|undefined
 let restoreSun:(()=>void)|undefined
 let trackHorn:((tick:number)=>void)|undefined
 let streams:(()=>void)[]=[]
 let mark:ReturnType<typeof spot>|undefined
 let sight:ReturnType<typeof onlySeen>|undefined
 let scale=1,trickle:(()=>void)|undefined
 // How the player likes the picture: length of the exposure, sway of the
 // camera, how far it opens with the pace, and the blur of near and far.
 // side moves the subject out from behind the text of a page, as a part of the width.
 // still takes every picture as a photograph, with the iris right at once.
 const optics:Optics={blur:1,shake:.6,speed:1,depth:1,side:0}
 const crew=cameraman(camera,()=>optics),sweep=shutter()
 // Few points for the scene, as Performance and a very wide window ask for, need not mean few for
 // the picture: the gathering fills them in, and the browser no longer blows a small one up.
 let wide=1
 const lines=()=>canvas.height/wide
 const resize=(s=scale)=>{
  wide=software||s>=.9||optics.still?1:Math.min(1/s,s<.5?1.7:1.35)
  const w=Math.round(innerWidth*s*wide),h=Math.round(innerHeight*s*wide)
  scale=s
  if(canvas.width!==w||canvas.height!==h){
   saved=false;r.setSize(w,h,false)
  }
  camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()
 }
 resize(Math.min(1.32,devicePixelRatio));window.addEventListener('resize',()=>resize())
 let cinematic=false,compactVenue=false,fresh=false,tier:Preset=presetFor(false)
 function prepare(c:Course,h=0,perf=false,rich=false,reduceScenery=false,preset=presetFor(perf)){
  rich=rich&&!perf;c=asHome(c)
  const light=perf||!!(reduceScenery&&software&&smooth)
  // Whoever looked from the saddle last gives the rider his head and jacket back.
  if(masked)headless(actor.rider,false)
  crew.reset();saved=false;masked=0
  rival.hide()
  if(course===c&&h===horse&&fitted===fitting()&&low===perf&&rich===cinematic&&light===compactVenue&&preset===tier&&!land.stale()){land.clear();return}
  // The next course in the same ring: only the fences change.
  if(sc&&course&&h===horse&&fitted===fitting()&&low===perf&&rich===cinematic&&light===compactVenue&&preset===tier&&!canopy&&!banks&&withDetail(light,()=>land.change(c))){course=c;land.clear();return}
  if(cinematic!==rich||light!==compactVenue||preset.passes!==tier.passes){picture?.dispose();picture=undefined}
  picture??=broadcast(r,rich,light,!(software&&light),preset.passes)
  if(sc){
   sc.userData.airlight?.field.dispose()
   land.relay?.dispose();land.dispose()
   reflection?.dispose();reflection=undefined
   if(course?.mode===1||course?.mode===2||land.distant)sc.environment?.dispose()
   // In the reverse order of their making, or a shader is left with one of them.
   restoreSun?.();restoreSun=undefined
   restoreIndirect?.();restoreIndirect=undefined;land.indirect?.dispose()
   banks?.release();banks=undefined
   canopy?.release();canopy=undefined
   let mats=new Set<T.Material>(),geos=new Set<T.BufferGeometry>()
   sc.traverse(o=>{
    if(o instanceof T.Mesh||o instanceof T.Line){mats.add(o.material);geos.add(o.geometry);if(o instanceof T.InstancedMesh)o.dispose()}
    if(o instanceof T.DirectionalLight)o.shadow.dispose()
    if(o instanceof T.SkinnedMesh)o.skeleton.dispose()
    if(o instanceof T.Sprite){o.material.map?.dispose();o.material.dispose()}
   })
   mats.forEach(m=>{for(const one of [m].flat())letGo(r,one);if(m instanceof T.MeshStandardMaterial||m instanceof T.MeshBasicMaterial||m instanceof T.MeshLambertMaterial)m.map?.dispose();if(m instanceof T.MeshPhysicalMaterial)m.bumpMap?.dispose();m.dispose()});geos.forEach(g=>g.dispose())
  }
  rival.gone()
  groundDetail(perf);pictureSize(preset.pictures)
  trickle=undefined;sc=new T.Scene();compactVenue=light;cinematic=rich;tier=preset;fresh=true;low=perf;course=c;horse=h;fitted=fitting()
  withDetail(perf,()=>{
   // Keep the full horse and rider in close views even on software GL.
   land=withDetail(light,()=>venue(sc,c,light,cinematic))
   if(tier.nearShade)land.key.shadow.mapSize.setScalar(tier.nearShade)
   for(const o of sc.children)if(o instanceof T.DirectionalLight&&o!==land.key&&o.shadow.mapSize.x>tier.farShade)o.shadow.mapSize.setScalar(tier.farShade)
   streams=[]
   if(smooth&&c.mode!==2){
    for(const o of sc.children.slice())if(o instanceof T.InstancedMesh&&o.userData.cell){
     sc.remove(o);sc.add(joinedInstances(o).mesh)
    }
    const grass=land.turfLayer
    if(grass)for(const o of [grass.flat,grass.soil]){
     const {mesh,write}=joinedInstances(o,true)
     sc.remove(o);sc.add(mesh);streams.push(write)
    }
   }
   actor=pair(perf&&lightModel?lightModel:model,h,c.mode,perf,c);separate(actor.root);thrifty(actor.root);soakPair(actor.root);sc.add(actor.root)
   // A buckle in the shade of the body needs no shadow of its own.
   if(tier.casters)actor.root.traverse(o=>{if(o instanceof T.Mesh&&o.castShadow){if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();o.castShadow=o.geometry.boundingSphere!.radius>=tier.casters}})
   land.relay?.track(actor)
   if(cinematic)reflection=waterMirror(sc,land.key,actor.root,actor.rider)
   if(cinematic&&land.relay)land.relay.bind(actor.horse,(model.getObjectByName('Thalia') as T.SkinnedMesh).geometry)
   const marks=land.turfLayer?.records??land.court?.grid.impressions
   const pickup=marks&&deposit(actor.film,!!land.court,c.circuit?.site??0,c.home)
   trackHorn=pickup&&marks?tick=>pickup(marks,tick):undefined
   if(!land.distant&&(c.mode===0||c.mode===3)&&!c.night)canopy=cover(sc,actor.root,c.circuit?.site??0,c.night)
   if(c.night&&(c.mode===0||c.mode===3)){
    const room=stops[c.circuit?.site??0].scene
    if(room==='athens'||room==='hall')banks=crosslight(sc,actor,light,undefined,room==='hall')
   }
   if(land.indirect)restoreIndirect=receiveLight(actor.root,land.indirect)
   if(smooth&&light&&!land.distant)restoreSun=daylight(sc)
   mark=c.mode===1?undefined:spot(sc)
   subject(actor.root)
   exposeUnlit(sc)
   sight=onlySeen(sc,land.key,tier.leafShade)
  })
 }
 // The pair in the water of a fence stands in other light than in the ring, so every shader
 // of horse and rider exists twice. The second set came with the first look at the water, two
 // seconds into the round: 23 shaders in one picture. Look at each water once beforehand.
 function mirrored(){
  if(!reflection)return
  const eye=new T.PerspectiveCamera(60,1,.1,60),middle=new T.Vector3(),{position}=actor.root,was=position.clone()
  sc.traverse(o=>{
   if(o.name!=='Open water'&&!o.userData.crossing||!(o as T.Mesh).isMesh)return
   o.getWorldPosition(middle);eye.position.copy(middle).add({x:2.5,y:3,z:2.5} as T.Vector3);eye.lookAt(middle);position.copy(middle);actor.root.updateMatrixWorld()
   reflection!.update(r,eye)
  })
  position.copy(was);actor.root.updateMatrixWorld();reflection.update(r,camera)
 }
 // Keep the shadow window on the same tick as the moving geometry,
 // including replays rendered through a custom inspection camera.
 function syncInstances(tick?:number){
  canopy?.update();banks?.update()
  if(tick!==undefined)trackHorn?.(tick)
  for(const write of streams)write()
 }
 function draw(s:Float32Array,dt:number,time:number,cam:number,comfort=false,dist=6.1,fov=47,salute=0,bottomInset=0,touchdown=Infinity,hindLens=false,earlierSeat=false,prepared=1,turn=s[32],look={head:0,eye:0},revision=currentRevision,travel=0,shoes?:number[],rails?:Rails){
  actor.pose(s,time,salute,touchdown,earlierSeat,prepared,turn,look,revision,shoes);land.update(s,cam,touchdown,shoes,rails)
  syncInstances(s[0])
  const {pos,target,home,narrow,cut,h,x,z,lens,rest,near:close,armless,fov:angle_}=crew.frame(course,actor,{s,dt,time,cam,comfort,dist,fov,bottomInset,touchdown,hindLens,turn,look})
  fov=angle_
  const aspect=camera.aspect
  // On a tall viewport retain enough foreground to show the ground down to the controls.
  // From the saddle the rider's own head and trunk are left out (web/saddle-view.ts),
  // so the hands, the reins and his shadow stay.
  // Who has fallen off is seen from outside, with a head, once the lens is clear of it.
  const saddle=cam===2&&!((actor.way as {fallen?:Fallen}).fallen?.since!>.45)
  const mask=saddle?armless?2:1:0
  if(masked!==mask)headless(actor.rider,(masked=mask)>0,mask>1)
  camera.near=cam===6?Math.min(2.76,.38+2.17*aspect):cam===2?close:.04
  camera.fov=fov;camera.position.copy(pos);camera.lookAt(target);if(!home&&lens.roll)camera.rotateZ(lens.roll)
  if(optics.side&&!narrow)camera.setViewOffset(innerWidth,innerHeight,-innerWidth*optics.side,0,innerWidth,innerHeight)
  camera.updateProjectionMatrix()
  camera.updateMatrix()
  land.blades?.update(s,camera.position)
  land.beds.select(camera,lines()*tier.plants)
  land.selectSockets(camera,lines())
  sight?.arrange(guest?.eye??camera)
  trickle?.()
  if(!home||!saved)land.relay?.update(r,actor.root,actor.rider,s[0],h,camera,travel)
  if(!home)reflection?.update(r,guest?.eye??camera)
  land.distant?.render(r,rival.root?[actor.root,rival.root]:[actor.root],x,z)
  // Software GL cannot develop the stadium on every frame of the menu.
  // It shows the same portrait, photographed beforehand at full quality.
  const still=home&&software
  backdrop.hidden=!still
  const shot:Shot={focus:pos.distanceTo(target),aperture:comfort?0:pupil(cam)*optics.depth,...sweep(camera,home?-1:cam,s,!!course.night,cut,comfort?0:optics.blur*(1-rest)),pair:actor.root,cut,dt:optics.still||guest?0:dt,part:Math.max(.5,(home?1:relief.part)/wide)}
  if(still){
   if(!saved){
    r.setClearAlpha(0);r.setRenderTarget(null);r.clear()
    backdrop.classList.toggle('tall',narrow)
    saved=true
   }
  }else{
   const eye=guest?.eye??camera,view={...shot,...guest?.shot}
   surface.begin(sc,eye,compactVenue,false)
   // Millimetres covered by one pixel at the horse. From far away the
   // short lists of triangles give the same picture.
   const fine=2000*view.focus/(lines()*eye.projectionMatrix.elements[5])
   economy(low||cam!==2&&fine>tier.brief)
   try{picture!(sc,eye,view)}finally{economy(false);surface.end()}
   // The loading screen is still up. On the processor alone every shader costs
   // a fifth of a second and nobody waits for those that may never come.
   if(fresh&&!home){fresh=false;if(!software){trickle=warm(r,sc,camera);picture!.warm();mirrored()}}
  }
 }
 // Another camera may take over the picture, or photograph a single pose
 // from anywhere through the same optics.
 let guest:{eye:T.PerspectiveCamera,shot:Partial<Shot>}|undefined
 function lend(eye?:T.PerspectiveCamera,shot:Partial<Shot>={}){eye?.updateMatrixWorld();guest=eye&&{eye,shot}}
 function photograph(eye:T.PerspectiveCamera,shot:Shot){
  eye.updateMatrixWorld()
  reflection?.update(r,eye)
  picture!(sc,eye,shot)
 }
 return {optics,iris:()=>picture?.iris()??[1,1],jolt:crew.jolt,takeOff:(...of:Parameters<NonNullable<typeof mark>>)=>mark?.(...of),get camera(){return camera},photograph,lend,models:()=>({full:model as T.Object3D,light:lightModel as T.Object3D|undefined}),backend,gpu,software,r,get reflection(){return reflection},listener:()=>({u:camera.position.x,v:-camera.position.z,rightX:camera.matrixWorld.elements[0],rightV:-camera.matrixWorld.elements[2]}),prepare,prepareGhost,showGhost,draw,syncInstances,resize,get scale(){return scale},get scene(){return sc},
  // What stands in the ring, as the riding takes it: hedges, tables, tubs of flowers.
  get things():Things{return ((sc?.userData.ringThings?.things??[]) as {x:number,z:number,r:number}[]).filter(t=>t.r>.05).map(t=>[t.x,-t.z,t.r].map(n=>Math.round(n*100)/100) as Things[number])},
  get actor(){return actor},get land(){return land},rotate:crew.rotate,reset:crew.reset}
}
