// The number of the next fence, and for its first three seconds in sight what stands there and
// how high. It is planted on the outer edge of the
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
import {kindOf,partsOf,signOf,tallOf} from './interface/ahead'
import type {Approach} from './stride'
const foot=new Vector3(),top=new Vector3()
let x=0,y=0,stem=0,index=-1,html='',spent=0,tick=0,wide=0
const long=3*120 // ticks
export function hideMark(){const m=el('mark');if(m)m.hidden=true;index=-1}
// The corner of the plate on its stick, for others who need room beside it.
export const markAt=()=>index<0?undefined:{x,y,stem}
// A sentence in the middle of the picture has its place to itself: in a small window the plate of a
// fence straight ahead lay on it.
function below(at:number){
 const n=el('note');if(!n?.textContent||n.hidden||Math.abs(at-innerWidth/2)>n.offsetWidth/2+plate)return 0
 // Along the lower edge it is in nobody's way: there it once pulled the number of the fence down with it.
 const q=n.getBoundingClientRect();return q.height&&q.top<innerHeight/2?q.bottom+8:0
}
const plate=44
// 1.36 m behind the sign of a fence with one row of rails or two, and whether another follows at once.
function whatOf(c:Course,i:number){
 const g=c.g[i],all=partsOf(c,i,!!g.alt)
 return `<span>${signOf(g)?signOf(g)+tallOf(g)+' m':[kindOf(g),tallOf(g)].filter(Boolean).join(', ')}${all.length>1&&all[0]===i?', '+(all.length>2?tr`treble`:tr`double`):''}</span>`
}
export function mark(c:Course,i:number,s:Float32Array,eye:PerspectiveCamera,a?:Approach,what=true,number=true){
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
 const low=clip(py,Math.max(h*.13,below(px)),h*.72);if(low!==py){length=Math.max(0,length+py-low);py=low}
 const jump=index!==i||box.hidden,soft=jump?1:off?.25:.6
 if(index!==i)spent=0
 index=i;x+=(px-x)*soft;y+=(py-y)*soft;stem+=(length-stem)*soft
 const name=g.k?label(g).replace(' • wide',''):g.num?tr`Finish`:tr`Start`
 const next=`<i class="stem"></i><div>${number?`<b>${name}</b>`:''}${what&&g.k?whatOf(c,i):''}</div>`
 if(next!==html||!box.firstChild){box.innerHTML=next;html=next;wide=box.querySelector('span')?.scrollWidth??0}
 // It opens where there is room for it, for three seconds in all.
 const room=outward?px+plate+wide<w-pad/2:px-plate-wide>pad/2,open=!!wide&&!off&&room&&spent<long,gone=s[0]-tick
 if(open&&gone>0&&gone<60)spent+=gone
 tick=s[0]
 box.classList.toggle('open',open);box.hidden=!number&&!open
 box.classList.toggle('ready',!!a?.ready&&a.last)
 box.classList.toggle('left',!off&&!outward)
 // It gives way as soon as the board of the fence itself can be read.
 box.style.opacity=String(off?1:clip((away-(c.mode===2?6:19))/5))
 box.style.setProperty('--stem',stem.toFixed(1)+'px')
 box.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`
}
