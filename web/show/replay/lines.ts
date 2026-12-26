// The lines over the picture of a replay, and the words beside them. The points
// are measured in the ring and seen through the camera of the frame, so a line
// stays on the ground, on the rail and on the hoof wherever the camera stands.
// Like the captions it only looks at the tick, so a replay may jump.
import './replay.css'
import {Vector3,type PerspectiveCamera} from 'three'
import {tr} from '../../../content/text'
import type {Decisive} from './decisive'
import {Label} from './label'
import {on,over} from './shots'
import type {At,Stock} from './stock'
import {brief,limbs} from './why'
const v=new Vector3()
type Spot=[x:number,y:number]
// Where a point of the ring stands in the window, or nothing behind the lens.
export function seen(p:At,eye:PerspectiveCamera,w=innerWidth,h=innerHeight):Spot|undefined{
 v.set(...p).applyMatrix4(eye.matrixWorldInverse);if(v.z>-.1)return
 v.applyMatrix4(eye.projectionMatrix);return [(v.x*.5+.5)*w,(.5-v.y*.5)*h]
}
const xml='http://www.w3.org/2000/svg'
const sum=(n:number)=>(n<0?'−':'+')+Math.max(1,Math.round(Math.abs(n)*100))+' cm'
export class Lines{
 private readonly box=document.createElement('div')
 private readonly svg=document.createElementNS(xml,'svg')
 private readonly label=new Label()
 private readonly strokes=new Map<string,[SVGPathElement,SVGPathElement]>()
 private readonly tips=new Map<string,HTMLElement>()
 private d?:Decisive
 private film!:Stock
 private shown=''
 private mute=false
 constructor(){
  this.box.id='lines';this.box.setAttribute('aria-hidden','true');this.box.append(this.svg)
  this.box.append(this.label.box)
 }
 // `tv` is for the seconds after the finish: a tag says that it is a replay, and the label has the
 // reason in one line from the first picture on. Only what went wrong is written into the
 // picture: it is there for five seconds.
 begin(d:Decisive,film:Stock,hud:Element,tv?:{tag:string,words:boolean}){
  this.end();this.d=d;this.film=film;this.shown=''
  this.label.set({no:d.label,head:d.what,...(tv?{tag:tv.tag}:{})});this.mute=!!tv;this.box.classList.toggle('tv',!!tv)
  if(tv)this.label.say(brief(d))
  hud.prepend(this.box);hud.classList.toggle('explains',!tv||tv.words)
 }
 end(){
  this.box.parentElement?.classList.remove('explains');this.box.remove();this.d=undefined
  for(const [a,b] of this.strokes.values()){a.remove();b.remove()}
  for(const t of this.tips.values())t.remove()
  this.strokes.clear();this.tips.clear()
 }
 // Once for every picture, through the camera that took it.
 draw(eye:PerspectiveCamera,tick:number,shot:string,bar:number){
  const d=this.d;if(!d)return
  const {effort:e,take,apex,hoof}=d.study,g=this.film.course.g[e.gate],film=this.film
  this.speak(tick);const words=this.label.box.getBoundingClientRect(),tv=this.mute,told=tv?document.getElementById('spoken')?.getBoundingClientRect():undefined
  const line=(id:string,cls:string,on:boolean,pts:()=>At[])=>{
   let pair=this.strokes.get(id)
   if(!pair){if(!on)return;pair=['under '+cls.replace(/gold|red|dash/g,''),cls].map(c=>{const p=document.createElementNS(xml,'path');p.setAttribute('class',c);this.svg.append(p);return p}) as [SVGPathElement,SVGPathElement];this.strokes.set(id,pair)}
   const way=on?path(pts().map(p=>seen(p,eye))):'';for(const p of pair)p.setAttribute('d',way)
  }
  const tip=(id:string,cls:string,on:boolean,at:At|undefined,html:string,x:number,y:number)=>{
   let t=this.tips.get(id),p=on&&at?seen(at,eye):undefined
   // What the frame has left behind has no plate at its edge.
   if(p&&(p[0]<-20||p[0]>innerWidth+20))p=undefined
   if(!t){if(!p)return;t=document.createElement('span');this.label.box.before(t);this.tips.set(id,t)}
   t.hidden=!p;if(!p)return
   t.className='tip '+cls;if(t.dataset.html!==html)t.innerHTML=t.dataset.html=html
   // A plate never leaves the window and never lies under the bar or the words, wherever those stand.
   const w=t.offsetWidth,h=t.offsetHeight,free=cls.includes('size')?26:14,left=Math.max(8,Math.min(innerWidth-w-8,p[0]-w*(1-x)/2+x*free)),beside=left<words.right+6,meets=told?.height&&left+w>told.left-6&&left<told.right+6?told:undefined,high=!!meets&&meets.top<innerHeight/2,under=meets&&!high?meets.top:innerHeight-bar,most=beside?Math.min(words.top,under):under
   const top=Math.max(high?meets!.bottom+6:8,Math.min(most-h-6,p[1]-h*(1-y)/2+y*free))
   t.style.transform=`translate(${left.toFixed(1)}px,${top.toFixed(1)}px)`
  }
  const near=shot==='close',from=e.lift,past=tick>=from&&!e.stop
  // After a clear round it is shown again because it was good. Then nothing red stands beside her
  // "That's really good". The page of the replay still tells all of it.
  const praise=tv&&['turn','bold','last'].includes(d.kind)
  // The turn: the way that was ridden, and the track as it was measured.
  if(d.bend){
   const on=tick<from-50,c=film.course.route,[a,b]=[film.body(d.from),film.body(from-50)]
   const near_=(p:At)=>c.reduce((k,q,i)=>Math.hypot(q[0]-p[0],q[1]+p[2])<Math.hypot(c[k][0]-p[0],c[k][1]+p[2])?i:k,0),[i,j]=[near_(a),near_(b)]
   line('track','gold dash',on,()=>c.slice(Math.min(i,j),Math.max(i,j)+1).filter((_,k)=>k%3===0).map(q=>[q[0],.03,-q[1]]))
   line('rode','',on,()=>ground(film,d.from,tick,5))
   tip('radius','',on&&tick>=d.bend.tight,d.bend.at,`<b>${tr`Ridden`}</b><span>${d.study.effort.jump!.radius.toFixed(1)} m</span>`,0,-1)
  }
  // The take-off, measured on the ground: white from the fence to the bar where he should have left
  // it, and red from there to the bar where his hind feet stood. After the finish it goes when the rail has been touched.
  if(take){
   const yaw=film.yaw(from),x=Math.cos(yaw),z=Math.sin(yaw),bar=(p:At,w=.62):At[]=>[[p[0]-x*w,p[1]+.02,p[2]-z*w],[p[0]+x*w,p[1]+.02,p[2]+z*w]],low=(p:At):At=>[p[0],p[1]+.02,p[2]]
   const [,side]=over(g,take.at),foot=on(g,0,side,take.at[1]+.02),right=take.call==='right',show=past&&!near&&!(tv&&(right||hoof?.touched&&tick>hoof.tick+10))&&!praise
   // What was bold is measured too, from the fence to where he left the ground, and nothing about it is red.
   const bold=tv&&d.kind==='bold'&&past&&!near
   line('metres','size',show||bold,()=>[low(bold||take.call==='deep'?take.at:take.ideal),foot])
   line('best','bar',show||bold,()=>bar(bold?take.at:take.ideal))
   line('miss','size red',show&&!right,()=>[low(take.at),low(take.ideal)])
   line('take','bar red',show&&!right,()=>bar(take.at))
   tip('take',bold?'good size':right?'':'bad size',show||bold,take.at,bold?`<b>${take.metres.toFixed(2)} m</b>`:right?`<b>${tr`Take-off right`}</b><span>${take.metres.toFixed(2)} m</span>`:`<b>${Math.abs(take.off).toFixed(2)} m</b>`,0,right?1:-1)
  }
  // The way of the middle of the body, as far as it has come. After the finish the measure is enough.
  line('arc','',past&&!near&&!tv,()=>{const t=Math.min(tick,e.down),l:At[]=[];for(let k=from;k<t;k+=3)l.push(film.body(k));l.push(film.body(t));return l})
  if(apex){
   const late=apex.past>.12,early=apex.past<-.12,off=(late||early)&&!(tv&&take&&take.call!=='right')
   line('top','fine dash',past&&!near&&!praise&&tick>=apex.tick&&off,()=>[apex.at,[apex.at[0],apex.at[1]-1.2,apex.at[2]]])
   // Straight above the place and over the head of the rider: this is the picture that everybody waits for.
   tip('top',late||early?'bad':'',past&&!near&&!praise&&tick>=apex.tick&&(off||!tv),tv?apex.at:[apex.at[0],apex.at[1]+overHead,apex.at[2]],`<b>${tr`Highest point`}</b><span>${late?tr`${apex.past.toFixed(2)} m behind`:early?tr`${(-apex.past).toFixed(2)} m too early`:tr`over the middle`}</span>`,0,-1)
  }
  // The hoof at the rail, and how far it was from going clear.
  if(hoof){
   const cls=hoof.touched?'red':'gold',at=hoof.at,there=tick>=hoof.tick-.5
   // After the finish the side view has the measure of the take-off, and the close one the hoof.
   line('hoof',(tv?'way ':'fine ')+cls,past&&tick>=from+12&&(near||!tv&&tick<hoof.tick+60),()=>{const t=Math.min(tick,hoof.tick+(near?14:26)),l:At[]=[];for(let k=near?hoof.tick-26:from+12;k<t;k+=2)l.push(film.hoof(k,hoof.limb));l.push(film.hoof(t,hoof.limb));return l})
   line('ring',(tv?'way ':'')+cls,there&&(near||!tv),()=>ring(at,eye,near?.085:.14))
   line('gap',(tv?'way ':'fine ')+cls,there&&near,()=>[[at[0],at[1]-.046,at[2]],[at[0],at[1]-.046-hoof.air,at[2]]])
   tip('hoof',hoof.touched?tv?'bad size':'bad':'gold',there&&(near||!tv),at,tv?`<b>${sum(hoof.air)}</b><span>${limbs[hoof.limb]()}</span>`:`<b>${limbs[hoof.limb]()}</b><span>${sum(hoof.air)}</span>`,1,near?-1:1)
  }
 }
 // The words come one after the other, each when the picture shows it.
 private speak(tick:number){
  const d=this.d!,{effort:e,hoof,apex}=d.study,rail=hoof?.tick??apex?.tick??e.lift+40
  if(this.mute)return
  const when={before:d.from+60,lift:e.lift-(e.stop?2:0),air:Math.min(e.lift+16,rail-14),rail:rail+2}
  const text=d.say.filter(q=>tick>=when[q.when]).map(q=>q.text).join(' ')
  if(text===this.shown)return
  this.shown=text;this.label.say(text)
 }
}
// Metres from the middle of the horse's body in the air to the top of the helmet.
const overHead=1.75
const path=(l:(Spot|undefined)[])=>{let s='',pen=false;for(const p of l){if(!p){pen=false;continue}s+=(pen?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1);pen=true}return s}
const ground=(film:Stock,a:number,b:number,step:number)=>{const l:At[]=[];for(let t=a;t<b;t+=step)l.push(film.body(t));l.push(film.body(b));return l.map(p=>[p[0],.03,p[2]] as At)}
// A ring that always faces the lens.
function ring(at:At,eye:PerspectiveCamera,r:number):At[]{
 const e=eye.matrixWorld.elements
 return Array.from({length:25},(_,k)=>{const a=k*Math.PI/12,x=Math.cos(a)*r,y=Math.sin(a)*r;return [at[0]+e[0]*x+e[4]*y,at[1]+e[1]*x+e[5]*y,at[2]+e[2]*x+e[6]*y]})
}
