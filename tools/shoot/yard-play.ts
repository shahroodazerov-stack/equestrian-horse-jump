// The three scenes in the hand, without the rest of the game. Open
// /tools/shoot/play.html?scene=groom&coat=bay in a browser and take the mouse,
// a finger or a pad. 1, 2 and 3 change between feeding, grooming and leading
// out, T changes the brush, X crosses to the other side, C holds out a carrot.
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {renderer} from '../../web/render'
import {tagSubject} from '../../web/broadcast'
import {withLite} from '../../web/lite'
import {Run} from '../../web/run'
import {schooling} from '../../content/courses'
import {horseOf} from '../../content/wardrobe'
import {loadHide} from '../../web/hide'
import {loadTack} from '../../web/tack'
import {loadHair} from '../../web/hair'
import {loadCloth} from '../../web/cloth'
import {stage,type Lens} from '../../web/yard/barn/stage'
import {input,type Hand} from '../../web/yard/barn/input'
import {loadOwnHands} from '../../web/people/hand-own'
import {loadThings,thing} from '../../web/yard/barn/things'
import {groom} from '../../web/yard/barn/groom'
import {lead} from '../../web/yard/barn/lead'
import {feed} from '../../web/yard/barn/feed'
import type {Manner,Deed} from '../../web/yard/hands'

type Scene={step:(dt:number,hand:Hand,w:number,h:number)=>void,draw:(w:number,h:number,cut?:boolean)=>void,lens:Lens,deed:()=>Deed,dispose:()=>void}
const q=new URLSearchParams(location.search),low=q.get('low')==='1',still=q.get('still')==='1',canvas=document.querySelector('canvas')!,{r}=await renderer(canvas)
const size=()=>r.setSize(innerWidth,innerHeight,false);size();addEventListener('resize',size);tagSubject()
const loader=new GLTFLoader(),[body,light]=await Promise.all([loader.loadAsync('./horse/body.glb').then(withLite),loader.loadAsync('./horse/body-lite.glb'),loadHide(),loadTack(),loadHair(),loadCloth(),loadThings(),loadOwnHands()])
const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
const set=await stage(r,{full:body.scene,light:light.scene},new Run(wasm,schooling,0,1).s,{low,rich:!low,software:false})
const look={...horseOf(undefined,1),mane:'long',...(q.get('coat')?{coat:q.get('coat')}:{})} as ReturnType<typeof horseOf>
const manner:Manner={itch:'withers',tickle:'belly',door:'comes',lively:Number(q.get('lively')??.5),greed:.6,pull:.5,ease:.5,startles:['light']}
const l=set.add(look,{seed:3,lively:manner.lively});l.head.add(thing('collar','oak'))
const hands=input(canvas),said:string[]=[],say=(key:string)=>{said.push(key)}
let name='',scene:Scene|undefined,extra:Record<string,()=>void>={}
async function show(next:string){
 scene?.dispose();scene=undefined;name=next
 if(next==='groom'){const g=groom(set,l,set.light!,manner,{soil:.8,say}),tools=['dandy','body','pick'] as const;let n=0;extra={t:()=>g.take(tools[++n%3]),x:()=>g.cross()};scene=g as Scene}
 else if(next==='lead'){extra={};scene=await lead(set,l,manner,{say}) as Scene}
 else{const g=feed(set,l,manner,{say});extra={c:()=>g.offer('carrot')};scene=g as Scene}
}
addEventListener('keydown',e=>{const k=e.key.toLowerCase(),next=({1:'feed',2:'groom',3:'lead'} as Record<string,string>)[k];if(next)void show(next);else extra[k]?.()})
await show(q.get('scene')??'groom')
let last=performance.now(),first=true,work=0,frames=0
function frame(now=performance.now()){
 const dt=Math.min(.1,Math.max(0,(now-last)/1000));last=now
 if(scene){const t=performance.now();hands.step(dt);scene.step(dt,hands.hand,innerWidth,innerHeight);work+=performance.now()-t;frames++;if(!still)scene.draw(innerWidth,innerHeight,first);first=false}
}
// For a test: the scene as it stands, and one frame by hand.
Object.assign(window,{yard:{get name(){return name},get deed(){return scene?.deed()},get state(){return (scene as {state?:unknown}|undefined)?.state},get scene(){return scene},hand:hands.hand,said,get cost(){return work/Math.max(1,frames)},frame,show,set}})
if(!still)r.setAnimationLoop(frame)
