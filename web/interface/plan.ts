// The course as its designer draws it: ink on paper, from above, true to
// scale. Bars are fences, two bars an oxer, with the red flag on the right.
// Over it lies the line that was ridden, in three inks for the pace.
import type {Course,Gate} from '../../content/courses'
import {drawnFor,floorOf} from '../../content/small'
import {inkOf,nameOf,type Ink} from './account'
import type {Point} from './trace'
import {tr} from '../../content/text'
export type Fell='down'|'stop'|'shook'
export type Label={index:number,text:string,x:number,y:number,w:number,h:number}
type Box={px:(x:number)=>number,py:(y:number)=>number,scale:number,w:number,h:number,arena:boolean}
// The frame of an arena is the arena itself, 90 by 120 metres. A smaller one lies in
// the middle of a frame of the same shape. A plan that is looked at before anyone went there knows its
// ring by its name. Open country fits its own loop.
export function frame(c:Course,width:number):Box{
 if(c.mode!==2){const f=!c.circuit&&drawnFor(c.id)||floorOf(c),long=(f.north+f.south)/2+1,a=Math.max(f.half+1,.75*long),b=Math.max(long,(f.half+1)/.75),scale=width/(2*a);return {scale,w:width,h:2*b*scale,arena:true,px:x=>(x+a)*scale,py:y=>((f.north-f.south)/2+b-y)*scale}}
 const xs=[...c.route.map(p=>p[0]),...c.g.map(g=>g.p[0])],ys=[...c.route.map(p=>p[1]),...c.g.map(g=>g.p[1])]
 const l=Math.min(...xs),b=Math.min(...ys),across=Math.max(...xs)-l,up=Math.max(...ys)-b,m=.06*Math.max(across,up),scale=width/(across+2*m)
 return {scale,w:width,h:(up+2*m)*scale,arena:false,px:x=>(x-l+m)*scale,py:y=>(b+up+m-y)*scale}
}
const half=(g:Gate,b:Box)=>g.k?Math.max(b.arena?7.5:4.5,g.w*.5*b.scale*1.25):g.w*.5*b.scale
const n=(v:number)=>v.toFixed(1)
// Numbers stand beside the wing, clear of each other, of every bar and as far
// as possible of the line.
export function labels(c:Course,b:Box,line:readonly Point[],size=13):Label[]{
 const out:Label[]=[],gates=c.g.map((g,i)=>({g,i})).filter(({g})=>!g.alt)
 const bars=gates.flatMap(({g})=>{const d=half(g,b);return [-1,-.5,0,.5,1].map(t=>[b.px(g.p[0])+g.d[1]*d*t,b.py(g.p[1])+g.d[0]*d*t])})
 const way=line.filter((_,i)=>i%3===0).map(p=>[b.px(p.x),b.py(p.y)])
 for(const {g,i} of gates){
  const text=g.k?nameOf(c,i):g.num?tr`Finish`:tr`Start`,w=text.length*size*.6+2,h=size,u=b.px(g.p[0]),v=b.py(g.p[1]),[a,e]=g.d
  const reach=half(g,b)+w*.5*Math.abs(e)+h*.5*Math.abs(a)+3
  let best=Infinity,x=u,y=v
  for(const side of [1,-1,.7,-.7,1.3,-1.3,1.7,-1.7,2.3,-2.3,3,-3])for(const along of [0,7,-7,14,-14,21,-21,28,-28]){
   const q=u+e*reach*side+a*along,r=v+a*reach*side-e*along
   if(q<w*.5+2||r<h*.5+2||q>b.w-w*.5-2||r>b.h-h*.5-2)continue
   const hits=(l:number,t:number,k=0,s=0)=>Math.abs(l-q)<(w+k)*.5+1.5&&Math.abs(t-r)<(h+s)*.5+1
   let cost=Math.max(1,Math.abs(side))*16+(Math.abs(side)<1?4:0)+(side<0?2:0)+Math.abs(along)*.5
   for(const l of out)if(hits(l.x,l.y,l.w,l.h))cost+=2000
   for(const [l,t] of bars)if(hits(l,t,3,3))cost+=120
   for(const [l,t] of way)if(hits(l,t))cost+=4
   if(cost<best){best=cost;x=q;y=r}
  }
  out.push({index:i,text,x,y,w,h})
 }
 return out
}
// The ridden line in runs of one ink. A run of less than six metres is a
// flicker and takes the ink of the one before.
export function runs(line:readonly Point[],asked:number){
 const list:{ink:Ink,from:number,to:number}[]=[]
 line.forEach((p,i)=>{
  let sum=0,count=0
  for(let k=Math.max(0,i-8);k<=Math.min(line.length-1,i+8);k++){sum+=line[k].speed;count++}
  const ink=inkOf(sum/count,asked),last=list.at(-1)
  if(last?.ink===ink)last.to=i;else list.push({ink,from:last?i-1:0,to:i})
 })
 return list.reduce<typeof list>((all,q)=>{const last=all.at(-1);if(last&&(last.ink===q.ink||line[q.to].metres-line[q.from].metres<6))last.to=q.to;else all.push({...q});return all},[])
}
const smooth=(pts:[number,number][])=>pts.map((p,i)=>(i?'L':'M')+n(p[0])+' '+n(p[1])).join('')
// Drawn at about the size it has on a small screen, so that ink and numbers
// keep their weight.
const b0=(c:Course)=>c.mode===2?340:250
export function plan(c:Course,line:readonly Point[],asked:number,fell:ReadonlyMap<number,Fell>,width=b0(c)){
 const b=frame(c,width),step=b.arena?2:8,parts:string[]=[],at=(p:Point):[number,number]=>[b.px(p.x),b.py(p.y)]
 // The line lies under the fences.
 for(const {ink,from,to} of runs(line,asked)){
  const pts:[number,number][]=[]
  for(let i=from;i<to;i+=step)pts.push(at(line[i]))
  pts.push(at(line[to]));parts.push(`<path class="way ${ink}" d="${smooth(pts)}"/>`)
  // An arrow now and then says which way he went.
  for(let i=from,next=line[from].metres+(b.arena?14:c.len/50);i<to-3;i++)if(line[i].metres>next){
   const [x,y]=at(line[i]),[u,v]=at(line[i+3]),turn=Math.atan2(v-y,u-x)*180/Math.PI
   if(Math.hypot(u-x,v-y)>.4)parts.push(`<path class="arrow ${ink}" transform="translate(${n(x)} ${n(y)}) rotate(${turn.toFixed(0)})" d="M-2.6 -2.6 2 0-2.6 2.6"/>`)
   next+=b.arena?34:c.len/14
  }
 }
 const spots=labels(c,b,line)
 c.g.forEach((g,i)=>{
  if(g.alt)return
  const x=b.px(g.p[0]),y=b.py(g.p[1]),d=half(g,b),turn=Math.atan2(g.d[0],g.d[1])*180/Math.PI,state=fell.get(i)??'',deep=Math.max(3.2,g.l*b.scale*1.15)
  const bar=(v:number)=>`<path d="M${n(-d)} ${n(v)}H${n(d)}"/>`
  // Seen in the direction of the jump the red flag is on the right.
  const flags=`<circle class="white" cx="${n(-d)}" r="1.7"/><circle class="red" cx="${n(d)}" r="1.7"/>`
  const body=!g.k?`<path class="gateway" d="M${n(-d)} 0H${n(d)}"/>`:g.k===2||g.k===6?`<rect class="water" x="${n(-d)}" y="${n(-deep/2)}" width="${n(2*d)}" height="${n(deep)}"/>`:g.l>.2&&b.arena?bar(deep/2)+bar(-deep/2):bar(0)
  const label=spots.find(q=>q.index===i)!
  parts.push(`<g class="jump ${state}" data-at="${i}"><g transform="translate(${n(x)} ${n(y)}) rotate(${turn.toFixed(1)})">${body}${flags}</g><text class="${g.k?'':'gatename'}" x="${n(label.x)}" y="${n(label.y+4.7)}">${label.text}</text></g>`)
 })
 // A length to measure by, where nothing else stands.
 const most=b.w/b.scale/3,ten=10**Math.floor(Math.log10(most)),metres=b.arena?20:ten*(most>=5*ten?5:most>=2*ten?2:1),long=metres*b.scale,busy=(x:number,y:number)=>line.some(p=>{const [u,v]=at(p);return u>x-6&&u<x+long+6&&v>y-14&&v<y+6})||spots.some(q=>q.x>x-14&&q.x<x+long+14&&Math.abs(q.y-y)<14)
 const free=[[8,b.h-8],[b.w-long-8,b.h-8],[8,20],[b.w-long-8,20]].find(([x,y])=>!busy(x,y))
 if(free)parts.push(`<g class="scale" transform="translate(${n(free[0])} ${n(free[1])})"><path d="M0-3V0H${n(long)}V-3"/><text x="${n(long/2)}" y="-4">${tr`${metres} m`}</text></g>`)
 return `<svg class="courseplan" style="--shape:${(b.w/b.h).toFixed(4)}" viewBox="0 0 ${n(b.w)} ${n(b.h)}" role="img" aria-label="${tr`Plan of the course with the line you rode`}">${parts.join('')}</svg>`
}
