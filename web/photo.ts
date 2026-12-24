// A camera on a tripod around the horse. The moment stands still while the player
// chooses the angle, the lens and what is sharp. The dials are those of a real
// camera and lie small on the lower edge, one press takes them away, and what is
// saved is the picture and nothing else.
import {tr} from '../content/text'
import {Mesh,PerspectiveCamera,Vector3,type Object3D} from 'three'
import {ui,announce} from './ui'
import {clip} from './mesh'
import {saveFile,stamp} from './save-file'
import {app} from './app/state'
import {input} from './app/input'
import {button} from './glyph'
import {byHand,marks,names,nearest,order,read,starts,turned,type Dial} from './interface/photo-dials'
import {sound} from './interface/sound'
import './interface/photo.css'
type View={lend:(eye?:PerspectiveCamera,shot?:object)=>void,reset:()=>void,resize?:(s:number)=>void,scale?:number,software?:boolean,r?:unknown,
 actor?:{root?:Object3D,head?:Object3D,face?:Object3D}}
// From how far one takes the pair, his head, the rider's face and the legs.
const room=[14.2,5.6,5.2,9]
// How large a saved picture is at least, where a graphics card draws it.
const full=3840
// Both eyes of the horse, wherever its head is now.
function eyesOf(view:View):Vector3[]{
 const all=(view.actor?.head?.children??[]).filter((o):o is Mesh=>o instanceof Mesh)
 const pair=all.filter(a=>all.some(b=>b!==a&&b.geometry===a.geometry&&Math.abs(a.position.z+b.position.z)<1e-6&&Math.abs(a.position.x-b.position.x)<1e-6))
 return pair.slice(0,2).map(o=>o.getWorldPosition(new Vector3()))
}
export function photoMode(view:View,canvas:HTMLCanvasElement,s:()=>Float32Array,draw:()=>void,done:(msg?:string)=>void){
 const eye=new PerspectiveCamera(30,innerWidth/innerHeight,.03,1800),v={...starts},name=names()
 let around=-1.1,up=.10,away=room[0],dirty=9,at:Dial='lens',bare=false,busy=false
 const aside=new Vector3(0,-.26,0),target=new Vector3(),goal=new Vector3();let first=true,sharp=10
 const fingers=new Map<number,[number,number]>()
 const spread=()=>{const [a,b]=[...fingers.values()];return Math.hypot(a[0]-b[0],a[1]-b[1])}
 // What to press, on whatever is in the player's hands now.
 const caps:[string,number,string][]=[['shutter',0,tr`Enter`],['eye',2,'F'],['bare',3,'H'],['back',1,tr`Esc`]];let hands=''
 const label=()=>{hands=input.device;for(const [k,pad,cap] of caps)panel.querySelector(`[data-cap=${k}]`)!.innerHTML=hands==='pad'?button(input.pad,pad):hands==='touch'?'':`<kbd>${cap}</kbd>`}
 const panel=document.createElement('div');panel.className='photo'
 panel.innerHTML=`<div class="thirds" aria-hidden="true"><i></i><i></i><i></i><i></i></div><div class="strip"><div class="dials" role="group" aria-label="${tr`Camera`}">${order.map(k=>`<button class="dial" role="slider" data-dial="${k}" aria-label="${name[k]}" aria-valuemin="0" aria-valuemax="${marks[k].length-1}"><span>${name[k]}</span><b></b><i aria-hidden="true"><u>${marks[k].map(()=>'<s></s>').join('')}</u></i></button>`).join('')}</div>
 <div class="does"><button class="take" data-act="shutter" data-first><em data-cap="shutter"></em><span>${tr`Take the picture`}</span></button><small class="told" role="status"></small><button data-press="eye"><em data-cap="eye"></em><span>${tr`Focus on the eye`}</span></button><button data-press="bare"><em data-cap="bare"></em><span>${tr`Hide the dials`}</span></button><button data-act="back"><em data-cap="back"></em><span>${tr`Done`}</span></button></div></div>`
 ui.classList.add('framing');ui.append(panel);announce(tr`Photo mode`)
 const dials=Object.fromEntries([...panel.querySelectorAll<HTMLElement>('.dial')].map(e=>[e.dataset.dial,e])) as Record<Dial,HTMLElement>
 function show(k:Dial){
  const e=dials[k],i=nearest(k,v[k]),t=read(k,v[k]);e.querySelector('b')!.textContent=t;e.setAttribute('aria-valuenow',String(i));e.setAttribute('aria-valuetext',t)
  e.style.setProperty('--at',String(i));e.classList.toggle('low',i===0);e.classList.toggle('high',i===marks[k].length-1)
  if(k==='grid')panel.dataset.grid=String(v.grid)
 }
 function choose(k:Dial,talk=true){at=k;for(const q of order){dials[q].classList.toggle('on',q===k);dials[q].tabIndex=q===k?0:-1}if(talk)dials[k].focus({preventScroll:true})}
 const hide=(on:boolean)=>{bare=on;panel.classList.toggle('bare',on)}
 function click(k:Dial,n:number){
  const was=v[k];v[k]=k==='focus'&&(v.focus||n>0)?(v.focus&&nearest('focus',v.focus)+n<1?0:byHand(v.focus||sharp,v.focus?n:0)):turned(k,v[k],n)
  if(v[k]===was)return
  // Another lens takes the photographer along: the subject stays as large, and what is
  // behind it comes closer or falls back.
  if(k==='lens')away=clip(away*v.lens/was,1.1,60)
  if(k==='on')away=clip(away*room[v.on]/room[was],1.1,60)
  show(k);dirty=9;sound('slide')
 }
 // The keys of the camera. True when one of them was meant.
 function press(a:string):boolean{
  if(a==='pad-y'||a==='bare'){hide(!bare);return true}
  if(a==='pad-x'||a==='eye'){hide(false);v.focus=0;show('focus');choose('focus');dirty=9;sound('press');return true}
  if(a==='enter'){void shutter();return true}
  if(a==='go-left'||a==='go-right'){if(bare)hide(false);else click(at,a==='go-left'?-1:1);return true}
  if(a==='go-up'||a==='go-down'||a==='tab-prev'||a==='tab-next'){if(bare)hide(false);else choose(order[(order.indexOf(at)+(a==='go-up'||a==='tab-prev'?order.length-1:1))%order.length]);return true}
  return false
 }
 const keys:Record<string,string>={ArrowLeft:'go-left',ArrowRight:'go-right',ArrowUp:'go-up',ArrowDown:'go-down',KeyF:'eye',KeyH:'bare',KeyG:'grid',Enter:'enter',NumpadEnter:'enter',Space:'enter',Tab:'tab-next',KeyQ:'tab-prev',KeyE:'tab-next'}
 const typed=(e:KeyboardEvent)=>{
  if(e.metaKey||e.ctrlKey||e.altKey)return
  const step=({KeyA:[-1,0],KeyD:[1,0],KeyW:[0,1],KeyS:[0,-1]} as Record<string,[number,number]>)[e.code]
  let a=keys[e.code];if(!a&&!step)return
  // A button that has the focus is pressed, not the shutter.
  if(a==='enter'&&(document.activeElement as HTMLElement)?.matches?.('.does button'))return
  e.preventDefault();e.stopImmediatePropagation();input.use('keys')
  if(step){slide(step[0]*.06,step[1]*.06);return}
  if(a==='tab-next'&&e.shiftKey)a='tab-prev'
  if(e.repeat&&!a.startsWith('go-'))return
  if(a==='grid'){v.grid=(v.grid+1)%marks.grid.length;show('grid');return}
  press(a)
 }
 const turn=(x:number,y:number)=>{around+=x;up=clip(up+y,-.12,1.45);dirty=9}
 const zoom=(d:number)=>{away=clip(away*Math.exp(d),1.1,60);dirty=9}
 // The frame moves beside the subject, by a part of what the lens sees.
 const slide=(x:number,y:number)=>{const k=away*24/v.lens;aside.x=clip(aside.x+x*k,-5,5);aside.y=clip(aside.y+y*k,-2,4);dirty=9}
 let tap=0
 const down=(e:PointerEvent)=>{tap=fingers.size?99:0;canvas.setPointerCapture(e.pointerId);fingers.set(e.pointerId,[e.clientX,e.clientY])}
 // One finger or the mouse walks round the horse, two fingers go nearer. With the
 // right button the frame moves.
 const go=(e:PointerEvent)=>{
  const from=fingers.get(e.pointerId)
  if(!from)return
  const x=e.clientX-from[0],y=e.clientY-from[1];tap+=Math.abs(x)+Math.abs(y)
  if(fingers.size===1){if(e.buttons&2||e.shiftKey)slide(-x/innerHeight,y/innerHeight);else turn(-x*.005,y*.004)}
  const before=fingers.size===2?spread():0
  fingers.set(e.pointerId,[e.clientX,e.clientY])
  if(before)zoom(Math.log(before/Math.max(1,spread())))
 }
 // A tap on the picture brings the dials back.
 const release=(e:PointerEvent)=>{fingers.delete(e.pointerId);if(bare&&tap<8&&!fingers.size)hide(false)},menu=(e:Event)=>e.preventDefault()
 const wheel=(e:WheelEvent)=>{e.preventDefault();zoom(e.deltaY*.0012)}
 // A dial is turned with the wheel or drawn sideways under the finger.
 let held:{k:Dial,x:number,n:number}|undefined
 const grab=(e:PointerEvent)=>{const k=(e.target as HTMLElement).closest<HTMLElement>('.dial')?.dataset.dial as Dial|undefined;if(k){choose(k);held={k,x:e.clientX,n:0};panel.setPointerCapture(e.pointerId)}}
 const draw_=(e:PointerEvent)=>{if(!held)return;const n=Math.round((held.x-e.clientX)/11);if(n!==held.n){click(held.k,n-held.n);held.n=n}}
 const let_=()=>{held=undefined}
 const roll=(e:WheelEvent)=>{const k=(e.target as HTMLElement).closest<HTMLElement>('.dial')?.dataset.dial as Dial|undefined;if(k){e.preventDefault();choose(k);click(k,e.deltaY>0?1:-1)}}
 const pressed=(e:MouseEvent)=>{const a=(e.target as HTMLElement).closest<HTMLElement>('[data-press]')?.dataset.press;if(a)press(a)}
 canvas.addEventListener('pointerdown',down);canvas.addEventListener('pointermove',go);canvas.addEventListener('lostpointercapture',release);canvas.addEventListener('contextmenu',menu)
 canvas.addEventListener('wheel',wheel,{passive:false});window.addEventListener('keydown',typed,true)
 panel.addEventListener('pointerdown',grab);panel.addEventListener('pointermove',draw_);panel.addEventListener('lostpointercapture',let_);panel.addEventListener('wheel',roll,{passive:false});panel.addEventListener('click',pressed)
 for(const k of order)show(k);choose(at);label()
 const look=new Vector3(),ahead=new Vector3()
 function aim(){
  const q=s(),yaw=q[3]+around,x=q[1],z=-q[2],y=q[33],fx=Math.sin(q[3]),fz=-Math.cos(q[3]),both=eyesOf(view)
  // What the camera turns around: the pair, his head, the rider's face, the legs.
  goal.set(x+fx*.35,y+1.32+q[17]*.8,z+fz*.35)
  if(v.on===1){if(both.length)goal.copy(both[0]).add(both[both.length-1]).multiplyScalar(.5);else goal.set(x+fx*1.25,y+1.75+q[17],z+fz*1.25);goal.y-=.12}
  else if(v.on===2){const f=view.actor?.face;if(f?.getWorldPosition)f.getWorldPosition(goal);else goal.set(x,y+2.3+q[17],z)}
  else if(v.on===3)goal.y=y+.55+q[17]*.9
  if(first)target.copy(goal);else target.lerp(goal,.28)
  first=false;if(target.distanceTo(goal)>.004)dirty=Math.max(dirty,3)
  eye.aspect=innerWidth/innerHeight
  // Vertical angle of a full-frame camera with this lens.
  eye.fov=2*Math.atan(12/v.lens)*180/Math.PI
  const side=look.set(Math.cos(yaw),0,Math.sin(yaw)).multiplyScalar(aside.x).setY(aside.y).add(target)
  eye.position.set(side.x+Math.sin(yaw)*Math.cos(up)*away,Math.max(y+.12,side.y+Math.sin(up)*away),side.z-Math.cos(yaw)*Math.cos(up)*away)
  eye.lookAt(side);eye.getWorldDirection(ahead);eye.rotateZ(v.tilt*Math.PI/180);eye.updateProjectionMatrix();eye.updateMatrixWorld()
  // Sharp is a plane. It goes through the eye that is nearer to the lens.
  const deep=both.map(p=>p.clone().sub(eye.position).dot(ahead)).filter(d=>d>.2)
  sharp=v.focus||(deep.length?Math.min(...deep):side.distanceTo(eye.position))
  view.lend(eye,{focus:sharp,aperture:v.lens/1000/v.stop,exposure:2**v.light,travel:undefined})
 }
 // Said on the strip itself, so that nothing lies on the picture. With the strip away
 // it is said as everywhere else.
 let quiet=0
 const tell=(t:string)=>{if(bare){done(t);return}const e=panel.querySelector('.told')!;e.textContent=t;e.setAttribute('title',t);panel.classList.add('saved');clearTimeout(quiet);quiet=window.setTimeout(()=>{e.textContent='';panel.classList.remove('saved')},4200)}
 const next=()=>new Promise<void>(go=>requestAnimationFrame(()=>go()))
 async function shutter(){
  if(busy)return
  busy=true;sound('press')
  // The finder goes dark for a moment, as when a mirror folds up.
  panel.classList.add('open')
  const was=view.scale??1,big=!view.software&&view.resize?Math.max(was,full/Math.max(1,innerWidth)):was
  try{
   if(big>was)view.resize!(big)
   // A still gathers over a few pictures.
   for(let i=big>was?9:1;i>0;i--){aim();draw();if(i>1)await next()}
   const blob=await new Promise<Blob|null>(r=>canvas.toBlob(r,'image/png')),size=canvas.width+' × '+canvas.height
   if(blob){const to=await saveFile('The Last Stride '+stamp()+'.png',blob);tell(tr`Saved ${to}, ${size}.`)}
  }finally{if(big>was)view.resize!(was);panel.classList.remove('open');dirty=9;busy=false}
 }
 return {
  turn,zoom,press,shutter,
  // For the tests: what is set, and how far away it is sharp.
  get set(){return {...v,sharp,bare}},
  // A still gathers over a few frames, then rests until something changes.
  frame(){if(input.device!==hands)label();if(dirty<=0||busy)return;dirty--;aim();draw()},
  wake(){dirty=9},
  end(){
   clearTimeout(quiet)
   canvas.removeEventListener('pointerdown',down);canvas.removeEventListener('pointermove',go);canvas.removeEventListener('lostpointercapture',release);canvas.removeEventListener('wheel',wheel);canvas.removeEventListener('contextmenu',menu);window.removeEventListener('keydown',typed,true)
   view.lend();view.reset();panel.remove();ui.classList.remove('framing')
  }
 }
}
export type Photo=ReturnType<typeof photoMode>
