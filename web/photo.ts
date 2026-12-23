// A camera on a tripod around the horse. The moment stands still while the
// player chooses the angle, the lens and the depth of field.
import {PerspectiveCamera,Vector3} from 'three'
import {ui,btn,announce} from './ui'
import {clip} from './mesh'
import {saveFile,stamp} from './save-file'
type View={lend:(eye?:PerspectiveCamera,shot?:object)=>void,reset:()=>void}
const dials={lens:['Lens',24,200,1],stop:['Aperture',1.2,16,.1],roll:['Tilt',-20,20,1],lift:['Aim height',.2,3,.05]} as const
type Dial=keyof typeof dials
const show=(k:Dial,v:number)=>k==='lens'?v+' mm':k==='stop'?'f/'+v.toFixed(1):k==='roll'?v+'°':v.toFixed(2)+' m'
export function photoMode(view:View,canvas:HTMLCanvasElement,s:()=>Float32Array,draw:()=>void,done:(msg?:string)=>void){
 const eye=new PerspectiveCamera(30,innerWidth/innerHeight,.03,1800)
 const v={lens:70,stop:2.8,roll:0,lift:1.5}
 let around=-1.1,up=.12,away=6.2,dirty=9,drag=-1
 const panel=document.createElement('div');panel.className='photo'
 panel.innerHTML=`<div class="dials">${(Object.keys(dials) as Dial[]).map(k=>{const [name,a,b,step]=dials[k];return `<label><span>${name}</span><input type="range" data-dial="${k}" aria-label="${name}" min="${a}" max="${b}" step="${step}" value="${v[k]}"><output>${show(k,v[k])}</output></label>`}).join('')}</div><div class="actions">${btn('shutter','Save picture','primary')}${btn('back','Done')}</div>`
 ui.classList.add('framing');ui.append(panel);announce('Photo mode')
 const turn=(x:number,y:number)=>{around+=x;up=clip(up+y,-.12,1.45);dirty=9}
 const zoom=(d:number)=>{away=clip(away*Math.exp(d),1.1,42);dirty=9}
 const down=(e:PointerEvent)=>{drag=e.pointerId;canvas.setPointerCapture(drag)}
 const go=(e:PointerEvent)=>{if(e.pointerId===drag)turn(-e.movementX*.005,e.movementY*.004)}
 const release=()=>{drag=-1}
 const wheel=(e:WheelEvent)=>{e.preventDefault();zoom(e.deltaY*.0012)}
 const dial=(e:Event)=>{
  const t=e.target as HTMLInputElement,k=t.dataset.dial as Dial|undefined
  if(!k)return
  v[k]=Number(t.value);t.nextElementSibling!.textContent=show(k,v[k]);dirty=9
 }
 canvas.addEventListener('pointerdown',down);canvas.addEventListener('pointermove',go);canvas.addEventListener('lostpointercapture',release)
 canvas.addEventListener('wheel',wheel,{passive:false});panel.addEventListener('input',dial)
 function aim(){
  const q=s(),yaw=q[3]+around,x=q[1],z=-q[2],y=q[33],target=new Vector3(x+Math.sin(q[3])*.35,y+v.lift+q[17]*.8,z-Math.cos(q[3])*.35)
  eye.aspect=innerWidth/innerHeight
  // Vertical angle of a full-frame camera with this lens.
  eye.fov=2*Math.atan(12/v.lens)*180/Math.PI
  eye.position.set(target.x+Math.sin(yaw)*Math.cos(up)*away,Math.max(y+.12,target.y+Math.sin(up)*away),target.z-Math.cos(yaw)*Math.cos(up)*away)
  eye.lookAt(target);eye.rotateZ(v.roll*Math.PI/180);eye.updateProjectionMatrix();eye.updateMatrixWorld()
  view.lend(eye,{focus:eye.position.distanceTo(target),aperture:v.lens/1000/v.stop,travel:undefined})
 }
 return {
  turn,zoom,
  // A still gathers over a few frames, then rests until something changes.
  frame(){if(dirty<=0)return;dirty--;aim();draw()},
  wake(){dirty=9},
  async shutter(){
   aim();draw()
   const blob=await new Promise<Blob|null>(r=>canvas.toBlob(r,'image/png'))
   if(!blob)return
   const at=await saveFile('The Last Stride '+stamp()+'.png',blob)
   done('Saved '+at)
  },
  end(){
   canvas.removeEventListener('pointerdown',down);canvas.removeEventListener('pointermove',go);canvas.removeEventListener('lostpointercapture',release);canvas.removeEventListener('wheel',wheel)
   view.lend();view.reset();panel.remove();ui.classList.remove('framing')
  }
 }
}
export type Photo=ReturnType<typeof photoMode>
