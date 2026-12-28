// Where the side of the neck lies, for what hangs beside it. A rein that goes straight from
// the fist to the bit runs through the neck as soon as the hands go forward along it, and from
// the saddle there was no rein to be seen. Leather lies on the outside.
import * as T from 'three'
import {engineNeck} from '../engine/neck'
import {fit} from '../fit'
import {rises} from '../horse/flex'
import {seat} from '../view/saddle' // his eyes over the middle of the horse: `forward` and `up`
const COLS=11,ROWS=9,HIGH=.27,REACH=.055,FULL=1.9 // along, up and down, half the height, how far a point speaks, and how many points make a neck
const BELOW=5,CHEST=.5 // so many rows more down to the shoulder, on this first part of the way, where the loose end hangs
const FIST=[.405,1.818] as const
type Spot={bind:T.Vector3,bones:number[],weights:number[]}
const known=new WeakMap<T.BufferGeometry,Spot[]>()
// Points of the skin on a net between fist and bit, each with its bones. Only the off side:
// the near side is its reflection as long as nobody bends the neck, and each point knows both.
function net(horse:T.SkinnedMesh){
 const g=horse.geometry,had=known.get(g);if(had)return had
 const {position:p,skinIndex:j,skinWeight:w}=g.attributes,heads=new Set<number>()
 horse.skeleton.bones.find(b=>b.name==='Poll')?.traverse(b=>heads.add(horse.skeleton.bones.indexOf(b as T.Bone)))
 const dx=fit.bit[0]-FIST[0],dy=fit.bit[1]-FIST[1],long=Math.hypot(dx,dy),best:{i:number,score:number}[]=Array.from({length:COLS*(ROWS+BELOW)},()=>({i:-1,score:-9}))
 for(let i=0;i<p.count;i++){
  const z=Math.abs(p.getZ(i));if(z<.02)continue
  let head=0;for(let k=0;k<4;k++)if(heads.has(j.getComponent(i,k)))head+=w.getComponent(i,k)
  if(head>.6)continue
  const x=p.getX(i)-FIST[0],y=p.getY(i)-FIST[1],u=(x*dx+y*dy)/long/long,v=(dx*y-dy*x)/long;if(u<-.06||u>1||v>HIGH||v<-HIGH*(u<CHEST?1+2*BELOW/(ROWS-1):1))continue
  const a=Math.min(COLS-1,Math.max(0,Math.round(u*COLS-.5))),b=Math.round((v/HIGH+1)/2*(ROWS-1)),off=Math.hypot((u-(a+.5)/COLS)*long,v-(b/(ROWS-1)*2-1)*HIGH)
  // The outermost skin near the middle of its field.
  const score=z-.35*off,c=best[a*(ROWS+BELOW)+b+BELOW];if(score>c.score){c.score=score;c.i=i}
 }
 const spots=best.filter(b=>b.i>=0).map(({i})=>{
  const bones:number[]=[],weights:number[]=[];for(let k=0;k<4;k++)if(w.getComponent(i,k)>.01){bones.push(j.getComponent(i,k));weights.push(w.getComponent(i,k))}
  const sum=weights.reduce((a,b)=>a+b,0);return {bind:new T.Vector3(p.getX(i),p.getY(i),Math.abs(p.getZ(i))),bones,weights:weights.map(v=>v/sum)}
 })
 known.set(g,spots);return spots
}
// The highest place of the skin that goes with the poll alone, without the ears.
const crowns=new WeakMap<T.BufferGeometry,T.Vector3>()
function crown(horse:T.SkinnedMesh,bone:number){
 const g=horse.geometry,had=crowns.get(g);if(had)return had
 const {position:p,skinIndex:j,skinWeight:w}=g.attributes,at=new T.Vector3(0,-9,0)
 for(let i=0;i<p.count;i++)if(p.getY(i)>at.y&&Math.abs(p.getZ(i))<.03)for(let k=0;k<4;k++)if(j.getComponent(i,k)===bone&&w.getComponent(i,k)>.9)at.set(p.getX(i),p.getY(i),0)
 crowns.set(g,at);return at
}
export type Beside=ReturnType<typeof measure>
// One for each horse: the reins and their loose end ask the same one, and it is fitted once for a picture.
const measured=new WeakMap<T.SkinnedMesh,Beside>()
export function beside(horse:T.SkinnedMesh){const had=measured.get(horse)??measure(horse);measured.set(horse,had);return had}
function measure(horse:T.SkinnedMesh){
 const spots=net(horse),n=spots.length,now=[new Float32Array(n*3),new Float32Array(n*3)],p=new T.Vector3(),q=new T.Vector3(),stands=horse.skeleton.bones[0].position.y,lens=[seat.forward,seat.up as number,0],head=horse.skeleton.getBoneByName('Poll')!,top=crown(horse,horse.skeleton.bones.indexOf(head)),poll=new T.Vector3()
 // What a muscle that works does to each place: the leather lies on it and does not sink in.
 const lifts=spots.map(({bind:b})=>rises(b.x,b.y,b.z)),kinds=lifts[0].map((_,g)=>g).filter(g=>lifts.some(l=>l[g]>5e-4)),swell=new Float32Array(2*n)
 const swells=(work:ArrayLike<number>)=>{for(let i=0;i<n;i++){let l=0,r=0;for(const g of kinds){const a=lifts[i][g];l+=a*work[2*g];r+=a*work[2*g+1]}swell[i]=l;swell[n+i]=r}}
 // In C++ if the engine is there.
 const engine=engineNeck(horse,spots)
 // How far out the skin lies on that side at this length and height. Softly above the crest and under
 // the throat, where there is no neck, it goes over into what the leather does by itself.
 // For the eye the widest place near by counts and not the middle of all.
 function out(x:number,y:number,side:number,free:number,widest=false){
  if(engine)return engine.out(x,y,side,free,widest)
  const list=now[side>0?1:0];let sum=0,z=0,all=0
  for(let i=0;i<n;i++){const a=(list[i*3]-x)/REACH,b=(list[i*3+1]-y)/REACH,d=a*a+b*b;if(d<9){let w=Math.exp(-d);all+=w;if(widest)w*=Math.exp(side*list[i*3+2]*50);sum+=w;z+=w*list[i*3+2]}}
  return all>.02?free+(side*z/sum-free)*Math.min(1,all/(widest?.8:FULL)):free
 }
 // How far out something at this length and height has to be if the rider wants to see it past the neck. In a turn his eyes
 // are not over the middle of it, and the rein on the other side has to stand further out.
 function seen(x:number,y:number,side:number,free:number){
  if(engine){engine.eyes(lens);return engine.seen(x,y,side,free)}
  const [ex,ey,ez]=lens;let far=free;for(let u=.44;u<1;u+=.08){const own=side*ez*(1-u),w=(out(ex+(x-ex)*u,ey+(y-ey)*u,side,free*u+own,true)-own)/u;if(w>far)far=w}
  return far
 }
 return {
  // Whether the picture is the rider's own.
  eyes:false,
  // The coat itself, while one hand over the crest has both reins: web/people/ride-sides.ts.
  // much: how far it is there, 0 to 1.
  coat:undefined as {wide(x:number,y:number,side:number):[out:number,much:number]}|undefined,much:0,
  // Once for each picture, when the horse stands as it will be drawn, with the place of the lens in the frame of the pair if that is known.
  // work: how hard his muscles work, see web/horse/muscles.ts.
  fit(at?:{x:number,y:number,z:number},work?:ArrayLike<number>){
   if(work)swells(work)
   poll.copy(top).applyMatrix4(head.matrix)
   if(engine){engine.swell.set(swell);engine.fit()}else
   for(const [s,list] of now.entries())for(let i=0;i<n;i++){
    const {bind,bones,weights}=spots[i];q.set(0,0,0)
    for(let k=0;k<bones.length;k++){p.copy(bind);if(!s)p.z*=-1;q.addScaledVector(p.applyMatrix4(horse.skeleton.bones[bones[k]].matrix),weights[k])}
    list[i*3]=q.x;list[i*3+1]=q.y;list[i*3+2]=q.z+(s?swell[n+i]:-swell[i])
   }
   if(at){lens[0]=at.x;lens[1]=at.y;lens[2]=at.z;return}
   // Over a fence his eyes go up with the back of the horse, most of the way, and to the side they are over the neck.
 let z=0;if(engine)z=engine.middle();else for(const [s,list] of now.entries())for(let i=0;i<n;i++)z+=(list[i*3+2]-(s?swell[n+i]:-swell[i]))/2/n
   lens[0]=seat.forward;lens[1]=seat.up+.85*Math.max(0,horse.skeleton.bones[0].matrix.elements[13]-stands);lens[2]=z
  },
  engine,out,seen,lens,poll // the lens of the rider and the poll of the horse, in the frame of the pair
 }
}
