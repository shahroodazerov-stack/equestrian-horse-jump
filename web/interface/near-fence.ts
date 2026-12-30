// The last three strides before a fence and the jump belong to the horse. Score, plan, standings and
// the plate of the fence step back until he has landed, and then they are there with what the jump was
// worth. Only the beat of the legs stays, with no plate behind it and right over the helmet, so that
// whoever looks at it sees the ears and the top rail as well.
import {Vector3,type PerspectiveCamera} from 'three'
import {app} from '../app/state'
import {clip} from '../mesh'
import {el} from '../ui'
import {strides} from './steps-back'
import './near-fence.css'
import './one-line.css'
const helmet=2.66 // metres over the ground in a canter
const head=new Vector3()
const near=strides()
let hudEl:HTMLElement|null=null,beatEl:HTMLElement|null=null,overheadEl:HTMLElement|null=null,nextupEl:HTMLElement|null=null
let viewW=0,viewH=0,ovCenterX=0,ovTop=0,nextupH=0,beatH=28,beatTopMeasured=-1,nextupHiddenAtMeasure=false
let lastOn:boolean|null=null,lastTx=NaN,lastTy=NaN,hasTransform=false
const ro=typeof ResizeObserver!=='undefined'?new ResizeObserver(entries=>{
 if(!hudEl||!hudEl.isConnected){resetNearFence();return}
 for(let i=0;i<entries.length;i++){
  const e=entries[i],t=e.target,box=e.borderBoxSize?.[0]
  const w=box?box.inlineSize:e.contentRect.width,h=box?box.blockSize:e.contentRect.height
  if(t===hudEl){viewW=w;viewH=h}
  else if(t===nextupEl){if(h>0)nextupH=h}
  else if(t===beatEl){if(h>0)beatH=h}
 }
 if(overheadEl){const at=overheadEl.getBoundingClientRect();ovCenterX=at.left+at.width*.5;ovTop=at.top}
 if(beatEl&&!beatEl.hidden&&beatH>0){beatTopMeasured=beatEl.offsetTop;beatH=beatEl.offsetHeight||beatH;nextupHiddenAtMeasure=!!nextupEl?.hidden}
}):null
export function resetNearFence(){
 ro?.disconnect()
 hudEl=beatEl=overheadEl=nextupEl=null
 viewW=viewH=ovCenterX=ovTop=nextupH=0;beatH=28;beatTopMeasured=-1;nextupHiddenAtMeasure=false
 lastOn=null;lastTx=lastTy=NaN;hasTransform=false
}
export function bindNearFence(hud:HTMLElement|null,beat:HTMLElement|null,nextup:HTMLElement|null){
 resetNearFence()
 if(!hud)return
 hudEl=hud;beatEl=beat;nextupEl=nextup;overheadEl=beat?.parentElement??null
 viewW=typeof innerWidth!=='undefined'?innerWidth:0;viewH=typeof innerHeight!=='undefined'?innerHeight:0
 ovCenterX=viewW*.5;ovTop=Math.max(viewH*.05,14);nextupH=62;beatH=28
 if(beatEl)beatEl.style.willChange='transform'
 if(ro){
  ro.observe(hudEl)
  if(overheadEl)ro.observe(overheadEl)
  if(nextupEl)ro.observe(nextupEl)
  if(beatEl)ro.observe(beatEl)
 }
}
export function nearFence(eye:PerspectiveCamera){
 if(!hudEl||!hudEl.isConnected){
  const box=el('hud');if(!box)return
  bindNearFence(box,el('beat'),el('nextup'))
 }
 const box=hudEl!;if(!box)return
 const run=app.run,s=run.s,on=near(s,app.screen==='riding'&&!run.replaying&&!run.judge&&!s[29])
 if(on!==lastOn){lastOn=on;box.classList.toggle('near',on)}
 const beat=beatEl
 if(!on){
  if(hasTransform&&beat){beat.style.transform='';hasTransform=false;lastTx=lastTy=NaN}
  return
 }
 if(!beat||beat.hidden)return
 // A camera that does not see the rider has the beat in the middle, a third down.
 head.set(s[1],s[33]+helmet,-s[2]).applyMatrix4(eye.matrixWorldInverse);const seen=head.z<-1.5;head.applyMatrix4(eye.projectionMatrix)
 const w=viewW||innerWidth,h=viewH||innerHeight
 const x=seen?clip(head.x*.5+.5,.2,.8)*w:w*.5,y=seen?clip((.5-head.y*.5)*h,h*.09,h*.42):h*.33
 const curNextHidden=!!nextupEl?.hidden
 const beatTop=beatTopMeasured>=0&&curNextHidden===nextupHiddenAtMeasure?beatTopMeasured:(curNextHidden?0:nextupH)
 const tx=Math.round((x-(ovCenterX||w*.5))*10)/10
 const ty=Math.round((y-ovTop-beatTop-beatH)*10)/10
 if(tx!==lastTx||ty!==lastTy){
  lastTx=tx;lastTy=ty;hasTransform=true
  beat.style.transform=`translate3d(${tx.toFixed(1)}px,${ty.toFixed(1)}px,0)`
 }
}
