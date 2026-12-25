// The part of hand-own.mjs that runs in the page.
// shape= or shapes=wrap*.5,flat*.5, round= the radius, side=1|-1, press=0..1, t= seconds, glove=leather|winter, tone=r,g,b in linear light.
// before= the shape it had until t seconds ago.
// az= el= dist= fov= where the lens stands: 0,0 looks straight at the back of the
// hand, az goes round to the thumb with minus, el up over the finger tips.
// thing=rein is the strap itself. thing=dandy|body|pick|bar|ball with r=, in the hand. elbow=x,y,z beside the hand,
// x to the right of the fingers, y back along the arm, z off the ground.
// In the barn: x= y= the place on the screen of the one who grooms, along= bent=, up=
// how far the fingers are turned from straight up, in degrees.
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {renderer} from '../../web/render'
import {tagSubject} from '../../web/broadcast'
import {withLite} from '../../web/lite'
import {Run} from '../../web/run'
import {schooling} from '../../content/courses'
import {loadHide} from '../../web/hide'
import {loadTack} from '../../web/tack'
import {loadHair} from '../../web/hair'
import {loadCloth} from '../../web/cloth'
import {builds} from '../../web/horse/build'
import {lookOf} from '../../web/wardrobe'
import {stage} from '../../web/yard/barn/stage'
import {loadThings,thing} from '../../web/yard/barn/things'
import {daylight} from '../../web/yard/barn/hour'
import {touch} from '../../web/yard/barn/touch'
import {loadOwnGlove} from '../../web/people/hand-own-glove'
import {hand,loadOwnHands,type OwnHand,type Wants} from '../../web/people/hand-own'
type F=Record<string,string>
const num=(f:F,k:string,d:number)=>Number(f[k]??d),V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
function wants(f:F,which=f.shapes??f.shape??'rest'):Wants{
 const round=f.round?Number(f.round):undefined,out:Wants={}
 for(const q of which.split(',')){const [k,w]=q.split('*');out[k as 'rest']={by:Number(w??1),round}}
 return out
}
const hands=new Map<string,OwnHand>()
// Lays the hand in a room and looks at it. A frame: right of the fingers, the fingers, away from the ground.
function put(world:T.Object3D,f:F,at:T.Vector3,right:T.Vector3,to:T.Vector3,out:T.Vector3){
 const side=num(f,'side',1) as 1|-1;for(const h of hands.values())h.root.visible=false
 const who=side+(f.glove??'')+(f.tone??'');let h=hands.get(who);if(!h){h=hand(side,{glove:f.glove as 'leather'|undefined,tone:f.tone?.split(',').map(Number) as [number,number,number]|undefined});hands.set(who,h);world.add(h.root)}
 h.root.visible=true;const [ex,ey,ez]=(f.elbow??'.10,-.24,.13').split(',').map(Number),lift=num(f,'lift',0),spot=at.clone().addScaledVector(out,lift)
 const elbow=spot.clone().addScaledVector(right,ex*side).addScaledVector(to,ey).addScaledVector(out,ez),lay=(s:number,which?:string)=>h.lay({at:spot,to,out,elbow,shapes:wants(f,which),press:num(f,'press',.6),seconds:s})
 // On the way from one shape to another, t seconds after it was asked for.
 if(f.before){lay(50,f.before);const n=Math.round(num(f,'t',0)*60);for(let i=1;i<=n;i++)lay(50+i/60);return h}
 lay(0);lay(num(f,'t',1.3));return h
}
function thingIn(f:F){
 const g=new T.Group(),r=num(f,'r',.03),mat=new T.MeshStandardMaterial({color:0x6b6f72,roughness:.6})
 if(f.thing==='bar'){const m=new T.Mesh(new T.CylinderGeometry(r,r,.5,48),mat);m.rotation.x=Math.PI/2;g.add(m)}
 else if(f.thing==='ball')g.add(new T.Mesh(new T.SphereGeometry(r,48,32),mat))
 else if(f.thing)g.add(thing(f.thing as 'dandy'))
 g.traverse(o=>{o.castShadow=o.receiveShadow=true});return g
}
// A strap of 16 by 3 millimetres along the way that the hand gives.
function strap(h:OwnHand){
 const {at,wide}=h.rein(),way=new T.CatmullRomCurve3(at,false,'centripetal'),v:number[]=[],i_:number[]=[],n=60,p=V(),w=V(),t=V(),u=V()
 for(let i=0;i<=n;i++){const a=i/n*(at.length-1),k=Math.min(at.length-2,Math.floor(a));way.getPoint(i/n,p);way.getTangent(i/n,t);w.copy(wide[k]).lerp(wide[k+1],a-k);w.addScaledVector(t,-w.dot(t)).normalize();u.crossVectors(t,w)
  for(const [x,y] of [[-8,-1.5],[8,-1.5],[8,1.5],[-8,1.5]]){const q=p.clone().addScaledVector(w,x/1e3).addScaledVector(u,y/1e3);v.push(q.x,q.y,q.z)}
  if(i<n)for(let e=0;e<4;e++){const a0=i*4+e,b0=i*4+(e+1)%4;i_.push(a0,b0,a0+4,b0,b0+4,a0+4)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(i_);const flat=g.toNonIndexed();flat.computeVertexNormals();const m=new T.Mesh(flat,new T.MeshStandardMaterial({color:0x4a2a18,roughness:.55,side:T.DoubleSide}));m.castShadow=m.receiveShadow=true;return m
}
function look(f:F,camera:T.PerspectiveCamera,at:T.Vector3,right:T.Vector3,to:T.Vector3,out:T.Vector3){
 const az=num(f,'az',0)*Math.PI/180,el=num(f,'el',-20)*Math.PI/180,d=num(f,'dist',.45),eye=at.clone().addScaledVector(out,d*Math.cos(az)*Math.cos(el)).addScaledVector(right,d*Math.sin(az)*Math.cos(el)).addScaledVector(to,d*Math.sin(el))
 camera.up.copy(Math.abs(el)>1.2?right:to);camera.position.copy(eye);return eye
}
export async function bench(W:number,H:number){
 const canvas=document.querySelector('canvas')!,{r}=await renderer(canvas);r.setSize(W,H,false);r.toneMapping=T.ACESFilmicToneMapping;r.outputColorSpace=T.SRGBColorSpace;r.shadowMap.enabled=true;r.setClearColor(0x6d6a66)
 await Promise.all([loadOwnHands(),loadOwnGlove(),loadThings()])
 const world=new T.Scene(),camera=new T.PerspectiveCamera(30,W/H,.05,10),sun=new T.DirectionalLight(0xfff2e0,3),held=new T.Group();world.add(new T.HemisphereLight(0xcfdcec,0x7a6250,1.5),sun,sun.target,held)
 sun.position.set(-.8,1.4,1.5);sun.castShadow=true;sun.shadow.mapSize.setScalar(2048);Object.assign(sun.shadow.camera,{left:-.25,right:.25,top:.25,bottom:-.25,near:.5,far:4});sun.shadow.normalBias=.0012;sun.shadow.radius=3
 return async(f:F,_frames:number)=>{
  const right=V(1,0,0),to=V(0,1,0),out=V(0,0,1),at=V(0,0,0);const h=put(world,f,at,right,to,out);held.clear();sun.position.set(-.8,1.4,1.5);if(f.thing==='rein')held.add(strap(h));
  if(f.thing&&f.thing!=='rein'){const g=thingIn(f),[x,y,z]=(f.hold??'0,0,0').split(',').map(Number);g.position.set(x,y,z);if(f.thing==='dandy'||f.thing==='body'||f.thing==='pick')g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(V(1,0,0),V(0,0,1),V(0,-1,0)));if(f.thing==='bar')g.rotation.set(0,Math.PI/2,0);held.add(g)}
  const eye=look(f,camera,at,right,to,out);camera.fov=num(f,'fov',30);camera.lookAt(V(0,num(f,'cy',.015),0));camera.updateProjectionMatrix();if(f.from)sun.position.set(...f.from.split(',').map(Number) as [number,number,number])
  r.setRenderTarget(null);r.render(world,camera);return {shot:canvas.toDataURL('image/png').split(',')[1],eye:eye.toArray(),triangles:r.info.render.triangles}
 }
}
export async function barn(W:number,H:number){
 const canvas=document.querySelector('canvas')!,{r}=await renderer(canvas);r.setSize(W,H,false);tagSubject()
 const loader=new GLTFLoader(),[body,light]=await Promise.all([loader.loadAsync('./horse/body.glb').then(withLite),loader.loadAsync('./horse/body-lite.glb'),loadHide(),loadTack(),loadHair(),loadCloth(),loadThings(),loadOwnHands(),loadOwnGlove()])
 const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer()),still=new Run(wasm,schooling,0,1).s,set=await stage(r,{full:body.scene,light:light.scene},still,{low:false,rich:true,software:false})
 const held=new T.Group();set.world.add(held);let horse:ReturnType<typeof set.add>|undefined,skin:ReturnType<typeof touch>|undefined,key='',stamp=0
 return async(f:F,frames:number)=>{
  const t0=performance.now(),k=[f.m,f.coat,f.hour].join()
  if(k!==key){key=k;if(horse)set.remove(horse);const m=num(f,'m',0),l=lookOf(m);horse=set.add({...l.horse,mane:'long',bonnet:'none',marks:'none',...(f.coat?{coat:f.coat}:{})} as never,{seed:3,lively:.4},undefined,0,builds[m]);set.shine(daylight({at:num(f,'hour',8.2),wet:0},6));skin=touch(horse,light.scene,horse.limber)}
  const heading=-256*Math.PI/180,side=num(f,'flank',-1),a=num(f,'along',.45),b=num(f,'bent',0),root=new T.Matrix4().makeRotationY(heading),world=(x:number,y:number,z:number)=>V(x,y,z).applyMatrix4(root)
  const pose=horse!.pose(num(f,'at',4),{place:V(),heading} as never);set.ground(horse!,pose)
  const c=set.camera;c.position.copy(world(a-.34,1.52-.4*b,side*1.64));c.fov=44;c.aspect=W/H;c.up.set(0,1,0);c.lookAt(world(a-.02,1.24-.74*b,side*.12));c.updateProjectionMatrix();c.updateMatrixWorld()
  const ray=new T.Raycaster();ray.setFromCamera(new T.Vector2(num(f,'x',0),num(f,'y',0)),c);let hit=skin!.hit(ray.ray,++stamp);if(f.seek)for(let x=-.9;x<.9&&!(hit&&hit.rest.y<.6&&hit.rest.z*side>0);x+=.02){ray.setFromCamera(new T.Vector2(x,num(f,'y',0)),c);hit=skin!.hit(ray.ray,stamp)}if(!hit)return {shot:canvas.toDataURL('image/png').split(',')[1],missed:true}
  const out=hit.normal.clone().normalize(),turn=num(f,'up',0)*Math.PI/180,to=V(0,1,0).addScaledVector(V(1,0,0).applyQuaternion(c.quaternion),0);to.addScaledVector(out,-to.dot(out)).normalize().applyAxisAngle(out,turn);const right=to.clone().cross(out)
  const h=put(set.world,{lift:'.002',...f},hit.at,right,to,out);held.clear();if(f.thing==='rein')held.add(strap(h))
  if(f.thing&&f.thing!=='rein'){const g=thingIn(f),[x,y,z]=(f.hold??'0,0,0').split(',').map(Number);held.add(g);g.position.copy(hit.at).addScaledVector(right,x).addScaledVector(to,y).addScaledVector(out,z);g.quaternion.setFromRotationMatrix(f.thing==='bar'?new T.Matrix4().makeBasis(to,out,right):new T.Matrix4().makeBasis(right,out,to.clone().negate()))}
  const spot=hit.at.clone().addScaledVector(out,num(f,'lift',0)),eye=look(f,c,spot,right,to,out),own=f.eye?world(...f.eye.split(',').map(Number) as [number,number,number]):eye
  c.up.set(0,1,0);for(let q=0;q<frames;q++)set.draw({from:own,to:spot.clone().addScaledVector(to,num(f,'cy',.015)),fov:num(f,'fov',30),open:num(f,'open',.004),bright:num(f,'bright',1.16)},W,H,q===0)
  return {shot:canvas.toDataURL('image/png').split(',')[1],ms:Math.round(performance.now()-t0),region:hit.region,at:hit.rest.toArray().map(q=>+q.toFixed(2)),triangles:r.info.render.triangles}
 }
}
