// The lines over the picture of a replay, and the words beside them. The points
// are measured in the ring and seen through the camera of the frame, so a line
// stays on the ground, on the rail and on the hoof wherever the camera stands.
// Like the captions it only looks at the tick, so a replay may jump.
import './replay.css'
import {Vector3,type PerspectiveCamera} from 'three'
import {tr} from '../../../content/text'
import type {Decisive} from './decisive'
import {on,over} from './shots'
import type {At,Stock} from './stock'
import {limbs} from './why'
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
 private readonly plate=document.createElement('div')
 private readonly head=document.createElement('b')
 private readonly text=document.createElement('p')
 private readonly strokes=new Map<string,[SVGPathElement,SVGPathElement]>()
 private readonly tips=new Map<string,HTMLElement>()
 private d?:Decisive
 private film!:Stock
 private shown=''
 private mute=false
 private tight?:{tick:number,at:At}
 constructor(){
  this.box.id='lines';this.box.setAttribute('aria-hidden','true');this.box.append(this.svg)
  this.plate.id='why';this.plate.append(this.head,this.text);this.box.append(this.plate)
 }
 // `tv` is for the seconds after the finish: a tag says that it is a replay, the plate stands
 // at the top, and where somebody talks over the picture there are no words to read. Only
 // what went wrong is written into the picture: it is there for five seconds.
 begin(d:Decisive,film:Stock,hud:Element,tv?:{tag:string,words:boolean}){
  this.end();this.d=d;this.film=film;this.head.textContent=d.head;this.text.textContent='';this.shown=''
  this.mute=!!tv&&!tv.words;this.box.classList.toggle('tv',!!tv);this.head.dataset.tag=tv?.tag??''
  hud.prepend(this.box);hud.classList.toggle('told',!this.mute)
  if(d.kind==='turn')this.tight=tightest(film,d.from,d.study.effort.lift-40)
 }
 end(){
  this.box.parentElement?.classList.remove('told');this.box.remove();this.d=undefined;this.tight=undefined
  for(const [a,b] of this.strokes.values()){a.remove();b.remove()}
  for(const t of this.tips.values())t.remove()
  this.strokes.clear();this.tips.clear()
 }
 // Once for every picture, through the camera that took it.
 draw(eye:PerspectiveCamera,tick:number,shot:string,bar:number){
  const d=this.d;if(!d)return
  const {effort:e,take,apex,hoof}=d.study,g=this.film.course.g[e.gate],film=this.film
  this.speak(tick);const words=this.plate.getBoundingClientRect(),high=this.box.classList.contains('tv'),told=this.mute?document.getElementById('spoken')?.getBoundingClientRect():undefined
  const line=(id:string,cls:string,on:boolean,pts:()=>At[])=>{
   let pair=this.strokes.get(id)
   if(!pair){if(!on)return;pair=['under '+cls.replace(/gold|red|dash/g,''),cls].map(c=>{const p=document.createElementNS(xml,'path');p.setAttribute('class',c);this.svg.append(p);return p}) as [SVGPathElement,SVGPathElement];this.strokes.set(id,pair)}
   const way=on?path(pts().map(p=>seen(p,eye))):'';for(const p of pair)p.setAttribute('d',way)
  }
  const tip=(id:string,cls:string,on:boolean,at:At|undefined,html:string,x:number,y:number)=>{
   let t=this.tips.get(id),p=on&&at?seen(at,eye):undefined
   // What the frame has left behind has no plate at its edge.
   if(p&&(p[0]<-20||p[0]>innerWidth+20))p=undefined
   if(!t){if(!p)return;t=document.createElement('span');this.plate.before(t);this.tips.set(id,t)}
   t.hidden=!p;if(!p)return
   t.className='tip '+cls;if(t.dataset.html!==html)t.innerHTML=t.dataset.html=html
   // A plate never leaves the window and never lies under the bar or the words.
   const w=t.offsetWidth,h=t.offsetHeight,left=Math.max(8,Math.min(innerWidth-w-8,p[0]-w*(1-x)/2+x*14)),beside=left<words.right+6,under=told?.height&&left<told.right+6?told.top:innerHeight-bar,most=beside&&!high?Math.min(words.top,under):under
   const top=Math.max(beside&&high?words.bottom+6:8,Math.min(most-h-6,p[1]-h*(1-y)/2+y*14))
   t.style.transform=`translate(${left.toFixed(1)}px,${top.toFixed(1)}px)`
  }
  const near=shot==='close',from=e.lift,past=tick>=from&&!e.stop
  // The turn: the way that was ridden, and the track as it was measured.
  if(d.kind==='turn'&&this.tight){
   const on=tick<from-50,c=film.course.route,[a,b]=[film.body(d.from),film.body(from-50)]
   const near_=(p:At)=>c.reduce((k,q,i)=>Math.hypot(q[0]-p[0],q[1]+p[2])<Math.hypot(c[k][0]-p[0],c[k][1]+p[2])?i:k,0),[i,j]=[near_(a),near_(b)]
   line('track','gold dash',on,()=>c.slice(Math.min(i,j),Math.max(i,j)+1).filter((_,k)=>k%3===0).map(q=>[q[0],.03,-q[1]]))
   line('rode','',on,()=>ground(film,d.from,tick,5))
   tip('radius','',on&&tick>=this.tight.tick,this.tight.at,`<b>${tr`Ridden`}</b><span>${d.study.effort.jump!.radius.toFixed(1)} m</span>`,0,-1)
  }
  // The take-off: a bar across the way where the hind feet stood, gold where
  // the best spot was, and the metres from there to the fence.
  if(take){
   const yaw=film.yaw(from),x=Math.cos(yaw),z=Math.sin(yaw),bar=(p:At,w=.62):At[]=>[[p[0]-x*w,p[1]+.02,p[2]-z*w],[p[0]+x*w,p[1]+.02,p[2]+z*w]]
   const [,side]=over(g,take.at),foot=on(g,0,side,take.at[1]+.02),right=take.call==='right',show=past&&!near&&!(high&&right)
   line('best','bar gold'+(right?'':' dash'),show,()=>bar(take.ideal))
   line('take','bar'+(right?'':' red'),show&&!right,()=>bar(take.at))
   line('metres','fine',show,()=>[[take.at[0],take.at[1]+.02,take.at[2]],foot])
   tip('take',right?'gold':'bad',show,take.at,`<b>${right?tr`Take-off right`:take.call==='deep'?tr`${Math.abs(take.off).toFixed(2)} m too close`:tr`${Math.abs(take.off).toFixed(2)} m too far`}</b><span>${take.metres.toFixed(2)} m</span>`,0,1)
  }
  // The way of the middle of the body, as far as it has come.
  line('arc','',past&&!near,()=>{const t=Math.min(tick,e.down),l:At[]=[];for(let k=from;k<t;k+=3)l.push(film.body(k));l.push(film.body(t));return l})
  if(apex){
   const late=apex.past>.12,early=apex.past<-.12
   line('top','fine dash',past&&!near&&tick>=apex.tick&&(late||early),()=>[apex.at,[apex.at[0],apex.at[1]-1.2,apex.at[2]]])
   // Straight above the place and over the head of the rider: this is the picture that everybody waits for.
   tip('top',late||early?'bad':'',past&&!near&&tick>=apex.tick&&(late||early||!high),high?apex.at:[apex.at[0],apex.at[1]+overHead,apex.at[2]],`<b>${tr`Highest point`}</b><span>${late?tr`${apex.past.toFixed(2)} m behind`:early?tr`${(-apex.past).toFixed(2)} m too early`:tr`over the middle`}</span>`,0,-1)
  }
  // The hoof at the rail, and how far it was from going clear.
  if(hoof){
   const cls=hoof.touched?'red':'gold',at=hoof.at,there=tick>=hoof.tick-.5
   line('hoof','fine '+cls,past&&tick>=from+12&&(near||tick<hoof.tick+60),()=>{const t=Math.min(tick,hoof.tick+(near?14:26)),l:At[]=[];for(let k=near?hoof.tick-26:from+12;k<t;k+=2)l.push(film.hoof(k,hoof.limb));l.push(film.hoof(t,hoof.limb));return l})
   line('ring',cls,there,()=>ring(at,eye,near?.085:.14))
   line('gap','fine '+cls,there&&near,()=>[[at[0],at[1]-.046,at[2]],[at[0],at[1]-.046-hoof.air,at[2]]])
   tip('hoof',hoof.touched?'bad':'gold',there,at,`<b>${limbs[hoof.limb]()}</b><span>${sum(hoof.air)}</span>`,1,near?-1:1)
  }
 }
 // The words come one after the other, each when the picture shows it.
 private speak(tick:number){
  const d=this.d!,{effort:e,hoof,apex}=d.study,rail=hoof?.tick??apex?.tick??e.lift+40
  if(this.mute)return
  const when={before:d.from+60,lift:e.lift-(e.stop?2:0),air:Math.min(e.lift+16,rail-14),rail:rail+2}
  const text=d.say.filter(q=>tick>=when[q.when]).map(q=>q.text).join(' ')
  if(text===this.shown)return
  this.shown=text;this.text.textContent=text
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
// The tick of the shortest turn, as the reader measures it.
function tightest(film:Stock,from:number,to:number){
 let best=Infinity,tick=from
 for(let t=from+1;t<to;t++){
  const a=film.body(t-1),b=film.body(t),d=Math.hypot(b[0]-a[0],b[2]-a[2]),w=film.yaw(t)-film.yaw(t-1),r=d/Math.max(1e-6,Math.abs(Math.atan2(Math.sin(w),Math.cos(w))))
  if(d>.02&&r<best){best=r;tick=t}
 }
 const p=film.body(tick);return {tick,at:[p[0],.1,p[2]] as At}
}
