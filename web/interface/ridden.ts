// The line that was ridden, large, straight on the shade: from above and true to
// scale, blue where it was slow and orange where it was fast. The ring lies on its
// side, because the picture is wider than high. Fences are white bars, the one
// that cost something is red, and the chosen one stands on the board.
import type {Course,Gate} from '../../content/courses'
import {tr} from '../../content/text'
import {nameOf} from './account'
import {runs} from './plan'
import type {Point} from './trace'
type Box={px:(x:number,y:number)=>[number,number],scale:number,w:number,h:number}
const width=1000,n=(v:number)=>v.toFixed(1)
function frame(c:Course):Box{
 if(c.mode!==2){const scale=width/120;return {scale,w:width,h:90*scale,px:(x,y)=>[(y+60)*scale,(x+45)*scale]}}
 // Open country is as large as its own loop, and turned if it is higher than wide.
 const xs=[...c.route.map(p=>p[0]),...c.g.map(g=>g.p[0])],ys=[...c.route.map(p=>p[1]),...c.g.map(g=>g.p[1])]
 const l=Math.min(...xs),b=Math.min(...ys),across=Math.max(...xs)-l,up=Math.max(...ys)-b,lies=up>across,m=.07*Math.max(across,up),scale=width/(Math.max(across,up)+2*m)
 return lies?{scale,w:width,h:(across+2*m)*scale,px:(x,y)=>[(y-b+m)*scale,(x-l+m)*scale]}:{scale,w:width,h:(up+2*m)*scale,px:(x,y)=>[(x-l+m)*scale,(b+up+m-y)*scale]}
}
// What the line is held against: what the course asks for, and where nearly the
// whole of it lies on one side of that, the pace the rider kept. A line in one
// ink says nothing about where the time went.
export function measured(line:readonly Point[],asked:number):{pace:number,hold:number,own:boolean}{
 const all=line.at(-1)!.metres-line[0].metres,one=['slower','faster'].some(ink=>runs(line,asked).filter(r=>r.ink===ink).reduce((s,r)=>s+line[r.to].metres-line[r.from].metres,0)>all*.8)
 if(!one)return {pace:asked,hold:asked,own:false}
 const pace=line.map(p=>p.speed).sort((a,b)=>a-b)[line.length>>1];return {pace,hold:pace*.95,own:true}
}
export function ridden(c:Course,line:readonly Point[],asked:number,bad:ReadonlySet<number>,at:number){
 const b=frame(c),wild=c.mode===2,out:string[]=[],step=wild?8:2,size=wild?25:27
 // The ground of the ring, so that one sees how much room there was.
 if(!wild)out.push(`<rect class="ring" x="1" y="1" width="${n(b.w-2)}" height="${n(b.h-2)}"/>`)
 for(const {ink,from,to} of runs(line,measured(line,asked).hold)){
  // A piece can be a single moment, when he has only just begun. There is no way to draw yet.
  if(from>=to)continue
  let d='';for(let i=from;i<to;i+=step)d+=(d?'L':'M')+b.px(line[i].x,line[i].y).map(n).join(' ')
  out.push(`<path class="way ${ink}" d="${d}L${b.px(line[to].x,line[to].y).map(n).join(' ')}"/>`)
 }
 const turn=(g:Gate)=>{const [x0,y0]=b.px(0,0),[x1,y1]=b.px(g.d[0],g.d[1]),l=Math.hypot(x1-x0,y1-y0);return [(x1-x0)/l,(y1-y0)/l]}
 // Numbers stand on the outside of the wing, away from the line and from each other.
 const way=line.filter((_,i)=>i%3===0).map(p=>b.px(p.x,p.y)),put:[number,number,number][]=[]
 c.g.forEach((g,i)=>{
  if(g.alt)return
  const [x,y]=b.px(g.p[0],g.p[1]),[u,v]=turn(g),half=Math.max(wild?11:15,g.w/2*b.scale*1.15),name=g.k?nameOf(c,i):'',deep=g.l*b.scale
  const bar=(k:number)=>`<path d="M${n(x+u*k-v*half)} ${n(y+v*k+u*half)}L${n(x+u*k+v*half)} ${n(y+v*k-u*half)}"/>`
  const body=!g.k?bar(0):g.k===2||g.k===6?`<path class="water" d="M${n(x-v*half)} ${n(y+u*half)}L${n(x+v*half)} ${n(y-u*half)}L${n(x+u*deep+v*half)} ${n(y+v*deep-u*half)}L${n(x+u*deep-v*half)} ${n(y+v*deep+u*half)}Z"/>`:g.l>.2&&!wild?bar(0)+bar(Math.max(8,deep)):bar(0)
  let label=''
  if(name){
   const w=name.length*size*.6+9,h=size*1.12;let best=Infinity,p:[number,number]=[x,y]
   for(const side of [1,-1])for(const out of [0,10,24,42,62])for(const along of [0,12,-12,26,-26,44,-44]){
    const far=half+5+Math.abs(v)*w/2+Math.abs(u)*h/2+out,q:[number,number]=[x+v*far*side+u*along,y-u*far*side+v*along]
    if(q[0]<w/2+3||q[0]>b.w-w/2-3||q[1]<h/2+3||q[1]>b.h-h/2-3)continue
    const near=(a:number,e:number,k:number)=>Math.abs(a-q[0])<w/2+k&&Math.abs(e-q[1])<h/2+k
    let cost=out*1.6+Math.abs(along)*.7+(side<0?2:0)
    for(const [a,e,k] of put)if(Math.abs(a-q[0])<(k+w)/2+3&&Math.abs(e-q[1])<h+3)cost+=900
    for(const [a,e] of way)if(near(a,e,2))cost+=16
    for(const k of c.g)if(k!==g&&k.k){const [a,e]=b.px(k.p[0],k.p[1]);if(near(a,e,12))cost+=260}
    if(cost<best){best=cost;p=q}
   }
   const off=Math.hypot(p[0]-x,p[1]-y)-half,l=Math.hypot(p[0]-x,p[1]-y),lead=off>w/2+26?`<path class="lead" d="M${n(x+(p[0]-x)*(half+3)/l)} ${n(y+(p[1]-y)*(half+3)/l)}L${n(p[0]-(p[0]-x)*(h/2+3)/l)} ${n(p[1]-(p[1]-y)*(h/2+3)/l)}"/>`:''
   put.push([p[0],p[1],w]);label=lead+`<g class="no" transform="translate(${n(p[0])} ${n(p[1])})"><rect x="${n(-w/2)}" y="${n(-h/2)}" width="${n(w)}" height="${n(h)}"/><path class="edge" d="M${n(w/2)} ${n(-h/2)}V${n(h/2)}"/><text y="${n(size*.355)}" font-size="${size}">${name}</text></g>`
  }
  out.push(`<g class="gate${bad.has(i)?' bad':''}${i===at?' at':''}${g.k?'':' door'}" data-gate="${i}">${body}${label}</g>`)
 })
 return `<svg class="ridden" viewBox="0 0 ${n(b.w)} ${n(b.h)}" role="img" aria-label="${tr`Plan of the course with the line you rode`}">${out.join('')}</svg>`
}
