// The part of photo.mjs that runs in the page: a round by a scripted rider in one of the
// arenas, and the prints of it, made by the code of the game (web/career/photos).
import {Raycaster,Vector3,type Object3D} from 'three'
import {gameView} from '../../web/scene'
import {nearSettled} from '../../web/near-trees'
import {travel} from '../../web/travel'
import {coreOf,openCores} from '../../web/riding-core'
import {hang} from '../../web/wardrobe'
import {Run} from '../../web/run'
import {presets} from '../../web/view/presets'
import {packAssists} from '../../content/ride-events'
import {traitsOf} from '../../content/horses'
import {neutral} from '../../content/horse'
import {coursesAt,stops,visit} from '../../content/circuit'
import {label,type Course} from '../../content/courses'
import type {Ride} from '../../web/vault'
import {Rider,skills} from '../riding/players'
import {shots} from '../../web/career/photos/moments'
import {caption} from '../../web/career/photos/words'
import type {Style} from '../../web/career/photos/places'
import {cutOut,develop,jpeg} from '../../web/career/photos/shoot'
import {sunOf} from '../../web/career/photos/sun'
import '../../web/horse/feature'
import '../../web/show/ground'
const added=import.meta.glob(['../../web/*/feature.ts','!../../web/speed/feature.ts','!../../web/show/feature.ts','!../../web/interface/feature.ts','!../../web/yard/feature.ts','!../../web/music/feature.ts'])
export async function open(canvas:HTMLCanvasElement){
 await Promise.all([600,700].map(w=>document.fonts.load(w+' 20px "Barlow Condensed"').catch(()=>[])))
 for(const load of Object.values(added))try{await load()}catch(e){console.error((e as Error).message)}
 await openCores()
 const view=await gameView(canvas),rides=new Map<string,Ride>();let key='';const w=window as unknown as Record<string,unknown>;w.view=view
 // rider=stop takes all pace away from a timid horse before the third fence, as in
 // tools/shoot/scripted.ts. rider=fall is a hot horse and somebody without a seat: at
 // site 4 on version 26 seeds 22 and 39 end on the ground. `only` picks one of the pictures, `turn` where the list of places begins.
 w.photos=async({site,k=3,mount=0,rider='near',seed='1',version=25,past=[],low,evening=false,only,turn=0,fast=0,frames=5,course,want,who}:{who?:boolean,past?:Style[],course?:Course,want?:{kind?:string,num?:string,clear?:boolean},frames?:number,site:number,k?:number,mount?:number,rider?:string,seed?:string,version?:number,low?:boolean,evening?:boolean,only?:number,turn?:number,fast?:number})=>{
  const name=[course?course.id+course.name:site,k,mount,low,evening].join(),preset=presets[low?'performance':'cinematic'],c:Course=course??visit(coursesAt(site)[k],site,mount,stops[site].sand,false,evening)
  if(name!==key){await travel(c);view.prepare(c,mount%3,preset.low,preset.rich,false,preset);key=name}
  view.resize(1);view.optics.still=true
  const id=name+rider+seed+fast;let ride=rides.get(id)
  if(!ride){
   // With a course of the career (album.ts) the rider goes again until the round has what
   // the career says: clear, or the rail at that fence.
   const suits=(r:Ride)=>!want||(!want.clear||r.result.status===1&&!r.result.score)&&(!want.num||r.events.filter(e=>e.type===6).length===1&&r.events.some(e=>e.type===6&&label(c.g[e.index])===want.num))
   for(let n=0;n<(want?48:1)&&!(ride&&suits(ride));n++){
   const stop=rider==='stop',off=rider==='fall',skill=off?{...skills.beginner,help:{...skills.beginner.help,seat:false},feel:.6,wander:.5,half:.6}:skills[(stop?'near':want?.num&&n%3?'good':rider) as 'near'],mountOf={...neutral,...traitsOf(mount),...stop?{courage:5,trust:15}:off?{power:75,scope:70,care:60,courage:60,temper:95,stamina:60,stride:55,trust:50}:{}},run=new Run(coreOf(version),c,mount%3,packAssists(skill.help),0,0,undefined,{version,mount:mountOf}),man=new Rider(c,skill,seed+(n?'/'+n:''),off?1:fast)
   while(!run.finished&&run.s[0]<120*c.limit*1.8){const k=man.ride(run.s);if(stop&&run.s[24]===3&&run.s[21]<13&&run.s[19]<0){k[1]=-1;k[2]=0;k[3]=0;k[5]=run.s[21]<7&&run.s[5]>2?2:0}run.step(k)}
   ride=structuredClone(run.finish(run.finished?0:6));ride.c=c;rides.set(id,ride)
   }
  }
  const all=shots(ride!,want?8:3,sunOf(view.scene)),hit=want?.kind?all.filter(q=>q.kind===want.kind&&(!want.num||q.num===want.num)):[],list=hit.length?hit.slice(0,1):want?all.filter(q=>q.kind==='effort'||q.kind==='last').slice(0,1):all,out:unknown[]=[],not:Style[]=[...past]
  for(const [i,shot] of list.entries()){
   if(only!==undefined&&i!==only)continue
   const make=(gather:number)=>develop(view,coreOf(ride!.version),ride!,shot,{turn:turn+i,sun:sunOf(view.scene),not,gather});let steps=make(1),n=steps.next()
   // The first time through, the trees near the lens are asked for. Then once more with them.
   while(!n.done)n=steps.next()
   await nearSettled();await new Promise(requestAnimationFrame)
   steps=make(frames);n=steps.next();while(!n.done)n=steps.next()
   if(!n.value){out.push({i,shot,none:true});continue}
   // What stands between the lens and the pair, by its name, nearest first.
   if(who){const {at}=n.value.place,g=view.actor.root.position,seen=new Set<string>();for(let u=-1.2;u<=1.2;u+=.1)for(const y of [.7,1.3,1.9,2.5]){const from=new Vector3(...at),to=new Vector3(g.x+u*Math.cos(.7),y,g.z+u*Math.sin(.7)),ray=new Raycaster(from,to.clone().sub(from).normalize(),.3,from.distanceTo(to)-1.4);for(const h of ray.intersectObject(view.scene,true).slice(0,2)){let o:Object3D|null=h.object;const path:string[]=[];while(o){path.unshift(o.name||o.type);o=o.parent}seen.add(path.join('/')+' '+h.point.toArray().map(v=>v.toFixed(1)).join())}}console.log('WHO',[...seen].slice(0,12).join(' | '))}
   not.push(n.value.place.style);const print=cutOut(canvas,n.value.cut),b=(await jpeg(print))!,data=new Uint8Array(await b.arrayBuffer());let s='';for(const v of data)s+=String.fromCharCode(v)
   out.push({i,shot,text:caption(shot),kind:shot.kind,tick:shot.tick,style:n.value.place.style,room:+n.value.place.room.toFixed(2),fov:+n.value.fov.toFixed(1),bytes:b.size,data:btoa(s)})
  }
  view.lend();return {score:ride.result,list:out}
 }
 void hang
}
