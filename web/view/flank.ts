// Where the lens goes that rides along beside him (Trackside and Grandstand). It is a hand
// with a camera on a car: six metres from him, on one side of him. Before each fence somebody
// asks what stands there: a pillar of the wing, flowers, an orange tree. The side on which less
// stands between the lens and the horse is taken for the whole way to that fence, and where
// something tall stands on both sides the lens goes up and past it, from three strides before.
//
// It changes the side only where a turn does it by itself: he turns round while the lens stays
// where it was seen from the middle of the ring, so the stands behind him do not run past. On a
// line of fences it stays, whatever stands there.
import * as T from 'three'
import type {Course,Gate} from '../../content/courses'
import {floorOf,inside,sheet} from '../../content/small'
import {clip} from '../mesh'
import {Spring} from '../pursuit'
import {angle} from '../sim'
import {things} from '../show/ground'
import {onVenue} from '../venue/parts'
export const flank={
 away:6.4,            // metres beside him
 ahead:1,             // and before the middle of the horse
 lifts:[0,.4,.8,1.2,1.6], // metres it may go up for a fence, and
 leads:[0,.8,-.8,1.6,-1.6], // forward and back along his way
 lift:.05,lead:.03,   // what each metre of that costs, as a share of the jump that is hidden
 fill:.8,             // and the share of the picture that is filled by what stands before him
 change:.10,          // the same for going to the other side
 turn:1.75,           // radians that he turns on the way to a fence, or it stays on its side
 before:[15.5,5.5],   // metres to the fence between which it goes up. That is three strides, and it is there one stride before the take-off
 after:[2.5,9],       // metres behind the fence between which it comes down again
 swing:2.6,           // how heavily it goes round. Lower is heavier
 soft:5,              // the same for the way up and down
 rest:.55,            // radians a second that it still goes round when he has stopped turning
 room:.9              // metres it keeps from the boards
}
const {abs,max,min,hypot,sin,cos,PI}=Math
const smooth=(t:number)=>{t=clip(t);return t*t*t*(t*(t*6-15)+10)}
// --- What stands where ---------------------------------------------------------
// The height of all that stands in the ring, four numbers to a metre.
const fine=4,W=2*sheet.x*fine,H=2*sheet.z*fine,none=new Float32Array(0)
const name=(c:Course)=>c.id+' '+(c.circuit?.site??'')+' '+c.g.length
let built:{of:string,map:Float32Array}={of:'',map:none}
const put=(m:Float32Array,x:number,z:number,h:number)=>{const i=Math.floor((x+sheet.x)*fine),j=Math.floor((z+sheet.z)*fine);if(i>=0&&j>=0&&i<W&&j<H&&m[j*W+i]<h)m[j*W+i]=h}
const a=new T.Vector3(),b=new T.Vector3()
type Points=T.BufferAttribute|T.InterleavedBufferAttribute
// What is planted is made of thousands of small leaves, so its corners are enough.
const plants=(map:Float32Array,p:Points,at:T.Matrix4)=>{for(let i=0;i<p.count;i++){a.fromBufferAttribute(p,i).applyMatrix4(at);if(a.y>.4)put(map,a.x,a.z,a.y)}}
const timber=(map:Float32Array,p:Points,index:T.BufferAttribute|null,at:T.Matrix4)=>{
 const n=index?.count??p.count
 for(let i=0;i<n;i+=3)for(let k=0;k<3;k++){
  a.fromBufferAttribute(p,index?index.getX(i+k):i+k).applyMatrix4(at);b.fromBufferAttribute(p,index?index.getX(i+(k+1)%3):i+(k+1)%3).applyMatrix4(at)
  if(max(a.y,b.y)<.4)continue
  const parts=Math.ceil(hypot(a.x-b.x,a.z-b.z)*fine)||1
  for(let q=0;q<parts;q++)put(map,a.x+(b.x-a.x)*q/parts,a.z+(b.z-a.z)*q/parts,a.y+(b.y-a.y)*q/parts)
 }
}
// The fences as they are built, without the poles that he jumps, and the flowers and trees.
export function build(scene:T.Object3D,course:Course){
 const map=new Float32Array(W*H)
 for(const o of scene.children)if(o.userData.fence||o.name==='Flower border'){
  o.updateMatrixWorld(true)
  for(const part of o.children)if(!part.userData.jumpingPole)part.traverse(m=>{
   if(!(m instanceof T.Mesh)||m instanceof T.InstancedMesh)return
   const {position}=((m.userData.stand??m.geometry) as T.BufferGeometry).attributes;if(o.userData.fence)timber(map,position,m.geometry.index,m.matrixWorld);else plants(map,position,m.matrixWorld)
  })
 }
 built={of:name(course),map}
}
onVenue('flank',({scene,course})=>{
 if(course.mode!==0&&course.mode!==3)return
 // Asked behind the loading screen, so that the first picture from the side does not wait for it.
 build(scene,course);planOf(course)
 return {change(){built={of:'',map:none}}}
})
const across=(g:Gate,x:number,v:number)=>{const u=x-g.p[0],w=v-g.p[1];return [u*g.d[0]+w*g.d[1],u*g.d[1]-w*g.d[0]]}
function heights(c:Course){
 if(built.of===name(c))return built.map
 const map=new Float32Array(W*H)
 for(const t of things(c))for(let x=t.x-t.r;x<=t.x+t.r;x+=1/fine)for(let z=t.z-t.r;z<=t.z+t.r;z+=1/fine)if(hypot(x-t.x,z-t.z)<=t.r)put(map,x,z,t.h)
 // Nobody has built the fences yet: a wing is a metre wide and as high as most of them.
 for(const g of c.g)if(g.k)for(const s of [-1,1])for(let u=0;u<=1.05;u+=.2)for(const l of g.l>.6?[0,g.l]:[g.l/2]){const o=s*(g.w/2+u);put(map,g.p[0]+g.d[0]*l+g.d[1]*o,-(g.p[1]+g.d[1]*l-g.d[0]*o),1.75)}
 return map
}
// --- Which side, and how high ---------------------------------------------------
export type Stand={side:number,lift:number,lead:number,hidden:number}
// Chest, head and rider: metres before the middle of the horse and above his ground.
export const seenAt=[[.85,1.4],[1.95,2.05],[.12,2.2]] as const
// And belly, quarters and knees, of which a wing always hides some for a moment.
export const bodyAt=[[.1,1.1],[-.8,1.25],[.9,.75]] as const
// The share of a jump, from the last stride to the landing, in which chest, head or rider cannot be seen from there.
export function hiddenFrom(c:Course,g:Gate,from:readonly number[]){
 planOf(c);const map=made.map;let n=0,out=0
 for(const [u,h] of jumpOf(g))for(const [on,up] of seenAt){
  const px=g.p[0]+g.d[0]*(u+on),pz=-(g.p[1]+g.d[1]*(u+on)),far=hypot(px-from[0],pz-from[2]),parts=far*fine;n++
  for(let k=1;k<parts-4;k++){const t=k/parts,sx=from[0]+(px-from[0])*t,sz=from[2]+(pz-from[2])*t,i=Math.floor((sx+sheet.x)*fine),j=Math.floor((sz+sheet.z)*fine);if(i>=0&&j>=0&&i<W&&j<H&&map[j*W+i]>from[1]+(up+h-from[1])*t){out++;break}}
 }
 return out/n
}
// The way of a jump along its line: metres past the front rail, and how high he is there.
export function jumpOf(g:Gate){
 const off=-1.9-.1*g.h,on=g.l+2.1+.2*g.h,out:number[][]=[],top=.35+.45*g.h
 for(let u=off-3.6;u<=on;u+=.4){const t=clip((u-off)/(on-off));out.push([u,4*top*t*(1-t)])}
 return out
}
function hidden(c:Course,map:Float32Array,g:Gate,q:Stand){
 let out=0,n=0,near=0,beyond=0,fills=0,fullest=0;const f=floorOf(c),way=jumpOf(g)
 for(const [u,h] of way){
  const at=(along:number,side:number)=>[g.p[0]+g.d[0]*along+g.d[1]*side,-(g.p[1]+g.d[1]*along-g.d[0]*side)]
  const [x,z]=at(u+flank.ahead+q.lead,q.side*flank.away),y=1.25+.41*h+q.lift
  beyond+=smooth(-inside(f,x,z)/2)
  for(const [points,much] of [[seenAt,1],[bodyAt,.35]] as const)for(const [on,up] of points){
   const [px,pz]=at(u+on,0),py=up+h;let clear=true
   for(let k=1;k<fine*flank.away-4&&clear;k++){
    const t=k/(fine*flank.away),sx=x+(px-x)*t,sz=z+(pz-z)*t,i=Math.floor((sx+sheet.x)*fine),j=Math.floor((sz+sheet.z)*fine)
    if(i<0||j<0||i>=W||j>=H)continue
    const top=map[j*W+i];if(!top||top<y+(py-y)*t)continue
    // Over the rails of his own fence he is seen: that is the picture.
    const [along,off]=across(g,sx,-sz);if(abs(off)<g.w/2-.1&&along>-.5&&along<g.l+.5)continue
    clear=false;near+=much*max(0,1-k/(3*fine))
   }
   n+=much;if(!clear)out+=much
  }
  // How much of the picture is filled by what stands nearer than he does.
  const px=x-(g.p[0]+g.d[0]*(u+.2)),pz=z+(g.p[1]+g.d[1]*(u+.2)),far=hypot(px,pz),dy=(1.26+.74*h-y)/far;let full=0
  for(let c=-2;c<=2;c++)for(let r=-2;r<=2;r++){
   const tx=(-px+c*.23*pz)/far,tz=(-pz-c*.23*px)/far,ty=dy+r*.13
   for(let d=.4;d<.84*far;d+=1/fine){const i=Math.floor((x+tx*d+sheet.x)*fine),j=Math.floor((z+tz*d+sheet.z)*fine);if(i>=0&&j>=0&&i<W&&j<H&&map[j*W+i]>max(.4,y+ty*d)){full++;break}}
  }
  fills+=full/25;fullest=max(fullest,full/25)
 }
 // What stands right before the lens is worse than what stands far away, for it fills the picture.
 return (out+near)/n+flank.fill*(fills/way.length+.5*fullest)+1.5*beyond/way.length
}
export type Plan={stands:(Stand|undefined)[],turns:number[]}
let made:{of:Course|undefined,list:unknown,map:Float32Array,plan:Plan}={of:undefined,list:0,map:none,plan:{stands:[],turns:[]}}
export function planOf(c:Course):Plan{
 // Where nothing is planted there is a new empty list each time.
 const known=things(c),list=built.of===name(c)?0:known.length?known:0;if(made.of===c&&made.list===list&&made.map===built.map)return made.plan
 const map=heights(c),jumps=c.g.flatMap((g,i)=>g.k?[i]:[]),best=c.g.map(g=>g.k?[-1,1].map(side=>{
  let best:Stand={side,lift:0,lead:0,hidden:9},least=9
  for(const lift of flank.lifts)for(const lead of flank.leads){const q={side,lift,lead,hidden:0},all=hidden(c,map,g,q)+flank.lift*lift+flank.lead*abs(lead);if(all<least-1e-6){least=all;best={...q,hidden:all}}}
  return best
 }):undefined)
 // How far he turns on the way from one fence to the next, by the line of the course.
 const near=(g:Gate)=>{let at=0,least=1e9;c.route.forEach((p,i)=>{const d=hypot(p[0]-g.p[0],p[1]-g.p[1]);if(d<least-1e-6){least=d;at=i}});return at}
 const turns=c.g.map(()=>0);let from=0
 for(const i of jumps){const to=near(c.g[i]);let sum=0,was:number|undefined
  for(let k=from+1;k<=to;k++){const [p,q]=[c.route[k-1],c.route[k]];if(hypot(q[0]-p[0],q[1]-p[1])<.05)continue;const yaw=Math.atan2(q[0]-p[0],q[1]-p[1]);if(was!==undefined)sum+=angle(yaw-was);was=yaw}
  turns[i]=sum;from=max(from,to)}
 // The best sides for the whole round: it goes to the other one only where a turn allows it.
 const cost:number[][]=[],back:number[][]=[]
 jumps.forEach((i,n)=>{cost[n]=[0,1].map(s=>best[i]![s].hidden);back[n]=[0,1]
  if(n)[0,1].forEach(s=>{const stay=cost[n-1][s],go=cost[n-1][1-s]+flank.change+(abs(turns[i])>flank.turn?0:9);back[n][s]=go<stay?1-s:s;cost[n][s]+=min(go,stay)})})
 const stands:(Stand|undefined)[]=c.g.map(()=>undefined);let s=jumps.length?+(cost.at(-1)![1]<=cost.at(-1)![0]):1
 for(let n=jumps.length-1;n>=0;n--){stands[jumps[n]]=best[jumps[n]]![s];s=back[n][s]}
 made={of:c,list,map:built.map,plan:{stands,turns}};return made.plan
}
// --- The way of the lens ----------------------------------------------------------
// Radians to the right of his heading at which it stands, metres up and metres ahead.
export type Beside={round:number,lift:number,lead:number}
export function besideHim(){
 const swing=new Spring(),high=new Spring(),far=new Spring();let last=-1,yaw=0,way=0
 return (c:Course,s:Float32Array,cut:boolean):Beside=>{
  const {stands,turns}=planOf(c),time=s[0]/120,dt=time-last,fresh=cut||dt<0||dt>.55;last=time
  // The fence before him and the one behind him. Where he is says how much each of them counts.
  let lift=0,lead=0,sum=0,next:Stand|undefined,turning=0,close=false
  const count=c.g.length,at=min(count,max(0,s[24]))
  let past=at-1;while(past>=0&&!stands[past])past--
  let i=at;while(i<count&&!stands[i])i++
  // In a combination the one behind it counts already.
  for(let k=max(0,at-2);k<min(count,i+2);k++){const q=stands[k];if(!q)continue
   const g=c.g[k],[along,off]=across(g,s[1],s[2]),d=along<0?hypot(along,off):along-g.l,[a,b]=flank.before,[e,f]=flank.after,w=along<0?smooth((a-d)/(a-b)):(1-smooth((d-e)/(f-e)))*(1-smooth((abs(off)-3)/4))
   sum+=w;lift+=w*q.lift;lead+=w*q.lead
   if(k===past&&along<g.l+f*.6&&abs(off)<4)close=true
  }
  if(sum>1){lift/=sum;lead/=sum}
  next=close?stands[past]:stands[i]??stands[past];turning=close?0:turns[i]??0
  const goal=(next?.side??1)*PI/2
  if(fresh){way=goal;yaw=s[3]}
  // He turns and the lens stays where it was. What is still missing when he goes straight again it makes good slowly.
  const turned=abs(angle(s[3]-yaw));yaw=s[3]
  const lack=angle(goal-way)
  if(abs(lack)>1e-6){
   // To the left he comes round before the lens and to the right towards it, so it stands still in the ring.
   const to=abs(lack)>.8*PI&&turning?-Math.sign(turning)*abs(lack):lack
   way+=Math.sign(to)*min(abs(to),turned*PI/max(1.2,abs(turning))+flank.rest*(fresh?0:dt))
  }
  const step=fresh?0:dt;return {round:swing.track(way,step,flank.swing),lift:high.track(lift,step,flank.soft),lead:far.track(lead,step,flank.soft)}
 }
}
