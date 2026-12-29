// The part of yard-home.mjs that runs in the page.
import {loadEngine} from '../../web/engine/engine'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {renderer} from '../../web/render'
import {tagSubject} from '../../web/broadcast'
import {withLite} from '../../web/lite'
import {Run} from '../../web/run'
import {schooling} from '../../content/courses'
import {loadHide} from '../../web/hide'
import {loadTack} from '../../web/tack'
import {loadHair} from '../../web/hair'
import {loadCloth} from '../../web/cloth'
import {builds} from '../../web/horse/build'
import {lookOf} from '../../web/wardrobe'
import {stage,type Stage} from '../../web/yard/barn/stage'
import {loadOwnHands} from '../../web/people/hand-own'
import {loadThings} from '../../web/yard/barn/things'
import {light} from '../../web/yard/homecoming/yard'
import {onBack} from '../../web/yard/homecoming/rolling'
import {habitArg} from './yard-habit-arg'
import {coming,type Coming} from '../../web/yard/homecoming/coming'
export async function open(W:number,H:number,low:boolean){
 Object.assign(window,{onBack});const canvas=document.querySelector('canvas')!,{r}=await renderer(canvas);r.setSize(W,H,false);tagSubject()
 const loader=new GLTFLoader(),[body,lite]=await Promise.all([loader.loadAsync('./horse/body.glb').then(withLite),loader.loadAsync('./horse/body-lite.glb'),loadHide(),loadTack(),loadHair(),loadCloth(),loadThings(),loadOwnHands(),loadEngine()])
 const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer()),still=new Run(wasm,schooling,0,1).s,models={full:body.scene,light:lite.scene}
 const set:Stage=await stage(r,models,still,{low,rich:!low,software:false});let scene:Coming|undefined,key='';const said:unknown[]=[]
 // show= draws one thing alone on his skin, to find out what darkens a place: dye (its colour, three times), horn, light (what falls on it, with its colour taken out), up (which way it looks), all (as it is).
 // hold=1 the hand, for=seconds go by, m= which of the six, coat=, eval= anything with (s,set,T,light). from=, to= another lens, fov=, bright=.
 return async(f:Record<string,string>,strip:number,span:number,frames:number)=>{
  const n=(k:string,d:number)=>Number(f[k]??d),t0=performance.now(),k=[f.coat,f.m,f.won,f.new,f.habit].join()
  if(k!==key){
   key=k;scene?.dispose();said.length=0;const m=n('m',3),look=lookOf(m),others=[(m+1)%6,(m+4)%6].map((i,j)=>({look:{...lookOf(i).horse,mane:'long',bonnet:'none'} as never,body:builds[i%builds.length],mood:{manner:{door:'comes'},seed:i*7+3,lively:.4+.2*j}}))
   scene=await coming(set,{look:{...look.horse,mane:'long',bonnet:'none',marks:'none',...(f.coat?{coat:f.coat}:{})} as never,who:{seed:n('seed',3),lively:n('lively',.5)},body:builds[m%builds.length],others:others as never,won:f.won?{at:0,place:Number(f.won),satin:'red',town:'Paris',year:2026,level:5} as never:undefined,few:low,habit:habitArg(f.habit),say:(k,l)=>{if(k!=='step'&&k!=='ramp')said.push([+scene!.state.t.toFixed(1),k,+l.toFixed(2)])}});await set.ready().catch(()=>{})
  }
  if(f.show){
   const l=scene!.horse.material as T.MeshStandardMaterial&{told?:{value:number}}
   if(!l.told){const told=l.told={value:0},own=l.onBeforeCompile,name=l.customProgramCacheKey;l.onBeforeCompile=(q,r_)=>{own.call(l,q,r_);q.uniforms.toldNow=told;q.fragmentShader='uniform float toldNow;\n'+q.fragmentShader.replace(/}\s*$/,'if(toldNow>.5)gl_FragColor=vec4(toldNow<1.5?hideDye*3.:toldNow<2.5?vec3(hideHorn):toldNow<3.5?totalDiffuse/max(hideDye,vec3(.004))*.4:normalize((vec4(normal,0.)*viewMatrix).xyz).yyy*.5+.5,1.);}')};l.customProgramCacheKey=()=>name.call(l)+'-told';l.needsUpdate=true}
   l.told.value=['all','dye','horn','light','up'].indexOf(f.show)
  }
  const s=scene!,hand={x:0,y:0,on:true,down:f.hold==='1'},shots:string[]=[]
  if(f.pre)(0,eval)('(s,set,T,light)=>{'+f.pre.replace(/~/g,'=').replace(/;;/g,':')+'}')(s,set,T,light)
  for(let i=0;i<strip;i++){
   for(let left=(i?span/(strip-1):n('for',0));left>1e-4;left-=1/30)s.step(Math.min(left,1/30),hand,W,H)
   if(f.until&&!i)for(let j=0;j<3000&&!(0,eval)('(s)=>'+f.until.replace(/~/g,'=').replace(/;;/g,':'))(s);j++)s.step(1/30,hand,W,H)
   s.step(1e-4,hand,W,H)
   if(f.eval)console.log(String((0,eval)('(s,set,T,light)=>{'+f.eval.replace(/~/g,'=').replace(/;;/g,':')+'}')(s,set,T,light)))
   const l=s.lens,was=[l.from.clone(),l.to.clone(),l.fov,l.bright] as const
   if(f.from){l.from.set(...f.from.split(',').map(Number) as [number,number,number]);l.to.set(...f.to.split(',').map(Number) as [number,number,number])}
   // boxfrom=, boxto= the same in metres of the box.
   if(f.boxfrom){l.from.copy(s.box.at(...f.boxfrom.split(',').map(Number) as [number,number,number]));l.to.copy(s.box.at(...f.boxto.split(',').map(Number) as [number,number,number]))}
   l.fov=n('fov',l.fov);l.bright=n('bright',1)*l.bright!
   for(let k=0;k<frames;k++)s.draw(W,H)
   ;[l.from,l.to].forEach((v,i)=>v.copy(was[i] as T.Vector3));l.fov=was[2];l.bright=was[3];shots.push(canvas.toDataURL('image/png').split(',')[1])
  }
  return {shots,ms:Math.round(performance.now()-t0),calls:r.info.render.calls,tris:r.info.render.triangles,state:JSON.stringify({t:s.state.t,place:s.state.place,doing:s.state.doing,phase:+s.state.phase.toFixed(2),far:+s.state.far.toFixed(2)}),said:JSON.stringify(said)}
 }
}
