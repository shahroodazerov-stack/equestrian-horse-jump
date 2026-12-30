import {endPiecesPass,preparePieces,refine,settle} from './engine/render/pieces'
import {limitSlant} from './engine/render/slant'
import {createSceneCuller,wave1Begin,wave1Sync,wave2Begin,wave2Sync,type SceneCuller} from './engine/render/still'
import {inOrder,watchOrder} from './engine/render/order'
import {attachRenderListCache,detachRenderListCache,type OpaqueSortFn,type RenderListCache} from './engine/render/render-list-cache'
import {invalidateZPrepass} from './view/z-prepass'
import type {LampRig} from './engine/render/lamps'
import {carried} from './wild-relief'
import * as T from 'three'
import {flops} from './horse/falls'
import type {Thud} from './thrown'
import './view/plain'
import './view/batch-lists'
import {bundlePair} from './view/bundle'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {stops} from '../content/circuit'
import {asHome} from '../content/home'
import {corners as filled,floorOf,shownIn} from '../content/small'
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
import {roundThings} from './ride/round-things'
import type {Rails} from './rail-motion'
import {renderer} from './render'
import {receiveLight} from './riding-light'
import {draws,headless} from './saddle-view'
import {currentRevision} from './sim'
import {spot} from './spot'
import {surfaceView} from './surface-view'
import {venueInParts} from './venue'
import {cameraman,type Optics} from './view/cameras'
import {CardClock} from './view/card'
import type {Fallen} from './view/fallen'
import {ghost} from './view/ghost'
import {sideBySide,type Half} from './view/side-by-side'
import {presetFor,type Preset} from './view/presets'
import {meet,probe} from './view/auto'
import {loadModels} from './view/load'
import {nearSettled} from './near-trees'
import {allThere} from './view/awaited'
import {alike,bench,detailed,type Parts} from './view/parts'
import {early,farewell,hold,letGo,linked,naming,picturesOf,settled,share,unpack,warm} from './view/warm'
import {clean,letGoPlace,measure,watch} from './view/let-go'
import {arriving,evictVenue,picturesFor,pictureSize,prepareVenue} from './view/textures'
import {squeezeFor} from './view/squeeze'
import {fitting,lookOf} from './wardrobe'
import {waterMirror} from './water-mirror'
import {tidy} from './app/tidy'
export {cameras} from './view/cameras'
export async function gameView(canvas:HTMLCanvasElement,menu=false,rider=0){
 const {r,gpu,software,backend,caps,culler}=await renderer(canvas);meet(gpu,software?undefined:()=>probe())
 watchOrder(r)
 picturesFor(r)
 squeezeFor(r)
 // How long the card works on a picture, where the browser says so.
 const card=new CardClock(r.getContext() as WebGL2RenderingContext)
 const smooth=software;watch(r)
 // The camera that takes the picture. One is kept per quality tier.
 let picture:ReturnType<typeof broadcast>|undefined
 tagSubject()
 const surface=surfaceView()
 const backdrop=document.createElement('div');canvas.before(backdrop);backdrop.id='behind';backdrop.hidden=true
 let saved=false,masked=0
 const loader=new GLTFLoader()
 const model=await loadModels(loader,menu&&!software,rider)
 let lightModel:T.Group|undefined
 const optional=loader.loadAsync('./horse/body-lite.glb').then(asset=>{lightModel=asset.scene}).catch(()=>{})
 if(software)await optional
 const camera=new T.PerspectiveCamera(46,innerWidth/innerHeight,.04,1800)
 type Land=ReturnType<typeof venueInParts> extends Parts<infer Q>?Q:never
 let sc:T.Scene,land:Land,actor:ReturnType<typeof pair>,course:Course,horse=-1,low=false,fitted=-1
 let reflection:ReturnType<typeof waterMirror>
 const rival=ghost()
 // `who` is somebody who rides at your home, and `taken` the coat of your own horse.
 // `close`: one looks him in the face, so he has every triangle and every hair.
 const prepareGhost=(who?:Parameters<typeof rival.prepare>[3],taken?:string[],close=false)=>{works.finish();return rival.prepare(sc,close?model:lightModel||model,course,who,taken,land.indirect,close)}
 // Who will ride beside you in the ring that is being built. They wait in it, hidden, and their shaders are
 // made with the others, so that nobody waits for them at the start.
 let second:{who?:Parameters<typeof rival.prepare>[3],taken?:string[]}|undefined
 const showGhost=(s?:Float32Array,player?:Float32Array,turn?:number,ridden?:Parameters<typeof rival.show>[7])=>rival.show(sc,lightModel||model,course,s,player,turn,camera.position,ridden)
 // Of a guest who came for one picture nothing stays in the ring.
 const dropGhost=()=>rival.gone(true)
 // The same for the next ride in this ring, while the page of the last one stands. The next picture gives
 // them the light of the place. After it their shaders are named, and then their pictures go to the card, one with each.
 let nameless:T.Object3D|undefined,coats:T.Texture[]=[]
 const nextGhost=(who:NonNullable<Parameters<typeof rival.prepare>[3]>,taken?:string[])=>{if(!works.open&&sc)nameless=rival.ahead(sc,lightModel||model,course,who,taken,land.indirect)}
 let banks:ReturnType<typeof crosslight>|undefined
 let canopy:ReturnType<typeof cover>|undefined
 let restoreIndirect:(()=>void)|undefined
 let restoreSun:(()=>void)|undefined
 let trackHorn:((tick:number)=>void)|undefined
 let streams:(()=>void)[]=[]
 let mark:ReturnType<typeof spot>|undefined
 let sight:ReturnType<typeof onlySeen>|undefined
 let renderCache:RenderListCache|undefined
 let sceneCuller:SceneCuller|undefined
 let scale=1,trickle:(()=>void)|undefined
 // The shapes of a place leave their numbers to the card some seconds after it stands (view/let-go.ts).
 let light_:ReturnType<typeof letGoPlace>|undefined,stood=0,goodbye:ReturnType<typeof farewell>|undefined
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
 let last:ReturnType<typeof hold>|undefined,older:typeof last
 let cinematic=false,compactVenue=false,fresh=false,evicted=false,named=false,cleared=true,unpacked=false,shaded=0,tier:Preset=presetFor(false)
 // What is still to be built, and what is still to be made ready after the first picture. Whoever
 // asks for anything of the place gets it whole. Only the page before a ride goes in steps.
 const works=bench(),ahead=bench(),ready=bench()
 // A place that is only half built is of no use to whoever wants another one now: it is left.
 let half:Parameters<typeof plan>|undefined
 const prepareInParts=(...of:Parameters<typeof plan>)=>{if(half&&!alike(half,of))works.drop();works.follow(()=>plan(...of))}
 // Whether this course is in its ring already.
 const stands=(c:Course,h:number)=>!works.open&&!!sc&&h===horse&&alike(course,shownIn(asHome(c)))
 // The engine has room for the lamps of four places. Whoever leaves one gives its room back, or the fifth lit ring of an evening stops the game.
 const unlight=()=>(sc?.userData.lampRig as LampRig|undefined)?.dispose()
 // What stands of it goes. Nothing of it has been drawn, and nothing outside knows of it.
 function scrap(){
  half=undefined
  sight?.dispose();sight=undefined
  sceneCuller?.dispose();sceneCuller=undefined
  detachRenderListCache(sc);renderCache=undefined;if(sc)invalidateZPrepass(sc)
  sc?.traverse(o=>{if(o instanceof T.Mesh||o instanceof T.Line){o.geometry.dispose();for(const m of [o.material].flat())m.dispose()}if(o instanceof T.InstancedMesh)o.dispose();if(o instanceof T.DirectionalLight)o.shadow.dispose()})
  unlight()
  sc=undefined as unknown as T.Scene;course=undefined as unknown as Course;horse=-1
 }
 const prepare=(...of:Parameters<typeof plan>)=>{prepareInParts(...of);works.finish()}
 function* plan(c:Course,h=0,perf=false,rich=false,reduceScenery=false,preset=presetFor(perf)):Parts<void>{
  const asked:typeof half=[c,h,perf,rich,reduceScenery,preset]
  rich=rich&&!perf;c=shownIn(asHome(c))
  const light=perf||!!(reduceScenery&&software&&smooth)
  // Whoever looked from the saddle last gives the rider his head and jacket back.
  if(masked)headless(actor.rider,false)
  crew.reset();saved=false;masked=0
  rival.hide()
  if(half)scrap()
  if(alike(course,c)&&h===horse&&fitted===fitting()&&low===perf&&rich===cinematic&&light===compactVenue&&preset===tier&&!land.stale()){land.clear();return}
  // The next course in the same ring: only the fences change.
  if(sc&&course&&h===horse&&fitted===fitting()&&low===perf&&rich===cinematic&&light===compactVenue&&preset===tier&&!canopy&&!banks&&withDetail(light,()=>land.change(c))){course=c;land.clear();renderCache?.invalidate();invalidateZPrepass(sc);return}
  half=asked
  limitSlant(r,preset.slant)
  if(cinematic!==rich||light!==compactVenue||preset.passes!==tier.passes){picture?.dispose();picture=undefined}
  picture??=broadcast(r,rich,light,!(software&&light),preset.passes)
  if(sc){
   sight?.dispose();sight=undefined
   sceneCuller?.dispose();sceneCuller=undefined
   detachRenderListCache(sc);renderCache=undefined;invalidateZPrepass(sc)
   older?.release();older=last;last=hold(r);goodbye=farewell(r,sc)
   sc.userData.airlight?.field.dispose()
   unlight()
   land.relay?.dispose();land.dispose()
   reflection?.dispose();reflection=undefined;cleared=false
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
   mats.forEach(m=>{for(const one of [m].flat())letGo(r,one);if(m instanceof T.MeshStandardMaterial||m instanceof T.MeshBasicMaterial||m instanceof T.MeshLambertMaterial)m.map?.dispose();if(m instanceof T.MeshPhysicalMaterial)m.bumpMap?.dispose();if(m instanceof T.ShaderMaterial)last!.spare(m);else m.dispose()});geos.forEach(g=>g.dispose())
   // Whatever remembers one mesh of the place that goes, remembers that mesh and not all that stood around it.
   sc.clear()
  }
  rival.gone();coats=[];ahead.drop();ready.drop();two?.dispose();two=undefined
  yield
  yield* making(c,h,perf,rich,light,preset)
  half=undefined
 }
 function* making(c:Course,h:number,perf:boolean,rich:boolean,light:boolean,preset:Preset):Parts<void>{
  groundDetail(perf);pictureSize(preset.pictures)
  trickle=undefined;light_=undefined;stood=0;sc=new T.Scene();compactVenue=light;cinematic=rich;tier=preset;fresh=true;evicted=false;named=false;unpacked=false;shaded=0;low=perf;course=c;horse=h;fitted=fitting()
  // Keep the full horse and rider in close views even on software GL.
  land=yield* detailed(light,venueInParts(sc,c,light,cinematic))
  yield
  withDetail(perf,()=>{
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
   if(cinematic)reflection=waterMirror(sc,actor.root,actor.rider)
   if(cinematic&&land.relay)land.relay.bind(actor.horse,(model.getObjectByName('Thalia') as T.SkinnedMesh).geometry)
   const marks=land.turfLayer?.records??land.court?.grid.impressions
   const pickup=marks&&deposit(actor.film,!!land.court,c.circuit?.site??0,c.home)
   trackHorn=pickup&&marks?tick=>pickup(marks,tick):undefined
   if(!land.distant&&(c.mode===0||c.mode===3)&&!c.night)canopy=cover(sc,actor.root,c.circuit?.site??0,c.night)
   if(c.night&&(c.mode===0||c.mode===3)&&!sc.userData.lampRig){
    const room=stops[c.circuit?.site??0].scene
    if(room==='athens')banks=crosslight(sc,actor,light)
   }
   if(land.indirect)restoreIndirect=receiveLight(actor.root,land.indirect)
   if(smooth&&light&&!land.distant)restoreSun=daylight(sc)
   mark=c.mode===1?undefined:spot(sc,c.mode===2||!c.circuit?.sand&&!c.home?'grass':'sand')
   subject(actor.root)
   bundlePair(actor.root)
   exposeUnlit(sc)
   sight=onlySeen(sc,land.key,tier.leafShade)
   refine(sc);(sc.userData.lampRig as LampRig|undefined)?.shade(sc)
   renderCache=attachRenderListCache(sc,inOrder as OpaqueSortFn)
   sceneCuller=createSceneCuller(4096,256,128)
   // Asks for the built trees of the place. They came with the first of them that he rode past, and their shaders with them.
   // The same goes for everybody else who is on the way (view/awaited.ts).
   const mine=sc;grown=performance.now()+4000;land.beds.near(camera);prepareVenue(sc);void Promise.all([nearSettled(),allThere()]).then(()=>{if(sc===mine)grown=0})
  })
 }
 // Until when the shaders wait for them. A tree that is not there then is a picture until it is.
 let grown=0,late=false,followed=0
 // Names the shaders of the new place to the driver, once.
 function shaders(){works.finish();if(performance.now()<grown&&!software)return;if(fresh&&!named&&!software){named=true;early(r,sc,camera,actor.root)}}
 // Before the first picture: true as long as there is more of it.
 // What the place before still has on the card goes first, or for a while there would have to be room for both.
 function lay(){if(!cleared){cleared=true;tidy()}clean();if(!named){shaders();return named||performance.now()<grown&&!software}if(!unpacked){unpacked=true;ahead.begin(unpack(r,sc,camera,actor.root))}ahead.step();return ahead.open}
 function* readying():Parts<void>{
  if(second&&!rival.root){prepareGhost(second.who,second.taken);yield}
  yield* measure(sc);trickle=yield* warm(r,sc,camera)
  yield;picture!.warm()
  yield;reflection?.warm(r);land.relay?.warm(r,actor!.root,actor!.rider)
  while(optics.patient&&!linked(r))yield
  settled(r)
  renderCache?.invalidateOrder()
 }
 // Keep the shadow window on the same tick as the moving geometry,
 // including replays rendered through a custom inspection camera.
 function syncInstances(tick?:number){
  canopy?.update();banks?.update()
  if(tick!==undefined)trackHorn?.(tick)
  for(const write of streams)write()
 }
 // Reusable scratch buffers to keep the hot draw() path zero-allocation.
 const defaultLook={head:0,eye:0},lensLocal=new T.Vector3()
 const distantOne:T.Object3D[]=[],distantTwo:T.Object3D[]=[]
 const crewAsk={s:undefined as unknown as Float32Array,dt:0,time:0,cam:0,comfort:false,dist:6.1,fov:47,bottomInset:0,touchdown:Infinity,hindLens:false,turn:0,look:defaultLook,rails:undefined as Rails|undefined}
 const shotBuf:Shot={focus:0,aperture:0,travel:undefined,spin:undefined,overlay:undefined,exposure:undefined,pair:undefined,second:undefined,cut:false,dt:0,part:1}
 const viewBuf:Shot={focus:0,aperture:0,travel:undefined,spin:undefined,overlay:undefined,exposure:undefined,pair:undefined,second:undefined,cut:false,dt:0,part:1}
 function draw(s:Float32Array,dt:number,time:number,cam:number,comfort=false,dist=6.1,fov=47,salute=0,bottomInset=0,touchdown=Infinity,hindLens=false,earlierSeat=false,prepared=1,turn=s[32],look=defaultLook,revision=currentRevision,travel=0,shoes?:number[],rails?:Rails){
  works.finish();settle()
  if(course.land)s=carried(course,s)
  actor.root.userData.eyes=cam===2&&(comfort?2:1)
  wave1Begin()
  let frameRes:ReturnType<typeof crew.frame>
  try{
   actor.pose(s,time,salute,touchdown,earlierSeat,prepared,turn,look,revision,shoes);
   // The ride has stopped at the fence, the horse has not, and what he throws up flies on.
   const lies=actor.way.falling,late=lies?Math.max(0,time*120-s[0]):0
   if(lies){const throws=actor.root.parent?.getObjectByName('Thrown footing')?.userData.thud as ((q:Thud)=>void)|undefined;if(throws)for(const q of flops(lies))throws(q)}
   land.update(s,cam,touchdown,shoes,rails,late)
   syncInstances(s[0])
   crewAsk.s=s;crewAsk.dt=dt;crewAsk.time=time;crewAsk.cam=cam;crewAsk.comfort=comfort;crewAsk.dist=dist;crewAsk.fov=fov;crewAsk.bottomInset=bottomInset;crewAsk.touchdown=touchdown;crewAsk.hindLens=hindLens;crewAsk.turn=turn;crewAsk.look=look;crewAsk.rails=rails
   frameRes=crew.frame(course,actor,crewAsk)
  }finally{wave1Sync()}
  const {pos,target,home,narrow,cut,h,x,z,lens,rest,near:close,armless,fov:angle_}=frameRes
  fov=angle_
  const aspect=camera.aspect
  // On a tall viewport retain enough foreground to show the ground down to the controls.
  // From the saddle the rider's own head and trunk are left out (web/saddle-view.ts),
  // so the hands, the reins and his shadow stay.
  // Who has fallen off is seen from outside, with a head, once the lens is clear of it.
  const saddle=cam===2&&!((actor.way as {fallen?:Fallen}).fallen?.since!>.45)
  const mask=saddle?armless?2:1:0
  if(masked!==mask)headless(actor.rider,(masked=mask)>0,mask>1)
  // His neck opens towards him, for this picture alone.
  if(saddle)draws(actor.horse.skeleton,actor.head)
  // The further he films from the horse, the further off may the picture begin. That leaves more steps of depth for the stands
  // behind, so that a board at the far end of a show ground doesn't sink into its wall in places.
  camera.near=cam===6?Math.min(2.76,.38+2.17*aspect):cam===2?close:Math.min(.22,Math.max(.04,.05*pos.distanceTo(target)))
  camera.fov=fov;camera.position.copy(pos);camera.lookAt(target);if(!home&&lens.roll)camera.rotateZ(lens.roll)
  if(optics.side&&!narrow)camera.setViewOffset(innerWidth,innerHeight,-innerWidth*optics.side,0,innerWidth,innerHeight)
  camera.updateProjectionMatrix()
  camera.updateMatrixWorld()
  camera.matrixWorldInverse.copy(camera.matrixWorld).invert()
  // Where his eyes are beside the neck: the reins lie so that he sees them.
  actor.root.userData.lens=cam===2?actor.root.worldToLocal(lensLocal.copy(camera.position)):undefined
  // What grows stands round the lens that is looking, also when somebody else has lent one.
  {const looks=guest?.eye??camera;if(guest){looks.updateMatrixWorld();looks.matrixWorldInverse.copy(looks.matrixWorld).invert()}land.blades?.update(s,looks.position);land.beds.select(looks,lines()*tier.plants)}
  land.selectSockets(guest?.eye??camera,lines())
  sight?.arrange(guest?.eye??camera)
  trickle?.()
  if(!fresh&&!ready.open){const now=performance.now();stood||=now;if(goodbye){goodbye(sc);goodbye=undefined}if(now-stood>8000){(light_??=letGoPlace(sc)).next();clean(now)}}
  if(!home)shaders()
  if(!home||!saved)land.relay?.update(r,actor.root,actor.rider,s[0],h,camera,travel)
  if(!home)reflection?.update(r,guest?.eye??camera)
  if(land.distant){
   let casters:T.Object3D[]
   if(rival.root){distantTwo[0]=actor.root;distantTwo[1]=rival.root;casters=distantTwo}
   else{distantOne[0]=actor.root;casters=distantOne}
   // A tree whose pictures are still being read throws no shadow. Once they are all there the map is drawn anew.
   // Across the country, where it is drawn a few things at a time, it follows them as they come.
   {const now=performance.now();if(arriving()){late=true;if(now-followed>1500){followed=now;land.distant.arrived(true)}}else if(late){late=false;land.distant.arrived()}}
   land.distant.render(r,casters,x,z)
  }
  // The first shadow of a place takes everything that throws one to the card. Then its light is
  // measured, and the pair names its shaders. Whoever is patient gets each with a call of its own.
  const wait=optics.patient&&fresh&&shaded<2?++shaded:0
  if(wait===1){sc.userData.nameLight?.(r);return}
  // Software GL cannot develop the stadium on every frame of the menu.
  // It shows the same portrait, photographed beforehand at full quality.
  const still=home&&software
  backdrop.hidden=!still
  const sw=sweep(camera,home?-1:cam,s,!!course.night,cut,comfort?0:optics.blur*(1-rest))
  shotBuf.focus=pos.distanceTo(target);shotBuf.aperture=comfort?0:pupil(cam)*optics.depth
  shotBuf.travel=sw?.travel;shotBuf.spin=sw?.spin;shotBuf.overlay=undefined;shotBuf.exposure=undefined
  shotBuf.pair=actor.root;shotBuf.second=rival.root;shotBuf.cut=cut;shotBuf.dt=optics.still||guest?0:dt;shotBuf.part=Math.max(.5,(home?1:relief.part)/wide)
  if(still){
   if(!saved){
    r.setClearAlpha(0);r.setRenderTarget(null);r.clear()
    backdrop.classList.toggle('tall',narrow)
    saved=true
   }
  }else{
   const eye=guest?.eye??camera,view=guest?Object.assign(viewBuf,shotBuf,guest.shot):shotBuf
   eye.updateMatrixWorld()
   eye.matrixWorldInverse.copy(eye.matrixWorld).invert()
   sc.updateMatrixWorld()
   const prevAuto=sc.matrixWorldAutoUpdate
   sc.matrixWorldAutoUpdate=false
   let began=false
   try{
    if(!wait){
     wave2Begin()
     try{
      if(sceneCuller?.active&&renderCache){
       if(!sight){land.key.updateMatrixWorld();land.key.target.updateMatrixWorld();land.key.shadow.updateMatrices(land.key)}
       land.key.shadow.camera.matrixWorldInverse.copy(land.key.shadow.camera.matrixWorld).invert()
       sceneCuller.cullForCache(renderCache,eye,land.key.shadow.camera,true)
      }
      preparePieces(eye,lines(),sceneCuller?.handle??0)
     }finally{wave2Sync()}
    }
    surface.begin(sc,eye,compactVenue,false);began=true
    // Millimetres covered by one pixel at the horse. From far away the
    // short lists of triangles give the same picture.
    const fine=2000*view.focus/(lines()*eye.projectionMatrix.elements[5])
    economy(low||cam!==2&&fine>tier.brief)
    if(wait){(sc.onBeforeRender as (...of:unknown[])=>void)(r,sc,camera,null)}
    else picture!(sc,eye,view)
   }finally{sc.matrixWorldAutoUpdate=prevAuto;endPiecesPass();renderCache?.clearVisibilityMasks();economy(false);if(began)surface.end()}
   // The loading screen is still up. On the processor alone every shader costs
   // a fifth of a second and nobody waits for those that may never come.
   if(wait)return
   if(nameless){if(nameless.parent===sc){naming(r,sc,camera,nameless);coats=[...picturesOf(nameless)]}nameless=undefined}
   else if(coats.length)r.initTexture(coats.pop()!)
   if(fresh&&!home){fresh=false;if(!software)ready.begin(readying())}
   if(ready.open){if(optics.patient)ready.step();else ready.finish()}
   if(!evicted&&(home||!fresh&&!ready.open)){evicted=true;evictVenue(sc);if(goodbye){goodbye(sc);goodbye=undefined}}
  }
 }
 // Two who ride at once. The second pair is made like the first, and lives as long as the place.
 let two:(ReturnType<typeof sideBySide>&{horse:number})|undefined
 function together(h:number){
  works.finish();if(two?.horse===h){two.reset();return}
  alone()
  const mate=withDetail(low,()=>pair(low&&lightModel?lightModel:model,h,course.mode,low,course,false,lookOf(h))),{root}=mate
  separate(root);thrifty(root);soakPair(root);const undo=land.indirect&&receiveLight(root,land.indirect);sc.add(root)
  const own=sideBySide({r,scene:sc,land,first:actor,tier,rich:cinematic,light:compactVenue,software,low,optics,surface,canvas,sight,sync:syncInstances,wide:()=>wide},mate,()=>6.1,()=>47)
  bundlePair(root)
  two={...own,horse:h,dispose(){own.dispose();undo?.();sc.remove(root);root.traverse(o=>{if(o instanceof T.SkinnedMesh)o.skeleton.dispose()})}}
 }
 function alone(){two?.dispose();two=undefined}
 function drawTwo(rides:readonly [Half,Half],dt:number){
  works.finish();if(masked){headless(actor.rider,false);masked=0}
  mark?.(course,rides[0].s,undefined,dt);backdrop.hidden=true
  shaders();two!.draw(rides,dt)
  if(fresh){fresh=false;if(!software)ready.begin(readying())}
  if(ready.open)ready.finish()
 }
 // The next course is built anew, also when it is the one that stands.
 function forget(){horse=-1}
 // Another camera may take over the picture, or photograph a single pose
 // from anywhere through the same optics.
 let guest:{eye:T.PerspectiveCamera,shot:Partial<Shot>}|undefined
 function lend(eye?:T.PerspectiveCamera,shot:Partial<Shot>={}){if(eye){eye.updateMatrixWorld();eye.matrixWorldInverse.copy(eye.matrixWorld).invert()}guest=eye&&{eye,shot}}
 function photograph(eye:T.PerspectiveCamera,shot:Shot){
  eye.updateMatrixWorld();eye.matrixWorldInverse.copy(eye.matrixWorld).invert()
  works.finish();reflection?.update(r,eye)
  picture!(sc,eye,shot)
 }
 return {forget,optics,stands,iris:()=>picture?.iris()??[1,1],jolt:crew.jolt,takeOff:(...of:Parameters<NonNullable<typeof mark>>)=>mark?.(...of),get camera(){return camera},photograph,lend,models:()=>({full:model as T.Object3D,light:lightModel as T.Object3D|undefined}),backend,gpu,software,r,caps,culler,get reflection(){works.finish();return reflection},listener:()=>({u:camera.position.x,v:-camera.position.z,rightX:camera.matrixWorld.elements[0],rightV:-camera.matrixWorld.elements[2]}),prepare,prepareInParts,
  // The building in parts, see view/parts.ts: whether some is left, the next part, the shaders
  // named to the driver, whether it has them all, the way of the place to the card, and whether all is ready for the ride.
  steps:{get open(){return works.open},next:()=>{const from=performance.now();do works.step();while(works.open&&performance.now()-from<12)},shaders,linked:()=>linked(r),share:()=>share(r),lay,get done(){return !works.open&&!fresh&&!ready.open}},
  prepareGhost,nextGhost,showGhost,dropGhost,expectGhost(v:typeof second){second=v},card,draw:(...of:Parameters<typeof draw>)=>card.of(()=>draw(...of)),together,alone,drawTwo:(...of:Parameters<typeof drawTwo>)=>card.of(()=>drawTwo(...of)),get two(){return two},syncInstances,resize,get scale(){return scale},get scene(){works.finish();return sc},
  // What stands in the ring, as the riding takes it: hedges, tables, tubs of flowers. In the country all that stands there.
  get things():Things{works.finish();return sc?.userData.landThings??roundThings([...((sc?.userData.ringThings?.things??[]) as {x:number,z:number,r:number}[]).filter(t=>t.r>.05).map(t=>[t.x,-t.z,t.r] as Things[number]),...filled(floorOf(course))]).map(t=>t.map(n=>Math.round(n*100)/100) as Things[number])},
  get actor(){works.finish();return actor},get land(){works.finish();return land},rotate:crew.rotate,reset:crew.reset}
}
