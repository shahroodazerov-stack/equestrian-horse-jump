// What the tail hangs on. web/physics/tail.ts moves nine heavy ropes; this file holds their upper
// end to the dock of the horse, tells them where he goes, what the air does and where his
// quarters are, and gives web/tail.ts back the lines along which it lays the hair.
//
// A pendulum remembers. So that a replay may still run backwards and be looked at slowly:
// - the ropes go on in whole ticks, and between two of them the picture is drawn between two;
// - the last seconds are kept, and one step back is taken out of them. The outer hair is laid along the
//   ropes as they were up to a fifth of a second ago, so it comes after the core and the tail parts;
// - after a leap in time they start from what is known of this tick alone: they are hung up a
//   while ago and he takes the strides, or the jump, up to here once more, roughly. So the first
//   picture shows a tail in motion, and the same one every time.
import * as T from 'three'
import {Tail,points,ropes,type Capsule} from '../physics/tail'
import {worldModule} from '../physics/module'
import {clip} from '../mesh'
import {calm} from '../jump/tail-calm'

const {sin,cos,floor,max,min,abs,PI}=Math
// Where the hair may not go, on the standing horse, and which joint carries it. The heights
// and the sides are fixed; how far back the flesh reaches there is read off his skin.
const flesh=[
 {joint:'LHUpper',a:[1.240,-.106,.200],b:[1.000,-.122,.158],half:.180},
 {joint:'RHUpper',a:[1.240,.106,.200],b:[1.000,.122,.158],half:.180},
 {joint:'LHLower',a:[.920,-.158,.106],b:[.600,-.143,.062],half:.072},
 {joint:'RHLower',a:[.920,.158,.106],b:[.600,.143,.062],half:.072}
] as const
export type Skin={back(y:number,z:number,wide:number,high?:number):number}
// The standing horse from behind: how far back his skin reaches at a height, z to the side.
const read=new WeakMap<T.BufferGeometry,Skin>()
export function skinOf(g:T.BufferGeometry):Skin{
 let s=read.get(g);if(s)return s
 const p=g.attributes.position,CELL=.02,far=new Map<number,number>()
 for(let i=0;i<p.count;i++){
  const x=p.getX(i);if(x>-.35)continue
  const k=floor(p.getY(i)/CELL)*1000+floor(p.getZ(i)/CELL)+500;if(x<(far.get(k)??0))far.set(k,x)
 }
 s={back(y,z,wide,high=.02){
  let x=0;for(let i=floor((y-high)/CELL);i<=floor((y+high)/CELL);i++)for(let j=floor((z-wide)/CELL);j<=floor((z+wide)/CELL);j++)x=min(x,far.get(i*1000+j+500)??0);return x
 }}
 read.set(g,s);return s
}
// The horse a tail was fastened to: the group that stands on the ground, and the skin with its joints.
export function horseOf(dock:T.Object3D):{root:T.Object3D,body:T.SkinnedMesh}|undefined{
 const root=dock.parent?.parent;if(!root)return
 let body:T.SkinnedMesh|undefined;root.traverse(o=>{if(!body&&o instanceof T.SkinnedMesh&&o.skeleton.getBoneByName('LHUpper')&&o.geometry.attributes.position.count>9000)body=o})
 return body&&{root,body}
}

// Everything the ropes are told, as one row of numbers, so that it can be taken between two pictures.
// How far back the outer hair may lag behind the core: so many ticks, and a line of all ropes for every second one.
export const LATE=24,STEP=2,lates=LATE/STEP+1
const AT=0,ALONG=3,UP=6,PLACE=9,SWING=14,ROUND=16,rounds=flesh.length+1,size=ROUND+7*rounds,knots=3*ropes*points
type Kept={tick:number,clock:number,row:Float64Array,line:Float32Array,mood:Float64Array,hair:ReturnType<Tail['save']>}
export type Breeze=(seconds:number)=>readonly [x:number,v:number]
// What came before this tick, as far as this tick tells: how much higher the dock was so many seconds ago.
export type Before=(ago:number)=>number
export type Asked={at:T.Vector3,along:T.Vector3,up:T.Vector3,speed:number,turn:number,long:number,swing:number,wet:number,fence:number|undefined,before:Before}

// Where the hair may not go on this horse, for the engine: thighs and shanks, and a ball in the croup.
export function fleshOf(dock:T.Object3D){
 const horse=horseOf(dock);if(!horse)return
 const skin=skinOf(horse.body.geometry),bone=(n:string)=>horse.body.skeleton.getBoneByName(n)!,{at,half}=ballOn(skin),middle=at.toArray()
 return [...flesh.map(({joint,a,b,half})=>{const [p,q]=[a,b].map(([y,z,r])=>[skin.back(y,z,.05)+r,y,z]);return {joint:bone(joint) as T.Object3D,a:p,b:q,half:half as number}}),{joint:bone('Pelvis') as T.Object3D,a:middle,b:middle,half}]
}
export function hangingRopes(dock:T.Object3D,air?:Breeze){
 const horse=horseOf(dock),module=worldModule();if(!horse||!module)return
 const {root,body}=horse,skin=skinOf(body.geometry),bone=(n:string)=>body.skeleton.getBoneByName(n)!,tail=new Tail(module)
 const round=flesh.map(({joint,a,b,half})=>({bone:bone(joint),half,ends:[a,b].map(([y,z,r])=>new T.Vector3(skin.back(y,z,.05)+r,y,z))}))
 // The croup is a ball through what lies above and beside the tail.
 const pelvis=bone('Pelvis'),croup=ballOn(skin)
 const frame=new T.Matrix4(),local=new T.Matrix4(),back=new T.Matrix4(),place=new T.Matrix4(),p=new T.Vector3(),q=new T.Vector3()
 const past:Kept[]=[];let now=NaN,row:Float64Array=new Float64Array(size),mood:Float64Array=new Float64Array(6),fresh=true,scale=1
 const lines=Array.from({length:lates},()=>new Float32Array(knots))
 // From one picture to the next in the same row of numbers.
 const between=(a:Float64Array,b:Float64Array,f:number)=>abs(a[PLACE+3]-b[PLACE+3])>2?b:b.map((x,i)=>a[i]+(x-a[i])*f)
 const pull=(r:Float64Array,long:number,wind:readonly number[],speed:number)=>{
  const v=(i:number)=>[r[i],r[i+1],r[i+2]] as const
  return {dock:{at:v(AT),along:v(ALONG),up:v(UP)},x:r[PLACE],y:r[PLACE+1],v:r[PLACE+2],yaw:r[PLACE+3],speed,wind:[wind[0],wind[1]] as const,swing:min(1,abs(r[SWING])),side:Math.sign(r[SWING]),length:long,
   round:Array.from({length:rounds},(_,i):Capsule=>({a:v(ROUND+7*i),b:v(ROUND+7*i+3),half:r[ROUND+7*i+6]}))}
 }
 const keep=(tick:number,clock:number)=>{past.push({tick,clock,row:row.slice(),line:tail.points.slice(),mood:mood.slice(),hair:tail.save()});if(past.length>150)past.shift()}
 return {
  // What he feels moves a heavy dock: it comes in after a moment and goes out again.
  begin(clock:number,feels:readonly number[],firm:readonly number[]){
   const tick=floor(clock*120+.02),last=past.at(-1)
   fresh=!last||!(abs(tick-last.tick)<=30)
   if(!fresh&&tick<last!.tick){
    while(past.length&&past.at(-1)!.tick>tick)past.pop()
    // With too little left of what came before, nobody knows how far the outer hair hangs behind.
    const e=past.at(-1);if(e&&tick-past[0].tick>=LATE){tail.restore(e.hair);row=e.row.slice();mood=e.mood.slice();now=e.clock}else fresh=true
   }
   // A cut can put him somewhere else while the same clock runs on, as from the prize-giving to the lap of honour: the tail does not fly after him.
   if(!fresh){root.updateWorldMatrix(true,false);const e=root.matrixWorld.elements,r=past.at(-1)!.row,on=abs(clock-past.at(-1)!.clock);fresh=Math.hypot(e[12]-r[PLACE],e[14]+r[PLACE+2])>.5+20*on||abs(sin(.5*(Math.atan2(e[0],-e[2])-r[PLACE+3])))>.35+4*on}
   if(fresh){past.length=0;mood.fill(0);feels.forEach((x,i)=>mood[2*i]=x);now=clock}
   const dt=max(0,clock-now)
   if(dt)feels.forEach((x,i)=>{
    const w=firm[i],d=mood[2*i]-x,v=mood[2*i+1]+w*d,k=Math.exp(-w*dt);mood[2*i]=x+(d+v*dt)*k;mood[2*i+1]=(mood[2*i+1]-w*v*dt)*k
   })
   return feels.map((_,i)=>mood[2*i])
  },
  // Takes the ropes to this moment. The dock is given in its own group, what comes back too.
  to(clock:number,a:Asked){
   root.updateWorldMatrix(true,false);const e=root.matrixWorld.elements,yaw=Math.atan2(e[0],-e[2])
   dock.updateWorldMatrix(true,false);scale=Math.hypot(e[0],e[1],e[2])
   frame.makeRotationY(PI/2-yaw).setPosition(e[12],e[13],e[14]);back.copy(frame).invert();local.multiplyMatrices(back,dock.matrixWorld)
   const to=new Float64Array(size)
   p.copy(a.at).applyMatrix4(local).toArray(to,AT);p.copy(a.along).transformDirection(local).toArray(to,ALONG);p.copy(a.up).transformDirection(local).toArray(to,UP)
   to[PLACE]=e[12];to[PLACE+1]=e[13];to[PLACE+2]=-e[14];to[PLACE+3]=yaw;to[SWING]=a.swing
   place.multiplyMatrices(back,root.matrixWorld)
   round.forEach(({bone,ends,half},i)=>{ends.forEach((x,j)=>p.copy(x).applyMatrix4(bone.matrix).applyMatrix4(place).toArray(to,ROUND+7*i+3*j));to[ROUND+7*i+6]=half*scale})
   {const i=ROUND+7*flesh.length;p.copy(croup.at).applyMatrix4(pelvis.matrix).applyMatrix4(place);p.toArray(to,i);p.toArray(to,i+3);to[i+6]=croup.half*scale}
   const long=a.long*scale,tick=floor(clock*120+.02),s=sin(yaw),c=cos(yaw)
   // Water in the hair: the same air moves it half as much. It rides along with him, so to say.
   // In a turn the hair should lean out as far as he leans in. The rubbing of the strands in the core is
   // measured against a horse who goes straight on and holds it back, so the air carries it out again.
   // Behind half a ton the air goes along with him, and he leaves a third of his own wind to it: dry hair falls out of a
   // carried dock instead of flying level from it. That holds for a collected canter. When he stretches, his quarters sink
   // away from the air that comes over the back, and the hair streams, as on every photograph of a horse against the clock.
   const wind=(at:number)=>{const w=air?.(at)??still(at),f=clip((a.speed-5.8)/1.2),k=(.30-.55*(1-a.wet)*f*f*(3-2*f)+.42*a.wet)*a.speed,out=.62*max(-6,min(6,a.speed*a.turn));return [w[0]+k*s-out*c,w[1]+k*c+out*s]}
   if(fresh){
    const N=30,EACH=3,then=(ago:number)=>{
     const r=to.slice(),y=yaw-a.turn*ago,m=yaw-.5*a.turn*ago
     r[AT+1]+=a.before(ago);r[PLACE]-=a.speed*ago*sin(m);r[PLACE+2]-=a.speed*ago*cos(m);r[PLACE+3]=y;r[SWING]*=.4;return r
    }
    // Long ago he stood in the wind of his own speed, and from there he comes here.
    for(let i=N;i>=0;i--){
     row=i?then(EACH*i/120):to;tail.to(tick-EACH*i,pull(row,long,wind(clock-EACH*i/120),a.speed))
     if(EACH*i<=LATE+2*EACH)keep(tick-EACH*i,clock-EACH*i/120)
    }
    now=clock
   }else if(tick>past.at(-1)!.tick){
    const f=clip((tick/120-now)/max(1e-6,clock-now)),r=between(row,to,f)
    tail.to(tick,pull(r,long,wind(clock),a.speed));row=to;now=clock
    const kept=row;row=r;keep(tick,clock);row=kept
   }else{row=to;now=clock}
   // One tick late, so that slow motion runs evenly. And then as it was a little earlier, step by step:
   // the hair on the outside comes after the core.
   back.copy(local).invert()
   let at=past.length-1
   for(let k=0;k<lates;k++){
    const when=clock*120-1-STEP*k,line=lines[k];while(at>1&&past[at-1].tick>when)at--
    const b=past[at],o=past[at-1]??b,f=b===o?1:clip((when-o.tick)/(b.tick-o.tick))
    // The root has gone on since then: the hair near it goes along.
    const dx=to[0]-(o.row[0]+(b.row[0]-o.row[0])*f),dy=to[1]-(o.row[1]+(b.row[1]-o.row[1])*f),dz=to[2]-(o.row[2]+(b.row[2]-o.row[2])*f)
    for(let r=0;r<ropes;r++)for(let j=0;j<points;j++){const i=3*(points*r+j),w=(1-j/(points-1))**2;q.set(o.line[i]+(b.line[i]-o.line[i])*f+dx*w,o.line[i+1]+(b.line[i+1]-o.line[i+1])*f+dy*w,o.line[i+2]+(b.line[i+2]-o.line[i+2])*f+dz*w).toArray(line,i)}
    if(a.fence!==undefined)calm(line,ropes,points,a.speed/scale,a.fence)
    for(let i=0;i<knots;i+=3)q.fromArray(line,i).applyMatrix4(back).toArray(line,i)
   }
   return lines
  }
 }
}
export type Hanging=NonNullable<ReturnType<typeof hangingRopes>>
// The air never quite stands still, in a stable neither.
export const still:Breeze=t=>[.30*sin(.41*t)+.22*sin(1.13*t+2),.30*sin(.33*t+1)+.20*sin(.97*t)]
// A ball that touches the croup above the tail and on both sides of it.
function ballOn(skin:Skin){
 const at:[number,number,number][]=[];for(const y of [1.24,1.30,1.36,1.42,1.48,1.54])for(const z of [-.18,-.12,-.06,.06,.12,.18]){const x=skin.back(y,z,.01,.01);if(x<-.4)at.push([x,y,z])}
 // Least squares for x²+y²+z² = 2 a x + 2 b y + d, the middle on the line between left and right.
 const A=[[0,0,0],[0,0,0],[0,0,0]],B=[0,0,0]
 for(const [x,y,z] of at){const r=[2*x,2*y,1],w=x*x+y*y+z*z;for(let i=0;i<3;i++){for(let j=0;j<3;j++)A[i][j]+=r[i]*r[j];B[i]+=r[i]*w}}
 const m=new T.Matrix3().set(A[0][0],A[0][1],A[0][2],A[1][0],A[1][1],A[1][2],A[2][0],A[2][1],A[2][2]),v=new T.Vector3(...B as [number,number,number]).applyMatrix3(m.invert())
 const half=Math.sqrt(v.z+v.x*v.x+v.y*v.y);return Number.isFinite(half)&&half<.6?{at:new T.Vector3(v.x,v.y,0),half}:{at:new T.Vector3(-.632,1.246,0),half:.36}
}
