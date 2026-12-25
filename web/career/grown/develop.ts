// Two pictures of one horse, taken in the barn with the renderer of the game: the body of
// the day he came and the body of today, on the same spot, in the same pose, through the same
// lens and in the same light. The camera stands behind his shoulder and a little above him,
// where one sees neck, back and quarters at once, and the light comes low from the side and
// lies along the skin, so that it shows what is under it.
//
// The barn is built behind a page that covers the canvas, taken down again as soon as both
// are on paper, and nothing of it stays but two files in memory. They go with `forget`. On a
// machine without a graphics card there is no picture, and after one that failed there is no
// second try: `able` says so, and no page offers it.
import {Vector3} from 'three'
import {coat} from '../../../content/coats'
import {buildOf} from '../../horse/build'
import {low} from '../../app/apply'
import {onRide} from '../../app/ride/listen'
import {app,canvas} from '../../app/state'
import {firstView} from '../../present'
import {ui} from '../../ui'
import {stage,type Lens,type Stage} from '../../yard/barn/stage'
import {dressed} from '../../yard/pages/stalls'
import {trial as photographer} from '../photos/desk'
import type {Grown} from './rules'

export type Pair={key:string,of:Grown,then:string,now:string}
const {PI,cos,sin,tan,max,min}=Math,rad=PI/180
// For the pictures of a test, where nobody waits and the processor draws.
export const trial={always:false}
let failed=false,pair:Pair|undefined,job:{key:string,off:boolean,set?:Stage,scale?:number,done:Promise<Pair|undefined>}|undefined
export const able=()=>!failed&&!!app.view&&(!app.view.software||trial.always)&&!!app.view.models?.()
// Which pictures they are: the horse, his first day, and how he stands there today.
export const keyOf=({horse:h,then,now}:Grown)=>[h.id,h.name,then.at,then.record.training.strength,then.record.health.condition,now.at,now.record.training.strength,now.record.health.condition,innerWidth>innerHeight].join('/')
// The pair that waits for its moment, whichever week it was taken in.
export const taken=(g:Grown)=>pair&&pair.of.horse.id===g.horse.id&&pair.of.horse.name===g.horse.name&&pair.of.then.at===g.then.at?pair:undefined
export function forget(){if(pair)for(const u of [pair.then,pair.now])URL.revokeObjectURL(u);pair=undefined}
// Nobody may see the canvas while a barn stands in it that is not the one of the page.
const hidden=()=>['career','grown'].includes(app.screen)&&!!ui.querySelector('.cover')&&!ui.querySelector('.cover.over,.atdoor')
// Taken down at once, not at the next picture: the barn bends light in shaders that a ring
// shares with it, and whatever comes to the canvas now must find them as they were.
export function stop(){
 const j=job;if(!j)return
 job=undefined;j.off=true;j.set?.dispose();j.set=undefined
 if(j.scale!==undefined&&!['riding','replay'].includes(app.screen))app.view.resize(j.scale)
}
onRide({begin:stop})
// The page has them now. When it closes they go.
let used=false
export const keep=(on:boolean)=>{used=on}
if(typeof MutationObserver!=='undefined')new MutationObserver(()=>{if(job&&!hidden())stop();if(used&&app.screen!=='grown'){used=false;forget()}}).observe(ui,{childList:true})

// --- The spot, the light and the lens ------------------------------------------------
// The wall behind him is lime wash, which every coat but a white one stands out from.
const bearing=90,turn=141,rise=11,far=10,heading=(bearing-turn)*rad
const out=(a:number,up=0)=>new Vector3(cos(a*rad)*cos(up*rad),sin(up*rad),-sin(a*rad)*cos(up*rad))
// He stands square with the near legs a little apart, so that all four are seen.
const feet=([[-.80,-.17],[.66,-.17],[-.62,.17],[.79,.17]] as const).map(([x,z])=>({at:new Vector3(x*cos(heading)+z*sin(heading),0,z*cos(heading)-x*sin(heading)),flex:0,yaw:heading})) as [Foot,Foot,Foot,Foot]
type Foot={at:Vector3,flex:number,yaw:number}
// So many metres of the barn are in the picture. In a wide window he stands right of the
// words, in a tall one over them.
export function lensFor(w:number,h:number):Lens{
 const a=w/h,tall=max(0,min(1,(1.25-a)/.55)),high=max(2.86,(2.30+.55*(1-tall))/a),to=out(bearing-90).multiplyScalar((1-tall)*.14*high*a).setY(1.13-high*(.02+.075*tall))
 return {to,from:to.clone().addScaledVector(out(bearing,rise),far),fov:2*Math.atan(high/2/far)/rad,open:.030,bright:1.12}
}
// Black drinks the light and white throws it back.
const gentle=(tone:number)=>tone<.05?1.35:tone>.3?.8:1
const many=12
const frame=()=>new Promise<void>(go=>requestAnimationFrame(()=>go()))
async function drawn(j:{off:boolean}){const w=firstView(app.view.r);while(!j.off&&w.poll()==='pending')await frame();w.dispose()}
const print=(c:HTMLCanvasElement)=>new Promise<Blob|null>(r=>c.toBlob(r,'image/jpeg',.9))

export function develop(g:Grown):Promise<Pair|undefined>{
 const key=keyOf(g);if(pair?.key===key)return Promise.resolve(pair)
 if(job?.key===key)return job.done
 if(!able())return Promise.resolve(undefined)
 stop();const j:NonNullable<typeof job>={key,off:false,done:Promise.resolve(undefined)};job=j
 return j.done=take(g,j).catch(e=>{if(!j.off){console.error(e);failed=true}return undefined}).then(p=>{if(job===j)stop();return p})
}
async function take(g:Grown,j:NonNullable<typeof job>):Promise<Pair|undefined>{
 // The page is on the display by then. The photographer of the last round goes first, but he
 // works behind the pages of the career only.
 do{await frame();await new Promise(r=>setTimeout(r,60));if(j.off)return}while(document.hidden||!hidden()||photographer.left&&app.screen==='career')
 const v=app.view,soft=v.software,sharp=min(2,max(v.scale,min(devicePixelRatio,2400/innerWidth)))
 if(!soft&&sharp>v.scale){j.scale=v.scale;v.resize(sharp)}
 const set=await stage(v.r,v.models(),app.idle,{low:low(),rich:true,software:soft});if(j.off){set.dispose();return}
 j.set=set
 const files:Blob[]=[],w=innerWidth,h=innerHeight,lens=lensFor(w,h)
 for(const day of [g.then,g.now]){
  const look=dressed({...g.horse,record:day.record},day.at),tone=gentle(coat(look.coat).coat[0]),one=set.add(look,{seed:g.horse.id%97,lively:.3},undefined,0,buildOf(day.record)),ahead=out(heading/rad+3,1).multiplyScalar(9)
  set.shine({tone:[.92,.94,.98],pane:[1,1,1],around:[.46,.47,.50],sun:[2.75*tone,2.5*tone,2.2*tone],from:[138,.86],lamp:0})
  let pose;for(const t of [0,.03,.06])pose=one.pose(20+t,{place:new Vector3(),heading,feet,sway:[0,0,0,0,0,0],still:1,level:.16,look:ahead,heed:.45,hark:[ahead,ahead],wag:[0,0]})
  set.ground(one,pose!);await set.ready();if(j.off)return
  for(let i=0;i<(soft?5:many);i++){set.draw(lens,w,h,!i);await drawn(j);if(j.off)return}
  set.draw(lens,w,h)
  // On the canvas it is only until this task ends.
  const c=document.createElement('canvas');c.width=canvas.width;c.height=canvas.height;c.getContext('2d')!.drawImage(canvas,0,0)
  const b=await print(c);if(j.off)return
  if(!b)throw Error('No picture')
  files.push(b);set.remove(one)
 }
 forget();return pair={key:j.key,of:g,then:URL.createObjectURL(files[0]),now:URL.createObjectURL(files[1])}
}
