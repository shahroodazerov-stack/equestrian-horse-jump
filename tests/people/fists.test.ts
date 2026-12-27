// His own hands through the lens in the saddle, over a whole ride: thumbs on top, no two alike, in the picture from the
// first tick to the last and in the air as well, nothing leaps, and nobody reaches into the neck.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {Happens as H} from '../../content/ride-events'
import {lamp} from '../../web/people/ride-shade'
import {readHands} from '../../web/people/hands'
import {actor,c,events,lateAt,lateLook,lens,pose,reinSeen,ride,skinOf,version,way} from './fists-ride'
const V=T.Vector3,deg=180/Math.PI
const suit=(actor.person as any).root.children.find((q:any)=>q.name==='Rider suit') as T.SkinnedMesh,open_=()=>suit.userData.open.value as number[]
// How a fist stands: how far it tips in from the upright, where its knuckles look, and how it is pitched.
const stands=(q:T.Quaternion,side:number)=>{const thumb=new V(0,.0522,-.0253*side).applyQuaternion(q),ahead=new V(1,0,0).applyQuaternion(q),up=new V(0,1,0).addScaledVector(ahead,-ahead.y).normalize(),z=ahead.clone().cross(up);return {roll:Math.atan2(-side*thumb.dot(z),thumb.dot(up))*deg,yaw:Math.atan2(-side*ahead.z,ahead.x)*deg,pitch:Math.asin(ahead.y)*deg}}
const say=process.env.SAY?console.log:()=>{}

// ---- The whole ride ----------------------------------------------------------------------
{
 const film=lens(),far={side:0,edge:0,low:0,high:1,elbow:1,step:0,jerk:0,turn:0,finger:0,wrist:0},roll=[[90,-90],[90,-90]];let alike=9,before:any,was:any,canters=0,pats=0,edge=0
 const crest=(a:T.Vector3,b:T.Vector3)=>a.clone().add(b).multiplyScalar(.5)
 // After the last fence he throws an arm up and claps the neck, and the lens goes over the neck with him: his elbows come into
 // the picture, and the hand that keeps the reins goes down to its edge. The arm that greets leaves the picture above,
 // so how high a hand may come counts for the hands at the rein, up to there.
 const glad=ride.findLastIndex(m=>m&&m.s[19]>=0)+96
 for(let t=1;t<ride.length;t++){
  const m=pose(t,1),see=film(t,false),fingers=[...open_()],now=actor.limbs.map((l,i)=>({at:see(l.hand.position),q:l.hand.quaternion.clone(),bent:l.wrist.clone().sub(l.sleeve.position),el:see(l.sleeve.position),...stands(l.hand.quaternion,i?1:-1),place:l.hand.position.clone()}))
  // The lens goes over with him when rider and horse lean into a tight turn: the neck never stands at the edge.
  const neck=Math.abs(see(crest(actor.limbs[0].hand.position,actor.limbs[1].hand.position))[0])
  now.forEach((n,i)=>{
   // On the neck after the last fence a hand lies flat, and not as at the rein.
   if(fingers[5*i+2]<1.4){pats++;assert(n.at[1]<1.02&&Math.abs(n.at[0])<.95,'he strokes the neck where he does not see it');return}
   if(neck<.70)far.side=Math.max(far.side,Math.abs(n.at[0]));else{edge++;far.edge=Math.max(far.edge,Math.abs(n.at[0]))}
   if(t<glad)far.low=Math.max(far.low,n.at[1]);else assert(n.at[1]<1,'a hand leaves the picture while he claps');if(t<glad)far.high=Math.min(far.high,n.at[1]);if(t<glad&&Math.abs(n.el[0])<1)far.elbow=Math.min(far.elbow,n.el[1])
   far.wrist=Math.max(far.wrist,n.bent.angleTo(new V(1,0,0).applyQuaternion(n.q))*deg)
   if(before){far.turn=Math.max(far.turn,n.q.angleTo(before.now[i].q)*deg);far.step=Math.max(far.step,Math.hypot(n.at[0]-before.now[i].at[0],n.at[1]-before.now[i].at[1]))}
   if(was)far.jerk=Math.max(far.jerk,Math.hypot(n.at[0]-2*before.now[i].at[0]+was.now[i].at[0],n.at[1]-2*before.now[i].at[1]+was.now[i].at[1]))
   if(!pats&&fingers[5*i+2]>2&&m.s[6]===3&&m.s[19]<0&&m.down>1.2&&Math.abs(m.turn)<.3){roll[i][0]=Math.min(roll[i][0],n.roll);roll[i][1]=Math.max(roll[i][1],n.roll);canters++}
  })
  if(before&&!pats)fingers.forEach((v,j)=>{far.finger=Math.max(far.finger,Math.abs(v-before.fingers[j]))})
  // One of them in the mirror is not the other: degrees, half centimetres and finger states in one number.
  const [l,r]=now,mid=Math.hypot(l.place.x-r.place.x,l.place.y-r.place.y)*200
  if(!pats)alike=Math.min(alike,Math.abs(l.roll-r.roll)/3+Math.abs(l.yaw-r.yaw)/3+Math.abs(l.pitch-r.pitch)/3+mid+fingers.slice(0,5).reduce((s,v,j)=>s+Math.abs(v-fingers[5+j]),0))
  was=before;before={now,fingers}
 }
 say(far,roll,alike,{canters,pats,edge})
 assert(canters>3000,'too little canter to judge')
 for(const [a,b] of roll)assert(a>=20&&b<=35&&b-a>2,`fists tipped ${a.toFixed(1)} to ${b.toFixed(1)} degrees`)
 assert(alike>1,`the two hands are alike: ${alike.toFixed(2)}`)
 assert(far.side<.95&&far.low<.9&&far.high>.2&&edge===0,'a hand leaves the picture '+JSON.stringify(far))
 // From two hands behind his eyes the elbows stand at 84 % of the height at the top of a jump, for a fifteenth of a second.
 assert(far.elbow>.68,'an elbow stands in the picture '+far.elbow)
 assert(far.wrist<60,'a wrist breaks '+far.wrist)
 assert(far.step<.09&&far.jerk<.09&&far.turn<5&&far.finger<.6,'a hand leaps '+JSON.stringify(far))
}

// ---- The leather: the spare rein lies on the neck, and a rein leads to the bit ----------------------
{
 const film=lens(),skin=skinOf(),spare=actor.spare!.points,last=spare.map(()=>new V()),mid=new V(),q=new V(),seconds:number[]=[];let deep=1,where=0,leap=0,when=0,seen=0,pictures=0
 for(let t=1;t<ride.length;t++){
  pose(t,1);const see=film(t,false);mid.copy(actor.limbs[0].hand.position).lerp(actor.limbs[1].hand.position,.5)
  spare.forEach((p,i)=>{q.copy(p).sub(mid);if(t>1){const d=q.distanceTo(last[i]);if(d>leap){leap=d;when=t}}last[i].copy(q)})
  if(t%12)continue
  skin.take();for(const p of spare.slice(1,-1)){ // its two ends lie in the gloves, which are measured below
   const d=skin.off(p);if(d<deep){deep=d;where=t}}
  if(t%24)continue
  const eye=film.eye(),most=Math.max(reinSeen(0,see,eye,skin),reinSeen(1,see,eye,skin)),k=Math.floor(t/120);pictures++;if(most>.02)seen++;seconds[k]=Math.max(seconds[k]??0,most)
 }
 say('spare rein',(deep*1000).toFixed(1),'mm over the coat at',where,'its longest step',(leap*1000).toFixed(0),'mm at',when,'| a rein in',(100*seen/pictures).toFixed(0),'% of the pictures, in the worst second',(Math.min(...seconds)*100).toFixed(0),'cm')
 assert(deep>-.005,`the spare rein is ${(-deep*1000).toFixed(1)} mm in the neck at ${where}`);assert(leap<.05,`the spare rein leaps ${(leap*1000).toFixed(0)} mm at ${when}`)
 assert(Math.min(...seconds)>.02,'for a second no rein leads from his hands to the bit: '+seconds.findIndex(v=>v<=.02));assert(seen>.6*pictures,`only ${seen} of ${pictures} pictures show a rein that leads to the bit`)
 // The coat and the plaits still have the lines that the shade under his hands is written into (web/people/ride-shade.ts).
 for(const f of ['hide','hair'])assert(readFileSync(`web/${f}.ts`,'utf8').includes(lamp),`web/${f}.ts lights its hair with other words than web/people/ride-shade.ts looks for`)
}

// ---- Over a fence along the crest, and with its own fingers -------------------------------------
const takes=ride.flatMap((m,t)=>t>1&&m.s[19]>=0&&ride[t-1].s[19]<0?[t]:[]);assert(takes.length>=6)
{
 const horse=(()=>{let h:any;actor.root.traverse((o:any)=>{if(o.isSkinnedMesh&&!o.parent?.name?.startsWith('Mane')&&o.parent?.name!=='Tack'&&o.skeleton.bones.some((b:any)=>b.name==='Poll'))h??=o});return h as T.SkinnedMesh})(),neck=horse.skeleton.bones.find(b=>b.name==='NeckRoot')!
 const along=(t:number)=>{pose(t,1);const back=neck.matrix.clone().invert();return actor.limbs.map(l=>l.hand.position.clone().applyMatrix4(back))}
 // From where a hand is farthest back before he goes off: in a double it is still on its way back from the first part .75 s before the second.
 for(const t0 of takes){const a=along(t0-90),most=[0,0];for(let t=t0-86;t<t0;t+=4)along(t).forEach((v,i)=>{if(v.x<a[i].x)a[i]=v});let little=9,first=0;for(let t=t0-90;t<t0+110&&t<ride.length;t+=4){along(t).forEach((v,i)=>{most[i]=Math.max(most[i],v.x>a[i].x?Math.hypot(v.x-a[i].x,v.y-a[i].y):0)});if(open_()[4]<little){little=open_()[4];first=open_()[1]}}
  // Since the lens sits 14 cm farther back (web/view/saddle.ts) the hands begin farther back as well, and the way is 44 cm.
  say('fence',t0,most.map(v=>(v*100).toFixed(0)+' cm'),little.toFixed(2));assert(most.every(v=>v>.20&&v<.46),`along the crest ${most}`);assert(little<2.3&&first>little,'the little finger does not let the rein slide')}

 // ---- Nobody reaches into the neck: every point of the glove against the coat, in forty pictures -----------
 const file=readFileSync('public/rider/elena-hands.bin'),hands=readHands(file.buffer.slice(file.byteOffset,file.byteOffset+file.byteLength) as ArrayBuffer)
 const g=suit.geometry.attributes as Record<string,T.BufferAttribute>,had=new Set<number>(),points:[number,number,number][]=[]
 for(let i=0;i<g.position.count;i++){if(Math.round(g._rest.getW(i)*32.767)!==4||g.color.getW(i)>=.5)continue;const id=Math.floor(g._rest.getX(i)*32767+.5);if(!had.has(id)){had.add(id);if(id%2)points.push([i,id,g.position.getZ(i)>0?1:0])}}
 assert(points.length>5000)
 const hp=horse.geometry.attributes.position,ix=horse.geometry.index!.array,tri:number[]=[];for(let i=0;i<ix.length;i+=3){const x=hp.getX(ix[i]);if(x>.35&&x<1.25&&hp.getY(ix[i])>1.35)tri.push(ix[i],ix[i+1],ix[i+2])}
 const N=150,CELL=.008,v=new V(),lot=(i:number)=>{const x=Math.sin(i*127.1)*43758.5453;return x-Math.floor(x)}
 const deep=()=>{
  actor.root.updateMatrixWorld(true);const back=actor.root.matrixWorld.clone().invert(),skin=new Map<number,T.Vector3>(),o=open_(),of=[o.slice(0,5),o.slice(5)]
  for(const i of tri)if(!skin.has(i)){const p=new V().fromBufferAttribute(hp,i);horse.applyBoneTransform(i,p);skin.set(i,p.applyMatrix4(horse.matrixWorld).applyMatrix4(back))}
  return [0,1].map(h=>{
   const side=h?1:-1,glove=points.filter(p=>p[2]===h).map(([i,id])=>{hands.place(id,of[h],v);suit.applyBoneTransform(i,v);return v.applyMatrix4(suit.matrixWorld).applyMatrix4(back).clone()}),x0=Math.min(...glove.map(p=>p.x))-.02,y0=Math.min(...glove.map(p=>p.y))-.02,out=new Float32Array(N*N).fill(-9)
   for(let i=0;i<tri.length;i+=3){const [a,b,d]=[skin.get(tri[i])!,skin.get(tri[i+1])!,skin.get(tri[i+2])!],e=(b.y-d.y)*(a.x-d.x)+(d.x-b.x)*(a.y-d.y);if(Math.abs(e)<1e-12)continue
    for(let j=Math.max(0,Math.ceil((Math.min(a.x,b.x,d.x)-x0)/CELL));j<=Math.min(N-1,(Math.max(a.x,b.x,d.x)-x0)/CELL);j++)for(let k=Math.max(0,Math.ceil((Math.min(a.y,b.y,d.y)-y0)/CELL));k<=Math.min(N-1,(Math.max(a.y,b.y,d.y)-y0)/CELL);k++){const x=x0+j*CELL,y=y0+k*CELL,p=((b.y-d.y)*(x-d.x)+(d.x-b.x)*(y-d.y))/e,q=((d.y-a.y)*(x-d.x)+(a.x-d.x)*(y-d.y))/e;if(p<0||q<0||p+q>1)continue;out[k*N+j]=Math.max(out[k*N+j],side*(p*a.z+q*b.z+(1-p-q)*d.z))}}
   return Math.max(...glove.map(p=>{const w=out[Math.round((p.y-y0)/CELL)*N+Math.round((p.x-x0)/CELL)];return w>-8?w-side*p.z:-1}))
  })
 }
 let most=-1,lies=-1;for(let i=0;i<40;i++){const t=2+Math.floor(lot(i+1)*(ride.length-3));pose(t-1,1);pose(t,1);most=Math.max(most,...deep())}
 for(const t0 of takes.slice(0,5))for(const d of [40,60,72]){pose(t0+d,1);if(ride[t0+d].s[19]<0)continue;const q=deep();most=Math.max(most,...q);lies=Math.max(lies,...q)}
 say('deepest',(most*1000).toFixed(1),'mm, on the neck',(lies*1000).toFixed(1));assert(most<.006,`a hand is ${(most*1000).toFixed(1)} mm inside the neck`);assert(lies>-.004,'over a fence no knuckle touches the neck')

 // ---- A finger that closes keeps its thickness half way ------------------------------------------------
 const idx=suit.geometry.index!.array,faces:number[][]=[];for(let i=0;i<idx.length;i+=3){const q=[idx[i],idx[i+1],idx[i+2]];if(q.every(k=>Math.round(g._rest.getW(k)*32.767)===4&&g.color.getW(k)<.5&&g.position.getZ(k)>0))faces.push(q.map(k=>Math.floor(g._rest.getX(k)*32767+.5)))}
 // From every fifth point straight through the finger to the other side.
 const thick=(f:number,state:number)=>{
  const p=faces.filter(q=>q.every(id=>{const [n,t]=hands.of(id);return t<.05&&Math.abs(n-f)<.3})).map(q=>q.map(id=>hands.place(id,state,new V())) as [T.Vector3,T.Vector3,T.Vector3]),ray=new T.Ray(),hit=new V(),all:number[]=[]
  for(let i=0;i<p.length;i+=5){const [a,b,d]=p[i],n=b.clone().sub(a).cross(d.clone().sub(a)).normalize();ray.origin.copy(a).add(b).add(d).multiplyScalar(1/3).addScaledVector(n,-.0004);ray.direction.copy(n).negate();let near=1;for(const q of p)if(ray.intersectTriangle(q[0],q[1],q[2],false,hit))near=Math.min(near,hit.distanceTo(ray.origin));if(near<.035)all.push(near)}
  all.sort((x,y)=>x-y);return all[all.length>>1]
 }
 for(const f of [0,1,2,3]){const k=thick(f,2.5)/(.5*(thick(f,2)+thick(f,3))),m=thick(f,3.5)/(.5*(thick(f,3)+thick(f,4)));say('finger',f,(thick(f,3)*1000).toFixed(1),'mm',k.toFixed(2),m.toFixed(2));assert(k>.80&&k<1.2&&m>.80&&m<1.2,`finger ${f} is thinner half way: ${k.toFixed(2)} ${m.toFixed(2)}`)}
}

// ---- A mistake: to the mane, and one after the other lets go again -------------------------------
{
 const t0=700,held=(d:number)=>{pose(t0+d,1);return open_()[3]+open_()[2]-open_()[8]-open_()[7]};way.ride={events:[...events.filter(e=>e.tick<t0),{type:H.Unseated,tick:t0,value:.9,side:-1,limb:0,cause:0}],c,version}
 let grips=0,apart=0;for(let d=2;d<260;d+=4){const q=held(d);grips=Math.max(grips,Math.min(...[1,2,3,4].map(k=>open_()[k])));apart=Math.max(apart,Math.abs(q))}
 way.ride={events,c,version};say('mane',grips.toFixed(2),apart.toFixed(2));assert(grips>3.5,'nobody holds on');assert(apart>.35,'both hands let go at once')
}

// ---- Left behind over a fence: one hand does something about it, and he collects himself ----------------------
{
 const film=lens(),off=takes[2],kept=lateAt(off),real=ride.slice(),lands=ride.findIndex((m,t)=>t>off&&m.s[19]<0),row:{t:number,at:number[][],open:number[]}[]=[]
 for(let t=off-60;t<off+260;t++){ride[t]={...real[t],look:lateLook(kept,t)};pose(t,1);const see=film(t,false);row.push({t,at:actor.limbs.map(l=>see(l.hand.position)),open:[...open_()]})}
 // Elena lets a rein run: both fists stay in the picture, the right one comes back to him within .35 s and is at the rein again soon after.
 const out=row.filter(r=>r.at.some(p=>Math.abs(p[0])>1||Math.abs(p[1])>1)).length,apart=(r:typeof row[0])=>r.at[1][1]-r.at[0][1],usual=apart(row[50]),back=row.filter(r=>apart(r)-usual>.10).map(r=>r.t-off)
 say('left behind',{out,lands:lands-off,back:[back[0],back.at(-1)]});assert(!out,'the hand that lets the rein run leaves the picture');assert(back.length>30&&back[0]<54&&back.at(-1)!<lands-off+110,`the rein runs through his hand from ${back[0]} to ${back.at(-1)}`)
 for(let t=off-60;t<off+260;t++)ride[t]=real[t]
}

// ---- Reduced motion: quiet, and in the picture as long as the neck is: this lens does not follow a turn, and stands so near that a wide hand can touch the edge ---------------------------
{
 const film=lens(),low=[0,0] /* at the rein, flat on the neck */,side=[0,0],finger=[0,0];let beside=0,last:number[]|undefined
 for(let t=1;t<ride.length;t++){pose(t,2);const see=film(t,true),o=open_(),middle=Math.abs(see(actor.limbs[0].hand.position.clone().add(actor.limbs[1].hand.position).multiplyScalar(.5))[0]);if(middle>=.45)beside++;actor.limbs.forEach((l,i)=>{const p=see(l.hand.position);if(middle<.45)side[i]=Math.max(side[i],Math.abs(p[0]));const flat=o[5*i+2]<1.4;low[flat?1:0]=Math.max(low[flat?1:0],p[1])});if(last)o.forEach((v,j)=>{finger[j>4?1:0]+=Math.abs(v-last![j])});last=[...o]}
 say('calm',low,side,finger,beside);assert(side.every(v=>v<1.15)&&low[0]<.95&&low[1]<1.3,`with reduced motion a hand leaves the picture ${side} ${low}`)
}
actor.dispose?.()
console.log('his own hands: ok')
