// Takes the pictures. The round is ridden again from its first step to the tick of the
// picture, a few milliseconds at a time, the lens is set up beside it, and the scene that
// still stands from the ride is drawn into the canvas, out of which the print is cut.
// It knows the view of the game and none of its pages: who calls it decides when nobody
// sees the canvas (see desk.ts), and the tool of the pictures runs the same code.
import {Mesh,PerspectiveCamera,Vector3,type Object3D} from 'three'
import type {gameView} from '../../scene'
import {Happens as H} from '../../../content/ride-events'
import {empty} from '../../sim'
import {Run} from '../../run'
import type {Ride} from '../../vault'
import type {At} from '../../show/replay/stock'
import type {Shot} from './moments'
import {RideOut} from '../../show/way-out'
import {frame,placeApart,placeFor,rails,widened,type Horse,type Place,type Style} from './places'
type View=Awaited<ReturnType<typeof gameView>>
// Large enough to fill a page of the album (web/career/album) from edge to edge.
export const size={w:1440,h:960}
// A print may weigh this much, in bytes. Eighty of them are fifteen megabytes.
export const heaviest=190e3
export type Taken={shot:Shot,place:Place,blob:Blob,fov:number}
// The lens that a print of this angle would need, in metres, on a full frame 24 mm high, and
// how wide it opens: a zoom at f/2.8, from 250 mm on f/4. The stand goes soft and can be read.
export const longOf=(fov:number)=>.012/Math.tan(fov*Math.PI/360)
export const pupilOf=(fov:number)=>longOf(fov)/(longOf(fov)<.25?2.8:4)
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
// After the blow the pole rocks in its cups, and a print of it there shows nothing. He waits
// until it hangs this far below them: then the horse is still over the fence, or lands with
// the pole coming down behind it. No longer than this after the ride has called it down.
const sunk=.32,patience=62
export function dropped(run:Run,i:number):number{return run.rails.poles(i).reduce((n,p,k)=>Math.max(n,p.y-(run.rails.at(i,k,run.s[0])?.y??p.y)),0)}
// Whether he has waited long enough. `since` is the tick of the blow.
export const sinks=(run:Run,i:number,since:number)=>dropped(run,i)>=sunk||run.s[0]>=patience+(run.rec.events.find(e=>e.type===H.Rail&&e.index===i&&e.tick>=since)?.tick??since)
// A horse that has cantered home fast takes longer to come back to a walk. `at` and `end` in
// seconds after the finish.
export const goes=(run:Run,at:number,end:number)=>at<end||run.s[4]>1.8&&at<end+6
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
 yield* until(shot.kind==='walk'||shot.kind==='fall'?Math.min(tick,ride.ticks):tick)
 // What comes after the clock has stopped is not in the ride. The pair goes on as it does
 // for whoever watches it, see web/show/way-out.ts, and a horse without a rider by itself.
 const press=(e:Parameters<Parameters<Run['step']>[1]&object>[0])=>{if(e.type===1)view.land.step(e.u,e.v,run.s[3],e.tick,e.limb,e.value,e.impression)}
 if(shot.kind==='walk'){
  const out=new RideOut(run,ride.c),end=(shot.tick-ride.ticks)/120
  for(let from=now();goes(run,out.at,end);){out.tick(press);if(now()-from>(o.budget??6)){yield;from=now()}}
 }
 if(shot.kind==='fall'&&run.s[0]<tick){
  run.rec={...run.rec,steps:[],marks:[],events:run.rec.events.slice(),result:{...run.rec.result}};run.replaying=false
  for(let from=now(),k=0;run.s[0]<tick&&k<900;k++){run.s[29]=0;const c=empty();c[6]=run.rec.help;run.step(c,press);if(now()-from>(o.budget??6)){yield;from=now()}}
  run.s[29]=1
 }
 if(shot.kind==='rail'){while(!run.finished&&!sinks(run,shot.gate,shot.tick))run.step(empty(),e=>{if(e.type===1)view.land.step(e.u,e.v,run.s[3],e.tick,e.limb,e.value,e.impression)});yield}
 // The pair stands as it will be drawn, so what has to be in the frame is measured on it.
 const s=run.s,h=horseOf(s),a=view.actor,since=run.sinceTouchdown(),folk=view.scene?.userData.onGrass
 // The horse and the rider ask the game which ride it is that they are in, for their faces, for a
 // jolt, for a fall and for the pat on the neck. It does not know this one, so they are told.
 const mind=a.way as {ride?:unknown,fallen?:{at:Vector3}},told=<R>(what:()=>R):R=>{const was=mind.ride;mind.ride=run.rec;try{return what()}finally{mind.ride=was}}
 // They hear of it only when the whole picture is drawn.
 if(shot.kind==='fall'||shot.kind==='walk'){told(()=>view.draw(s,1/120,s[0]/120,3,false,6.1,47,0,0,since,false,false,run.prepared,run.leanAt(),run.lookAt(),run.rec.version,run.travelAt(),run.shoesAt(),run.rails));yield}
 told(()=>a.pose(s,s[0]/120,0,since,false,run.prepared,run.leanAt(),run.lookAt(),run.rec.version,run.shoesAt()));a.root.updateMatrixWorld(true)
 const down=shot.kind==='fall'?mind.fallen?.at:undefined,man:At|undefined=down&&[down.x,down.y,down.z];if(shot.kind==='fall'&&!man)return
 const place=man?placeApart(ride.c,man,h,o.turn,o.sun,folk):placeFor(ride.c,h,shot.kind,shot.gate,o.turn,o.sun,o.not,folk)
 if(place.room<-.35)return
 const at=(o:unknown):At[]=>{const v=(o as Object3D|undefined)?.getWorldPosition?.(new Vector3());return v?[[v.x,v.y,v.z]]:[]},face=at(a.face),eyes=eyesOf(view)
 const sin=Math.sin(s[3]),cos=Math.cos(s[3]),out=(k:number,side:number,up:number):At=>[h.x+k*sin+side*cos,h.y+up,h.z-k*cos+side*sin]
 const hooves=[0,1,2,3].map(j=>{const f=48+j*4;return [s[1]+s[f]*sin+s[f+2]*cos,s[33]+s[f+1],-(s[2]+s[f]*cos-s[f+2]*sin)] as At})
 const muzzle=eyes.map((e):At=>[e.x+.42*sin,e.y-.34,e.z-.42*cos])
 const all=[...hooves,...muzzle,...(man?[-.75,.75].flatMap(d=>[-.5,.62].flatMap((up):At[]=>[[man[0]+d,man[1]+up,man[2]],[man[0],man[1]+up,man[2]+d]])).concat(eyes.map((e):At=>[e.x,e.y+.42,e.z])):face.map(([x,y,z]):At=>[x,y+.24,z])),out(-1.25,0,h.up+1.45),...rails(ride.c,shot.gate,shot.kind,place.style)]
 const c=view.r.domElement,aspect=c.width/c.height,ratio=size.w/size.h,wide=aspect>ratio,cw=wide?c.height*ratio:c.width,ch=wide?c.height:c.width/ratio
 // Nobody holds a long lens quite level while a horse comes at him.
 const {to,fov}=frame(place.at,all,ratio,[sin,-cos],shot.kind==='turn'||shot.kind==='walk'?.79:.84),eye=new PerspectiveCamera(widened(fov,ch/c.height),aspect,.3,1800)
 eye.position.set(...place.at);eye.lookAt(...to);eye.rotateZ((((o.turn*7+shot.tick)%9)-4)*.0022);eye.updateMatrixWorld()
 const ahead=eye.getWorldDirection(new Vector3()),deep=(man?[new Vector3(...man)]:eyes.length?eyes:[new Vector3(...to)]).map(e=>e.clone().sub(eye.position).dot(ahead))
 view.lend(eye,{focus:Math.min(...deep),aperture:pupilOf(fov),travel:undefined})
 const many=o.gather??gather
 for(let i=0;i<many;i++){
  told(()=>view.draw(s,1/120,s[0]/120,3,false,6.1,47,0,0,since,false,false,run.prepared,run.leanAt(),run.lookAt(),run.rec.version,run.travelAt(),run.shoesAt(),run.rails))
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
