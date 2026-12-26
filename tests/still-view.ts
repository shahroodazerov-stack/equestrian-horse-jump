// Stands in for the renderer in the interface tests. The menus, the state
// machine, the simulation and the input run as they do in the game. Only the
// 3D picture is missing, so a round plays in real time on any machine.
import {PerspectiveCamera,Vector3} from 'three'
import type {Course} from '../content/courses'
export const cameras=['Follow','Tactical','Rider','Trackside','Overhead','Portrait','Footwork','Grandstand','Close-up']
export async function gameView(canvas:HTMLCanvasElement){
 const still=new URL(location.href).searchParams.get('still')
 const camera=new PerspectiveCamera(47,innerWidth/innerHeight,.04,1800)
 const none=()=>{},gl={fenceSync:()=>({}),flush:none,deleteSync:none,clientWaitSync:()=>1,CONDITION_SATISFIED:1,ALREADY_SIGNALED:2,WAIT_FAILED:3,SYNC_GPU_COMMANDS_COMPLETE:0,isContextLost:()=>false}
 canvas.style.background=still?`#3b4a34 url(${still}) 50%/cover`:'#5d6b4a'
 const board=document.createElement('canvas') // The tests read the clock of the arena here.
 const root={visible:true,userData:{}},log={draws:0,prepared:[] as string[],cam:0,shot:{} as object,spot:undefined as object|undefined}
 let course:Course,scale=1
 Object.assign(window,{still:log})
 const view={
  // A browser that doesn't say how long the card takes.
  card:{works:false,ms:0,steps:new Map(),forget:none,apart:undefined},
  photograph:none,lend:none,models:none,backend:'WebGL 2',gpu:false,software:false,r:{getContext:()=>gl,domElement:canvas},reflection:undefined,camera,
  optics:{blur:1,shake:.6,speed:1,depth:1,side:0},jolt:none,takeOff:(_c:unknown,_s:unknown,a?:{zone:number,left:number})=>{log.spot=a?{...a}:undefined},
  listener:()=>({u:0,v:0,rightX:1,rightV:0}),
  prepare:(c:Course,...rest:unknown[])=>{course=c;log.prepared.push(c.id+' '+rest.join(' '))},
  prepareInParts:(c:Course,...rest:unknown[])=>view.prepare(c,...rest),
  prepareGhost:none,showGhost:none,dropGhost:none,expectGhost:none,nextGhost:none,together:none,alone:none,drawTwo:none,two:undefined,card:{apart:false,ms:0,steps:new Map(),of:(f:()=>unknown)=>f(),forget:none},things:[],stands:()=>false,syncInstances:none,
  draw:(s:Float32Array,_dt:number,_t:number,cam:number,_comfort=false,dist=6.1,fov=47)=>{
   log.draws++;log.cam=cam
   const dx=Math.sin(s[3]),dz=-Math.cos(s[3]),x=s[1],z=-s[2],y=s[33]
   camera.fov=fov;camera.aspect=innerWidth/innerHeight
   camera.position.set(x-dx*(dist-.4),y+2.7,z-dz*(dist-.4))
   camera.lookAt(new Vector3(x+dx*2.5,y+1.1,z+dz*2.5));camera.updateProjectionMatrix();camera.updateMatrixWorld()
  },
  resize:(s=scale)=>{scale=s},get scale(){return scale},scene:{userData:{},add:none,remove:none,traverse:none,getObjectByName:()=>undefined},
  actor:{root,torso:{rotation:{z:0}},face:{position:new Vector3()}},
  land:{load:none,board:(clock:string)=>{board.dataset.clock=clock},guide:none,step:none,crossed:none,clear:none,footing:undefined},
  // There is nothing to build, so every step is done.
  steps:{open:false,done:true,next:none,shaders:none,linked:()=>true,share:()=>1,lay:()=>false},
  rotate:none,reset:none,get course(){return course}
 }
 return view
}
// The barn without its picture: the pages of the wardrobe work, nothing is drawn.
export type Part='pair'
export type Set=Awaited<ReturnType<typeof stableSet>>
export async function stableSet(){
 const none=()=>{}
 return {wear:none,look:none,part:'pair',turn:none,zoom:none,margin:none,draw:none,moving:false,ready:async()=>{},hold:none,portrait:()=>'',dispose:none}
}
// The barn is unpacked ahead of time while nobody waits. Here there is none.
export const unpack=async()=>{}
