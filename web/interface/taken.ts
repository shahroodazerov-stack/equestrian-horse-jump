// The places as this player saw them last, with his own horse in them. Until an arena is
// built the page shows a still, and a still that came with the game knows neither his horse
// nor what the hall looks like today. So one picture of each place is taken from the living
// ring, kept on this computer, and shown the next time.
//
//   before   what the crane sees when it stands: the page before a ride begins with it
//   pair     horse and rider after the finish or at the prize-giving, for the evening of a show
//
// They lie beside the save and never in it. Without a store there are the stills of the game.
import {version} from '../../package.json'
import {app,canvas} from '../app/state'
export type Kind='before'|'pair'
type Taken={key:string,horse:string,version:string,made:number}
const drawer='showjumper-places',shelf='seen',most=24,wide=1600
const known=new Map<string,Taken&{url:string}>()
let db:IDBDatabase|undefined
export const looked:Promise<void>=typeof indexedDB==='undefined'?Promise.resolve():new Promise<void>(done=>{
 try{
  const q=indexedDB.open(drawer,1);q.onerror=()=>done()
  q.onupgradeneeded=()=>{q.result.createObjectStore(shelf)}
  q.onsuccess=()=>{
   db=q.result;const all=db.transaction(shelf).objectStore(shelf).getAll();all.onerror=()=>done()
   all.onsuccess=()=>{for(const k of all.result as {taken:Taken,blob:Blob}[])if(k?.taken?.key&&k.blob instanceof Blob)if(k.taken.version===version)known.set(k.taken.key,{...k.taken,url:URL.createObjectURL(k.blob)});else forget(k.taken.key);done()}
  }
 }catch{done()}
})
const write=(f:(s:IDBObjectStore)=>void)=>{try{if(db)f(db.transaction(shelf,'readwrite').objectStore(shelf))}catch{}}
function forget(key:string){const k=known.get(key);if(k)URL.revokeObjectURL(k.url);known.delete(key);write(s=>s.delete(key))}
const keyOf=(kind:Kind,place:string)=>kind+' '+place
// Only with the horse it is about: another one would be the mistake this file is here for.
export const seenAt=(kind:Kind,place:string,horse:string)=>{const k=known.get(keyOf(kind,place));return k&&k.horse===horse?k.url:undefined}
// The newest one after a finish with one of these horses: what he came home from.
export const lastSeen=(horses:readonly string[])=>[...known.values()].filter(k=>k.key.startsWith('pair ')&&horses.includes(k.horse)).sort((a,b)=>b.made-a.made)[0]?.url
// The ring from the crane without anybody in it, as it comes with the game: for the first time
// somewhere, when there is no picture of his own yet. tools/shoot/journey.mjs makes them.
const bare=['5','32']
export const gateOf=(place:string)=>bare.includes(place)?`./venues/gate-${place}.webp`:undefined
// What stands behind a page while the ring for it is being built: he with his own horse as
// they were here last, then the ring without anybody, and only then the picture of the game,
// in which somebody else rides: ownGround in pictures.ts leaves him out of it.
export const standIn=(place:string,horse:string,first:Kind)=>seenAt(first,place,horse)??seenAt(first==='pair'?'before':'pair',place,horse)??gateOf(place)??`./venues/${place}.webp`
// A picture that was never drawn is black all over.
const eye=typeof document==='undefined'?undefined:document.createElement('canvas')
function dark(b:ImageBitmap){
 const g=eye!.getContext('2d',{willReadFrequently:true})!;eye!.width=16;eye!.height=9;g.drawImage(b,0,0,16,9)
 const p=g.getImageData(0,0,16,9).data;let n=0;for(let i=0;i<p.length;i+=4)n+=p[i]+p[i+1]+p[i+2];return n<16*9*12
}
// Takes the next picture that the ring draws. A frame asked for from a timer comes after the
// one of the loop, and what the loop has drawn is still there. `still` says whether what was
// to be seen is still on the screen.
export function takeSoon(kind:Kind,place:string,horse:string,after:number,still:()=>boolean){
 if(!db||app.view.software||seenAt(kind,place,horse)&&kind==='before')return
 let tries=40
 const look=()=>{
  if(!still()||!tries--)return
  const w=Math.min(wide,canvas.width),h=Math.round(w*canvas.height/canvas.width)
  createImageBitmap(canvas,{resizeWidth:w,resizeHeight:h,resizeQuality:'high'}).then(b=>{
   if(dark(b)){b.close();setTimeout(()=>requestAnimationFrame(look),40);return}
   const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d')!.drawImage(b,0,0);b.close()
   c.toBlob(blob=>{if(blob)put({key:keyOf(kind,place),horse,version,made:Date.now()},blob)},'image/webp',.86)
  }).catch(()=>{})
 }
 setTimeout(()=>requestAnimationFrame(look),after)
}
// Rides whose picture was taken at the prize-giving, with the rosette on the bridle. The one after the
// finish does not take its place.
export const crowned=new WeakSet<object>()
function put(taken:Taken,blob:Blob){
 forget(taken.key);known.set(taken.key,{...taken,url:URL.createObjectURL(blob)});write(s=>s.put({taken,blob},taken.key))
 for(const k of [...known.values()].sort((a,b)=>a.made-b.made).slice(0,Math.max(0,known.size-most)))forget(k.key)
}
