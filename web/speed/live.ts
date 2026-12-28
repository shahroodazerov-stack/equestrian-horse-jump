// F3 shows in a corner how fast the game runs right now, and hides it again. The speed
// test (feature.ts) measures a whole computer. This is for looking while somebody rides.
import {app} from '../app/state'
import {EngineTimes,engineIs,engineMegabytes} from './engine-times'
import {share} from './sums'
const kept=600,box=document.createElement('pre'),times=new EngineTimes(),gaps:number[]=[],script:number[]=[]
let on=false,last=0,told=0,calls=0,triangles=0,undo=()=>{}
const keep=(l:number[],v:number)=>{l.push(v);if(l.length>kept)l.shift()}
const n=(v:number|undefined,d=1)=>v===undefined||!Number.isFinite(v)?'-':v.toFixed(d)
// The stage is built anew for another place, and then its draw is another one too.
function hold(){
 const {view}=app,own=view.draw,{info}=view.r;info.autoReset=false
 const mine:typeof own=(...of)=>{info.reset();const at=performance.now();try{return own(...of)}finally{keep(script,performance.now()-at);calls=info.render.calls;triangles=info.render.triangles;times.picture();const now=performance.now();if(last&&now-last<1000)keep(gaps,now-last);last=now}}
 view.draw=mine;undo=()=>{if(view.draw===mine)view.draw=own;info.autoReset=true}
 return view
}
export function words(){
 const total=gaps.reduce((a,b)=>a+b,0),parts=times.parts(),gl=app.view.r.getContext()
 return [
  `${n(1000*gaps.length/total,0)} pictures a second, 99 of 100 within ${n(share(gaps,.99))} ms, the longest ${n(gaps.length?Math.max(...gaps):NaN)}`,
  `Script ${n(share(script,.5))} ms, 99 of 100 within ${n(share(script,.99))}`,
  `Card ${n(app.view.card.ms)} ms, ${app.view.gpu}`,
  `${calls} draws, ${n(triangles/1e6,2)} M triangles, ${gl.drawingBufferWidth} × ${gl.drawingBufferHeight}`,
  `Engine ${engineIs()}, ${n(engineMegabytes(),0)} MB`,
  ...parts.slice(0,8).map(([k,v])=>`  ${k.padEnd(18)}${n(v,3)}`)
 ].join('\n')
}
let view:typeof app.view|undefined
function look(now:number){
 if(!on)return
 if(view!==app.view){undo();view=hold()}
 if(now-told>500){told=now;box.textContent=words()}
 requestAnimationFrame(look)
}
export function show(want:boolean){
 if(want===on||want&&!app.view)return;on=want
 if(!on){undo();view=undefined;times.end();box.remove();return}
 gaps.length=script.length=0;last=told=0;times.begin();box.id='speed-live';box.textContent='';document.body.append(box);requestAnimationFrame(look)
}
if(typeof window!=='undefined')window.addEventListener('keydown',e=>{if(e.code!=='F3'||e.ctrlKey||e.metaKey||e.altKey)return;e.preventDefault();if(!e.repeat)show(!on)})
