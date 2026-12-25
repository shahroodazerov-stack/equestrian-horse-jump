// The part of yard-field.mjs that runs in the page.
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {renderer} from '../../web/render'
import {tagSubject} from '../../web/broadcast'
import {withLite} from '../../web/lite'
import {horseOf} from '../../content/wardrobe'
import {loadHide} from '../../web/hide'
import {loadTack} from '../../web/tack'
import {loadHair} from '../../web/hair'
import {loadOwnHands} from '../../web/people/hand-own'
import {loadThings} from '../../web/yard/barn/things'
import {buildAt} from '../../web/yard/barn/newborn'
import {out,type Grazer} from '../../web/yard/barn/out'
import {builds} from '../../web/horse/build'
import {limber,supple} from '../../web/horse/rig-bend'
import type {Sheep} from '../../web/yard/barn/herd'
// What each part of the coat is made of in the shader, and with what it is nought.
const parts_:Record<string,[string,string]>={
 cloud:['cloudC=cloud3(R*vec3(110.,60.,110.))-.5','cloudC=0.'],fine:['hideFine=strand*','hideFine=0.*strand*'],tuft:['float tuft_=','float tuft_=0.*'],
 dye:['hideDye=dye;diffuseColor.rgb=dye;','dye=vec3(.10,.05,.03);hideDye=dye;diffuseColor.rgb=dye;'],spec:['outgoingLight = totalDiffuse + totalSpecular','outgoingLight = totalDiffuse'],diff:['outgoingLight = totalDiffuse + totalSpecular','outgoingLight = totalSpecular'],
 hanks:['foldUp+=.0016*hanks_','foldUp+=0.*hanks_'],glint:['hairN.y+=.30*hideGlint','hairN.y+=0.*hideGlint'],height:['dFdx(foldUp)*a_+dFdy(foldUp)*b_','vec3(0.)'],
 flat:['#include <lights_physical_fragment>','normal=normalize(vNormal);\n#include <lights_physical_fragment>'],strand:['strandNow_=','strandNow_=0.*'],shade:['getShadowMask()','1.']
}
export async function open(W:number,H:number,low:boolean){
 const canvas=document.querySelector('canvas')!,{r}=await renderer(canvas);r.setSize(W,H,false);tagSubject();r.info.autoReset=false
 const loader=new GLTFLoader(),[body,light]=await Promise.all([loader.loadAsync('./horse/body.glb').then(withLite),loader.loadAsync('./horse/body-lite.glb'),loadHide(),loadTack(),loadHair(),loadThings(),loadOwnHands()])
 // The first page of the game has a pair on it, and that gives the skin of every horse its joints. Without this the newborn stood well here and on skis in the game.
 for(const m of [body.scene,light.scene])m.traverse(o=>{if(o instanceof T.SkinnedMesh){limber(o.skeleton);supple(o)}})
 let now:Awaited<ReturnType<NonNullable<typeof out>>>|undefined
 // side=left,up,ahead and eye=x,y,z put the camera beside the horse, aim=x,y,z where it looks.
 // do=rest lies down for nap= seconds, flat=from,to on its side.
 // frame=0 to 5 is the shape that the foal was born to have, foal= its colour.
 // f: hour, week, wet, seed, herd=mare+foal+young+old+two, coat=, free=1, do=circle, at=id, t=seconds, call=after.
 return async(f:Record<string,string>,strip:number,span:number,frames:number)=>{
  now?.dispose();const coat=(c:string,m=0,face='none')=>({...horseOf(undefined,m),coat:c,face,mane:'long'}) as Grazer['look'],trust=Number(f.trust??.8)
  const all:Record<string,Grazer[]>={one:[{id:1,look:coat(f.coat??'bay',0,'star'),who:{seed:3,lively:Number(f.lively??.6)},trust}],
   mare:[{id:1,look:coat(f.coat??'chestnut',1,'blaze'),who:{seed:3,lively:.3},trust}],foal:[{id:2,look:coat(f.foal??'bay'),who:{seed:7,lively:.8},trust,dam:1,build:buildAt(Number(f.weeks??7)),...(f.frame?{body:builds[Number(f.frame)]}:{})}],
   young:[{id:3,look:coat('dapple'),who:{seed:5,lively:.9},trust,build:buildAt(58)}],old:[{id:4,look:coat('darkbay',3,'star'),who:{seed:9,lively:.1},trust,old:true}],two:[{id:5,look:coat('palomino',4),who:{seed:12,lively:.4},trust}]}
  const herd=(f.herd??'one').split('+').filter(k=>k!=='none').flatMap(k=>all[k]),t0=performance.now()
  const said:string[]=[],heard:Record<string,number>={};now=await out!(r,{full:body.scene,light:light.scene},new Float32Array(96),{low,rich:!low,software:false},{herd,hour:{at:Number(f.hour??18),wet:Number(f.wet??0)},week:Number(f.week??22),seed:Number(f.seed??5),still:f.still==='1',...(f.free?{free:Number(f.free)}:{}),say:(k,id)=>said.push(clock.toFixed(1)+' '+k+id),hears:k=>{heard[k]=(heard[k]??0)+1}})
  let clock=0;const built=performance.now()-t0,p=(now as unknown as {probe:{herd:Sheep[],place:{world:T.Scene},lens:{from:T.Vector3,to:T.Vector3,fov:number,focus:number},camera:T.PerspectiveCamera}}).probe
  // off= switches one thing of the coat off, to find out what a grain in the picture comes from: names of `parts_`, with a comma between them.
  if(f.off)for(const h of p.herd){const m=h.horse.material,own=m.onBeforeCompile,name=m.customProgramCacheKey;m.onBeforeCompile=(s,q)=>{own.call(m,s,q);for(const k of f.off.split(',')){const [a,b]=parts_[k];if(!s.fragmentShader.includes(a))console.log('error','nothing to switch off for '+k);s.fragmentShader=s.fragmentShader.replaceAll(a,b)}};m.customProgramCacheKey=()=>name.call(m)+f.off;m.needsUpdate=true}
  Object.assign(window,{fieldProbe:p});await now.ready();if(f.at)now.look(Number(f.at))
  // hide= takes away whatever has one of these names, to find out what a thing in the picture is.
  if(f.hide)for(const h of p.herd)h.horse.root.traverse(q=>{if(f.hide.split(',').includes(q.name.replace(/ /g,'_')))q.visible=false})
  if(f.do){const a=p.herd.find(h=>h.g.id===Number(f.who??f.at??1))!;a.go(f.do as never,f.long?Number(f.long):1e9);if(f.do==='circle'){a.s.centre.set(a.run.state.x,0,a.run.state.z-7);a.s.r=8;a.s.pace=5.3;a.s.round=0;if(f.speed)a.run.state.speed=Number(f.speed);if(f.nobuck)a.s.bucked=1}if(f.do==='orbit'){a.s.r=4.4;a.s.round=0}if(f.do==='rest')a.s.nap={long:Number(f.nap??20),...(f.flat?{flat:f.flat.split(',').map(Number) as [number,number]}:{})};if(f.do==='walk')a.s.goal.set(a.run.state.x+12,0,a.run.state.z-2)}
  let spent:Record<string,[number,number]>={};const shots:string[]=[],until=Number(f.t??3),info={calls:0,triangles:0};let called=false
  const to=(t:number)=>{while(clock<t-1e-4){const d=Math.min(1/30,t-clock);clock+=d;if(f.call&&!called&&clock>Number(f.call)){called=true;now!.call()}now!.tick(d,W,H,false)}}
  to(until)
  for(let i=0;i<strip;i++){
   to(until+(strip>1?span*i/(strip-1):0))
   for(let k=0;k<frames;k++){
    if(k)now.tick(1/240,W,H,false)
    const c=p.camera;if(f.eye||f.side){const h=p.herd.find(h=>h.g.id===Number(f.at??1))!,a=h.here,[q,y,l]=(f.side??f.eye).split(',').map(Number),t=h.run.state.heading,x=f.side?l*Math.cos(t)-q*Math.sin(t):q,z=f.side?-l*Math.sin(t)-q*Math.cos(t):l,[u,v,w]=(f.aim??'0,1.1,0').split(',').map(Number);c.position.set(a.x+x,a.y+y,a.z+z);c.fov=Number(f.fov??30);c.lookAt(a.x+u,a.y+v,a.z+w);p.lens.focus=Math.hypot(x-u,y-v,z-w)}
    // spent=1 says what each mesh really costs in the last picture, the shade beside it.
    const own=r.renderBufferDirect;spent={};if(f.spent)r.renderBufferDirect=function(...a){const n=r.info.render.triangles;own.apply(this,a);const key=(a[4].name||a[4].parent?.name||'? '+((a[3] as T.Material).name||(a[3] as T.Material).type)+(a[4].layers.mask!==1?' L'+a[4].layers.mask:'')+' '+(a[4].parent?.parent?.name??'')+(a[2] as T.BufferGeometry).index?.count+' '+(a[4].parent?.children.length??0))+((a[3] as T.Material).type.match(/Depth|Distance/)?' (shade)':'');const e=spent[key]??=[0,0];e[0]+=r.info.render.triangles-n;e[1]++}
    r.info.reset();now.draw(W,H);r.renderBufferDirect=own;info.calls=r.info.render.calls;info.triangles=r.info.render.triangles}
   shots.push(canvas.toDataURL('image/png').split(',')[1])
  }
  const parts:Record<string,number>={};if(f.cost)p.place.world.traverse(q=>{const m=q as T.Mesh;if(m.isMesh&&m.visible){const g=m.geometry as T.InstancedBufferGeometry,n=(g.index?.count??g.attributes.position.count)/3*((m as T.InstancedMesh).isInstancedMesh?(m as T.InstancedMesh).count:g.isInstancedBufferGeometry?Number.isFinite(g.instanceCount)?g.instanceCount:1:1);parts[m.name||'?']=(parts[m.name||'?']??0)+Math.round(n)}})
  return {shots,built:Math.round(built),said,heard,...info,programs:r.info.programs!.length,memory:r.info.memory,state:now.state,...(f.cost?{parts}:{}),...(f.spent?{spent:Object.entries(spent).sort((a,b)=>b[1][0]-a[1][0]).slice(0,60).map(([k,v])=>k+' '+v[0]+'/'+v[1]).join(', ')}:{})}
 }
}
