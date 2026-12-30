// The course on a small plate, lower left: what is ridden in the colour of the rider, what is
// left in grey, the bars are the fences, the dot is the pair, a fence with a fault is red. The
// gate of the ring is always below. A real course crosses itself many times, so only the next
// fence has its number. Across country it is the loop.
import './course-map.css'
import {tr} from '../../content/text'
import {label,type Course,type P} from '../../content/courses'
import {Happens} from '../../content/ride-events'
import type {RideEvent} from '../sim'
import {following,ridden} from './ahead'
export const mapHtml=`<div id="radar" role="img" aria-label="${tr`Course map`}" hidden></div>`
type Drawn={
 box:HTMLElement,route:P[],at:number[],l:number,b:number,k:number,H:number,px:(p:readonly number[])=>[number,number],
 been:SVGPathElement,far:number[],no:SVGTextElement,plain:[number,number][],size:[number,number],
 dot:SVGGElement,ghost:SVGGElement,bars:Map<number,SVGPathElement>,next:number,wrong:number,
 dotX:number,dotY:number,ghostOn:boolean,ghostX:number,ghostY:number,been10:number
}
let now:Drawn|undefined,radarEl:HTMLElement|null=null
export function resetCourseMap(){now=undefined;radarEl=null}
export function bindCourseMap(box:HTMLElement|null){now=undefined;radarEl=box}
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
 box.innerHTML=`<svg viewBox="0 0 ${W.toFixed(0)} ${H.toFixed(0)}" style="width:${(W/20).toFixed(2)}em;height:${(H/20).toFixed(2)}em"><path class="all" d="${all}"/><path class="been" d="${all}" stroke-dasharray="0 9999"/>${bars.map(q=>`<path class="bar" data-gate="${q[0]}" d="${q[1]}"/>`).join('')}<g class="ghost" style="display:none;will-change:transform"><circle r="5"/></g><g class="dot" style="will-change:transform"><circle r="8.4"/><circle r="5"/></g><text></text></svg>`
 const far=[0];for(let i=1;i<route.length;i++)far.push(far[i-1]+hypot(route[i][0]-route[i-1][0],route[i][1]-route[i-1][1])*k)
 return {box,route,at,l,b,k,H,px,been:box.querySelector('.been')!,far,no:box.querySelector('text')!,plain:thin,size:[W,H],dot:box.querySelector('.dot')!,ghost:box.querySelector('.ghost')!,bars:new Map([...box.querySelectorAll<SVGPathElement>('[data-gate]')].map(e=>[+e.dataset.gate!,e])),next:-1,wrong:-1,dotX:NaN,dotY:NaN,ghostOn:false,ghostX:NaN,ghostY:NaN,been10:0}
}
const isBad=(t:number)=>t===Happens.Rail||t===Happens.Refusal||t===Happens.Water||t===14
export function courseMap(c:Course,route:P[],s:Float32Array,events:RideEvent[],next:number,wide:boolean,ghost?:Float32Array,j=0){
 const box=radarEl?.isConnected?radarEl:(radarEl=document.getElementById('radar'));if(!box)return
 if(now?.box!==box||now.route!==route||!box.firstChild)now=draw(box,c,route,wide)
 const m=now
 if(m.next!==next){
  // Before the start the first fence counts, not the line of the start.
  m.next=next;if(!c.g[next].k&&!c.g[next].num)next=following(c,next,wide)
  const g=c.g[next];if(!g?.k)m.no.textContent=''
  else{
   // Its number stands on the side where the line leaves it most room.
   const [x,y]=m.px(g.p),free=(q:[number,number])=>min(q[0]-11,m.size[0]-11-q[0],q[1]-11,m.size[1]-11-q[1])<0?-1:min(...m.plain.map(p=>hypot(p[0]-q[0],p[1]-q[1])))
   let best:[number,number]=[x,y-22],most=-2;for(let a=0;a<16;a++){const q:[number,number]=[x+24*Math.sin(a*Math.PI/8),y-22*Math.cos(a*Math.PI/8)],v=free(q);if(v>most+.5){most=v;best=q}}
   m.no.textContent=label(g).replace(/ .*/,'');m.no.setAttribute('x',best[0].toFixed(1));m.no.setAttribute('y',best[1].toFixed(1))
  }
  for(const [i,e] of m.bars){e.classList.toggle('done',i<next);e.classList.toggle('on',i===next)}
 }
 if(m.wrong!==events.length){
  const from=events.length>m.wrong&&m.wrong>=0?m.wrong:0
  m.wrong=events.length
  for(let k=from;k<events.length;k++){const e=events[k];if(isBad(e.type))m.bars.get(e.index)?.classList.add('bad')}
 }
 const dx=14+(s[1]-m.l)*m.k,dy=m.H-14-(s[2]-m.b)*m.k,qx=Math.round(dx*10),qy=Math.round(dy*10)
 if(qx!==m.dotX||qy!==m.dotY){m.dotX=qx;m.dotY=qy;m.dot.style.transform=`translate3d(${(qx/10).toFixed(1)}px,${(qy/10).toFixed(1)}px,0)`}
 const farVal=s[25]<0?0:(m.far[min(j,m.far.length-1)]??0),b10=Math.round(farVal*10)
 if(b10!==m.been10){m.been10=b10;m.been.setAttribute('stroke-dasharray',`${(b10/10).toFixed(1)} 9999`)}
 const gOn=!!ghost?.length
 if(gOn!==m.ghostOn){m.ghostOn=gOn;m.ghost.style.display=gOn?'':'none'}
 if(gOn){
  const gx=14+(ghost![1]-m.l)*m.k,gy=m.H-14-(ghost![2]-m.b)*m.k,gqx=Math.round(gx*10),gqy=Math.round(gy*10)
  if(gqx!==m.ghostX||gqy!==m.ghostY){m.ghostX=gqx;m.ghostY=gqy;m.ghost.style.transform=`translate3d(${(gqx/10).toFixed(1)}px,${(gqy/10).toFixed(1)}px,0)`}
 }
}
