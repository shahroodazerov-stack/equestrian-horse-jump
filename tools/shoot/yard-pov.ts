// The part of yard-pov.mjs that runs in the page: the first-person places that
// have no tool of their own. dusk is the leg in the evening, flank the mare in
// foal, box the hand he comes to, pin the rosette on its way to the nail.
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
import {daylight} from '../../web/yard/barn/hour'
import {loadOwnHands} from '../../web/people/hand-own'
import {loadThings} from '../../web/yard/barn/things'
import {dusk} from '../../web/yard/pages/dusk'
import {flank} from '../../web/yard/pages/flank'
import {yard} from '../../web/yard/pages/play'
export async function open(W:number,H:number,low:boolean){
 const canvas=document.querySelector('canvas')!,{r}=await renderer(canvas);r.setSize(W,H,false);tagSubject()
 const loader=new GLTFLoader(),[body,light]=await Promise.all([loader.loadAsync('./horse/body.glb').then(withLite),loader.loadAsync('./horse/body-lite.glb'),loadHide(),loadTack(),loadHair(),loadCloth(),loadThings(),loadOwnHands()])
 const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer()),still=new Run(wasm,schooling,0,1).s,models={full:body.scene,light:light.scene},quality={low,rich:!low,software:false}
 let set:Stage|undefined
 const stages=async()=>set??=await stage(r,models,still,quality),clean=(o:object)=>({...o,mane:'long',bonnet:'none',marks:'none'}) as never
 // scene=dusk|flank|box|pin, m= which of the six, t= seconds before the first picture, x= y= hold= the hand,
 // leg= the leg of the evening, still=1 without the movements of a body.
 return async(f:Record<string,string>,strip:number,span:number,frames:number)=>{
  const n=(k:string,d:number)=>Number(f[k]??d),t0=performance.now(),shots:string[]=[],m=n('m',1),look=clean({...lookOf(m).horse,...(f.coat?{coat:f.coat}:{})}),who={seed:3,lively:n('lively',.4)},hand={x:n('x',0),y:n('y',0),on:f.hold==='1'||!!f.x,down:f.hold==='1'}
  let step:(dt:number)=>void,draw:(cut:boolean)=>void,over:()=>void,state=()=>({} as object)
  if(f.scene==='dusk'){
   const s=await stages(),d=dusk(s,light.scene,{horse:{look,who,body:builds[m]},find:(f.find??'well') as never,leg:n('leg',3),habit:'lip',near:2,few:low});await s.ready().catch(()=>{})
   for(let i=0;i<30*n('before',6.5);i++)d.step(1/30,{x:0,y:0,on:false,down:false},W,H)
   if(f.leg){const [x,y]=d.where(n('leg',3));hand.x=x;hand.y=y;hand.on=hand.down=true}
   step=dt=>d.step(dt,hand,W,H,f.still==='1');draw=cut=>d.draw(W,H,cut);over=()=>d.dispose();state=()=>({...d.state,hand:[hand.x,hand.y]})
  }else if(f.scene==='flank'){
   const s=await stages();s.shine(daylight({at:n('at',14),wet:.2},20));const d=flank(s,light.scene,{mare:{look,who,body:builds[m]},kick:{first:n('kick',6),next:4,hard:1}});await s.ready().catch(()=>{});step=dt=>d.step(dt,hand,W,H,f.still==='1');draw=cut=>d.draw(W,H,cut);over=()=>d.dispose();state=()=>d.state
  }else{
   set?.dispose();set=undefined
   const y=await yard(r,models,still,quality,()=>[W,H]);const mood={manner:{itch:'withers',tickle:'belly',door:'comes',lively:.4,greed:.5,pull:.4,ease:.6,startles:[]},seed:3,lively:.4}
   const won=f.scene==='pin'?[{at:{season:1,week:19},place:1,satin:'blue',town:'Paris',year:2027,level:3}]:[]
   y.show({look,mood:mood as never,slate:{name:'Juno',about:'',blood:'',rows:[],found:[],standing:'',trust:60},dirt:20,shine:60,weight:0,body:builds[m],hour:{at:n('at',13),wet:0},week:20,...(won.length?{won:won as never,fresh:1}:{})} as never,'left')
   let gone=0;step=dt=>{gone+=dt;y.step(dt,hand,false,undefined);if(f.scene==='pin'&&gone>n('pin',3)&&gone-dt<=n('pin',3))y.pin()}
   draw=()=>y.draw();over=()=>y.dispose();state=()=>({...y.meet?.state})
  }
  for(let q=n('t',2);q>1e-4;q-=1/30)step(Math.min(q,1/30))
  for(let i=0;i<strip;i++){
   if(i)for(let q=span/(strip-1);q>1e-4;q-=1/30)step(Math.min(q,1/30))
   for(let k=0;k<frames;k++)draw(k===0);shots.push(canvas.toDataURL('image/png').split(',')[1])
  }
  const said=JSON.stringify(state(),(_,v)=>typeof v==='number'?+v.toFixed(2):v).slice(0,500);over();return {shots,ms:Math.round(performance.now()-t0),calls:r.info.render.calls,state:said}
 }
}
void T
