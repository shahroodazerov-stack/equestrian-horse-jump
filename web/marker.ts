// The number over the next fence. It hangs above the right-hand wing, beside
// the red flag, and waits at the edge of the picture when the fence is out of
// sight.
import {Vector3,type PerspectiveCamera} from 'three'
import {label,terrain,type Course} from '../content/courses'
import {el} from './ui'
import {clip} from './mesh'
import type {Approach} from './stride'
const at=new Vector3()
let x=0,y=0,index=-1,html=''
export function hideMark(){const m=el('mark');if(m)m.hidden=true;index=-1}
export function mark(c:Course,i:number,s:Float32Array,eye:PerspectiveCamera,a?:Approach,far=5.4){
 const box=el('mark'),g=c.g[i]
 if(!box||!g)return hideMark()
 const [du,dv]=g.d,side=g.w/2+(g.k?.3:0),u=g.p[0]+dv*side,v=g.p[1]-du*side
 at.set(u,(c.mode===2?terrain(u,v):0)+(g.k?Math.max(1.25,g.h)+.95:2.5),-v)
 const away=Math.hypot(g.p[0]-s[1],g.p[1]-s[2])
 at.applyMatrix4(eye.matrixWorldInverse)
 const behind=at.z>-.5
 at.applyMatrix4(eye.projectionMatrix)
 const w=innerWidth,h=innerHeight,pad=Math.max(48,Math.min(w,h)*.075)
 let px=(at.x*.5+.5)*w,py=(.5-at.y*.5)*h
 const off=behind||px<pad||px>w-pad
 if(off){const right=behind?at.x<0:px>w/2;px=right?w-pad:pad;py=h*.42;box.dataset.edge=right?'right':'left'}
 else delete box.dataset.edge
 py=clip(py,h*.13,h*.72)
 const jump=index!==i||box.hidden
 index=i;x=jump?px:x+(px-x)*(off?.25:1);y=jump?py:y+(py-y)*(off?.25:.6)
 const near=!!a&&a.last&&a.strides<far,strides=near?Math.max(1,Math.ceil(a.strides-.08)):0
 const name=g.k?label(g).replace(' • wide',''):g.num?'Finish':'Start'
 const next=`<b>${name}</b>`+(strides?'<i class="pips">'+'<i></i>'.repeat(strides)+'</i>':away>9?`<span>${Math.round(away)} m</span>`:'')
 if(next!==html||!box.firstChild){box.innerHTML=next;html=next}
 box.hidden=false
 box.classList.toggle('ready',!!a?.ready&&a.last)
 // It gives way once the horse is under the fence.
 box.style.opacity=String(off?1:clip((away-3.4)/2.2))
 box.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`
}
