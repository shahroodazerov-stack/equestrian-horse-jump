// Three of the public at the rail of the lane, close enough to be spoken to: two who lean over it and clap when he rides in,
// and a child on its toes who has seen the horse first and points. The bodies are figures of the public
// (public/crowd/lane.bin, crowd-pack.ts), and here they are lent the arms and the eyes of the people of the story.
import * as T from 'three'
import type {Star} from './cast-pack'
import {enter,packOf} from './cast-body'
import {Joy,Warm,talks} from './cast-say'
import {clap,ease,path,rig,steps,swell,toward,tread,type Doing,type Hold,type Path,type Person,type Place,type Rig,type Steps,type Turn} from './cast-rig'
import {barrier,hood,type Thing} from './cast-things'
import {farOf,shapeOf,unit,type Shape} from './crowd-pack'

const {max,min,sin,cos,hypot,round,sqrt}=Math,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
// A figure of the public as one of the story: the same bones, the same lists of weights, other units.
export function borrowed(who:string,s:Shape,names:string[],dye:readonly [number,number,number]):Star{
 // A telephone or a cup hangs on some of them. Nobody holds one here.
 const bare=(l:Uint16Array)=>{const out:number[]=[];for(let i=0;i<l.length;i+=3)if(!s.skin[l[i]*8+7]&&!s.skin[l[i+1]*8+7]&&!s.skin[l[i+2]*8+7])out.push(l[i],l[i+1],l[i+2]);return new Uint16Array(out)}
 const full=bare(s.full),lite=bare(s.lite),position=new Int16Array(s.n*4),uv=new Uint16Array(s.n*2),skin=new Uint8Array(s.n*8),face=new Int16Array(s.n*18),N=new Float32Array(s.n*3),normal=new Int8Array(s.n*4),a=V(),b=V(),c=V()
 for(let i=0;i<s.n;i++){
  for(let k=0;k<3;k++){position[i*4+k]=round(s.position[i*4+k]*12000/unit);const f=s.face[i*8+k]/2000*20000;face[i*18+k]=f;face[i*18+6+k]=f*.5}
  for(let k=0;k<2;k++)uv[i*2+k]=max(0,min(65535,round(s.uv[i*2+k]/1024*65535)));for(let k=0;k<7;k++)skin[i*8+k]=s.skin[i*8+k]
 }
 for(let i=0;i<full.length;i+=3){const at=(v:T.Vector3,k:number)=>v.fromArray(s.position as unknown as number[],full[i+k]*4);at(a,0);at(b,1);at(c,2);b.sub(a);c.sub(a);b.cross(c);for(let k=0;k<3;k++){const o=full[i+k]*3;N[o]+=b.x;N[o+1]+=b.y;N[o+2]+=b.z}}
 for(let i=0;i<s.n;i++){const l=127/(sqrt(N[i*3]**2+N[i*3+1]**2+N[i*3+2]**2)||1);for(let k=0;k<3;k++)normal[i*4+k]=N[i*3+k]*l}
 return {who,frame:{joints:s.joints,turns:s.turns,poses:new Int16Array(0),floor:s.floor,rises:[]},names,points:s.n,position,normal,uv,skin,face,full,lite,colour:new Blob(),slope:new Blob(),dye}
}
// Who of them, by number at the rail, and the colour of what they wear.
export const three=['mother','grandfather','child'] as const
type Who=typeof three[number]
const from:Record<Who,{key:string,dye:readonly [number,number,number]}>={mother:{key:'rail4',dye:[.045,.110,.150]},grandfather:{key:'rail3',dye:[.23,.070,.045]},child:{key:'rail19',dye:[.42,.27,.045]}}
const people:Record<Who,Person>={mother:{who:'mother',ball:.12,wide:.075,apart:.10,beat:.34},grandfather:{who:'grandfather',ball:.14,wide:.095,apart:.12,beat:.81},child:{who:'child',ball:.10,wide:.060,apart:.085,beat:.57}}
type Row=Parameters<typeof shapeOf>[0]&{at:[number,number][]}
export async function read(file:ArrayBuffer){
 const view=new DataView(file),head=view.getUint32(0,true),table=JSON.parse(new TextDecoder().decode(new Uint8Array(file,4,head))) as {poses:string[],people:Row[]},part=([a,n]:readonly number[])=>new Uint8Array(file,4+head+a,n)
 const inflate=async(b:Uint8Array)=>new Uint8Array(await new Response(new Blob([b as BlobPart]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer())
 return Promise.all(three.map(async who=>{const r=table.people.find(p=>p.kind+p.who===from[who].key)!,shape=shapeOf(r,await inflate(part(r.at[0])),table.poses.length,farOf(r.far,await inflate(part(r.at[3]))));return {pack:borrowed(who,shape,r.poses.map(p=>table.poses[p]),from[who].dye),colour:part(r.at[1]),slope:part(r.at[2])}}))
}
let coming:Promise<void>|undefined
export const fetchThree=()=>coming??=(async()=>{
 const f=await fetch('./crowd/lane.bin');if(!f.ok)return
 const picture=async(b:Uint8Array)=>{const i=new Image();i.src=URL.createObjectURL(new Blob([b as BlobPart],{type:'image/webp'}));await i.decode();URL.revokeObjectURL(i.src);return i}
 for(const p of await read(await f.arrayBuffer()))enter(p.pack,await picture(p.colour),await picture(p.slope))
})().catch(e=>console.warn('Nobody at the rail of the lane: '+(e as Error).message))
export const threeReady=()=>three.every(w=>packOf(w))

// ---- What they do ------------------------------------------------------------------------
// In the frame of the lane (cast-passers.ts). `x` and `z` is where the child stands, on the other side of the rail, `face` how
// they look across, and `by` the second at which the saddle passes the child.
// `tight` where a hedge stands right behind them: then they come along the rail and not from further back.
// `own` is how far before them a barrier of their own stands, where the fence of the lane is too high for a child.
export type Spot={x:number,z:number,tight?:boolean,own?:number}
export function spectators(world:T.Object3D,low:boolean,dye?:readonly (readonly [number,number,number])[],wet=false){
 // In rain the child is all in yellow, with the hood up. The other two have a cap on their heads anyway, and a wet back.
 const rain:readonly [number,number,number]=[.50,.27,.022],worn=(k:number)=>three[k]==='child'?rain:dye?.[k].map(v=>v*.62) as unknown as typeof rain|undefined
 const hoods=wet?three.map(w=>w==='child'?hood(new T.Color(...rain)):undefined):[];for(const h of hoods)if(h){world.add(h.mesh);h.mesh.visible=false}
 let them:Record<Who,{me:Rig,shade:ReturnType<typeof tread>}>|undefined,plan:{key:string,ways:Record<Who,{way:Path,feet:Steps}>}|undefined
 let dyed=false,fence:Thing|undefined
 const rest=()=>{if(them)for(const w of three){them[w].me.show(false);them[w].shade.show(false)}for(const h of hoods)if(h)h.mesh.visible=false}
 return {
  rest,
  pose(t:number,by:number,spot:Spot,lane:Place,rider:T.Vector3,horse:T.Vector3,eye?:T.Vector3){
   if(!threeReady())return rest()
   them??=Object.fromEntries(three.map(w=>[w,{me:rig(world,people[w],low),shade:tread(world)}])) as NonNullable<typeof them>
   if(spot.own&&!fence){const s=spot.z<0?1:-1;fence=barrier();fence.mesh.applyMatrix4(new T.Matrix4().makeTranslation(spot.x,0,spot.z+spot.own*s).premultiply(new T.Matrix4().makeRotationY(lane.turn).setPosition(lane.x,0,lane.z)));world.add(fence.mesh)}
   if((dye||wet)&&!dyed){dyed=true;three.forEach((w,k)=>{const c=wet?worn(k):dye?.[k];if(c)them![w].me.dyes(c)})}
   const key=[by.toFixed(3),spot.x,spot.z].join(' '),s=spot.z<0?1:-1
   if(plan?.key!==key){
    const over=(x:number,z:number,a:number)=>({x:spot.x+x,z:spot.z+z,turn:toward(a,s)}),ways:Record<Who,Path>={
     child:path([{at:-30,...over(0,.03*s,-.55)}]),
     mother:path([{at:-30,go:by-3.30,...(spot.tight?over(-1.22,-.02*s,.6):over(-.62,-.62*s,-.9))},{at:by-2.30,...over(-.56,-.04*s,-.35),soft:.4}]),
     grandfather:path([{at:-30,go:by-2.60,...(spot.tight?over(1.18,-.02*s,-.6):over(.72,-.45*s,-.25))},{at:by-1.70,...over(.60,-.05*s,-.45),soft:.4}])}
    plan={key,ways:Object.fromEntries(three.map((w,k)=>[w,{way:ways[w],feet:steps(ways[w],by-4,by+9,.42,people[w].wide,k%2)}])) as Record<Who,{way:Path,feet:Steps}>}
   }
   const gone=ease((t-by-1.8)/.8)
   for(const who of three){
    const {me,shade}=them[who],{way,feet}=plan.ways[who],h=me.high,face=()=>rider,head=()=>horse,on=(j:number)=>(_t:number,q:Rig):Hold=>({at:q.chest(.30,1.30*h,(j?1:-1)*.17),to:V(.80,.05,(j?-1:1)*.35),palm:V(.05,-1,0),reach:.08,off:.02,curl:.45,thumb:.4,out:V(-.5,-.8,(j?1:-1)*.6)})
    let d:Doing
    if(who==='child'){
     // Up on its toes: there, there! Then the arm comes down, and the mouth stays open.
     const there=(_t:number,q:Rig):Hold=>{const from=q.chest(.02,1.42*h,.13),way=q.own(horse).sub(from).normalize();way.y=max(way.y,.06);return {at:from.clone().addScaledVector(way,.47+.012*sin(t*11)),to:way,palm:V(0,-1,.12),reach:.09,curl:.10,thumb:.5,out:V(-.2,-1,.6)}}
     const excited=swell(t-by+2.6,4.2,.3,.9)
     d={path:way,steps:feet,left:[[-30,1,on(0)]],right:[[-30,1,on(1)],[by-2.5,.35,there],[by+1.0,.6,on(1)]],looks:[[-30,.5,()=>V(spot.x+3,.6,0)],[by-2.7,.25,head],[by-.4,.4,face],[by+1.0,.4,head]],toes:.38*excited,lean:.05+.08*excited,chin:.03,
      face:f=>{f[Joy]=.35+.65*excited;f[Warm]=.5*excited;talks(f,t,by-2.35,.8,3)}}
    }else{
     const j=who==='grandfather',off=by-(j?1.50:2.15),claps=(k:number)=>(u:number,q:Rig)=>clap(u,j?2.35:2.9,k,q,1.66,j?1.7:1.45),hands=(k:number):Turn[]=>[[-30,1,()=>undefined],[off-.35,.40,claps(k)],[by+(j?2.6:2.2),.6,on(k)]],glad=ease((t-off+.2)/.6)
     d={path:way,steps:feet,left:hands(0),right:hands(1),looks:[[-30,.5,()=>V(spot.x+5,1.2,.5)],[off-.9,.35,head],[off+.55,.4,face]],lean:.03+(j?.26:.32)*ease((t-off+.1)/.6)*(1-.4*gone),side:.01*s,
      face:f=>{f[Joy]=.15+.70*glad;f[Warm]=.3+.4*glad;if(!j)talks(f,t,by-.5,.9,3)}}
    }
    me.pose(t,d,lane,eye?hypot(eye.x-lane.x-cos(lane.turn)*spot.x-sin(lane.turn)*spot.z,eye.z-lane.z+sin(lane.turn)*spot.x-cos(lane.turn)*spot.z):4);me.show(true);shade.show(true);shade.set(me.feet,lane,people[who].ball)
    if(hoods[three.indexOf(who)]){const q=way(t);hoods[three.indexOf(who)]!.put(me,h,new T.Matrix4().makeRotationY(q.turn).setPosition(q.x,0,q.z).premultiply(new T.Matrix4().makeRotationY(lane.turn).setPosition(lane.x,0,lane.z)))}
   }
  },
  get rigs(){return them},
  dispose(){if(them)for(const w of three){them[w].me.drop();them[w].shade.drop()}for(const h of hoods)h?.drop();fence?.drop();them=plan=undefined}
 }
}
