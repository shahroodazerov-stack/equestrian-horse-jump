// Horse and rider as clay models with everything the rider wears, drawn without a browser.
// For what happens to the rider: a spook, a buck, a lost iron, a fall. Clay.ts draws the
// rider as sticks, here it is the body that ships.
//   npx tsx tools/shoot/rider-clay.ts OUT.png '{"type":21,"value":0.8,"side":-1}' '{"times":[0,0.1],"views":["side","quarter"]}'
// First the event at second nought (tests/people/jolt-kit.ts), then the sheet: times in
// seconds, views side, other, quarter, behind, front, top or [x,y,z, x,y,z, fov], W, H,
// cols, who 0 to 5 (all of them on the same horse in a ride), high for the full models, world to stand still while the horse goes on,
// follow to stay with a rider who has come off, mode 1 for the tailcoat and 2 for the country.
// {"afoot":"hurt"} is the rider who has got down and stands beside the horse (web/people/afoot.ts), times are
// then the seconds of the loop, views front, quarter, near or numbers.
// A film of a real ride through the camera that follows, cut to the rider: the first word is then
// {"ride":"FILE","tick":1500} with a ride as it lies in a save, or {"ride":{"rider":"good"},"tick":900}
// as in scripted.ts, and the view is "follow". "laid":{"Against":.8} beside it lays a state of horse and aids over the ride. zoom=1 is the size of a 1280 x 720 screen.
import {readFileSync,writeFileSync} from 'node:fs'
import {deflateSync} from 'node:zlib'
import * as T from 'three'
import {stage} from '../../tests/people/jolt-kit'
import {pieces} from '../../web/people/suit'
import {poseOf,savedRide} from '../../tests/people/behind-kit'
import {aided,begins} from '../../tests/people/aids-kit'
import {mare} from '../../tests/rig-canvas'
import {ridden} from './scripted'
import {chaseFrame,pursuit} from '../../web/pursuit'
import {loadRider} from '../../web/rider'
import {lookOf} from '../../web/wardrobe'
import {afoot} from '../../web/people/afoot'
import {moment} from '../../web/people/ride-moments'
import {Engine,setEngine} from '../../web/engine/engine'
import {cup} from '../../web/show/honour/cup'
const [out='clay.png',what='{"type":21,"value":0.8,"side":-1}',more='{}']=process.argv.slice(2),scene=JSON.parse(what),o=JSON.parse(more)
// {"version":34} is the riding he falls in: from there on by weight.
if(o.version)setEngine(new Engine(new WebAssembly.Module(readFileSync('public/engine.wasm'))))
if(o.who>2)await loadRider(o.who)
async function film(){
 const {pair}=await import('../../web/pair'),run=typeof scene.ride==='string'?savedRide(scene.ride):scene.ride.aid?aided(scene.ride.aid):ridden(scene.ride),actor=pair(await mare(!o.high),0,o.mode??run.course.mode,!o.high,run.course,false,{...lookOf(0),who:o.who??0})
 // {"aid":"early"} is a ride of tests/people/aids-kit.ts. It counts from the aid or the take-off.
 if(scene.ride.aid)scene.tick??=begins(run,scene.ride.aid)
 // {"moment":"clear"} in front of the ride: web/people/ride-moments.ts, times are its seconds. Without a ride he stands.
 const show=(_:unknown,t:number)=>{if(scene.moment){poseOf(actor,run,scene.tick+Math.round(t*120),scene.laid);moment(actor,scene.moment,t,told(actor.root))}const s=poseOf(actor,run,scene.tick+Math.round(t*120),scene.laid);actor.root.updateMatrixWorld(true);return s}
 // Where the lens is: it has to have followed for a while.
 const behind=(t:number)=>{const chase=pursuit(),at=scene.tick+Math.round(t*120);let f=chase(run.s,true,false,16/9);for(let k=Math.max(0,at-240);k<=at;k+=4){run.seek(k);f=chase(run.s,k===Math.max(0,at-240),false,16/9)}run.seek(at);return {...chaseFrame(f,6.1,47,16/9),turn:f.look}}
 return {actor,show,behind}
}
// at and to are metres from the horse here, forward, up and to its right.
const told=(on:T.Object3D)=>{on.updateMatrixWorld(true);const w=(p:number[])=>new T.Vector3(p[0],p[1],p[2]).applyMatrix4(on.matrixWorld);return {...scene.at?{at:w(scene.at)}:{},...scene.to?{to:w(scene.to)}:{},nth:scene.nth,side:scene.side}}
async function ground(){
 const {actor,show}=await stage(!o.high,o.who??0,o.mode??0,!!scene.moment)
 if(scene.moment)return {actor,behind:undefined,show:(_:unknown,t:number)=>{show({type:99,still:true},t);moment(actor,scene.moment,t,told(actor.root));return show({type:99,still:true},t)}}
 return {actor,behind:undefined,show:(_:unknown,t:number)=>{afoot(actor,scene.afoot,t,{says:scene.says});return show({type:99,still:true},t)}}
}
const {actor,show,behind}=scene.ride?await film():scene.afoot||scene.moment?await ground():{...await stage(!o.high,o.who??0,o.mode??0,false,o.version??22),behind:undefined}
if(scene.moment==='cup')cup(actor)
const times:number[]=o.times??[0,.08,.16,.24,.32,.42,.52,.64,.8,1,1.25,1.6],views:(string|number[])[]=o.views??['side','quarter']
const W=o.W??300,H=o.H??300,cols=o.cols??6,deep=Math.ceil(times.length/cols),rows=deep*views.length,img=new Uint8Array(W*cols*H*rows*3)
const eyes:Record<string,number[]>={follow:[-6,2.7,.01,2.5,1.3,0,47],side:[0,1.6,7.5,0,1.45,0,24],other:[0,1.6,-7.5,0,1.45,0,24],quarter:[-4.2,2.5,4.2,.1,1.5,0,25],behind:[-6,2.3,.1,0,1.45,0,24],front:[6,2,.2,0,1.45,0,24],top:[0,9,.01,0,0,0,24]}
const tones:Record<string,number[]>={cup:[205,205,215],skin:[225,170,140],wool:[60,75,140],tails:[75,95,175],collar:[140,50,60],linen:[230,230,230],twill:[225,222,210],badge:[70,120,200],boot:[45,42,40],hide:[30,30,32],shell:[40,42,60],hair:[70,45,30],hard:[190,190,190],locks:[70,45,30],strap:[30,30,30],eye:[250,250,250]}
const v=new T.Vector3(),a=v.clone(),b=v.clone(),c=v.clone()
views.forEach((view,row)=>times.forEach((t,k)=>{
 show(scene,t)
 const X=k%cols*W,Y=(row*deep+Math.floor(k/cols))*H,near=new Float32Array(W*H).fill(1e9),e=(typeof view==='string'?eyes[view]:view).slice()
 // In a real ride the horse goes anywhere: the lens stays at his side.
 if(scene.ride&&view!=='follow')for(const i of [0,3]){const y=actor.root.rotation.y,x=e[i],z=e[i+2];e[i]=x*Math.cos(y)+z*Math.sin(y);e[i+2]=z*Math.cos(y)-x*Math.sin(y)}
 const home=o.world?new T.Vector3(...o.world as [number,number,number]):actor.root.position.clone()
 if(o.follow&&actor.way.fallen)home.lerp(actor.way.fallen.at.clone().setY(actor.root.position.y),Math.min(1,actor.way.fallen.since/.6))
 const cam=new T.PerspectiveCamera(e[6],W/H,.1,100);cam.position.set(e[0],e[1],e[2]).add(home);if(view==='top')cam.up.set(1,0,0);cam.lookAt(e[3]+home.x,e[4]+home.y,e[5]+home.z)
 if(view==='follow'&&behind){
  const l=behind(t),z=o.zoom??1,dx=Math.sin(l.yaw),dz=-Math.cos(l.yaw),full=[1280*z,720*z];cam.fov=47;cam.aspect=16/9
  cam.position.set(home.x-dx*l.back,home.y+l.height,home.z-dz*l.back);cam.lookAt(home.x+dx*2.5-dz*l.turn,home.y+l.height-l.drop,home.z+dz*2.5+dx*l.turn);cam.updateMatrixWorld();cam.updateProjectionMatrix()
  // He stays where he is on the screen, only the frame is cut round the middle of the horse.
  v.set(-.05,o.high_??1.75,actor.torso.position.z).applyMatrix4(actor.root.matrixWorld).project(cam);cam.setViewOffset(full[0],full[1],Math.round((v.x+1)/2*full[0]-W/2),Math.round((1-v.y)/2*full[1]-H*.46),W,H)
 }
 cam.updateMatrixWorld();cam.updateProjectionMatrix()
 const sun=new T.Vector3(e[0]*.08+.35,.8,Math.sign(e[2]||1)*.5).normalize(),both=true
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=((Y+y)*W*cols+X+x)*3;v.set(2*x/W-1,1-2*y/H,.5).unproject(cam).sub(cam.position).normalize();let l=175
  if(v.y<-.001){const d=-(cam.position.y-home.y)/v.y,px=cam.position.x+v.x*d,pz=cam.position.z+v.z*d,q=(Math.floor(px)+Math.floor(pz))&1;l=q?138:128;if(d<40)near[y*W+x]=1e8}
  img[i]=l;img[i+1]=l;img[i+2]=l-(v.y<0?14:0)}
 const draw=(at:Float32Array,index:ArrayLike<number>,end:number,tone:number[],shadow:boolean)=>{
  const n=at.length/3,seen=new Float32Array(n*3),up=new Float32Array(n*3)
  for(let i=0;i<n;i++){v.fromArray(at,3*i);const z=-a.copy(v).applyMatrix4(cam.matrixWorldInverse).z;v.project(cam);seen[3*i]=(v.x+1)/2*W;seen[3*i+1]=(1-v.y)/2*H;seen[3*i+2]=z}
  if(!shadow)for(let i=0;i<end;i+=3){const p=index[i]*3,q=index[i+1]*3,r=index[i+2]*3;v.fromArray(at,p);c.crossVectors(a.fromArray(at,q).sub(v),b.fromArray(at,r).sub(v));for(const j of [p,q,r]){up[j]+=c.x;up[j+1]+=c.y;up[j+2]+=c.z}}
  for(let i=0;i<end;i+=3){
   const p=index[i]*3,q=index[i+1]*3,r=index[i+2]*3,x0=seen[p],y0=seen[p+1],x1=seen[q],y1=seen[q+1],x2=seen[r],y2=seen[r+1],area=(x1-x0)*(y2-y0)-(x2-x0)*(y1-y0)
   if(Math.abs(area)<1e-9||Math.min(seen[p+2],seen[q+2],seen[r+2])<.1)continue // behind the camera
   for(let y=Math.max(0,Math.floor(Math.min(y0,y1,y2)));y<=Math.min(H-1,Math.ceil(Math.max(y0,y1,y2)));y++)for(let x=Math.max(0,Math.floor(Math.min(x0,x1,x2)));x<=Math.min(W-1,Math.ceil(Math.max(x0,x1,x2)));x++){
    const w0=((x1-x)*(y2-y)-(x2-x)*(y1-y))/area,w1=((x2-x)*(y0-y)-(x0-x)*(y2-y))/area,w2=1-w0-w1;if(w0<0||w1<0||w2<0)continue
    const f=((Y+y)*W*cols+X+x)*3
    if(shadow){if(near[y*W+x]===1e8){near[y*W+x]=.9e8;for(let j=0;j<3;j++)img[f+j]*=.62}continue}
    const z=w0*seen[p+2]+w1*seen[q+2]+w2*seen[r+2];if(near[y*W+x]<=z)continue;near[y*W+x]=z
    let l=a.set(0,0,0).addScaledVector(b.fromArray(up,p),w0).addScaledVector(b.fromArray(up,q),w1).addScaledVector(b.fromArray(up,r),w2).normalize().dot(sun);l=.34+.66*Math.max(0,l)
    img[f]=tone[0]*l;img[f+1]=tone[1]*l;img[f+2]=tone[2]*l
   }
  }
 }
 const list:[Float32Array,ArrayLike<number>,number,number[]][]=[]
 actor.root.traverse(m=>{
  if(!(m instanceof T.Mesh)||!m.visible)return
  const rides=m.name.startsWith('Rider '),part=m.name.slice(6),g=m.geometry as T.BufferGeometry,p=g.attributes.position
  const tack=/^Tack (leather|cloth)$/.test(m.name)
  if(!(m===actor.horse||tack||rides&&(tones[part]||part==='suit')||/^Rein/.test(m.name)||m.name==='Leather'))return
  if(o.alone&&!rides)return
  const at=new Float32Array(p.count*3),end=Math.min(g.index!.count,g.drawRange.count)
  const suit=part==='suit',{open,hands}=m.userData,{color,_rest:rest}=g.attributes
  for(let i=0;i<p.count;i++){
   // As the shader of the suit does it: a hand between two of its states.
   if(suit&&m instanceof T.SkinnedMesh&&Math.round(rest.getW(i)*32.767)===pieces.indexOf('hide')&&color.getW(i)<.5){hands.place(Math.round(rest.getX(i)*32767),p.getZ(i)>0?open.value.slice(5):open.value.slice(0,5),v);m.applyBoneTransform(i,v)}
   else if(m instanceof T.SkinnedMesh)m.getVertexPosition(i,v);else v.fromBufferAttribute(p,i)
   v.applyMatrix4(m.matrixWorld).toArray(at,3*i)}
  if(suit){const by:number[][]=pieces.map(()=>[]),x=g.index!;for(let i=0;i<end;i+=3)by[Math.round(rest.getW(x.getX(i))*32.767)].push(x.getX(i),x.getX(i+1),x.getX(i+2));by.forEach((l,k)=>{if(l.length)list.push([at,l,l.length,tones[pieces[k]]??[190,190,190]])});return}
  list.push([at,g.index!.array,end,m===actor.horse?[190,140,100]:tack?[90,60,45]:rides?tones[part]:[70,45,30]])
 })
 for(const [at,index,end,tone] of list){const flat=at.slice();for(let i=0;i<flat.length;i+=3){const h=flat[i+1]-home.y;flat[i]-=h*.35;flat[i+2]-=h*.25;flat[i+1]=home.y+.001}draw(flat,index,end,tone,true)}
 for(const [at,index,end,tone] of list)draw(at,index,end,tone,false)
}))
// A PNG by hand, as in clay.ts.
const crc=(d:Uint8Array)=>{let h=-1;for(const x of d){h^=x;for(let i=0;i<8;i++)h=h>>>1^(h&1?0xedb88320:0)}return (h^-1)>>>0}
const part=(name:string,data:Buffer)=>{const body=Buffer.concat([Buffer.from(name),data]),size=Buffer.alloc(4),sum=Buffer.alloc(4);size.writeUInt32BE(data.length);sum.writeUInt32BE(crc(body));return Buffer.concat([size,body,sum])}
const head=Buffer.alloc(13);head.writeUInt32BE(W*cols,0);head.writeUInt32BE(H*rows,4);head.set([8,2,0,0,0],8)
const lines=Buffer.alloc((W*cols*3+1)*H*rows);for(let y=0;y<H*rows;y++)lines.set(img.subarray(y*W*cols*3,(y+1)*W*cols*3),y*(W*cols*3+1)+1)
writeFileSync(out,Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),part('IHDR',head),part('IDAT',deflateSync(lines)),part('IEND',Buffer.alloc(0))]))
console.log(out)
