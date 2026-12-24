// Mares and foals for the countryside, taken from the horse that is ridden.
//
//   npx tsx tools/assets/herd.ts
//
// The light horse of the game is posed by the same code that moves it at
// liberty, with the build of a mare and of a foal of eight weeks. Its skin is
// thinned out to two sizes that share their points, mane and tail are added as
// simple shells, and every pose is written down. public/wild/horses.bin holds
// for each point where it lies on the standing horse (for the coat), its part,
// both lists of triangles, and then one row of points and directions per pose.
import * as T from 'three'
import {readFileSync,writeFileSync} from 'node:fs'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptSimplifier} from 'meshoptimizer'
// What the coat and the hair ask of a page is not needed here.
const nothing:any=new Proxy(function(){},{get:(_,k)=>k===Symbol.toPrimitive?()=>0:k==='then'?undefined:k==='width'||k==='height'?64:k==='data'?new Uint8ClampedArray(4*64*64):nothing,apply:()=>nothing,set:()=>true,construct:()=>nothing})
Object.assign(globalThis,{self:globalThis,document:{createElement:()=>nothing,createElementNS:()=>nothing,querySelector:()=>null}})
const {loose,grown}=await import('../../web/yard/loose'),{track,trot,walk}=await import('../../web/yard/barn/gait'),{buildAt,pose:lying}=await import('../../web/yard/barn/newborn')
type Wish=import('../../web/yard/loose').Wish
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),file=readFileSync('public/horse/body-lite.glb')
const model=(await new GLTFLoader().parseAsync(file.buffer.slice(file.byteOffset,file.byteOffset+file.length) as ArrayBuffer,'')).scene
const who={seed:3,lively:.4},mare=loose(model,{look:{} as never,who,low:true}),foal=loose(model,{look:{} as never,who:{seed:8,lively:.9},low:true,build:buildAt(9)})
const n=mare.horse.geometry.attributes.position.count,raw=[...mare.horse.geometry.index!.array]
// The skin in one pose, seen from where the horse stands.
function skin(h:typeof mare,t:number,w:Wish){
 const c=h.pose(t,w),m=h.horse,back=new T.Matrix4().makeRotationY(w.heading??0).setPosition(w.place??V()).invert();h.root.updateMatrixWorld(true)
 const P=Array.from({length:n},(_,i)=>m.getVertexPosition(i,V()).applyMatrix4(m.matrixWorld).applyMatrix4(back))
 return {P,dock:V(-.930,1.500,0).applyMatrix4(h.body.matrixWorld).applyMatrix4(back),c}
}
// How it stands in the model, which is where the coat is painted.
const raw_=mare.horse.geometry.attributes,own=raw_.rest??raw_.position,rest=Array.from({length:n},(_,i)=>V().fromBufferAttribute(own as T.BufferAttribute,i).multiply(mare.horse.scale))
// Points on both sides of a seam are one point.
const key=new Map<string,number>(),same=rest.map((p,i)=>{const k=[p.x,p.y,p.z].map(v=>Math.round(v*5000)).join();const o=key.get(k);if(o!==undefined)return o;key.set(k,i);return i})
const full=raw.map(i=>same[i]),faces:number[]=[];for(let i=0;i<full.length;i+=3){const [a,b,c]=[full[i],full[i+1],full[i+2]];if(a!==b&&b!==c&&a!==c)faces.push(a,b,c)}
await MeshoptSimplifier.ready
// Only the points that are used, or the twins at a seam hold their neighbours fast.
const used=[...new Set(faces)],place=new Map(used.map((i,k)=>[i,k])),flat=new Float32Array(used.flatMap(i=>[rest[i].x,rest[i].y,rest[i].z]))
const thin=(from:number[],count:number)=>[...MeshoptSimplifier.simplify(new Uint32Array(from.map(i=>place.get(i)!)),flat,3,count*3,.2,[])[0]].map(i=>used[i])
const near=thin(faces,4300),far=thin(near,950)
const normals=(P:T.Vector3[])=>{const N=P.map(()=>V()),a=V(),b=V();for(let i=0;i<faces.length;i+=3){const [p,q,r]=[P[faces[i]],P[faces[i+1]],P[faces[i+2]]];a.subVectors(q,p).cross(b.subVectors(r,p));for(let k=0;k<3;k++)N[faces[i+k]].add(a)}return N.map(v=>v.normalize())}
// --- Mane: a shell over the crest that follows the neck in every pose.
const line=new T.CatmullRomCurve3([V(.40,1.33),V(.530,1.330),V(.655,1.435),V(.790,1.585),V(.925,1.765),V(1.060,1.945)]),stations=13,drops=[-.035,0,.055,.115,.175]
const roots=Array.from({length:stations},(_,k)=>{
 const u=.06+.94*k/(stations-1),at=line.getPointAt(u),d=line.getTangentAt(u),up=V(-d.y,d.x),close=rest.map((p,i)=>({i,p,s:Math.abs(p.clone().sub(at).dot(d)),h:p.clone().sub(at).dot(up)})).filter(o=>same[o.i]===o.i&&o.s<.045&&o.p.x>.2)
 const top=close.filter(o=>Math.abs(o.p.z)<.03&&o.h>0).sort((a,b)=>b.h-a.h)[0],long=.85+.3*Math.abs(Math.sin(k*2.4+.7))
 return drops.map(drop=>{if(!drop)return top.i;const side=drop<0?-1:1,want=top.h-Math.abs(drop)*(side>0?long:1);return close.filter(o=>o.p.z*side>.008).sort((a,b)=>Math.abs(a.h-want)-.6*Math.abs(a.p.z)-(Math.abs(b.h-want)-.6*Math.abs(b.p.z)))[0].i})
})
// --- Tail: from the dock down to the hocks, wide in the middle.
const rows=8,around=6,shapeOf=(u:number)=>[.040+.075*Math.sin(Math.PI*Math.min(1,u*1.05))**.8*(1-.35*u),.038+.040*Math.sin(Math.PI*u)]
const all=new Map<number,number>(),kept:number[]=[];for(const i of near)if(!all.has(i)){all.set(i,kept.length);kept.push(i)}
const maneAt=kept.length,tailAt=maneAt+stations*drops.length,count=tailAt+rows*around,near_=[...near].map(i=>all.get(i)!),far_=[...far].map(i=>all.get(i)!)
const hair:number[]=[];for(let k=0;k<stations-1;k++)for(let j=0;j<drops.length-1;j++){const a=maneAt+k*drops.length+j,b=a+drops.length;hair.push(a,a+1,b,b,a+1,b+1)}
const tail:number[]=[];for(let r=0;r<rows-1;r++)for(let k=0;k<around;k++){const a=tailAt+r*around+k,b=tailAt+r*around+(k+1)%around;tail.push(a,a+around,b,b,a+around,b+around)}
near_.push(...hair,...tail);far_.push(...hair,...tail)
const short=.89
function row(h:typeof mare,t:number,w:Wish,hang:{lift?:number,flag?:number}={}){
 const {P,dock}=skin(h,t,w),N=normals(P.map((p,i)=>P[same[i]]??p)),k=h===foal?.62:1,out:T.Vector3[]=kept.map(i=>P[i]),dir=kept.map(i=>N[same[i]])
 for(const r of roots)r.forEach((i,j)=>{const off=(h===foal?.016:[.012,.044,.044,.040,.024][j]);out.push(P[i].clone().addScaledVector(N[same[i]],off));dir.push(N[same[i]].clone())})
 const long=(h===foal?.40:.98),lift=hang.lift??0
 for(let r=0;r<rows;r++){const u=r/(rows-1),[wide,deep]=shapeOf(u).map(v=>v*k*(u===1?.35:1)),mid=dock.clone().add(V(-(.10*Math.sin(Math.min(1,u*2.2)*1.57)+lift*u)*k-.02,-long*u*(1-.45*lift*(1-u))+(lift*.12*Math.sin(Math.PI*u)),0))
  // At a gallop it is carried: up out of the dock, over in an arch and streaming behind.
  if(hang.flag!==undefined){const a=u*long,b=hang.flag;mid.copy(dock).add(V(.05-.99*a,-.035+(.30*Math.sin(Math.min(1,u*1.5)*1.75)-.44*u*u+.05*Math.sin(b-u*3.4)*u)*(h===foal?.9:1)*(h===foal?.75:1),.07*Math.sin(b*1.0-u*4)*u))}
  if(mid.y<.05){mid.x-=(.05-mid.y)*.8;mid.y=.05}
  for(let q=0;q<around;q++){const a=2*Math.PI*q/around,d=V(-Math.cos(a),0,Math.sin(a));if(hang.flag!==undefined){out.push(mid.clone().add(V(0,-d.x*deep*1.5,d.z*wide*.8)));dir.push(V(.1,-d.x,d.z).normalize());continue}out.push(mid.clone().add(V(d.x*deep,0,d.z*wide)));dir.push(d.setY(.12).normalize())}
 }
 // A foal of eight weeks is as high as it is long: a tenth off the trunk, and that much more under it.
 if(h===foal)for(const p of out){p.x*=short;p.y+=.085*Math.min(p.y,.62)}
 return {out,dir}
}
const poses:Record<string,number>={},P:{out:T.Vector3[],dir:T.Vector3[]}[]=[],put=(name:string,r:ReturnType<typeof row>)=>{poses[name]=P.length;P.push(r)}
// Trot: the same strides as on the lane, for the foal as long as its legs are.
const steps=8,going=(h:typeof mare,name:string,k:number)=>{const way=track([[-20,0],[20,0]]);for(let i=0;i<steps;i++){const s=20+trot.stride*i/steps,g=walk(way,s,1,0,trot),f=g.feet.map(o=>({...o,at:o.at.clone().multiplyScalar(k)})) as typeof g.feet;put(name+i,row(h,2+i*.09,{feet:f,sway:g.sway,place:g.place.clone().multiplyScalar(k),heading:g.heading,level:.75,look:V(60,1.9,0),heed:.4},{lift:h===foal?.75:.34}))}}
// Gallop: near hind, off hind, near fore, off fore, and then all four in the air. A foal has legs nearly as
// long as its dam's and a short trunk, so it takes a longer stride for its size and keeps up with her.
const bound=10,run=(foal_:boolean):typeof trot=>({stride:foal_?5.8:5.1,beat:[0,.31,.11,.45],down:foal_?.20:.24,stood:foal_?.20:.24,lift:[.30,.36],flex:[1.55,1.95],heel:.07,rise:0,roll:0,side:0,nod:0,turn:0})
const flying=(h:typeof mare,name:string,k:number)=>{const g_=run(h===foal),way=track([[-40,0],[40,0]]);for(let i=0;i<bound;i++){
 const u=i/bound,s=40+g_.stride*u,g=walk(way,s,1,0,g_),f=g.feet.map((o,j)=>{const at=o.at.clone(),mid=j%2?.72:-.69,off=at.x-g.place.x-mid,most=j%2?.60:.66;
   // A foreleg reaches as far as the shoulder lets it and comes down from there.
   if(off>most-.15)at.x-=(off-most+.15)-.15*(1-Math.exp(-(off-most+.15)/.15));return {...o,at:at.multiplyScalar(k)}}) as typeof g.feet,w=2*Math.PI*u,c=(a:number)=>Math.cos(w-2*Math.PI*a)
 // Highest in the middle of the flight, nose up while the hind legs push, down over the forelegs, the loin round as the hind legs come through.
 put(name+i,row(h,2+i*.05,{feet:f,sway:[.02*c(.2),.045*c(.86)-.055,0,.014*c(.1),.062*c(.14),0],place:g.place.clone().multiplyScalar(k),heading:g.heading,level:.40+.16*c(.12),look:V(90,1.5,0),heed:.55,arch:[.16*Math.max(0,c(.88)),.018*Math.max(0,c(.88))]},{flag:w}))}}
const kid=foal.pose(0,{}).root.elements[0]
for(const [h,name,k] of [[mare,'mare-',1],[foal,'foal-',kid]] as const){
 const low=(x:number,z:number,near:number,t:number):Wish=>({reach:V(x,.03,z).multiplyScalar(k),near,chew:.6})
 // A foal's neck is too short for its legs. It parts them to reach the grass.
 put(name+'left',row(h,h.who.seed+1,low(1.26,-.26,1,0)));put(name+'right',row(h,h.who.seed+1,low(1.30,.24,1,0)))
 put(name+'half',row(h,h.who.seed+1,{...low(1.28,0,.52,0),level:.2}));put(name+'up',row(h,h.who.seed+1,{level:.8,look:V(30,1.9,0),heed:1}))
 put(name+'west',row(h,h.who.seed+1,{level:.8,look:V(9,1.9,-13),heed:1}));put(name+'east',row(h,h.who.seed+1,{level:.8,look:V(9,1.9,13),heed:1}))
 going(h,name+'trot',k);flying(h,name+'run',k)
}
const flatOut={front:0,rear:0,roll:.22,x:0,z:0,yaw:0,legs:[0,1,2,3].map(()=>({down:0,x:0,z:0,up:0})) as never}
const {shaping}=await import('../../web/yard/loose')
put('foal-lying',row(foal,3,{body:lying(flatOut,shaping(buildAt(9))),level:.25}));put('foal-lying-up',row(foal,3,{body:lying(flatOut,shaping(buildAt(9))),level:.8,look:V(9,1.4,-7),heed:.8}))
// --- Written down.
const part=(i:number)=>i>=tailAt?[7,Math.round(255*Math.floor((i-tailAt)/around)/(rows-1))]:i>=maneAt?[7,0]:[0,0],stand=P[poses['mare-up']]
const chunks:Buffer[]=[],head=new Int16Array(count*4);for(let i=0;i<count;i++){const p=i<maneAt?rest[kept[i]]:stand.out[i],[a,b]=part(i);head.set([p.x*8000,p.y*8000,p.z*8000,a*256+b],4*i)}
chunks.push(Buffer.from(head.buffer),Buffer.from(new Uint16Array([...near_,...far_]).buffer));let at=chunks[0].length+chunks[1].length;if(at%4){chunks.push(Buffer.alloc(4-at%4));at+=4-at%4}
for(const {out,dir} of P){const a=new Int16Array(count*4);out.forEach((p,i)=>{const d=dir[i],s=Math.abs(d.x)+Math.abs(d.y)+Math.abs(d.z)||1;let x=d.x/s,z=d.z/s;if(d.y<0){const o=x;x=(1-Math.abs(z))*(o<0?-1:1);z=(1-Math.abs(o))*(z<0?-1:1)}a.set([p.x*8000,p.y*8000,p.z*8000,((Math.round((x*.5+.5)*254)<<8|Math.round((z*.5+.5)*254))<<16)>>16],4*i)});chunks.push(Buffer.from(a.buffer))}
writeFileSync('public/wild/horses.bin',Buffer.concat(chunks));writeFileSync('public/wild/horses.json',JSON.stringify({points:count,near:near_.length,far:far_.length,at,poses,foal:kid*short,stride:trot.stride,steps,bound,leap:run(false).stride,leapFoal:run(true).stride}))
const box=(r:{out:T.Vector3[]})=>{const b=new T.Box3().setFromPoints(r.out);return [b.min,b.max].map(p=>p.toArray().map(v=>v.toFixed(2)).join(' ')).join(' | ')}
console.log(near.length/3,far.length/3);console.log(count,'points',near_.length/3,far_.length/3,'triangles',Object.keys(poses).length,'poses',Buffer.concat(chunks).length,'bytes');for(const [k,i] of Object.entries(poses))console.log(k.padEnd(14),box(P[i]))
