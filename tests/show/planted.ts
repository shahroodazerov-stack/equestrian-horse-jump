// A ring with everything that Arenas plants in it, as far as the ground is concerned:
// what stands where, without a picture and without the corners of a single leaf.
import * as T from 'three'
import type {Course} from '../../content/courses'
const pen=new Proxy({},{get:(_,k)=>k==='measureText'?()=>({width:10}):k==='createImageData'||k==='getImageData'?(w:number,h:number)=>({data:new Uint8ClampedArray(4*(w||1)*(h||1))}):()=>({addColorStop(){}}),set:()=>true})
;(globalThis as unknown as {document:unknown}).document??={createElement:()=>({getContext:()=>pen,width:1,height:1})}
const {backlot}=await import('../rig-canvas'),{stops}=await import('../../content/circuit'),{floorOf}=await import('../../content/small'),{isReal,realCourse}=await import('../../web/arena/real/stage')
if(stops.some((_,i)=>isReal(i)))await backlot()
const {settings}=await import('../../web/arena/places')
const {borders}=await import('../../web/borders'),{islands}=await import('../../web/corners'),{survey}=await import('../../web/show/ground')
const {atWork}=await import('../../web/people/crowd-jobs')
const {Craft}=await import('../../web/arena/fences-craft'),{Leaves}=await import('../../web/arena/planters-leaves')
for(const kind of [Craft,Leaves] as {prototype:{take:unknown}}[])kind.prototype.take=function(this:{idx:number[]},o:{idx:number[]}){this.idx.length+=o.idx.length}
// A real ring builds what stands in it by itself, so there the whole place is put up once.
const stood=new Map<string,unknown[]>()
function thingsOf(c:Course){
 const site=c.circuit!.site,key=site+' '+c.id+' '+!!c.night,had=stood.get(key);if(had)return had
 const root=new T.Group(),stop=stops[site],work=settings[stop.place??stop.hall??stop.scene]!.whole!({sc:new T.Scene(),root,c,site,floor:floorOf(c),low:true,rich:false,night:!!c.night,evening:false,sun:new T.Vector3(.4,.7,.5).normalize(),guests:[],chairs:[],flown:[],bays:[]})
 let built=work;if(work&&'next' in work)for(;;){const step=work.next();if(step.done){built=step.value;break}}
 const list=built&&'things' in built?built.things??[]:[];stood.set(key,list);return list
}
// And whoever works there.
export function plant(c:Course){const sc=new T.Scene();borders(sc,c,false);if(realCourse(c))sc.userData.ringThings={things:thingsOf(c)};else islands(sc,c,false);sc.userData.onGrass=atWork(c,sc.userData.ringThings?.things);survey(c,sc)}
