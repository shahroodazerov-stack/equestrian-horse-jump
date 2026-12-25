// The part of wet.mjs that runs in the page: the footing of a ring, the pair
// and a row of samples under a real sky of the game, dry or in the rain.
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {schooling} from '../../content/courses'
import {visit} from '../../content/circuit'
import {broadcast,subject,tagSubject} from '../../web/broadcast'
import {loadCloth} from '../../web/cloth'
import {lightVenue,type Photo} from '../../web/daylit'
import {courtSurface} from '../../web/footing'
import {groundDetail,loadGround} from '../../web/ground-scan'
import {loadHair} from '../../web/hair'
import {loadHide} from '../../web/hide'
import {dry,weather,weatherAt,type Conditions} from '../../web/light/conditions'
import {soak as soak_,soakFor,soakPair,soakWith,type Kind} from '../../web/light/soak'
import {withLite} from '../../web/lite'
import {pair} from '../../web/pair'
import {loadPlate,plate,plateHeight,plateWidth,rigFor,skyDome} from '../../web/photo-sky'
import {renderer} from '../../web/render'
import {loadRiders} from '../../web/rider'
import {ringSoil} from '../../web/ring-soil'
import {Run} from '../../web/run'
import {loadTack} from '../../web/tack'
import {illumination} from '../../web/venue'
import {loadWear} from '../../web/wear'

const states:Record<string,Conditions>={dry,bare:dry,damp:{...dry,wet:.38},soaked:{...dry,wet:.95},rain:{...dry,wet:.85,rain:.6,wind:[4,1]}}
export type Ask={ground:'sand'|'turf',sky:'low'|'grey',state:string,horse:number,eye?:number[],face?:number,wet?:number,roof?:boolean}
export async function open(W:number,H:number,low:boolean,frames:number){
 const canvas=document.querySelector('canvas')!,{r}=await renderer(canvas);r.setSize(W,H,false);tagSubject()
 const loader=new GLTFLoader(),[body,lite]=await Promise.all([loader.loadAsync('./horse/body.glb').then(withLite),loader.loadAsync('./horse/body-lite.glb'),loadGround(),loadHide(),loadTack(),loadHair(),loadRiders(),loadWear(),loadCloth(),loadPlate(29),loadPlate(3)])
 const grey=new Image();grey.src='./sky/3.webp';await grey.decode();if(grey.naturalWidth!==plateWidth||grey.naturalHeight!==plateHeight)throw Error('sky')
 const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer()),still=new Run(wasm,schooling,0,1).s.slice()
 still[1]=still[2]=0
 const picture=broadcast(r,!low,low,true),eye=new T.PerspectiveCamera(40,W/H,.05,1800)
 let key='',sc:T.Scene,sun=new T.Vector3(),shade:ReturnType<typeof lightVenue>['distant'],casts:T.Object3D[]=[]
 function build({ground,sky,state,horse,roof}:Ask){
  const w=states[state],site=ground==='sand'?12:3
  const c={...visit(schooling,site,Math.max(0,horse),ground==='sand',false,true),conditions:w}
  sc=new T.Scene();groundDetail(low)
  // A roof four metres up over the half of the ring beyond x = 0.
  const cover=roof?new T.DataTexture(new Uint8Array(64*64).map((_,i)=>i%64>31?102:0),64,64,T.RedFormat):undefined
  if(cover)cover.needsUpdate=true
  const wet=soakFor(c,low,cover&&{map:cover,area:[0,0,90,120],top:10})
  // bare shows what dry must look like: nothing was even asked to get wet.
  const soak=<M extends T.Material>(m:M,kind:Kind)=>state==='bare'?m:soak_(m,kind)
  sun=illumination(c).sun.clone()
  const real=plate(c,sun)!,e=Math.asin(sun.clone().normalize().y)/(Math.PI/2)
  // A closed sky: hardly any sun, three times the skylight.
  const photo:Photo=sky==='low'?{plate:real,rig:rigFor(c)}:{plate:{id:3,image:grey,azimuth:real.azimuth,bias:(e/(23.1/90)-1)/(1-e)},rig:{sun:.35,tint:[1,1,1],sky:2.6,exposure:1.75,haze:.0006,disc:false}}
  const lamp=lightVenue(sc,c,photo,low,!low);sc.fog=lamp.fog;shade=lamp.distant;casts=[]
  // The near shadow map follows the pair in the game. Here it stays in the middle.
  const near=lamp.sun;near.position.copy(sun).setLength(30);near.castShadow=true;near.shadow.mapSize.setScalar(low?1024:2048);Object.assign(near.shadow.camera,{left:-9,right:9,top:9,bottom:-9,near:1,far:60});near.shadow.normalBias=.012;near.shadow.bias=-.0004
  const dome=new T.Mesh(new T.SphereGeometry(1400,64,32),skyDome(photo.plate,sun,photo.rig));dome.renderOrder=100;sc.add(dome)
  sc.userData.punch=[.5,.03]
  const tex=new T.DataTexture(new Uint8Array([200,200,200,255]),1,1);tex.needsUpdate=true
  let floor:T.Mesh
  if(ground==='sand'){courtSurface(sc,tex,low,true);floor=sc.getObjectByName('Competition surface') as T.Mesh}
  else{
   const geo=new T.PlaneGeometry(90,120,90,120);geo.rotateX(-Math.PI/2);geo.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(geo.attributes.position.count*3).fill(.92),3))
   floor=new T.Mesh(geo,low?new T.MeshLambertMaterial({map:tex,vertexColors:true}):new T.MeshStandardMaterial({map:tex,vertexColors:true,roughness:.94}));floor.name='Competition surface';floor.receiveShadow=true;sc.add(floor)
  }
  whole(ringSoil(sc,c,low,sun))
  soak(floor.material as T.Material,ground)
  // Something for the horizon: a hedge, a white rail and open grass.
  const lawn=new T.Mesh(new T.PlaneGeometry(3000,3000).rotateX(-Math.PI/2),new T.MeshStandardMaterial({color:0x4d5b2c,roughness:1}));lawn.position.y=-.06;lawn.receiveShadow=true;sc.add(lawn)
  const hedge=new T.Mesh(new T.CylinderGeometry(96,96,6.5,90,1,true),new T.MeshStandardMaterial({color:0x2c3a1e,roughness:1,side:T.BackSide}));hedge.position.y=3.2;sc.add(hedge)
  // One slab or bar of each other kind, six metres off.
  const to=Math.atan2(sun.x,sun.z),add=(kind:Kind,g:T.BufferGeometry,m:T.MeshStandardMaterialParameters,x:number,y:number)=>{
   const o=new T.Mesh(g,soak(new T.MeshStandardMaterial(m),kind));o.position.set(6.2*Math.sin(to)+x*Math.cos(to),y,6.2*Math.cos(to)-x*Math.sin(to));o.rotation.y=to;o.castShadow=o.receiveShadow=true;sc.add(o);return o}
  if(horse<0){
   const bar=(x:number,y:number,color:number)=>{const o=add('painted',new T.CylinderGeometry(.05,.05,1.5,24).rotateZ(Math.PI/2),{color,roughness:.42},x,y);return o}
   for(const [i,colour] of [0xf2f0ea,0x1d4680,0xb52a26].entries())bar(-1.5,.4+i*.3,colour)
   add('painted',new T.BoxGeometry(.10,1.3,.10),{color:0xf2f0ea,roughness:.45},-2.35,.65);add('painted',new T.BoxGeometry(.10,1.3,.10),{color:0xf2f0ea,roughness:.45},-.65,.65)
   add('wood',new T.BoxGeometry(.7,.9,.12),{color:0x9a7a54,roughness:.85},-.1,.45)
   add('stone',new T.BoxGeometry(.7,.6,.4),{color:0xa39c8d,roughness:.9},.85,.3)
   add('cloth',new T.BoxGeometry(.6,.9,.05),{color:0x8c1f27,roughness:.95},1.7,.45)
   add('metal',new T.CylinderGeometry(.04,.04,1.3,24),{color:0xc0c0bd,roughness:.35,metalness:1},2.2,.65)
  }else{
   const actor=pair(low?lite.scene:body.scene,horse%3,0,low,c)
   if(state!=='bare')soakPair(actor.root)
   sc.add(actor.root);subject(actor.root);casts=[actor.root]
   still[3]=Math.PI-to+1.15 // three quarters on, with the light behind and to the side
   actor.pose(still,2.1,0,Infinity,false,1,0,{head:0,eye:0})
  }
  return wet
 }
 return (ask:Ask)=>{
  const t0=performance.now(),next=[ask.ground,ask.sky,ask.state,ask.horse,ask.roof].join()
  if(next!==key){key=next;build(ask)}
  const t1=performance.now(),now=weather(),w=states[ask.state]
  // Azimuth of the lens from the sun, height, distance from the middle, where it looks and how wide.
  const to=Math.atan2(sun.x,sun.z)+(ask.face??(ask.horse<0?14:62))*Math.PI/180,[up,back,aim,fov]=ask.eye??(ask.horse<0?[1.3,0,.95,38]:[1.45,6.2,1.18,30])
  eye.fov=fov;eye.updateProjectionMatrix();eye.position.set(-Math.sin(to)*back,up,-Math.cos(to)*back);eye.lookAt(Math.sin(to)*(ask.horse<0?8:0),ask.horse<0?up-8*Math.tan((1-aim)*2.4):aim,Math.cos(to)*(ask.horse<0?8:0));eye.updateMatrixWorld()
  let clock=30
  for(let f=0;f<frames;f++){
   clock+=1/60;weatherAt(w,0,now);if(ask.wet!==undefined)now.wet=ask.wet
   soakWith(now,clock)
   shade.render(r,casts,0,0)
   picture(sc,eye,{focus:ask.horse<0?6.5:back,aperture:ask.horse<0?0:.012,cut:f===0})
  }
  return {png:canvas.toDataURL('image/png').split(',')[1],build:Math.round(t1-t0),ms:Math.round(performance.now()-t1),programs:r.info.programs!.length,wet:r.info.programs!.filter(p=>p.cacheKey.includes('-soak')).length}
 }
}
