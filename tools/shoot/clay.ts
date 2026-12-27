// The horse as a clay model, drawn without a browser: a sheet in two seconds and no
// render lock. For judging a pose while working on it; what counts is stride.mjs.
//   npx tsx tools/shoot/clay.ts OUT.png jump side
//   npx tsx tools/shoot/clay.ts OUT.png canter behind '{"style":2,"times":[0,0.1,0.2]}'
//   npx tsx tools/shoot/clay.ts OUT.png canter side+behind '{"feel":{"type":21,"value":0.8,"side":1}}'
// What: walk, trot, canter, jump, stand. Where from: side, behind, quarter, top, front, follow (the camera of the game behind the pair), or two of
// them with a plus, one row each. The rest as JSON: times in seconds, form {"deep":1},
// style 0 to 5, turn -1 to 1, cols, W, H. The rider is drawn as sticks along the joints,
// the front rail as a blue post.
// aid is how he is ridden from version 25 on, on any ride: {"aid":"frame:.9,against:.6"}, words flow,
// reinL, reinR, leg, weight, frame, forehand, hang, against, beat. "aids":["","frame:.9"] makes a row for each.
// "tap":{"tick":840,"kind":"leg","beat":.9} is one aid at that tick, leg, left or right, laid over the ride.
// "learns":1 with it shows the answer as somebody sees it who has not found the beat yet.
// "eye":[ahead,up,side,ahead,up,side,opening] looks from one place to another, whatever `from` says.
// "asks":[{"rider":"good"},{"rider":"near"}] is a row for each ride, with "ats" its moments. "play" is a
// file with a `ridden` of its own, for a riding that this checkout does not have yet.
// "ropes":0 draws the tail as a page without world.wasm does, "run":2 lets him ride two seconds up to the first picture.
// "same":.3 with "strides":8 is that one moment of eight strides in a row, to see if they are a loop.
// feel is an event of the ride by its number in content/ride-events.ts, at second nought,
// with the dip of the body that the core gives it from revision 22 on. look, tank, heat
// and hand are the state beside it. idle is the seed of a horse that stands in the yard.
// ride is a file with moments of a real ride: {events,course,version,from,e,frames} as
// they come out of a Run, one frame a tick, times counted from the event e.
// rider rides a round on the riding of today, without a browser: {"rider":"good","seed":1,
// "ring":0,"at":[13,2]} looks round the third LeadChange of a good rider on the first
// championship course, {"rider":"good","at":4310} round a tick, "land":203 takes a track of
// the country. "before":1 takes away what pace-change.ts does. {"list":1} prints what happens in the ride and when, and draws nothing.
// stride picks its pictures out of one whole stride, that many, evenly by the phase, from the
// first one that begins after `at`: {"rider":"paces","at":820,"stride":8}. With it two
// ridings or two horses can stand under each other: "versions":[22,23] and "styles":[0,1,2]
// make a row each. "fps":24 with "seconds":3 takes every picture of a film from `at` on, for a sheet that is cut up again. "over":T has the round end without a fault at tick T ("faults":4 with), and "fell":T
// puts the rider on the ground then, for what the horse does afterwards. "zoom":1.3 comes closer. "outline":1 draws the shape of the horse alone, black, without a rider.
import {readFileSync,writeFileSync} from 'node:fs'
import {deflateSync} from 'node:zlib'
import * as T from 'three'
import {mare} from '../../tests/rig-canvas'
import {Run} from '../../web/run'
import {schooling} from '../../content/courses'
import {Happens,St,stateSize} from '../../content/ride-events'
import {styles} from '../../web/horse/style-table'
import {ridden,moment} from './scripted'
import {good} from '../../web/horse/jump-form'
import {follow,idle} from '../../web/horse/life'
import {study} from '../../web/horse/pace-change'
import {calm,type Told} from '../../web/horse/reactions'
import {Aid,since} from '../../web/horse/aids'
import {setWorld} from '../../web/physics/module'

const {pair}=await import('../../web/pair')
if(!process.argv[5]?.includes('"ropes":0'))setWorld(new WebAssembly.Module(readFileSync('public/world.wasm')))
const [out='clay.png',what='jump',view='side',more='{}']=process.argv.slice(2),o=JSON.parse(more)
type Frame={s:Float32Array,touch:number,prepared:number,turn:number,look:{head:number,eye:number},shoes:number[],version:number}
study.off=!!o.before
// Another file with the reactions of an earlier day, for a picture of before.
const earlier=o.reactions?await import(o.reactions):undefined
const play:typeof ridden=o.play?(await import(o.play)).ridden:ridden
const lives:ReturnType<typeof ridden>[]=o.asks?o.asks.map((q:object)=>play({...o,...q})):o.rider?(o.versions??[o.version]).map((version:number,i:number)=>play({...o,version,seed:o.seeds?.[i]??o.seed})):[]
let live:typeof lives[0]|undefined=lives[0]
if(live&&o.list){for(const e of live.rec.events)if(e.type!==1)console.log(e.tick,Object.entries(Happens).find(([,n])=>n===e.type)?.[0],e.index,(e.value??0).toFixed(2),e.side??'',e.limb??'');process.exit()}
const told=o.ride?JSON.parse(readFileSync(o.ride,'utf8')):undefined,course=live?.course??told?.course??schooling
const actor=pair(await mare(o.low??false),0,course.mode,true,course)
actor.way.form={...good,...o.form};if(o.style!==undefined)actor.way.manner=styles[o.style];actor.way.seed=o.habit
const ride=JSON.parse(readFileSync('public/rounds.json','utf8')).find((r:{id:string})=>r.id==='balanced');ride.c=schooling;ride.version=14
const run=new Run(new WebAssembly.Module(readFileSync('public/ride.wasm')),schooling,0,ride.help,0,0,ride)
// Where the first steady stride of each gait begins in this ride, and how long it is.
const [begin,long]=({jump:[781,0],trot:[230,87],canter:[432,75],walk:[60,100],stand:[0,0]} as Record<string,[number,number]>)[what]
const times:number[]=o.times??(what==='jump'?[-.17,-.08,.01,.06,.11,.21,.38,.55,.72,.87,1.01,1.14]:o.feel||told?[0,.1,.2,.35,.55,.85]:Array.from({length:12},(_,i)=>i*long/1440))
const feel:Told|undefined=o.feel&&{tick:begin,value:.8,...o.feel}
// What the core does with the body when it happens: metres, radians and seconds.
const dips:Record<number,(a:number)=>number[]>={25:a=>[-.15*a,-.19*a,.34+.5*a],26:a=>[-.06*a,.05*a,.42],31:a=>[.07*a,-.20*a,.5]}
// Words to places of the state. What is not named is a quiet horse on a soft contact.
const quiet={flow:0,reinl:.5,reinr:.5,leg:0,weight:0,frame:.47,forehand:0,hang:0,against:0,beat:0} as Record<string,number>
const placeOf=Object.fromEntries(Object.entries(Aid).map(([k,i])=>[k.toLowerCase(),i]))
let aid:string|undefined=o.aid
function ride25(s:Float32Array){if(aid===undefined)return;const said={...quiet,...Object.fromEntries(aid.split(',').filter(Boolean).map(q=>{const [k,v]=q.split(':');return [k.toLowerCase(),+v]}))};for(const k in said)s[placeOf[k]]=said[k]}
// Reins that are laid over a ride count only where the game holds them: input 6 says so, plus 6.
// "col":.1 is how far he is held together. With it nobody holds the hands for him, and without an outside rein he falls out.
const held=(steps:any)=>aid===undefined?steps:o.col!==undefined?undefined:steps?.map((q:any)=>({...q,input:q.input.map((x:number,i:number)=>i===6&&Math.floor(x/6)%2===0?x+6:x)}))
// The controls of the ride with one more aid in them, and what the core would make of it.
function tapped(steps:typeof lives[0]['rec']['steps'],s:Float32Array){
 const q=o.tap as {tick:number,kind?:string,beat?:number}|undefined;if(!q)return steps
 const before=steps.filter(x=>x.tick<q.tick),was=before.at(-1)?.input??[0,0,0,0,0,0,0,0],now=[...was] as typeof steps[0]['input'];if(q.kind==='left')now[0]=-.5;else if(q.kind==='right')now[0]=.5;else now[5]=8
 const t=s[0]-q.tick;if(t>=0&&(q.kind??'leg')==='leg'){s[Aid.Leg]=Math.max(0,1-t/60);s[Aid.Beat]=q.beat??0}
 return [...before,{tick:q.tick,input:now},{tick:q.tick+(q.kind==='leg'||!q.kind?1:40),input:was},...steps.filter(x=>x.tick>q.tick+40)].map(x=>({...x,input:x.input.map((v,i)=>i===6?0:v)})) as typeof steps // nobody helps him with the leg
}
let from_=live?moment(live,Array.isArray(o.ats)?o.ats[0]:o.at):0
// One whole stride by its phase, and the ticks of it.
function strideFrom(run:Run,tick:number,n:number){
 const seen:number[]=[];for(let i=0;i<400;i++){run.seek(tick+i);seen.push(run.s[7])}
 const a=seen.findIndex((x,i)=>i>0&&x<seen[i-1]-.5),b=seen.findIndex((x,i)=>i>a+5&&x<seen[i-1]-.5)
 return Array.from({length:n},(_,k)=>{let best=a;for(let i=a;i<b;i++)if(Math.abs(seen[i]-k/n)<Math.abs(seen[best]-k/n))best=i;return (tick+best-from_)/120})
}
function frame(t:number):Frame{
 if(live){
  live.seek(Math.round(from_+120*t));const s=live.s.slice();for(const k in o.state??{})s[+k]=o.state[k]
  if(o.over!==undefined)s[27]=o.faults??0
  if(o.fell!==undefined){s[St.Down]=Math.max(0,(s[0]-o.fell)/120);s[St.DownSide]=o.side??1}
  return {s,touch:live.landingAt(),prepared:live.prepared,turn:live.leanAt(),look:live.lookAt(),shoes:live.shoesAt(),version:live.rec.version}}
 if(told){const f=told.frames[Math.round(told.e.tick+120*t)-told.from];return {...f,touch:f.touch??Infinity,s:Float32Array.from(f.s),version:told.version}}
 run.seek(Math.round(begin+(o.idle!==undefined?0:feel?(t%.625+.625)%.625:t)*120))
 const s=new Float32Array(stateSize);s.set(run.s);s[St.Tank]=o.tank??1;s[St.Heat]=o.heat??.2;s[St.Hand]=o.hand??.3;s[St.LookHow]=o.look??0;s[St.Seat]=1
 if(feel){
  s[0]=begin+t*120
  const [up,tilt,span]=dips[feel.type]?.(feel.value!)??[0,0,1],h=t>0&&t<span?Math.sin(Math.PI*t/span)**2:0;s[16]+=up*h;s[18]+=tilt*h
 }
 return {s,touch:run.landingAt(),prepared:run.prepared,turn:o.turn??run.leanAt(),look:run.lookAt(),shoes:run.shoesAt(),version:run.rec.version}
}
const shown=o.stride??o.strides??(o.fps?Math.round(o.fps*(o.seconds??2)):times.length),list=view.split('+').flatMap(from=>(lives.length>1?lives:[live]).flatMap((run,i)=>((o.aids??[o.aid]) as (string|undefined)[]).flatMap(said=>((o.styles??[undefined]) as (number|undefined)[]).map(style=>({from,run,style,i,said})))))
const W=o.W??420,H=o.H??300,cols=o.cols??(list.length>1?shown:Math.min(shown,4)),deep=Math.ceil(shown/cols),rows=deep*list.length,img=new Uint8Array(W*cols*H*rows*3).fill(o.outline?205:120)
list.forEach(({from,run:own,style,i:nth,said},row)=>{
aid=said
live=own;if(style!==undefined)actor.way.manner=styles[style]
// Each riding has its own moment for the same thing: "ats":[820,811].
if(live)from_=moment(live,Array.isArray(o.ats)?o.ats[nth]:o.at)
if(live&&o.fps){times.length=0;times.push(...Array.from({length:Math.round(o.fps*(o.seconds??2))},(_,i)=>i/o.fps))}
if(live&&o.strides){
 times.length=0;let was=0,whole=false,best:number[]=[];const d=(x:number)=>Math.abs(x-o.same)
 for(let t=from_;times.length<o.strides&&t<from_+2400;t++){live.seek(t);const p=live.s[7];if(p<was-.5){if(best.length)times.push((best[1]-from_)/120);best=[];whole=true}if(whole&&(!best.length||d(p)<best[0]))best=[d(p),t];was=p}
}
if(live&&o.stride){times.length=0;times.push(...strideFrom(live,from_,o.stride))}
const cam=new T.PerspectiveCamera(from==='side'?27:24,W/H,.1,100)
if(from==='side'){cam.position.set(.12,o.zoom?1.22:1.35,9);cam.lookAt(.12,o.zoom?1.22:1.35,0)}
else if(from==='behind'){cam.position.set(-6.4,2.7,.2);cam.lookAt(0,1.22,0)}
else if(from==='quarter'){cam.position.set(-4.9,2.6,3.5);cam.lookAt(.05,1.26,0)}
else if(from==='follow'){cam.fov=47;cam.position.set(-6.1,3.27,0);if(o.zoom)cam.lookAt(0,1.22,0);else cam.lookAt(2.06,1.08,0)}
else if(from==='front'){cam.position.set(6.2,1.9,.2);cam.lookAt(0,1.15,0)}
else{cam.position.set(-.2,8,0);cam.up.set(1,0,0);cam.lookAt(-.2,0,0)}
if(o.eye){const [a,b,c,d,e,f,g]=o.eye;cam.fov=g??24;cam.position.set(a,b,c);cam.lookAt(d,e,f)}
cam.zoom=o.zoom??1;cam.updateMatrixWorld();cam.updateProjectionMatrix()
const g=actor.horse.geometry,n=g.attributes.position.count,index=g.index!.array,end=Math.min(index.length,g.drawRange.count)
const at=new Float32Array(n*3),seen=new Float32Array(n*3),up=new Float32Array(n*3),v=new T.Vector3(),a=v.clone(),b=v.clone(),c=v.clone()
const sun=new T.Vector3(from==='behind'||from==='quarter'?-.6:.25,.75,from==='behind'||from==='quarter'?.35:.6).normalize()
const poseAt=(t:number)=>{
 const {s,touch,prepared,turn,look,shoes,version}=frame(t)
 if(o.turn!==undefined)s[32]=o.turn;if(o.col!==undefined)s[13]=o.col;ride25(s);const at25=(v:number)=>aid===undefined?v:Math.max(v,since)
 actor.way.learns=o.learns??0
 if(live||told||feel||aid!==undefined||o.look||o.tank!==undefined||o.heat)follow(actor.way,live?{events:o.over===undefined?live.rec.events:[...live.rec.events,{type:Happens.Finish,tick:o.over}],c:course,version:at25(live.rec.version),steps:held(tapped(live.rec.steps,s)),start:live.rec.start}:told?{events:told.events,c:course,version}:{events:feel?[feel]:[],c:course,version:at25(22)},s,undefined,undefined,live?.lookAt().rider.head)
 if(o.idle!==undefined)actor.way.mood=idle(t,o.idle)
 if(o.say)console.log(t,actor.way.form,s[19].toFixed(2),(s[18]*57.3).toFixed(1))
 if(o.plain)actor.way.mood=calm
 if(earlier)actor.way.mood=earlier.moodAt(live?live.rec.events:told?told.events:feel?[feel]:[],s[0],s,22)
 actor.pose(s,o.idle===undefined?s[0]/120:t,0,touch,false,prepared,turn,look,version,shoes);return s
}
let shown_=NaN
times.forEach((t,k)=>{
 const X=k%cols*W,Y=(row*deep+Math.floor(k/cols))*H,near=new Float32Array(W*H).fill(1e9)
 // The tail is a pendulum: he rides from one picture to the next, and a second up to the first one.
 if(live&&o.ropes!==0)for(let u=t-shown_>0&&t-shown_<2?shown_+1/60:t-(o.run??1);u<t-1e-6;u+=1/60)poseAt(u)
 const s=poseAt(t);shown_=t
 actor.root.position.set(0,0,0);actor.root.rotation.set(0,0,0);actor.root.updateMatrixWorld(true)
 const dot=(x:number,y:number,z:number,r:number,gr:number,bl:number)=>{if(x<0||y<0||x>=W||y>=H||near[y*W+x]<=z)return;near[y*W+x]=z;const i=((Y+y)*W*cols+X+x)*3;img[i]=r;img[i+1]=gr;img[i+2]=bl}
 for(let i=0;i<n;i++){actor.horse.getVertexPosition(i,v).toArray(at,3*i);const z=-a.copy(v).applyMatrix4(cam.matrixWorldInverse).z;v.project(cam);seen[3*i]=(v.x+1)/2*W;seen[3*i+1]=(1-v.y)/2*H;seen[3*i+2]=z}
 up.fill(0)
 for(let i=0;i<end;i+=3){
  const [p,q,r]=[index[i]*3,index[i+1]*3,index[i+2]*3];v.fromArray(at,p);c.crossVectors(a.fromArray(at,q).sub(v),b.fromArray(at,r).sub(v))
  for(const j of [p,q,r]){up[j]+=c.x;up[j+1]+=c.y;up[j+2]+=c.z}
 }
 for(let i=0;i<end;i+=3){
  const [p,q,r]=[index[i]*3,index[i+1]*3,index[i+2]*3],[x0,y0,x1,y1,x2,y2]=[seen[p],seen[p+1],seen[q],seen[q+1],seen[r],seen[r+1]],area=(x1-x0)*(y2-y0)-(x2-x0)*(y1-y0)
  if(Math.abs(area)<1e-9)continue
  for(let y=Math.max(0,Math.floor(Math.min(y0,y1,y2)));y<=Math.min(H-1,Math.ceil(Math.max(y0,y1,y2)));y++)for(let x=Math.max(0,Math.floor(Math.min(x0,x1,x2)));x<=Math.min(W-1,Math.ceil(Math.max(x0,x1,x2)));x++){
   const w0=((x1-x)*(y2-y)-(x2-x)*(y1-y))/area,w1=((x2-x)*(y0-y)-(x0-x)*(y2-y))/area,w2=1-w0-w1;if(w0<0||w1<0||w2<0)continue
   const l=.25+.75*Math.max(0,v.set(0,0,0).addScaledVector(a.fromArray(up,p),w0).addScaledVector(b.fromArray(up,q),w1).addScaledVector(c.fromArray(up,r),w2).normalize().dot(sun))
   dot(x,y,w0*seen[p+2]+w1*seen[q+2]+w2*seen[r+2],o.outline?25:235*l,o.outline?25:190*l,o.outline?25:150*l)
  }
 }
 // The tail hangs on the ribs. Its locks are flat, so both sides are lit.
 {
  const m=actor.tail.mesh,q=m.geometry.attributes.position,list=m.geometry.index!.array,e=new Float32Array(q.count*3)
  for(let i=0;i<q.count;i++){v.fromBufferAttribute(q,i).applyMatrix4(m.matrixWorld);const z=-a.copy(v).applyMatrix4(cam.matrixWorldInverse).z;v.project(cam);e.set([(v.x+1)/2*W,(1-v.y)/2*H,z],3*i)}
  for(let i=0;i<list.length;i+=3){
   const [p,r,u]=[list[i]*3,list[i+1]*3,list[i+2]*3],[x0,y0,x1,y1,x2,y2]=[e[p],e[p+1],e[r],e[r+1],e[u],e[u+1]],area=(x1-x0)*(y2-y0)-(x2-x0)*(y1-y0),l=60+40*((i*.618)%1)
   if(Math.abs(area)>1e-9)for(let y=Math.max(0,Math.floor(Math.min(y0,y1,y2)));y<=Math.min(H-1,Math.max(y0,y1,y2));y++)for(let x=Math.max(0,Math.floor(Math.min(x0,x1,x2)));x<=Math.min(W-1,Math.max(x0,x1,x2));x++){
    const w0=((x1-x)*(y2-y)-(x2-x)*(y1-y))/area,w1=((x2-x)*(y0-y)-(x0-x)*(y2-y))/area,w2=1-w0-w1;if(w0>=0&&w1>=0&&w2>=0)dot(x,y,w0*e[p+2]+w1*e[r+2]+w2*e[u+2],o.outline?25:l,o.outline?25:.7*l,o.outline?25:.55*l)
   }
  }
 }
 const stick=(p:T.Vector3,q:T.Vector3,thick:number,[r,gr,bl]:number[])=>{
  for(let u=0;u<=1;u+=.01){
   v.lerpVectors(p,q,u);const z=-a.copy(v).applyMatrix4(cam.matrixWorldInverse).z;v.project(cam)
   const x=Math.round((v.x+1)/2*W),y=Math.round((1-v.y)/2*H),e=Math.max(1,Math.round(thick*H/(2*z*Math.tan(cam.fov*Math.PI/360))))
   for(let j=-e;j<=e;j++)for(let i=-e;i<=e;i++)if(i*i+j*j<=e*e)dot(x+i,y+j,z,r,gr,bl)
  }
 }
 const coat=[40,50,110],white=[230,230,225]
 if(!o.outline)stick(actor.torso.position,actor.face.position,.10,coat)
 // Hips and shoulders across: how a rider is carried shows in these two lines.
 if(!o.outline){const [l,r]=actor.limbs;stick(l.thigh.position,r.thigh.position,.09,[70,80,150]);stick(l.arm.position,r.arm.position,.05,coat)}
 if(!o.outline)for(const l of actor.limbs){stick(l.thigh.position,l.shin.position,.07,white);stick(l.shin.position,l.shoe.position,.05,[20,20,20]);stick(l.arm.position,l.sleeve.position,.04,coat);stick(l.sleeve.position,l.hand.position,.035,coat)}
 if(from!=='top')stick(new T.Vector3(-3,0,0),new T.Vector3(3,0,0),.004,[60,90,50])
 if((what==='jump'||told||live)&&from==='side')for(const f of [course.g[s[46]],course.g[s[24]]])if(f?.k){
  const x=Math.sin(s[3])*(f.p[0]-s[1])+Math.cos(s[3])*(f.p[1]-s[2]);if(Math.abs(x)<3)stick(new T.Vector3(x,0,1.2),new T.Vector3(x,f.h,1.2),.03,[40,80,200])
 }
})
})
// A PNG by hand: one filter byte of nought before every line.
const crc=(d:Uint8Array)=>{let h=-1;for(const x of d){h^=x;for(let i=0;i<8;i++)h=h>>>1^(h&1?0xedb88320:0)}return (h^-1)>>>0}
const part=(name:string,data:Buffer)=>{const body=Buffer.concat([Buffer.from(name),data]),size=Buffer.alloc(4),sum=Buffer.alloc(4);size.writeUInt32BE(data.length);sum.writeUInt32BE(crc(body));return Buffer.concat([size,body,sum])}
const head=Buffer.alloc(13);head.writeUInt32BE(W*cols,0);head.writeUInt32BE(H*rows,4);head.set([8,2,0,0,0],8)
const lines=Buffer.alloc((W*cols*3+1)*H*rows);for(let y=0;y<H*rows;y++)lines.set(img.subarray(y*W*cols*3,(y+1)*W*cols*3),y*(W*cols*3+1)+1)
writeFileSync(out,Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),part('IHDR',head),part('IDAT',deflateSync(lines)),part('IEND',Buffer.alloc(0))]))
console.log(out)
