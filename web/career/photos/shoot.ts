// Takes the pictures. The round is ridden again from its first step to the tick of the
// picture, a few milliseconds at a time, the lens is set up beside it, and the scene that
// still stands from the ride is drawn into the canvas, out of which the print is cut.
// It knows the view of the game and none of its pages: who calls it decides when nobody
// sees the canvas (see desk.ts), and the tool of the pictures runs the same code.
import {Mesh,PerspectiveCamera,Vector3,type Object3D} from 'three'
import type {gameView} from '../../scene'
import {empty} from '../../sim'
import {Run} from '../../run'
import type {Ride} from '../../vault'
import type {At} from '../../show/replay/stock'
import type {Shot} from './moments'
import {frame,placeFor,rails,widened,type Horse,type Place,type Style} from './places'
type View=Awaited<ReturnType<typeof gameView>>
// Large enough to fill a page of the album (web/career/album) from edge to edge.
export const size={w:1440,h:960}
// A print may weigh this much, in bytes. Eighty of them are fifteen megabytes.
export const heaviest=190e3
export type Taken={shot:Shot,place:Place,blob:Blob,fov:number}
// The opening of a long lens for sport, 85 millimetres across: what is behind him goes soft.
const pupil=.085
// Pictures that are gathered into one, each a part of a pixel beside the last.
export const gather=9
const eyesOf=(view:View)=>{
 const all=((view.actor?.head as Object3D|undefined)?.children??[]).filter((o):o is Mesh=>o instanceof Mesh)
 return all.filter(a=>all.some(b=>b!==a&&b.geometry===a.geometry&&Math.abs(a.position.z+b.position.z)<1e-6&&Math.abs(a.position.x-b.position.x)<1e-6)).slice(0,2).map(o=>o.getWorldPosition(new Vector3()))
}
export const horseOf=(s:Float32Array):Horse=>({x:s[1],y:s[33],z:-s[2],up:s[17],yaw:s[3]})
// Between two fences there is as much straight ground as bend, so in a turn the tick is
// looked for within two seconds of the one that was asked for: where he turns the most, and
// there with the forehand up. Everywhere else the tick is the fact.
const about=240,arc=12
const forehand=(s:Float32Array)=>s[53]+s[61]
// A rail that was called down still lies in its cups for a moment, and a print of it there
// shows nothing. He waits until it hangs this far below them, and no longer than this. But
// the horse has to be in the air still: a rail that rolls out late is shown under the hind
// feet that hit it, and not behind a horse that canters away.
const sunk=.12,patience=60,landing=.24
export function dropped(run:Run,i:number):number{return run.rails.poles(i).reduce((n,p,k)=>Math.max(n,p.y-(run.rails.at(i,k,run.s[0])?.y??p.y)),0)}
// One step is one `next()`. It returns early with nothing where no place has a free view.
export function* develop(view:View,wasm:WebAssembly.Module,ride:Ride,shot:Shot,o:{turn:number,sun?:[number,number],not?:readonly Style[],budget?:number,now?:()=>number,gather?:number}):Generator<undefined,{place:Place,fov:number,cut:[number,number,number,number]}|undefined>{
 const now=o.now??(()=>performance.now()),make=()=>new Run(wasm,ride.c,ride.horse,ride.help,ride.fatigue,ride.start,ride)
 let run=make(),tick=shot.tick
 function* until(t:number){for(let from=now();run.s[0]<t&&!run.finished;)if(run.step(empty(),e=>{if(e.type===1&&e.tick>shot.tick-720)view.land.step(e.u,e.v,run.s[3],e.tick,e.limb,e.value,e.impression)}),now()-from>(o.budget??6)){yield;from=now()}}
 if(shot.kind==='turn'){
  yield* until(tick-about);const way:[number,number,number][]=[]
  for(let t=tick-about;t<=shot.tick+about&&!run.finished;t++){run.step(empty());way.push([run.s[0],run.s[3],forehand(run.s)]);if(t%48===0)yield}
  const bends=way.map((_,i)=>{const a=way[i-arc]?.[1],b=way[i+arc]?.[1];return a===undefined||b===undefined?0:Math.abs(Math.atan2(Math.sin(b-a),Math.cos(b-a)))}),most=Math.max(...bends);let up=-9
  for(const [i,[t,,n]] of way.entries())if(bends[i]>=.7*most&&n>up){up=n;tick=t}
  run=make();yield
 }
 yield* until(tick)
 if(shot.kind==='rail'){for(let k=0;k<patience&&!run.finished&&run.s[17]>landing&&dropped(run,shot.gate)<sunk;k++)run.step(empty(),e=>{if(e.type===1)view.land.step(e.u,e.v,run.s[3],e.tick,e.limb,e.value,e.impression)});yield}
 const s=run.s,h=horseOf(s),place=placeFor(ride.c,h,shot.kind,shot.gate,o.turn,o.sun,o.not,view.scene?.userData.onGrass)
 if(place.room<-.35)return
 // The pair stands as it will be drawn, so what has to be in the frame is measured on it.
 const a=view.actor,since=run.sinceTouchdown()
 a.pose(s,s[0]/120,0,since,false,run.prepared,run.leanAt(),run.lookAt(),run.rec.version,run.shoesAt());a.root.updateMatrixWorld(true)
 const at=(o:unknown):At[]=>{const v=(o as Object3D|undefined)?.getWorldPosition?.(new Vector3());return v?[[v.x,v.y,v.z]]:[]},face=at(a.face),eyes=eyesOf(view)
 const sin=Math.sin(s[3]),cos=Math.cos(s[3]),out=(k:number,side:number,up:number):At=>[h.x+k*sin+side*cos,h.y+up,h.z-k*cos+side*sin]
 const hooves=[0,1,2,3].map(j=>{const f=48+j*4;return [s[1]+s[f]*sin+s[f+2]*cos,s[33]+s[f+1],-(s[2]+s[f]*cos-s[f+2]*sin)] as At})
 const muzzle=eyes.map((e):At=>[e.x+.42*sin,e.y-.34,e.z-.42*cos])
 const all=[...hooves,...muzzle,...face.map(([x,y,z]):At=>[x,y+.24,z]),out(-1.25,0,h.up+1.45),...rails(ride.c,shot.gate,shot.kind,place.style)]
 const c=view.r.domElement,aspect=c.width/c.height,ratio=size.w/size.h,wide=aspect>ratio,cw=wide?c.height*ratio:c.width,ch=wide?c.height:c.width/ratio
 // Nobody holds a long lens quite level while a horse comes at him.
 const {to,fov}=frame(place.at,all,ratio,[sin,-cos],shot.kind==='turn'?.79:.84),eye=new PerspectiveCamera(widened(fov,ch/c.height),aspect,.3,1800)
 eye.position.set(...place.at);eye.lookAt(...to);eye.rotateZ((((o.turn*7+shot.tick)%9)-4)*.0022);eye.updateMatrixWorld()
 const ahead=eye.getWorldDirection(new Vector3()),deep=(eyes.length?eyes:[new Vector3(...to)]).map(e=>e.clone().sub(eye.position).dot(ahead))
 view.lend(eye,{focus:Math.min(...deep),aperture:pupil,travel:undefined})
 const many=o.gather??gather
 for(let i=0;i<many;i++){
  view.draw(s,1/120,s[0]/120,3,false,6.1,47,0,0,since,false,false,run.prepared,run.leanAt(),run.lookAt(),run.rec.version,run.travelAt(),run.shoesAt(),run.rails)
  if(i<many-1)yield
 }
 // Now it is on the canvas, and only until this task ends: whoever drives this cuts it out.
 return {place,fov,cut:[(c.width-cw)/2,(c.height-ch)/2,cw,ch]}
}
// The print out of the canvas. Called in the same task as the last picture.
export function cutOut(from:HTMLCanvasElement,[x,y,w,h]:[number,number,number,number]):HTMLCanvasElement{
 const c=document.createElement('canvas');c.width=size.w;c.height=size.h
 const g=c.getContext('2d')!;g.imageSmoothingQuality='high';g.drawImage(from,x,y,w,h,0,0,size.w,size.h);return c
}
// A dark horse against the light is brought up before the print is made, as every one of
// them does it at the desk. What is black stays black, and a picture with light on the
// pair is left alone. Measured on the darker half of the middle, where the two of them are.
export const lifted=(dark:number)=>dark>=.12?1:Math.max(.74,Math.log(.12)/Math.log(Math.max(.02,dark)))
function lift(g:CanvasRenderingContext2D){
 const all=g.getImageData(0,0,size.w,size.h),d=all.data,v:number[]=[]
 for(let y=Math.round(size.h*.2);y<size.h*.68;y+=4)for(let x=Math.round(size.w*.36);x<size.w*.64;x+=4){const i=4*(y*size.w+x);v.push(.2126*d[i]+.7152*d[i+1]+.0722*d[i+2])}
 const half=v.sort((a,b)=>a-b).slice(0,v.length>>1),k=lifted(half.reduce((n,q)=>n+q,0)/half.length/255);if(k===1)return
 const to=Uint8ClampedArray.from({length:256},(_,v)=>255*(v/255)**k);for(let i=0;i<d.length;i+=4){d[i]=to[d[i]];d[i+1]=to[d[i+1]];d[i+2]=to[d[i+2]]}
 g.putImageData(all,0,0)
}
export async function jpeg(c:HTMLCanvasElement):Promise<Blob|undefined>{
 // Reading the print back takes some milliseconds, so it gets a task of its own.
 await new Promise(r=>setTimeout(r,30));lift(c.getContext('2d')!)
 for(const q of [.88,.82,.76,.7,.62,.54]){
  const b=await new Promise<Blob|null>(r=>c.toBlob(r,'image/jpeg',q));if(!b)return
  if(b.size<=heaviest||q===.54)return b
 }
}
