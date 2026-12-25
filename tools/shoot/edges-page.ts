// The part of edges.mjs that runs in the page: the outline of horse and rider as
// the game draws it, against the same moment drawn four times as large and scaled
// down. That is what the outline would look like with sixty-four samples a pixel.
import * as T from 'three'
import {open as reels} from './strip-page'
// The passes between lens and picture by a value that only they have.
const names:[string,string][]=[['contact','reach'],['combine','contacts'],['bokeh','widest'],['refocus','soft'],['settle','shake'],['shutter','longest'],['outline','firm'],['grade','glass'],['finish','single']]
export async function open(canvas:HTMLCanvasElement){
 await reels(canvas)
 const w=window as any,r=w.view.r as T.WebGLRenderer,render=r.render.bind(r)
 const seen:Record<string,T.ShaderMaterial>={},own=new Map<string,string>()
 // A plain look at a pass in the middle, in eight bits: colour, or the alpha that marks the pair.
 const peek=new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{map:{value:null},gain:{value:1},alpha:{value:0}},vertexShader:'varying vec2 at;void main(){at=position.xy*.5+.5;gl_Position=vec4(position,1.);}',
  fragmentShader:'varying vec2 at;uniform sampler2D map;uniform float gain,alpha;void main(){vec4 c=texture2D(map,at);vec3 y=c.rgb*gain;gl_FragColor=vec4(alpha>.5?vec3(2.-2.*c.a):pow(y/(1.+y),vec3(.4545)),1.);}'})
 const tri=new T.Mesh(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3)),peek),room=new T.Scene(),cam=new T.Camera();tri.frustumCulled=false;room.add(tri)
 let wanted:string[]=[],looks:Record<string,string>={}
 const png=(px:Uint8Array,W:number,H:number)=>{const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d')!,d=x.createImageData(W,H);for(let j=0;j<H;j++)d.data.set(px.subarray((H-1-j)*W*4,(H-j)*W*4),j*W*4);x.putImageData(d,0,0);return c.toDataURL('image/png').split(',')[1]}
 const look=(name:string,t:T.Texture,W:number,H:number)=>{
  const was=r.getRenderTarget(),to=new T.WebGLRenderTarget(W,H),px=new Uint8Array(W*H*4)
  peek.uniforms.map.value=t;peek.uniforms.gain.value=w.view.scene.userData.exposure??1
  for(const a of [0,1]){peek.uniforms.alpha.value=a;r.setRenderTarget(to);render(room,cam);r.readRenderTargetPixels(to,0,0,W,H,px);looks[name+(a?'-pair':'')]=png(px,W,H)}
  to.dispose();r.setRenderTarget(was)
 }
 r.render=((scene:T.Scene,eye:T.Camera)=>{
  render(scene,eye)
  const m=(scene.children[0] as T.Mesh)?.material as T.ShaderMaterial|undefined
  if(scene.children.length!==1||!m?.uniforms?.src)return
  const name=names.find(([,k])=>k in m.uniforms)?.[0];if(!name)return
  seen[name]=m;const to=r.getRenderTarget()
  if(to&&wanted.includes(name))look(name,to.texture,to.width,to.height)
  if(name==='contact'&&wanted.includes('stage')){const t=m.uniforms.src.value as T.Texture&{image:any};look('stage',t,t.image.width,t.image.height)}
 }) as typeof r.render
 // Words of a shader replaced for a try, [pass, old, new]. Without any it is the game again.
 const patch=(list:[string,string,string][])=>{
  for(const [k,text] of own){seen[k].fragmentShader=text;seen[k].needsUpdate=true}
  own.clear()
  for(const [k,a,b] of list){
   const m=seen[k];if(!m)throw Error('no pass '+k)
   if(!own.has(k))own.set(k,m.fragmentShader)
   if(!m.fragmentShader.includes(a))throw Error('not in '+k+': '+a.slice(0,60))
   m.fragmentShader=m.fragmentShader.replace(a,()=>b);m.needsUpdate=true
  }
 }
 // One moment as the film draws it: so many frames ride up to it.
 const moment=async(o:any,passes:string[]=[])=>{
  await w.reel(o);return next(passes)
 }
 // The next picture of the ride, then the same moment four times as large.
 const next=async(passes:string[]=[])=>{looks={};wanted=passes;const {out}=await w.more(1,'image/png');wanted=[];return {game:out[0],looks}}
 const truth=(times=4)=>{
  const v=w.view;v.resize(times);w.same(1e-5)
  let from:HTMLCanvasElement=canvas,W=canvas.width,H=canvas.height
  while(W>innerWidth){W/=2;H/=2;const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d')!;x.imageSmoothingEnabled=true;x.imageSmoothingQuality='low';x.drawImage(from,0,0,W,H);from=c}
  const out=from.toDataURL('image/png').split(',')[1];v.resize(1)
  return out
 }
 // So many pictures one after the other as the film draws them, then the truth of each. In a
 // second pass, because a picture of another size makes the game forget the frames it gathered.
 const crawl=async(o:any,n:number)=>{
  if(seen.finish&&!own.has('finish'))patch([['finish','c+=g*(','c+=0.*g*('],...(o.patch??[])])
  // The lens has weight, so it stands elsewhere after another number of pictures. The truth looks
  // through the very lens of the game.
  const v=w.view,out:string[]=[],true_:string[]=[],eyes:T.PerspectiveCamera[]=[]
  await w.reel(o);for(let k=0;k<n;k++){out.push((await w.more(1,'image/png')).out[0]);const e=v.camera.clone() as T.PerspectiveCamera;e.position.setFromMatrixPosition(v.camera.matrixWorld);eyes.push(e)}
  looks={};wanted=['settle'];w.same(1e-5);wanted=[]
  if(o.truth!==false){await w.reel({...o,lead:1});for(const e of eyes){await w.more(1);v.lend(e);true_.push(truth(o.fine??4));v.lend()}}
  patch([]);return {out,truth:true_,pair:looks['settle-pair']}
 }
 Object.assign(w,{moment,next,truth,patch,crawl,passes:seen,look})
}
