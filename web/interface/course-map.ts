// The course as a bare white line, lower right: the bars are the fences, the dot
// is the pair, a fence with a fault is red. The gate of the ring is always below.
// A real course crosses itself many times, so the whole of it is thin and only
// the stretch to the next two fences is strong. Across country it is the loop.
import './course-map.css'
import {tr} from '../../content/text'
import type {Course,P} from '../../content/courses'
import {Happens} from '../../content/ride-events'
import type {RideEvent} from '../sim'
import {following,ridden} from './ahead'
export const mapHtml=`<div id="radar" role="img" aria-label="${tr`Course map`}" hidden></div>`
type Drawn={box:HTMLElement,route:P[],at:number[],px:(p:readonly number[])=>[number,number],ahead:SVGPathElement[],dot:SVGGElement,ghost:SVGGElement,bars:Map<number,SVGPathElement>,next:number,wrong:number}
let now:Drawn|undefined
const trace=(list:[number,number][])=>list.map(([x,y],i)=>(i?'L':'M')+x.toFixed(1)+' '+y.toFixed(1)).join('')
const {hypot,max,min}=Math
// Where on the line each gate stands.
export function stands(c:Course,route:P[]){
 let from=0
 return c.g.map(g=>{let best=Infinity,i=from;for(let j=from;j<route.length;j++){const d=hypot(route[j][0]-g.p[0],route[j][1]-g.p[1]);if(d<best-1e-6){best=d;i=j}else if(best<2&&d>best+12)break}if(best<6)from=i;return i})
}
function draw(box:HTMLElement,c:Course,route:P[],wide:boolean):Drawn{
 const ends=[...route,c.spawn as P],xs=ends.map(p=>p[0]),ys=ends.map(p=>p[1]),l=min(...xs),b=min(...ys),w=max(...xs)-l,h=max(...ys)-b
 // As large as its corner allows, in units of which 100 are 5 letters high.
 const xc=c.mode===2,k=min((xc?236:196)/w,(xc?250:236)/h),W=w*k+28,H=h*k+28,px=(p:readonly number[]):[number,number]=>[14+(p[0]-l)*k,H-14-(p[1]-b)*k]
 const at=stands(c,route)
 const gates=c.g.map((g,i)=>({g,i})).filter(({g,i})=>g.k&&ridden(c,i,wide)),half=xc?6.5:8.5
 const bar=({g}:{g:Course['g'][number]})=>{const [x,y]=px([g.p[0]+g.d[0]*g.l/2,g.p[1]+g.d[1]*g.l/2]);return `M${(x-g.d[1]*half).toFixed(1)} ${(y-g.d[0]*half).toFixed(1)}L${(x+g.d[1]*half).toFixed(1)} ${(y+g.d[0]*half).toFixed(1)}`}
 const thin=route.filter((_,i)=>!(i%(xc?6:3))||i===route.length-1).map(px),bars=gates.map(q=>[q.i,bar(q)] as const),all=trace(thin)
 box.innerHTML=`<svg viewBox="0 0 ${W.toFixed(0)} ${H.toFixed(0)}" style="width:${(W/20).toFixed(2)}em;height:${(H/20).toFixed(2)}em"><path class="under" d="${all}"/><path class="all" d="${all}"/><path class="ahead under"/><path class="ahead"/>${bars.map(q=>`<path class="bar under" d="${q[1]}"/>`).join('')}${bars.map(q=>`<path class="bar" data-gate="${q[0]}" d="${q[1]}"/>`).join('')}<g class="ghost" style="display:none"><circle r="5"/></g><g class="dot"><circle r="8.6"/><circle r="6"/></g></svg>`
 return {box,route,at,px,ahead:[...box.querySelectorAll<SVGPathElement>('.ahead')],dot:box.querySelector('.dot')!,ghost:box.querySelector('.ghost')!,bars:new Map([...box.querySelectorAll<SVGPathElement>('[data-gate]')].map(e=>[+e.dataset.gate!,e])),next:-1,wrong:-1}
}
const bad:number[]=[Happens.Rail,Happens.Refusal,Happens.Water,14]
export function courseMap(c:Course,route:P[],s:Float32Array,events:RideEvent[],next:number,wide:boolean,ghost?:Float32Array){
 const box=document.getElementById('radar');if(!box)return
 if(now?.box!==box||now.route!==route||!box.firstChild)now=draw(box,c,route,wide)
 const m=now
 if(m.next!==next){
  // Before the start the first two fences count, not the line of the start.
  m.next=next;if(!c.g[next].k&&!c.g[next].num)next=following(c,next,wide)
  const two=following(c,next,wide),a=c.g[next-1]?.k?m.at[next-1]:0,b=m.at[two<0?next:two]
  const d=trace(m.route.slice(a,b+1).filter((_,i,all)=>!(i%2)||i===all.length-1).map(m.px))
  for(const e of m.ahead)e.setAttribute('d',d)
  for(const [i,e] of m.bars){e.classList.toggle('done',i<next);e.classList.toggle('on',i===next||i===two)}
 }
 if(m.wrong!==events.length){m.wrong=events.length;for(const e of events)if(bad.includes(e.type))m.bars.get(e.index)?.classList.add('bad')}
 const put=(e:SVGGElement,p:Float32Array)=>{const [x,y]=m.px([p[1],p[2]]);e.setAttribute('transform',`translate(${x.toFixed(1)} ${y.toFixed(1)})`)}
 put(m.dot,s);if(ghost?.length)put(m.ghost,ghost)
 m.ghost.style.display=ghost?.length?'':'none'
}
