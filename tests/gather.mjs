// The camera gathers successive frames. Check it against a picture with
// sixteen samples per pixel, behind a moving limb and across a cut.
// Needs the development server.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
 const p=await b.newPage({viewport:{width:640,height:360}}),errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await p.route('**/gather.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><canvas></canvas>'}))
 await p.goto((process.env.DEV||'http://127.0.0.1:5173/')+'gather.html')
 const v=await p.evaluate(async()=>{
  const {broadcast,subject,tagSubject}=await import('/web/broadcast.ts')
  const T=await import('/tests/three.ts')
  const W=320,H=180
  tagSubject()
  const r=new T.WebGLRenderer({canvas:document.querySelector('canvas'),preserveDrawingBuffer:true,antialias:false})
  const scene=new T.Scene();scene.background=new T.Color(.12,.14,.18)
  const add=(w,h,c,x,y,turn,z=0)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c,c,c)}));m.position.set(x,y,z);m.rotation.z=turn;scene.add(m);return m}
  for(let i=0;i<7;i++)add(.06,3,.75,-2.4+i*.8,0,.13+i*.05,-.4)
  // A limb on two joints.
  const geo=new T.PlaneGeometry(.35,1.2,1,8),n=geo.attributes.position.count,joint=[],weight=[]
  for(let i=0;i<n;i++){const y=geo.attributes.position.getY(i)/1.2+.5;joint.push(0,1,0,0);weight.push(1-y,y,0,0)}
  geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(joint,4));geo.setAttribute('skinWeight',new T.Float32BufferAttribute(weight,4))
  const limb=new T.SkinnedMesh(geo,new T.MeshBasicMaterial({color:new T.Color(.5,.16,.05),side:T.DoubleSide})),bones=[new T.Bone(),new T.Bone()]
  limb.name='Thalia';bones[0].add(bones[1]);limb.add(bones[0]);limb.bind(new T.Skeleton(bones));limb.frustumCulled=false
  const pair=new T.Group();pair.add(limb);scene.add(pair);subject(pair)
  const eye=new T.PerspectiveCamera(40,W/H,.1,100);eye.position.z=5
  const shot={focus:5,aperture:0,pair}
  const read=(w=W,h=H)=>{const gl=r.getContext(),d=new Uint8Array(4*w*h);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,d);return d}
  const draw=(camera,s=shot)=>{scene.updateMatrixWorld();camera(scene,eye,s)}
  const rms=(a,b,keep=()=>true)=>{let e=0,k=0;for(let y=4;y<H-4;y++)for(let x=4;x<W-4;x++)if(keep(x,y))for(let c=0;c<3;c++){const i=4*(y*W+x)+c;e+=(a[i]-b[i])**2;k++}return Math.sqrt(e/k)}
  const shrink=(d,s)=>{const o=new Float32Array(4*W*H);for(let y=0;y<H*s;y++)for(let x=0;x<W*s;x++)for(let c=0;c<4;c++)o[4*((y/s|0)*W+(x/s|0))+c]+=d[4*(y*W*s+x)+c]/s/s;return o}
  pair.position.x=.3
  r.setSize(W*4,H*4,false);const plain=broadcast(r,false,true,false);draw(plain);const fine=shrink(read(W*4,H*4),4)
  r.setSize(W,H,false);draw(plain);const single=read()
  const camera=broadcast(r,false,true,true)
  for(let i=0;i<24;i++)draw(camera)
  const held=read();draw(camera);const after=read()
  const out={single:rms(single,fine),held:rms(held,fine),still:rms(held,after)}
  // Swing the limb about six pixels per frame, then compare the ground it left.
  pair.position.x=-1.6
  draw(camera,{...shot,cut:true})
  for(let i=0;i<20;i++){pair.position.x+=.14;bones[1].rotation.z=.4*Math.sin(i*.5);draw(camera)}
  const moving=read(),place=pair.position.x;pair.visible=false
  for(let i=0;i<24;i++)draw(camera,{...shot,cut:i===0})
  const bare=read();pair.visible=true
  const px=x=>W/2+x*(H/2)/(5*Math.tan(20*Math.PI/180))
  // The limb is orange and the ground is grey. Fresh ground is still
  // rough, so look for the colour that was left behind.
  let most=0
  for(let x=Math.ceil(px(place-1.4));x<px(place-.42);x++){
   let column=0
   for(let y=50;y<H-50;y++){const i=4*(y*W+x);column+=(moving[i]-moving[i+2]-bare[i]+bare[i+2])/(H-100)}
   most=Math.max(most,column)
  }
  out.trail=most
  out.limb=rms(moving,bare,(x,y)=>Math.abs(x-px(place))<8&&Math.abs(y-H/2)<30)
  // Look away. Nothing of the last view may stay.
  eye.position.x=60;eye.updateMatrixWorld();draw(camera);const away=read()
  draw(plain);out.cut=rms(away,read())
  camera.dispose();plain.dispose()
  return out
 })
 console.log(Object.fromEntries(Object.entries(v).map(([k,n])=>[k,+n.toFixed(2)])))
 assert.deepEqual(errors,[])
 assert.ok(v.held<.6*v.single,'Gathered edges are no smoother than a single frame')
 assert.ok(v.still<2,'A still picture shimmers')
 assert.ok(v.limb>12,'The limb is missing')
 assert.ok(v.trail<3,'The limb leaves a trail')
 assert.ok(v.cut<2.5,'The last view shows through a cut')
}finally{await b.close()}
