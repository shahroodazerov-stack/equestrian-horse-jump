// THE RING OF THE NEXT RIDE IS BUILT IN THE MENU. While the first page still shows the
// photograph of the barn nothing moves, so nobody sees a part of the work go by, and every
// button answers between two of them. The barn comes alive when the ring stands
// (interface/barn-front.ts waits for `ringReady`). Whoever goes to another page that needs
// the canvas stops it, and it goes on with the next visit to the menu.
import type {Course} from '../../content/courses'
import {stops} from '../../content/circuit'
import {prefetchSetting,settingKeyFor} from '../arena/places'
import {alike} from '../view/parts'
import {app} from './state'
const pages=['home','settings','aids','controls','level','comp','circuit','cities','train','field','archive','career','found','today']
type Next={c:Course,horse:number}
type Deps={
 trial:{readonly left:number}
 rehearse:(c:Course,horse:number,on:()=>boolean)=>Promise<void>
 arrived:(c:Course,horse?:number)=>boolean
 fetchRing:(c:Course,horse?:number)=>Promise<unknown>
 ringFor:(c:Course,horse?:number)=>boolean
 travel:(c:Course,horse?:number)=>Promise<unknown>
 spare:()=>boolean
}
let going:Promise<void>|undefined,what:Next|undefined,turn=0,settle=0
let deps:Deps|undefined,depsLoading:Promise<Deps>|undefined
function loadDeps(){
 if(deps)return Promise.resolve(deps)
 return depsLoading??=Promise.all([
  import('../career/photos/desk'),
  import('../interface/before-scene'),
  import('../travel'),
  import('../yard/barn/still')
 ]).then(([desk,beforeScene,travelMod,stillMod])=>deps={
  trial:desk.trial,
  rehearse:beforeScene.rehearse,
  arrived:travelMod.arrived,
  fetchRing:travelMod.fetchRing,
  ringFor:travelMod.ringFor,
  travel:travelMod.travel,
  spare:stillMod.spare
 })
}
function prefetchVenue(c:Course){
 if(c.mode===1||c.mode===2||c.home)return
 prefetchSetting(settingKeyFor(stops[c.circuit?.site??0]))
}
export const ringReady=()=>going??Promise.resolve()
// The processor alone would take a minute for it. And the photographer of the last round
// still needs its ring.
const can=()=>!!app.view&&!app.view.software&&!deps?.trial.left
function ready(n:Next){
 if(going&&alike(what,n))return
 prefetchVenue(n.c)
 const mine=++turn,before=going,here=()=>mine===turn&&pages.includes(app.screen)
 what=n
 const work=async()=>{
  // Two never build at once. The one before stops at its next pause.
  await before;if(!here())return
  const d=await loadDeps();if(!here()||d.trial.left)return
  // What every ring needs is still on its way when the menu opens. Whoever wants the canvas
  // meanwhile does not wait for it.
  while(!d.ringFor(n.c,n.horse)){await Promise.race([d.fetchRing(n.c,n.horse),new Promise(go=>setTimeout(go,200))]);if(!here())return}
  // The files of a far place come first, but the barn does not wait for a slow line.
  if(!d.arrived(n.c,n.horse)){if(d.spare())return;await Promise.race([d.travel(n.c,n.horse).catch(()=>{}),new Promise(go=>setTimeout(go,4000))]);if(!d.arrived(n.c,n.horse)||!here())return}
  await d.rehearse(n.c,n.horse,here)
 }
 const own=going=work().catch(e=>console.error(e)).finally(()=>{if(going===own)going=undefined})
}
// Whoever needs the canvas himself: what is being built stops at its next pause.
export function stopReady(){clearTimeout(settle);turn++;what=undefined}
export function makeReady(next:()=>Next|undefined){
 clearTimeout(settle);if(!can())return
 const n=next();if(n)ready(n)
}
// WHOEVER LOOKS AT A PLACE WILL RIDE THERE. On the page of the places its photograph covers the
// canvas, so the place is built behind it. Only when somebody stays with it: who walks through
// the towns goes past. `clear` gives the canvas free first.
export function lookedAt(next:()=>Next,clear:()=>void){
 clearTimeout(settle);if(!can())return
 const screen=app.screen,go=()=>{
  if(app.screen!==screen||!can())return
  // The way from the barn to the door is still on the canvas.
  if(document.hidden||document.body.classList.contains('barn-walk')){settle=window.setTimeout(go,300);return}
  clear();ready(next())
 }
 settle=window.setTimeout(go,700)
}
