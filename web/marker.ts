// The number of the next fence. It is planted on the outer edge of the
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
let x=0,y=0,stem=0,index=-1,html='',em=16
export function hideMark(){const m=el('mark');if(m)m.hidden=true;index=-1}
// The corner of the plate on its stick, for others who need room beside it.
export const markAt=()=>index<0?undefined:{x,y,stem}
export function mark(c:Course,i:number,s:Float32Array,eye:PerspectiveCamera,a?:Approach,far=5.4){
 const box=el('mark'),g=c.g[i]
 if(!box||!g)return hideMark()
 // Wings stand 28 cm outside the rails and are as high as a man's chest.
 const [du,dv]=g.d,side=g.w/2+(g.k?c.mode===2?.12:.62:0),u=g.p[0]+dv*side,v=g.p[1]-du*side,ground=c.mode===2?groundAt(c,u,v):0
 const wing=g.k?c.mode===2?Math.max(.9,g.h+.1):Math.max(1.32,g.h+.06):2.3
 foot.set(u,ground+wing,-v);top.set(u,ground+wing+(g.k?.62:.3),-v)
 const away=Math.hypot(g.p[0]-s[1],g.p[1]-s[2])
 const w=innerWidth,h=innerHeight,pad=Math.max(48,Math.min(w,h)*.075)
 const project=(p:Vector3)=>{p.applyMatrix4(eye.matrixWorldInverse);const behind=p.z>-.5;p.applyMatrix4(eye.projectionMatrix);return {behind,x:(p.x*.5+.5)*w,y:(.5-p.y*.5)*h}}
 const right=eye.matrixWorldInverse.elements,outward=dv*right[0]+du*right[8]>=0 // Outside is to the right, or to the left from behind.
 const f=project(foot),t=project(top)
 // Far away the stem keeps a length that can be seen.
 let px=f.x,py=Math.min(t.y,f.y-h*.034),length=f.y-py
 const off=f.behind||px<pad||px>w-pad
 if(off){const way=f.behind?f.x<w/2:px>w/2;px=way?w-pad:pad;py=h*.42;length=0;box.dataset.edge=way?'right':'left'}
 else delete box.dataset.edge
 const low=clip(py,h*.13,h*.72);if(low!==py){length=Math.max(0,length+py-low);py=low}
 const jump=index!==i||box.hidden,soft=jump?1:off?.25:.6
 if(index!==i)em=parseFloat(getComputedStyle(box).fontSize)||16
 index=i;x+=(px-x)*soft;y+=(py-y)*soft;stem+=(length-stem)*soft
 const near=!!a&&a.last&&a.strides<far,strides=near?Math.max(1,Math.ceil(a.strides-.08)):0
 const name=g.k?label(g).replace(' • wide',''):g.num?tr`Finish`:tr`Start`
 const next=`<i class="stem"></i><div><b>${name}</b>`+(strides?'<i class="pips">'+'<i></i>'.repeat(strides)+'</i>':away>9?`<span>${Math.round(away)} m</span>`:'')+'</div>'
 if(next!==html||!box.firstChild){box.innerHTML=next;html=next}
 box.hidden=false
 box.classList.toggle('ready',!!a?.ready&&a.last)
 box.classList.toggle('left',!off&&!outward)
 // On a narrow window the strides stand over the number, not beside it.
 box.classList.toggle('tight',!off&&(outward?w-px:px)<8.6*em)
 // It gives way once the horse is under the fence.
 box.style.opacity=String(off?1:clip((away-3.4)/2.2))
 box.style.setProperty('--stem',stem.toFixed(1)+'px')
 box.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`
}
