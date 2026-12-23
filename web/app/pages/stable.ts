import {tr} from '../../../content/text'
import {create} from '../../competition'
import {clip} from '../../mesh'
import {keepHead} from '../../portraits'
import {firstView} from '../../present'
import {stableSet} from '../../stable-set'
import {dressing,furnish,leave as leaveStable} from '../../tackroom'
import {ui} from '../../ui'
import {on} from '../actions'
import {low,persist,quality} from '../apply'
import {action,page} from '../flow'
import {entrant,toast} from '../format'
import {input} from '../input'
import {bornWith,front} from '../../yard/pages/stalls'
import {gaps} from '../loop'
import {canDraw,discardDraw} from '../preview'
import {onScreen} from '../screens'
import {app,canvas} from '../state'
import {presetOf} from '../../view/presets'
let barnTurn=0
// The pair is dressed in the stable itself. The set is built while the page
// already answers, and taken down when the player leaves.
export function stable(count=6){
 const born=app.stableFrom==='yard'&&front.horse?.look===app.mount?bornWith(front.horse,front.at):undefined
 page('stable',app.stableFrom);quality(true)
 dressing({disk:()=>app.disk,keep:persist,born,
  picked:i=>{if(count===6)app.mount=i;else{app.horse=i;if(app.round)app.round=create(app.round.id,app.horse,undefined,entrant(undefined,app.horse))}}},count===6?app.mount:app.horse,count)
 openBarn()
}
async function openBarn(){
 const turn=++barnTurn
 canvas.classList.add('away')
 try{
  const cinematic=presetOf(app.cfg.quality,app.view.software).rich
  const made=await stableSet(app.view.r,app.view.models(),app.idle,{low:low(),rich:cinematic,software:app.view.software})
  if(turn!==barnTurn){made.dispose();return}
  app.barn=made;furnish(made);made.hold(canvas);await made.ready()
  if(turn!==barnTurn)return
  app.lastView=0;drawBarn(performance.now(),0);canvas.classList.remove('away')
 }catch(error){console.error(error);if(turn===barnTurn)toast(tr`The stable could not be shown. Your choices still count.`)}
}
export function drawBarn(now:number,dt:number){
 const tall=innerWidth<innerHeight*.9,box=ui.querySelector('.fitting .sheet')?.getBoundingClientRect()
 if(!app.barn||!box)return
 app.barn.margin(tall?0:clip(box.right/innerWidth,0,.6),tall?clip(1-box.top/innerHeight,0,.7):0)
 app.barn.draw(now*.001,dt,innerWidth,innerHeight,app.cfg.reduced);app.lastView=now
}
export function closeBarn(){
 barnTurn++
 const shown=leaveStable()
 if(app.barn){
  if(shown!==undefined&&!canvas.classList.contains('away'))keepHead(shown,()=>app.barn!.portrait(canvas,innerWidth,innerHeight))
  app.barn.dispose()
 }
 app.barn=undefined;canvas.classList.remove('away');app.menuDirty=true
}
// What the buttons do.
// From the first page the way leads to the yard, where the horses live. The
// wardrobe is one step further, or right here when a pair is dressed for a show.
on('stable',()=>{if(app.screen==='circuit'){app.stableFrom='circuit';stable()}else action('yard')})
onScreen('stable',{open:()=>stable()})
onScreen('stable',{frame(now,dt){
 if(input.pull)app.barn?.zoom(Math.exp(-input.pull*Math.min(dt,.05)*1.6))
 // On the software renderer the pair moves only while something changes.
 if(app.barn&&!canvas.classList.contains('away')&&now-app.lastView>=(app.barn.moving?app.view.software?40:gaps[app.cfg.fps]:app.cfg.reduced?1e9:app.view.software?650:gaps[app.cfg.fps])&&canDraw()){
  discardDraw();drawBarn(now,app.lastView?(now-app.lastView)/1000:.016)
  if(app.view.software)app.pendingDraw=firstView(app.view.r)
 }
 if(!app.calibrating)app.audio.loop(true,undefined)
}})
