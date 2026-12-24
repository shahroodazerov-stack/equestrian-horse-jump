// The part of yard-lane.mjs that runs in the page.
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {renderer} from '../../web/render'
import {tagSubject} from '../../web/broadcast'
import {withLite} from '../../web/lite'
import {horseOf} from '../../content/wardrobe'
import {loadHide} from '../../web/hide'
import {loadTack} from '../../web/tack'
import {loadHair} from '../../web/hair'
import {buildAt} from '../../web/yard/barn/newborn'
import {begin,fits,spreadFor,type Jumper} from '../../web/yard/lane'
import {school,type School} from '../../web/yard/barn/school'
export async function open(W:number,H:number,low:boolean){
 const canvas=document.querySelector('canvas')!,{r}=await renderer(canvas);r.setSize(W,H,false);tagSubject();r.info.autoReset=false
 const loader=new GLTFLoader(),[body,light]=await Promise.all([loader.loadAsync('./horse/body.glb').then(withLite),loader.loadAsync('./horse/body-lite.glb'),loadHide(),loadTack(),loadHair()])
 let now:School|undefined,key=''
 // coat, m (which of the six), hour, week, wet, weeks (age of a youngster), neat, top, high, wide, far, hold=a-b (seconds),
 // p= metres along the lane (0 is the oxer), slow=1 the low camera, walk=seconds, far_=1 the other side, lens=x,y,z,aimx,aimy,aimz,fov beside the horse.
 return async(f:Record<string,string>,strip:number,span:number,frames:number)=>{
  const n=(k:string,d:number)=>Number(f[k]??d),h:Jumper={seed:7,own:4.79,gain:1.8,answer:.7,frets:.6,pace:5.47,stride:7.4,top:n('top',151),cap:145,neat:n('neat',.85),careful:.6,bold:.7,trust:n('trust',.8),age:7,knows:.5,shy:0}
  const high=n('high',130),set=fits({high,wide:n('wide',spreadFor(high)),far:n('far',740)}),t0=performance.now(),k=[f.coat,f.m,f.hour,f.week,f.wet,f.weeks].join();void key;key=k;now?.dispose()
  const s=begin(h),said:string[]=[];now=await school(r,{full:body.scene,light:light.scene},{low,rich:!low,software:false},{look:{...horseOf(undefined,n('m',1)),coat:f.coat??'chestnut',face:f.face??'blaze',mane:'long',bonnet:'none',marks:'none'} as never,who:{seed:3,lively:n('lively',.5)},build:f.weeks?buildAt(Number(f.weeks)):undefined,hour:{at:n('hour',18.2),wet:n('wet',0)},week:n('week',22),seed:5,trust:n('trust',.8),neat:n('neat',.85),say:k=>said.push(k)},s,set)
  await now.ready();const built=Math.round(performance.now()-t0),shots:string[]=[],info={calls:0,triangles:0},[a,b]=(f.hold??'5.2-6.0').split('-').map(Number)
  const run=(until:()=>boolean)=>{let t=0;for(;t<30&&!until();t+=1/60){now!.send(t>=a&&t<b);now!.tick(1/60,W,H,false)}return t},st=now.state
  const p=n('p',0),shoot=async()=>{for(let i=0;i<frames;i++){if(f.lens&&now){const [x,y,z,u,v,w,q]=f.lens.split(',').map(Number),c=now.camera,m=now.horse.root.matrix.elements;c.position.set(m[12]+x,m[13]+y,m[14]+z);c.fov=q;c.lookAt(m[12]+u,m[13]+v,m[14]+w);c.updateProjectionMatrix();c.updateMatrixWorld();now.lens.focus=Math.hypot(x-u,y-v,z-w)}r.info.reset();now!.draw();Object.assign(info,{calls:r.info.render.calls,triangles:r.info.render.triangles})}shots.push(canvas.toDataURL('image/png').split(',')[1])}
  if(f.walk){run(()=>st.done);now.over();for(let t=0;t<Number(f.walk);t+=1/60)now.tick(1/60,W,H,false);await shoot()}
  else if(f.far_){run(()=>st.phase==='slow');now.skip();for(let t=0;t<Number(f.far_);t+=1/60)now.tick(1/60,W,H,false);await shoot()}
  else if(f.live||p<-4){run(()=>st.p>=p||st.phase!=='lane');for(let i=0;i<strip;i++){if(i){const q=p+span*i/(strip-1);run(()=>st.p>=q||st.phase!=='lane')}await shoot()}}
  // Whoever stopped has no jump that could be looked at again.
  else{run(()=>st.phase==='slow'||st.phase==='far');if(s.tries.at(-1)?.went==='stopped')throw Error('it stopped: take live=1');for(let i=0;i<strip;i++){now.still(p+(strip>1?span*i/(strip-1):0),W,H,f.slow==='1');await shoot()}}
  return {shots,built,said,p:st.p,phase:st.phase,try_:s.tries.at(-1),...info}
 }
}
