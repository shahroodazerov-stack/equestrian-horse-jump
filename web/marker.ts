// The number of the next fence. What stands there and how high says the plate at the top
// (interface/next-up.ts). It is planted on the outer edge of the
// right-hand wing like a flag on its stick: the stem leads the eye from the
// number to the fence, and the plate hangs outwards, so that neither the rails
// nor the way between the wings is ever covered. Out of sight it waits at the
// edge of the picture on the side where the fence is.
import {Vector3,type PerspectiveCamera} from 'three'
import {tr} from '../content/text'
import {label,groundAt,type Course} from '../content/courses'
import './interface/marker.css'
import {el} from './ui'
import {clip} from './mesh'
import type {Approach} from './stride'
const foot=new Vector3(),top=new Vector3()
const markPos={x:0,y:0,stem:0}
let x=0,y=0,stem=0,index=-1,html=''
let hudEl:HTMLElement|null=null,markBox:HTMLElement|null=null,stemEl:HTMLElement|null=null,noteEl:HTMLElement|null=null,overheadEl:HTMLElement|null=null
let viewW=0,viewH=0,noteWide=0,noteH=0,noteLow=0
let lastHidden:boolean|null=null,lastReady:boolean|null=null,lastLeft:boolean|null=null,lastEdge='',lastOp1000=-1,lastStem10=-1,lastX10=NaN,lastY10=NaN
let lastCourse:Course|null=null,lastFenceIdx=-1
const ro=typeof ResizeObserver!=='undefined'?new ResizeObserver(entries=>{
 if(!hudEl||!hudEl.isConnected){resetMark();return}
 let noteTouched=false
 for(let i=0;i<entries.length;i++){
  const e=entries[i],t=e.target,box=e.borderBoxSize?.[0]
  const w=box?box.inlineSize:e.contentRect.width,h=box?box.blockSize:e.contentRect.height
  if(t===hudEl){viewW=w;viewH=h;noteTouched=true}
  else if(t===overheadEl){noteTouched=true}
  else if(t===noteEl){noteWide=w;noteH=h;noteTouched=true}
 }
 if(noteTouched&&noteEl){
  if(!noteEl.hidden&&noteEl.firstChild!==null&&noteH>0){
   const q=noteEl.getBoundingClientRect()
   noteLow=q.height&&q.top<(viewH||innerHeight)*.5?q.bottom+8:0
  }else noteLow=0
 }
}):null
export function resetMark(){
 ro?.disconnect()
 hudEl=markBox=stemEl=noteEl=overheadEl=null
 viewW=viewH=noteWide=noteH=noteLow=0
 index=-1;html='';lastHidden=lastReady=lastLeft=null;lastEdge='';lastOp1000=-1;lastStem10=-1;lastX10=lastY10=NaN
 lastCourse=null;lastFenceIdx=-1
}
export function bindMark(hud:HTMLElement|null,box:HTMLElement|null,note:HTMLElement|null){
 resetMark()
 if(!hud)return
 hudEl=hud;markBox=box;noteEl=note;overheadEl=note?.parentElement??null
 viewW=typeof innerWidth!=='undefined'?innerWidth:0;viewH=typeof innerHeight!=='undefined'?innerHeight:0
 if(ro){
  ro.observe(hudEl)
  if(overheadEl)ro.observe(overheadEl)
  if(noteEl)ro.observe(noteEl)
 }
}
export function hideMark(){
 const m=markBox?.isConnected?markBox:el('mark')
 if(m&&lastHidden!==true){m.hidden=true;lastHidden=true}
 index=-1
}
// The corner of the plate on its stick, for others who need room beside it.
export const markAt=()=>{if(index<0)return undefined;markPos.x=x;markPos.y=y;markPos.stem=stem;return markPos}
// A sentence in the middle of the picture has its place to itself: in a small window the plate of a
// fence straight ahead lay on it.
// Geometry is cached via ResizeObserver so reading it inside rAF never triggers a synchronous layout reflow.
function below(at:number){
 if(!noteEl||noteEl.hidden||noteEl.firstChild===null||!noteLow)return 0
 return Math.abs(at-(viewW||innerWidth)*.5)>noteWide*.5+plate?0:noteLow
}
const plate=44
export function mark(c:Course,i:number,s:Float32Array,eye:PerspectiveCamera,a?:Approach){
 if(!markBox||!markBox.isConnected){
  const box=el('mark');if(!box)return hideMark()
  bindMark(el('hud'),box,el('note'))
 }
 const box=markBox!,g=c.g[i]
 if(!box||!g)return hideMark()
 // Wings stand 28 cm outside the rails and are as high as a man's chest.
 const du=g.d[0],dv=g.d[1],side=g.w*.5+(g.k?c.mode===2?.12:.62:0),u=g.p[0]+dv*side,v=g.p[1]-du*side,ground=c.mode===2?groundAt(c,u,v):0
 const wing=g.k?c.mode===2?Math.max(.9,g.h+.1):Math.max(1.32,g.h+.06):2.3
 foot.set(u,ground+wing,-v);top.set(u,ground+wing+(g.k?.62:.3),-v)
 const away=Math.hypot(g.p[0]-s[1],g.p[1]-s[2])
 const w=viewW||innerWidth,h=viewH||innerHeight,pad=Math.max(48,Math.min(w,h)*.075)
 foot.applyMatrix4(eye.matrixWorldInverse)
 const fBehind=foot.z>-.5
 foot.applyMatrix4(eye.projectionMatrix)
 const fx=(foot.x*.5+.5)*w,fy=(.5-foot.y*.5)*h
 top.applyMatrix4(eye.matrixWorldInverse)
 top.applyMatrix4(eye.projectionMatrix)
 const ty=(.5-top.y*.5)*h
 const right=eye.matrixWorldInverse.elements,outward=dv*right[0]+du*right[8]>=0 // Outside is to the right, or to the left from behind.
 // Far away the stem keeps a length that can be seen.
 let px=fx,py=Math.min(ty,fy-h*.034),length=fy-py
 const off=fBehind||px<pad||px>w-pad
 let edge=''
 if(off){const way=fBehind?fx<w*.5:px>w*.5;px=way?w-pad:pad;py=h*.42;length=0;edge=way?'right':'left'}
 if(edge!==lastEdge){
  lastEdge=edge
  if(edge)box.dataset.edge=edge;else delete box.dataset.edge
 }
 const low=clip(py,Math.max(h*.13,below(px)),h*.72);if(low!==py){length=Math.max(0,length+py-low);py=low}
 const jump=index!==i||lastHidden===true,soft=jump?1:off?.25:.6
 index=i;x+=(px-x)*soft;y+=(py-y)*soft;stem+=(length-stem)*soft
 if(c!==lastCourse||i!==lastFenceIdx||!stemEl){
  lastCourse=c;lastFenceIdx=i
  const name=g.k?label(g).replace(' • wide',''):g.num?tr`Finish`:tr`Start`
  const next=`<i class="stem"></i><div><b>${name}</b></div>`
  if(next!==html||!box.firstChild){
   box.innerHTML=next;html=next
   stemEl=box.firstElementChild as HTMLElement|null
   if(stemEl){stemEl.style.height='1px';stemEl.style.transformOrigin='0 0';stemEl.style.willChange='transform'}
   lastStem10=-1
  }
 }
 if(lastHidden!==false){box.hidden=false;lastHidden=false}
 const isReady=!!a?.ready&&a.last
 if(isReady!==lastReady){lastReady=isReady;box.classList.toggle('ready',isReady)}
 const isLeft=!off&&!outward
 if(isLeft!==lastLeft){lastLeft=isLeft;box.classList.toggle('left',isLeft)}
 // It gives way as soon as the board of the fence itself can be read.
 const op=off?1:clip((away-(c.mode===2?6:19))/5),op1000=Math.round(op*1000)
 if(op1000!==lastOp1000){lastOp1000=op1000;box.style.opacity=op1000===1000?'1':op1000===0?'0':String(op1000/1000)}
 const stem10=Math.round(stem*10)
 if(stem10!==lastStem10&&stemEl){lastStem10=stem10;stemEl.style.transform=`scaleY(${(stem10/10).toFixed(1)})`}
 const x10=Math.round(x*10),y10=Math.round(y*10)
 if(x10!==lastX10||y10!==lastY10){lastX10=x10;lastY10=y10;box.style.transform=`translate3d(${(x10/10).toFixed(1)}px,${(y10/10).toFixed(1)}px,0)`}
}
