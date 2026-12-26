// Where the pictures lie: beside the save and never in it, in a drawer of their own in the
// store of the browser. A save without them opens like any other, and so does an old one.
// What is in the drawer is known in memory, so a page can be built without waiting; only
// the picture itself is fetched when it is shown.
//
//   prints(career,horse)   what the player has kept of a horse, the oldest first
import type {Career} from '../../career'
import type {Kind as Cls} from '../../contest'
import type {First} from './firsts'
import type {Shot} from './moments'
// `at` is stamp(season,week) of the show. `of` is the career: its seed, because three can
// lie side by side. `first` is what had never been before in that round. `kept` is what was paid for it, and the others
// are gone after the Monday. `held` is one of each horse and show that stays in the drawer
// until the winter, for the album of the year. Nobody has paid for it, and the pages with the pictures
// of a horse do not show it.
export type Print={id:string,of:number,h:number,horse:string,at:number,season:number,week:number,place:string,level:number,cls:Cls,name:string,tall:number,day:number,stage:number,shot:Shot,nr:string,made:number,kept?:number,pos?:number,among?:number,first?:First,held?:1}
export const most=40
const drawer='last-stride-pictures',shelf='prints'
type Kept={print:Print,blob:Blob}
let list:Print[]=[],db:IDBDatabase|undefined
const urls=new Map<string,string>()
// Before the first page of a career somebody has looked into the drawer. Without a store
// it stays empty, and nothing else changes.
export const ready:Promise<void>=typeof indexedDB==='undefined'?Promise.resolve():new Promise<void>(done=>{
 try{
  const q=indexedDB.open(drawer,1);q.onerror=()=>done()
  q.onupgradeneeded=()=>{q.result.createObjectStore(shelf)}
  q.onsuccess=()=>{db=q.result;const all=db.transaction(shelf).objectStore(shelf).getAll();all.onsuccess=()=>{for(const m of all.result as (Mug&{blob:Blob})[])if(typeof m?.mug==='string'&&m.blob instanceof Blob)mugs.set(m.mug,{mug:m.mug,made:m.made,url:URL.createObjectURL(m.blob)});list=[...(all.result as Kept[]).filter(k=>k?.print?.id&&k.blob instanceof Blob).map(k=>{urls.set(k.print.id,URL.createObjectURL(k.blob));return k.print}),...list];done()};all.onerror=()=>done()}
 }catch{done()}
})
// The face of a rival, one for each: taken once in the ring, and shown beside what they say.
type Mug={mug:string,made:number}
const mugs=new Map<string,Mug&{url:string}>(),fewest=12
const mugOf=(career:number,id:number)=>'mug.'+career+'.'+id
export const faceOf=(c:Career,id:number)=>mugs.get(mugOf(c.state!.seed,id))?.url
function lose(key:string){const m=mugs.get(key);if(m)URL.revokeObjectURL(m.url);mugs.delete(key);write(s=>s.delete(key))}
export function putFace(career:number,id:number,blob:Blob){
 const mug=mugOf(career,id);lose(mug);const one={mug,made:Date.now()};mugs.set(mug,{...one,url:URL.createObjectURL(blob)});write(s=>s.put({...one,blob},mug))
 for(const m of [...mugs.values()].sort((a,b)=>a.made-b.made).slice(0,Math.max(0,mugs.size-fewest)))lose(m.mug)
}
const write=(f:(s:IDBObjectStore)=>void)=>{try{if(db)f(db.transaction(shelf,'readwrite').objectStore(shelf))}catch{}}
// Forty that were bought, and beside them those of the weekend until Monday. When the
// drawer is full the oldest goes, and one with a rosette goes last. Those for the album have
// a larger one: a year has about twenty shows, often with two horses, and some of the years
// before stay for the pages of a horse on the day it leaves. A show with two of them gives one up
// before the oldest goes. The very first one stays: every way that is shown begins with it.
const proofs=12
export const aside=60
// Each career has a drawer of its own. In one for all, a new career had the oldest weeks and
// lost its pictures to one in its third year, the bought ones as well.
export const goes=(all:readonly Print[]):Print[]=>[...new Set(all.map(p=>p.of))].flatMap(of=>over(all.filter(p=>p.of===of)))
const over=(all:readonly Print[]):Print[]=>{
 const old=(a:Print,b:Print)=>a.at-b.at||a.made-b.made,ribbon=(p:Print)=>+!!(p.pos&&p.pos<=3),bought=all.filter(p=>p.kept).sort((a,b)=>ribbon(a)-ribbon(b)||old(a,b)),all_=all.filter(p=>p.held&&!p.kept).sort(old),twice=(p:Print,i:number)=>+all_.slice(i+1).some(q=>q.at===p.at),held=all_.map((p,i)=>({p,n:i?twice(p,i):-1})).sort((a,b)=>b.n-a.n||old(a.p,b.p)).map(q=>q.p),loose=all.filter(p=>!p.kept&&!p.held).sort(old)
 return [...loose.slice(0,Math.max(0,loose.length-proofs)),...bought.slice(0,Math.max(0,bought.length-most)),...held.slice(0,Math.max(0,held.length-aside))]
}
export function drop(ids:readonly string[]){
 for(const id of ids){const u=urls.get(id);if(u)URL.revokeObjectURL(u);urls.delete(id);write(s=>s.delete(id))}
 list=list.filter(p=>!ids.includes(p.id))
}
// A career that is given up takes its pictures along.
export const forget=(c:Career)=>{drop(all(c).map(p=>p.id));for(const k of [...mugs.keys()])if(k.startsWith(`mug.${c.state?.seed}.`))lose(k)}
export function put(print:Print,blob:Blob){
 drop([print.id]);list.push(print);urls.set(print.id,URL.createObjectURL(blob));write(s=>s.put({print,blob} satisfies Kept,print.id))
 drop(goes(list).map(p=>p.id))
}
export function keep(id:string,more:Partial<Print>){
 const p=list.find(p=>p.id===id);if(!p)return
 Object.assign(p,more);write(s=>{const q=s.get(id);q.onsuccess=()=>{if(q.result)s.put({...q.result,print:{...p}},id)}})
 drop(goes(list).map(p=>p.id))
}
export const urlOf=(p:Print)=>urls.get(p.id)??''
export const all=(c:Career)=>list.filter(p=>p.of===c.state?.seed)
export const prints=(c:Career,horse?:number):Print[]=>all(c).filter(p=>p.kept&&(horse===undefined||p.h===horse)).sort((a,b)=>a.at-b.at||a.day-b.day||a.stage-b.stage||a.shot.tick-b.shot.tick)
