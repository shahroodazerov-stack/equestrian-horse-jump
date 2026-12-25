// The course as a white line straight on the shade over the arena, drawn as the small
// map of the ride is, only large and with its numbers. Beside it the fences, one line
// each: the line that has the cursor shows the way to its fence. The same drawing
// serves the plan of the turns, where the line can be moved.
import './course-guide.css'
import {say,tr} from '../../content/text'
import {len,length,suggested,type Course,type P} from '../../content/courses'
import {floorOf} from '../../content/small'
import {test} from '../../content/tests'
import {beside,free,moved,radii,room,tightest,turns} from '../planner'
import {canter} from '../stride'
import {btn,ui} from '../ui'
import {on} from '../app/actions'
import {entryName,primary,rules,scenery,spoken,titleOf,townOf} from '../app/format'
import {app} from '../app/state'
import {letters} from '../venue'
import {between,kindOf,nameOf,ridden,sizeOf,strides} from './ahead'
import {stands} from './course-map'
import {thousands} from '../show'
import {allowed} from './names'
import {labels} from './plan'
import {sheet,whole_} from './season'
const n=(v:number)=>v.toFixed(1)
type Paper={svg:SVGSVGElement,to:(p:readonly number[])=>[number,number],from:(e:PointerEvent)=>P,trace:(route:P[],a?:number,b?:number)=>string}
// How the ground sits on the page: an arena whole, with its edge, a course in the
// country as large as its loop allows.
function paper(box:HTMLElement,c:Course,route:P[],numbers=true):Paper{
 const W=box.clientWidth,H=box.clientHeight,dress=c.mode===1,xc=c.mode===2,f=floorOf(c),rem=parseFloat(getComputedStyle(document.documentElement).fontSize)
 const pts=[...route,...c.g.map(g=>g.p)],xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1])
 const [l,r,b,t]=dress?[-13,13,-3.4,63.4]:xc?[Math.min(...xs),Math.max(...xs),Math.min(...ys),Math.max(...ys)]:[-f.half-1,f.half+1,-f.south-1,f.north+1]
 const edge=xc?1.6*rem:2,k=Math.min((W-2*edge)/(r-l),(H-2*edge)/(t-b)),w=(r-l)*k+2*edge,h=(t-b)*k+2*edge,x0=(W-w)/2+edge,y0=(H-h)/2+h-edge
 const to=(p:readonly number[]):[number,number]=>[x0+(p[0]-l)*k,y0-(p[1]-b)*k]
 const step=xc?6:2,trace=(line:P[],a=0,e=line.length-1)=>{let d='';for(let i=a;i<=e;i=i<e&&i+step>e?e:i+step){const q=to(line[i]);d+=(d?'L':'M')+n(q[0])+' '+n(q[1])}return d}
 const all=trace(route),rect=(x:number,y:number,u:number,v:number)=>{const [a,e]=to([x,v]),[f,g]=to([u,y]);return `<rect class="edge" x="${n(a)}" y="${n(e)}" width="${n(f-a)}" height="${n(g-e)}"/>`}
 const half=xc?.42*rem:2.5*k,size=(xc||c.g.length>19?1.02:1.24)*rem
 const bar=(g:Course['g'][number])=>{const [x,y]=to(g.p),deep=g.k===1&&g.l&&!xc?Math.max(g.l*k*.5,.26*rem):0,one=(s:number)=>`M${n(x-g.d[1]*half+g.d[0]*s)} ${n(y-g.d[0]*half-g.d[1]*s)}L${n(x+g.d[1]*half+g.d[0]*s)} ${n(y+g.d[0]*half-g.d[1]*s)}`;return deep?one(deep)+one(-deep):one(0)}
 const gates=dress?[]:c.g.map((g,i)=>({g,i})),bars=gates.map(q=>[q.i,bar(q.g),q.g.k?'':' gateway'] as const)
 const names=dress?letters.map(([s,x,y]:[string,number,number])=>{const [u,v]=to([x*1.13,30+(y-30)*1.075]);return `<text x="${n(u)}" y="${n(v)}">${s}</text>`}).join('')+`<text x="${n(to([0,30])[0])}" y="${n(to([0,30])[1])}">X</text>`
  :!numbers?'':labels(c,{px:x=>to([x,0])[0],py:y=>to([0,y])[1],scale:k,w:W,h:H,arena:!xc},route.map(p=>({x:p[0],y:p[1],speed:0,tick:0,metres:0})),size).map(q=>`<text class="${c.g[q.index].k?'':'gateway'}" data-num="${q.index}" x="${n(q.x)}" y="${n(q.y)}">${c.g[q.index].k?nameOf(c.g[q.index]):q.text}</text>`).join('')
 box.innerHTML=`<svg id="course" viewBox="0 0 ${W} ${H}" style="font-size:${n(size)}px" role="img" aria-label="${tr`Plan of the course`}">${dress?rect(-10,0,10,60):xc?'':rect(l,b,r,t)}<path class="under all" d="${all}"/><path class="all" d="${all}"/><path class="under ahead"/><path class="ahead"/><path class="under tight"/><path class="tight"/><path class="arrow"/>${bars.map(q=>`<path class="under bar${q[2]}" d="${q[1]}"/>`).join('')}${bars.map(q=>`<path class="bar${q[2]}" data-gate="${q[0]}" d="${q[1]}"/>`).join('')}<g class="you"></g>${names}</svg>`
 const svg=box.querySelector('svg')!
 return {svg,to,trace,from:e=>{const q=svg.getBoundingClientRect(),x=(e.clientX-q.left)*W/q.width,y=(e.clientY-q.top)*H/q.height;return [l+(x-x0)/k,b+(y0-y)/k]}}
}
// The stretch that is meant, strong, with an arrow in its middle.
function light(p:Paper,route:P[],a:number,b:number,gate=-1){
 const d=b>a?p.trace(route,a,b):'';p.svg.querySelectorAll('.ahead').forEach(e=>e.setAttribute('d',d))
 let half=0,i=a;for(let k=a+1;k<=b;k++)half+=len(route[k-1],route[k]);half/=2
 for(let run=0;i<b&&run<half;i++)run+=len(route[i],route[i+1])
 const [x,y]=p.to(route[Math.max(0,i-2)]),[u,v]=p.to(route[Math.min(route.length-1,i+2)]),[m,o]=p.to(route[i])
 const arrow=p.svg.querySelector('.arrow')!,long=b>a&&half>(app.course.mode===2?60:7);arrow.setAttribute('d',long?'M-.62-.62.5 0-.62.62Z':'')
 arrow.setAttribute('transform',`translate(${n(m)} ${n(o)}) rotate(${(Math.atan2(v-y,u-x)*180/Math.PI).toFixed(0)}) scale(${n(parseFloat(p.svg.style.fontSize)*.9)})`)
 p.svg.querySelectorAll<SVGElement>('[data-gate],[data-num]').forEach(e=>e.classList.toggle('on',+(e.dataset.gate??e.dataset.num!)===gate))
}
let hand:((e:HTMLElement)=>void)|undefined,turned:((e:HTMLElement,by:number)=>void)|undefined,again=()=>{}
const mine=()=>!!ui.querySelector('.campaign.plotted')
ui.addEventListener('laid',e=>{if(mine())hand?.((e as CustomEvent<HTMLElement>).detail)})
ui.addEventListener('step',e=>{const row=(e.target as HTMLElement).closest<HTMLElement>('[data-step=turn]');if(!row)return;e.stopImmediatePropagation();turned?.(row,(e as CustomEvent).detail)},true)
addEventListener('resize',()=>{if(mine())again()})
const row=(cells:string[],act:string,i:number,first:boolean,more='')=>`<tr data-act="${act}" data-i="${i}" tabindex="0" role="button"${first?' data-first':''}${more}>${cells.map(c=>`<td>${c}</td>`).join('')}</tr>`
const list=(rows:string[],name:string)=>`<div class="full whole_"><table aria-label="${name}"><tbody>${rows.join('')}</tbody></table></div>`
const plot='<div class="plot"></div>',box=()=>ui.querySelector<HTMLElement>('.plot')!
const crop=()=>whole_(ui.querySelector('.plotted .full'),ui.querySelector('.plotted .full .here')??ui.querySelector('.plotted .full [data-first]'))
const place=(c:Course)=>{const t=titleOf(c),town=townOf(c);return c.mode===2||c.mode===1||t.includes(town)?'':town}
let ruled=false
export function courseGuide(from:string){ruled=false;pages(from)}
function pages(from:string){
 const c=app.course,d=c.mode===1,xc=c.mode===2,moves=d?test(c.id):[],route=d?moves.flatMap(m=>m.path):app.planned||suggested(c,app.wide)
 const paused=from==='pause'&&app.run?.s,next=paused&&paused[25]>=0?paused[24]:1
 const list_=c.g.map((g,i)=>({g,i})).filter(({g})=>g.k||g.num),before=(i:number)=>{let k=i-1;while(k>0&&(c.g[k].alt?!app.wide:app.wide&&!!c.g[k+1]?.alt||c.g[k].num===c.g[i].num&&c.g[i].alt))k--;return k}
 const landing=list_.find(q=>q.i>=next&&ridden(c,q.i,app.wide))?.i??1
 const rows=d?moves.map((m,i)=>{const t=say(m.name),k=t.indexOf(' · ');return row([String(i+1),k<0?'':t.slice(0,k),t.slice(k<0?0:k+3),m.coef>1?'× '+m.coef:''],'plot-line',i,!i)})
  :list_.map(({g,i})=>{
   const last=c.g[before(i)],far=len(last.p,g.p),s=xc?undefined:strides(last,g,app.horse)
   return row([g.k?nameOf(g):'',g.k?g.alt?tr`${kindOf(g)}, long way`:kindOf(g):tr`Finish`,sizeOf(g).replace(/(\d)$/,'$1 m'),last.k||xc?far.toFixed(far<100&&!xc?1:0)+' m':'',...xc?[]:[s?between(s):'']],xc||g.k?'walk-'+i:'plot-line',i,i===landing)})
 const facts=d?[tr`${moves.length} movements, in at A towards C`]:[...place(c)?[place(c)]:[],...xc?[tr`${new Set(c.g.filter(g=>g.k).map(g=>g.num)).size} fences`]:[],thousands(c.len)+' m',tr`${allowed(c)} allowed`,...xc?[]:[tr`${entryName(c,app.horse)} canters ${(canter(app.horse)*.6).toFixed(2)} m a stride`]]
 sheet({kind:'leaf plotted'+(xc?' country':d?' test':''),picture:scenery(c),reach:.7,title:titleOf(c),back:tr`Back`,under:`<p class="under">${facts.join(', ')}</p>`,
  body:(ruled?`<div class="full ruled">${rules()}</div>`:list(rows,d?tr`Movements`:tr`Fences`)+(d?'<p class="aid_" aria-live="polite"></p>':''))+plot,
  actions:(!d?primary('walk',tr`Walk the course`):'')+(!d&&!xc&&from==='brief'?btn('design',tr`Plan the turns`,'secondary'):'')+btn('plot-rules',ruled?d?tr`Movements`:tr`Fences`:tr`Rules`,'secondary')+btn('controls',tr`Controls`,'secondary')})
 let p:Paper,ends=[0,0],lit=-1
 const at=d?[]:stands(c,route),show=(i:number)=>{lit=i;if(d){let a=0;for(let k=0;k<i;k++)a+=moves[k].path.length;ends=[a,a+moves[i].path.length-1];const say_=ui.querySelector('.aid_');if(say_)say_.innerHTML=spoken(moves[i].aid)}else ends=c.g[i].alt&&!app.wide?[at[i],at[i]]:[at[before(i)],at[i]];light(p,route,ends[0],ends[1],i)}
 again=()=>{
  crop();p=paper(box(),c,route)
  if(paused){const [x,y]=p.to([paused[1],paused[2]]);p.svg.querySelector('.you')!.innerHTML=`<circle cx="${n(x)}" cy="${n(y)}" r=".62em"/><circle cx="${n(x)}" cy="${n(y)}" r=".42em"/>`}
  if(lit>=0)show(lit)
 }
 hand=e=>{const i=e.closest<HTMLElement>('tr[data-i]')?.dataset.i;if(i!==undefined&&+i!==lit)show(+i)};turned=undefined
 again();if(!ruled)show(d?0:landing)
}
on('plot-line',()=>{})
on('plot-rules',()=>{ruled=!ruled;pages(app.guideFrom)})
// The plan of the turns: a line for each turn, with how round it is, and left and
// right move it by half a metre. Whoever has a mouse or a finger takes the line itself.
let pace=0
export function turnPlan(){
 const c=app.course;let path=(app.planned||c.route).slice();const lock=room(c,c.route),list_=turns(c,c.route,lock)
 pace=+canter(app.horse).toFixed(1)
 sheet({kind:'leaf plotted turning',picture:scenery(c),reach:.7,title:tr`Turns`,back:tr`Back`,hint:tr`or drag the line`,
  under:`<p class="under" id="radius" aria-live="polite"></p>`,
  body:`<dl class="numbers"><div class="clock"><dt>${tr`Time`}</dt><dd id="laptime"></dd></div><div><dt>${tr`Allowed`}</dt><dd>${allowed(c)}</dd></div><div><dt>${tr`Line`}</dt><dd id="linelong"></dd></div></dl><label class="offer" for="designpace"><span>${tr`Speed`}</span><input id="designpace" type="range" min="4" max="9" step=".1" value="${pace}"><output></output></label>${list(list_.map((t,i)=>row([c.g[t.gate].k?tr`To ${nameOf(c.g[t.gate])}|fence`:tr`To the finish`,'',''],'plot-line',i,!i,' data-step="turn"')),tr`Turns`)}${plot}`,
  actions:primary('back',tr`Use this line`)+btn('redraw',tr`Reset`,'secondary')+btn('walk',tr`Walk the course`,'secondary')})
 const slider=document.getElementById('designpace') as HTMLInputElement,root=ui.querySelector<HTMLElement>('.plotted')!,put=(id:string,t:string)=>{document.getElementById(id)!.textContent=t}
 let p:Paper,lit=0,drag=-1,prior:P[]=[],start:P=[0,0]
 const show=()=>{const t=list_[lit];if(t)light(p,path,t.from,t.to,t.gate)}
 const draw=()=>{
  const info=radii(path,pace,app.horse),far=length(path);let d='',a=-1
  info.tight.forEach((q,i)=>{if(q&&a<0)a=i;if(a>=0&&(!q||i===path.length-1)){if(i-a>1)d+=p.trace(path,a,i);a=-1}})
  p.svg.querySelectorAll('.tight').forEach(e=>e.setAttribute('d',d));p.svg.querySelectorAll('.all').forEach(e=>e.setAttribute('d',p.trace(path)))
  put('radius',tr`At ${pace.toFixed(1)} m/s a turn needs ${info.radius.toFixed(1)} m of radius.`);put('laptime',(far/pace).toFixed(1)+' s');put('linelong',thousands(far)+' m')
  root.querySelector('.offer output')!.textContent=tr`${pace.toFixed(1)} m/s`
  root.querySelectorAll<HTMLElement>('tr[data-i]').forEach(e=>{const r=tightest(path,list_[+e.dataset.i!]),bad=r<info.radius;e.classList.toggle('short',bad);e.children[1].textContent=tr`${r.toFixed(1)} m radius`;e.children[2].textContent=bad?tr`Too tight`:''})
  show()
 }
 again=()=>{crop();p=paper(box(),c,c.route);draw();hold()}
 const hold=()=>{
  const svg=p.svg;svg.style.touchAction='none'
  svg.onpointerdown=e=>{
   start=p.from(e);let best=6;drag=-1
   path.forEach((q,i)=>{const d=len(q,start);if(free(lock[i])&&i&&i<path.length-1&&d<best){best=d;drag=i}})
   if(drag<0)return
   prior=path;svg.setPointerCapture(e.pointerId);svg.classList.add('held')
   const t=list_.findIndex(q=>drag>=q.from&&drag<=q.to);if(t>=0)root.querySelector<HTMLElement>(`tr[data-i="${t}"]`)?.focus({preventScroll:true})
  }
  svg.onpointermove=e=>{if(drag<0)return;path=moved(prior,lock,drag,beside(prior,drag,p.from(e),start),floorOf(c));app.planned=path;draw()}
  svg.onlostpointercapture=()=>{drag=-1;svg.classList.remove('held')}
 }
 hand=e=>{const i=e.closest<HTMLElement>('tr[data-i]')?.dataset.i;if(i!==undefined&&+i!==lit){lit=+i;show()}}
 turned=(e,by)=>{lit=+e.dataset.i!;path=moved(path,lock,list_[lit].at,by*.5,floorOf(c));app.planned=path;draw()}
 slider.oninput=()=>{pace=+slider.value;draw()}
 again()
}
