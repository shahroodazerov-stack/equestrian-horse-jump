// Draw one part of the frame only, with every pixel where the whole picture
// has it. The canvas keeps its full size and the passes of web/broadcast.ts
// run as they are, but the scissor lets them touch the part and a margin.
// The meter and the glow look at the whole frame, so they get a small picture
// of it, with the sharp part laid on top.
import * as T from 'three'
export type Part={x:number,y:number,w:number,h:number}
type View=any
// The margin feeds contact shadow, focus blur and shutter at the edges.
const margin=(height:number)=>Math.ceil(height*.09/4)*4

// A part of the horse is the skin that hangs on these joints.
const boxes:Record<string,RegExp>={
 head:/poll|jaw|nostril|ear$|lid$/i,hoofs:/foot$/i,hooves:/foot$/i,front:/^[lr]f.*(foot|fetlock|cannon|carpus)$/i,hind:/^[lr]h.*(foot|fetlock|cannon|hock)$/i,
 neck:/^neck|nape|poll/i,shoulder:/blade$|fupper$|felbow$/i,quarters:/pelvis|hhip$|hupper$|hstifle$/i,horse:/./
}
export function regionOf(view:View,camera:T.PerspectiveCamera,wanted:string|number[],run:any,s:Float32Array):Part{
 const W=innerWidth,H=innerHeight
 let u0=1,v0=1,u1=0,v1=0
 if(Array.isArray(wanted)){[u0,v0]=wanted;u1=u0+wanted[2];v1=v0+wanted[3]}
 else{
  const root=view.actor.root as T.Object3D,to=new T.Vector3()
  const see=(p:T.Vector3,pad:number)=>{for(let i=0;i<8;i++){
   to.copy(p);to.x+=i&1?pad:-pad;to.y+=i&2?pad:-pad;to.z+=i&4?pad:-pad;to.applyMatrix4(camera.matrixWorldInverse)
   if(to.z>-.05)continue
   to.applyMatrix4(camera.projectionMatrix);const u=to.x*.5+.5,v=.5-to.y*.5
   u0=Math.min(u0,u);u1=Math.max(u1,u);v0=Math.min(v0,v);v1=Math.max(v1,v)
  }}
  root.updateMatrixWorld()
  const face=view.actor.face?.position as T.Vector3|undefined
  const local=(x:number,y:number,z:number)=>new T.Vector3(x,y,z).applyMatrix4(root.matrixWorld)
  if(wanted==='fence'){
   // The jump that the horse has in front of it.
   const fx=Math.sin(s[3]),fv=Math.cos(s[3]),g=run.course.g.map((g:any)=>({g,d:(g.p[0]-s[1])*fx+(g.p[1]-s[2])*fv+Math.hypot(g.p[0]-s[1],g.p[1]-s[2])*.2})).filter((q:any)=>q.d>-1).sort((a:any,b:any)=>a.d-b.d)[0]?.g
   if(!g)throw Error('There is no jump ahead of the horse.')
   const y=s[33]
   for(const side of [-2.4,2.4])for(const up of [.1,1.6])see(new T.Vector3(g.p[0]+g.d[1]*side,y+up,-(g.p[1]-g.d[0]*side)),.15)
  }else if(wanted==='face'&&face)see(local(face.x,face.y,face.z),.17)
  else if(wanted==='rider'&&face)for(const drop of [0,.45,.9,1.25])see(local(face.x,face.y-drop,face.z),.3)
  else{
   const joints=boxes[wanted]??new RegExp('^'+wanted+'$','i'),mesh=view.actor.horse as T.SkinnedMesh,names=mesh.skeleton.bones.map(o=>o.name)
   if(!names.some(n=>joints.test(n)))throw Error('No part of the frame is called '+wanted+'. Choose '+[...Object.keys(boxes),'rider','face','fence'].join(', ')+', four fractions x,y,w,h, or a joint: '+names.join(' '))
   const on=names.map(n=>joints.test(n)),{skinIndex:I,skinWeight:G,position:P}=mesh.geometry.attributes,at=new T.Vector3()
   mesh.updateWorldMatrix(true,false)
   for(let i=0;i<P.count;i+=wanted==='horse'?31:7){let share=0;for(let k=0;k<4;k++)if(on[I.getComponent(i,k)])share+=G.getComponent(i,k);if(share>.5)see(mesh.getVertexPosition(i,at).applyMatrix4(mesh.matrixWorld),.03)}
   if(wanted==='horse'&&face)see(local(face.x,face.y,face.z),.2)
  }
 }
 const x=Math.max(0,Math.floor(u0*W)),y=Math.max(0,Math.floor(v0*H)),w=Math.min(W,Math.ceil(u1*W))-x,h=Math.min(H,Math.ceil(v1*H))-y
 if(!(w>3&&h>3))throw Error('The camera does not see that part: '+wanted)
 return {x,y,w,h}
}

export function cropper(view:View){
 const r=view.r as T.WebGLRenderer
 // Whoever else listens to the renderer keeps its place.
 const hold=()=>({was:{render:r.render,shadow:(r.shadowMap as any).render,draw:r.renderBufferDirect},render:r.render.bind(r),shadow:r.shadowMap.render.bind(r.shadowMap) as (...a:unknown[])=>void,draw:r.renderBufferDirect.bind(r)})
 let own=hold()
 const kind={depthBuffer:false,type:T.HalfFloatType,colorSpace:T.NoColorSpace,minFilter:T.LinearFilter,magFilter:T.LinearFilter} as const
 let far:T.WebGLRenderTarget|undefined,whole:T.WebGLRenderTarget|undefined,mode:'measure'|'part'|undefined,part:Part,met=false
 const copy=new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{from:{value:null}},vertexShader:'varying vec2 at;void main(){at=position.xy*.5+.5;gl_Position=vec4(position,1.);}',fragmentShader:'varying vec2 at;uniform sampler2D from;void main(){gl_FragColor=texture2D(from,at);}'})
 const quad=new T.Mesh(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3)),copy),flat=new T.Scene(),nobody=new T.Camera()
 quad.frustumCulled=false;flat.add(quad)
 const lay=(from:T.Texture,to:T.WebGLRenderTarget)=>{copy.uniforms.from.value=from;r.setRenderTarget(to);own.render(flat,nobody)}
 // The rectangle in the pixels of a target of any size, counted from below.
 const rect=(to:{width:number,height:number},grow:number)=>{
  const W=r.domElement.width,H=r.domElement.height,a=to.width/W,b=to.height/H,x0=Math.max(0,Math.floor((part.x-grow)*a)),y0=Math.max(0,Math.floor((H-part.y-part.h-grow)*b))
  return [x0,y0,Math.min(to.width,Math.ceil((part.x+part.w+grow)*a))-x0,Math.min(to.height,Math.ceil((H-part.y+grow)*b))-y0] as const
 }
 const seen=new T.Frustum(),clip=new T.Matrix4(),zoom=new T.Matrix4();let culling=false
 const render=(scene:T.Scene,camera:T.Camera)=>{
  const to=r.getRenderTarget() as T.WebGLRenderTarget|null,W=r.domElement.width,H=r.domElement.height,grow=margin(H)
  const m=scene.children.length===1?(scene.children[0] as T.Mesh).material as T.ShaderMaterial:undefined
  const pass=m?.isShaderMaterial&&m.uniforms.src&&m.uniforms.pixel?m:undefined
  const source=pass?.uniforms.src.value as T.Texture|null|undefined,size=source?.image as {width:number}|undefined
  // The first step of the glow is the only plain pass from full to half size.
  const glow=pass&&to&&size?.width===W&&to.width===Math.max(2,Math.ceil(W/2))&&Object.keys(pass.uniforms).length===4
  if(mode==='measure'){
   if(glow){met=true;far??=new T.WebGLRenderTarget(1,1,kind);far.setSize(W,H);const back=to;lay(source!,far);r.setRenderTarget(back)}
   return own.render(scene,camera)
  }
  if(glow){
   whole??=new T.WebGLRenderTarget(1,1,kind);whole.setSize(W,H)
   lay(far!.texture,whole)
   whole.scissor.set(...rect(whole,grow>>1));whole.scissorTest=true;lay(source!,whole);whole.scissorTest=false
   pass.uniforms.src.value=whole.texture;r.setRenderTarget(to)
   return own.render(scene,camera)
  }
  const main=scene===view.scene&&!!to?.depthTexture&&to.width===W&&to.height===H
  const wide=pass&&to&&(pass.uniforms.wide||Object.keys(pass.uniforms).length===4&&size?.width!==W&&to.width<Math.ceil(W/2)&&to.width!==Math.ceil(W/3))
  if(!main&&(!pass||wide))return own.render(scene,camera)
  if(!to){
   // The transmitted picture itself.
   r.setScissor(...rect({width:W,height:H},0));r.setScissorTest(true)
   try{r.setRenderTarget(null);own.render(scene,camera)}finally{r.setScissorTest(false);r.setRenderTarget(null)}
   return
  }
  to.scissor.set(...rect(to,grow));to.scissorTest=true;r.setRenderTarget(to)
  if(main){
   // Things beside the part need not be sent to the card at all.
   const [x,y,w,h]=rect(to,grow+2),a=2*x/W-1,b=2*(x+w)/W-1,c=2*y/H-1,d=2*(y+h)/H-1,sx=2/(b-a),sy=2/(d-c)
   camera.updateMatrixWorld()
   zoom.set(sx,0,0,-sx*(a+b)/2,0,sy,0,-sy*(c+d)/2,0,0,1,0,0,0,0,1)
   seen.setFromProjectionMatrix(clip.multiplyMatrices(zoom,camera.projectionMatrix).multiply(camera.matrixWorldInverse));culling=true
  }
  try{own.render(scene,camera)}finally{culling=false;to.scissorTest=false}
 }
 return {
  // Take this small whole view as the surroundings of the part.
  measure(go:()=>void){own=hold();mode='measure';met=false;r.render=render as typeof r.render;try{go()}finally{mode=undefined;r.render=own.was.render}
   if(!met)throw Error('web/broadcast.ts has changed: tools/shoot/crop.ts no longer finds the first pass of the glow.')},
  begin(p:Part){
   own=hold();part=p;mode='part';r.render=render as typeof r.render
   const maps=r.shadowMap as any
   maps.render=(...a:unknown[])=>{const was=culling;culling=false;try{own.shadow(...a)}finally{culling=was}}
   r.renderBufferDirect=(camera,scene,geometry,material,object,group)=>{
    if(culling&&object.frustumCulled&&(object as T.Mesh).isMesh&&!seen.intersectsObject(object))return
    own.draw(camera,scene,geometry,material,object,group)
   }
  },
  end(){if(!mode)return;mode=undefined;r.render=own.was.render;(r.shadowMap as any).render=own.was.shadow;r.renderBufferDirect=own.was.draw;far?.dispose();whole?.dispose();far=whole=undefined},
  read(p:Part){
   const c=document.createElement('canvas');c.width=p.w;c.height=p.h
   c.getContext('2d')!.drawImage(r.domElement,p.x,p.y,p.w,p.h,0,0,p.w,p.h)
   return c.toDataURL('image/png').split(',')[1]
  }
 }
}
