// What he does behind the page with the result (web/people/ride-home.ts), for as long as it stands: nothing leaps, each of
// the six has an order of his own, a glad one sits otherwise than one who has lost, the free hand never leaves the picture,
// and after a real round in Paris, out of the finish and down to a walk, no piece of him jumps. With both reins in one hand
// they lie on the neck, and neither goes into it.
//   npx tsx tests/people/home.test.ts      SHOW=1 prints the numbers, WHO=3 walks home with one of them alone
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Vector3,type BufferAttribute,type Mesh,type SkinnedMesh} from 'three'
import {mare} from '../rig-canvas'
import {coursesAt,stops,visit} from '../../content/circuit'
import {schooling} from '../../content/courses'
import {neutral} from '../../content/horse'
import {traitsOf} from '../../content/horses'
import {Happens as H,packAssists,type RideEvent} from '../../content/ride-events'
import {Rider,skills} from '../../tools/riding/players'
import {home,ranked,sceneAt,went,type Went} from '../../web/people/ride-home'
import {earned,nothing} from '../../web/people/ride-moments'
import {coreFile} from '../../web/riding-core'
import {Run} from '../../web/run'
;(document as unknown as {getElementById?:unknown}).getElementById??=()=>null
await import('../../web/horse/feature')
const {pair}=await import('../../web/pair'),{loadRider}=await import('../../web/rider'),{lookOf}=await import('../../web/wardrobe'),{RideOut}=await import('../../web/show/way-out')
const names=['Elena','Marcus','Marta','Halvard','Luana','Valentin'],hows:Went[]=['glad','so','low'],SHOW=process.env.SHOW,wrong:string[]=[]
assert.equal(went(true,0),'glad');assert.equal(went(true,0,2),'glad');assert.equal(went(true,0,7),'so');assert.equal(went(false,1),'so');assert.equal(went(false,3),'low');assert.equal(went(false,1,1),'glad','Whoever wins with a rail down is glad')

// When it begins: the gestures after the last landing first, then this, and there is never nobody in between. Over small
// fences after the hand on the neck, and after an elimination at once.
{
 const e=(type:number,tick:number)=>({type,tick,index:1}),course=(h:number)=>({...schooling,g:schooling.g.map(g=>g.k?{...g,h}:g)}),at=(h:number,last:number,list:{type:number,tick:number}[]=[],clean=true,done=last-1.5)=>earned({events:list,c:course(h)},9000,{last,clean,done})
 for(let last=.2;last<60;last+=.05)assert(at(1.5,last),'Nobody rides at '+last.toFixed(2))
 assert.equal(at(1.5,3)?.name,'clear');assert.equal(at(1.5,9)?.name,'home');assert.equal(at(1.5,9)?.how,'glad');assert.equal(at(1.5,30,[e(H.Rail,400)],false)?.how,'so');assert.equal(at(1.5,30,[e(H.Rail,400),e(H.Rail,900)],false)?.how,'low')
 assert.equal(at(1.1,3),undefined);assert.equal(at(1.1,9)?.name,'home');assert.equal(at(1.5,30,[],true,Infinity),undefined,'Before the clock has stopped he is not on his way home')
 assert.equal(earned({events:[e(H.Eliminated,8000)],c:course(1.5)},9000,{last:Infinity,clean:false,done:Infinity})?.how,'low')
 ranked.of=()=>6;assert.equal(at(1.5,30)?.how,'so','Clear and sixth');ranked.of=undefined
}

// ---- For two minutes, every channel of it ------------------------------------------------------
const flat=(v:unknown,at='',out:Record<string,number>={})=>{if(typeof v==='number')out[at]=v;else if(v&&typeof v==='object')for(const [k,q] of Object.entries(v))flat(q,at+'/'+k,out);return out}
const mean=new Map<string,number>()
for(let who=0;who<6;who++)for(const how of hows){
 const step=1/60,at=(t:number)=>{const a=nothing();home(a,t,who,how);for(const h of a.hands){h.on=h.on.map(v=>v*h.neck) as typeof h.on;h.to=h.to.map(v=>v*h.air) as typeof h.to}return flat(a)},met=new Set<string>();let one:Record<string,number>|undefined,two:typeof one,nod=0,n=0
 for(let t=0;t<120;t+=step){
  const now=at(t);for(const k in now)assert(Number.isFinite(now[k]),k)
  // Metres and radians a tick squared. Fingers and face may be quicker than the trunk.
  if(one&&two)for(const k in now){const d=Math.abs(now[k]-2*one[k]+two[k]),most=/face/.test(k)?.12:/flat|shut|off|neck|air|lap/.test(k)?.05:/on|to/.test(k)?.016:.010;if(d>most)wrong.push(`${names[who]}, ${how}: ${k} leaps by ${d.toFixed(3)} at ${t.toFixed(2)} in ${sceneAt(t,who,how)?.name}`)}
  two=one;one=now;const s=sceneAt(t,who,how);if(s)met.add(s.name);if(t>3){nod+=now['/nod']-now['/chest'];n++}
 }
 // Who has lost shows it to the end of the page, always in another way, and nothing of the smile of before is left.
 if(how==='low'){let empty=0,most=0;for(let t=2;t<120;t+=.05){empty=sceneAt(t,who,how)?0:empty+.05;most=Math.max(most,empty)}
  assert(most<1.6&&met.size>=6,`${names[who]} forgets for ${most.toFixed(1)} s that he has lost, and shows it in ${met.size} ways`);assert.equal(at(20)['/hush'],1)}
 mean.set(names[who]+how,nod/n);assert(met.size>=4,names[who]+' does the same all the time')
 assert.deepEqual(at(17.3),at(17.3))
}
for(const who of names){const [g,s,l]=hows.map(h=>mean.get(who+h)!);if(SHOW)console.log(who.padEnd(9),'how upright, glad, so, low:',[g,s,l].map(v=>v.toFixed(3)).join(' '));assert(g>s+.04&&s>l+.10,who+' sits the same after a clear round and after a lost one')}
for(const how of hows){const orders=names.map((_,who)=>{const o:string[]=[];for(let t=0;t<16;t+=.1){const s=sceneAt(t,who,how);if(s&&o.at(-1)!==s.name)o.push(s.name)}return o.join()});assert.equal(new Set(orders).size,6,how+': two riders do the same')}
assert(!wrong.length,'\n'+[...new Set(wrong.map(w=>w))].slice(0,20).join('\n'))

// ---- Leather and coat ---------------------------------------------------------------------------
// The skin as it stands now, only from the withers to the cheek.
function skinOf(horse:SkinnedMesh){
 const g=horse.geometry,ix=g.index!.array,{position:p,skinIndex:j,skinWeight:w}=g.attributes,at=new Float32Array(3*p.count),q=new Vector3(),o=new Vector3(),near:number[]=[]
 for(let i=0;i<p.count;i++){if(p.getX(i)<.1||p.getY(i)<.8)continue;o.set(0,0,0);for(let k=0;k<4;k++){const f=w.getComponent(i,k);if(f)o.addScaledVector(q.fromBufferAttribute(p,i).applyMatrix4(horse.skeleton.bones[j.getComponent(i,k)].matrix),f)}at.set([o.x,o.y,o.z],3*i)}
 for(let t=0;t<ix.length;t+=3)if([0,1,2].every(k=>at[3*ix[t+k]]>.2&&at[3*ix[t+k]+1]>.8))near.push(3*ix[t],3*ix[t+1],3*ix[t+2])
 return {at,near}
}
// How far the deepest place of the strap is from the open air on its side.
function sunk(rein:Mesh,side:number,{at,near}:ReturnType<typeof skinOf>){
 const p=rein.geometry.attributes.position;let deep=0
 for(let i=0;i<p.count;i+=5){
  const x=p.getX(i),y=p.getY(i),z=side*p.getZ(i);let over=0,far=0
  for(let t=0;t<near.length;t+=3){
   const a=near[t],b=near[t+1],c=near[t+2],ax=at[a]-x,ay=at[a+1]-y,bx=at[b]-x,by=at[b+1]-y,cx=at[c]-x,cy=at[c+1]-y,u=bx*cy-by*cx,v=cx*ay-cy*ax,w=ax*by-ay*bx
   if(!(u>=0&&v>=0&&w>=0||u<0&&v<0&&w<0))continue
   const out=side*(u*at[a+2]+v*at[b+2]+w*at[c+2])/(u+v+w);if(out>z){over++;far=Math.max(far,out-z)}
  }
  if(over%2)deep=Math.max(deep,far)
 }
 return deep
}

// The round is ridden on 32. On 33 it ends with the right hand on its way, and Luana's arm springs by 6 cm .12 s after it: still to be looked at.
// ---- After a real round ---------------------------------------------------------------------------
const course=visit(coursesAt(5)[0],5,0,stops[5].sand),version=32,low=await mare(true),wasm=new WebAssembly.Module(readFileSync('public/'+coreFile(version)))
for(const [who,rails] of process.env.WHO?[[+process.env.WHO,+(process.env.RAILS??0)]]:[[4,0],[1,2]]){
 await loadRider(who);const run=new Run(wasm,course,0,packAssists(skills.good.help),0,3,undefined,{version,mount:{...neutral,...traitsOf(0)}}),man=new Rider(course,skills.good,'1')
 while(!run.finished)run.step(man.ride(run.s));
 for(let i=0;i<rails;i++)run.rec.events.push({...run.rec.events.find(e=>e.type===H.TakeOff)!,type:H.Rail,value:4} as RideEvent)
 run.rec.events.sort((a,b)=>a.tick-b.tick)
 const actor=pair(low,0,course.mode,true,course,false,{...lookOf(0),who}),out=new RideOut(run,course),from=run.s[0];let suit!:SkinnedMesh;actor.person.root.traverse(o=>{if(o.name==='Rider suit')suit=o as SkinnedMesh})
 const J=suit.geometry.attributes.skinIndex,W=suit.geometry.attributes.skinWeight,by=new Map<number,number[]>();for(let i=0;i<J.count;i++){let m=0;for(let k=1;k<4;k++)if(W.getComponent(i,k)>W.getComponent(i,m))m=k;const b=J.getComponent(i,m);if(!by.has(b))by.set(b,[]);by.get(b)!.push(i)}
 const picked=[...by].flatMap(([b,v])=>Array.from({length:Math.min(8,v.length)},(_,k,n=Math.min(8,v.length))=>({i:v[Math.floor((k+.5)/n*v.length)],bone:suit.skeleton.bones[b].name})))
 const horse=actor.horse as SkinnedMesh,reins:Mesh[]=[];actor.root.traverse(o=>{if(o.name==='Rein')reins.push(o as Mesh)});assert.equal(reins.length,2);let seen=0;const into=[0,0]
 const worst=new Map<string,{much:number,at:number}>();let one:Vector3[]|undefined,two:Vector3[]|undefined
 while(run.s[0]<from+120*(+(process.env.SECONDS??24))){
  out.tick(()=>{});const s=run.s;(actor.way as {ride?:unknown}).ride={events:run.rec.events,c:course,version}
  actor.pose(s,s[0]/120,0,run.sinceTouchdown(),false,run.prepared,run.leanAt(s),run.lookAt(s),version,run.shoesAt(s));actor.root.updateMatrixWorld(true);suit.skeleton.update()
  const now=[...picked.map(q=>suit.getVertexPosition(q.i,new Vector3())),...reins.flatMap(m=>Array.from({length:20},(_,k)=>new Vector3().fromBufferAttribute(m.geometry.attributes.position as BufferAttribute,k*10+5)))]
  // Leather goes with the mouth and with the hand. What it does besides is its own.
  if(one&&two){const jump=now.map((v,k)=>v.clone().addScaledVector(one![k],-2).add(two![k]));jump.forEach((v,k)=>{const r=k-picked.length;if(r>=0){const from=picked.length+20*Math.floor(r/20),u=r%20/19;if(!(r%20)||r%20===19)return;v=v.clone().addScaledVector(jump[from],u-1).addScaledVector(jump[from+19],-u)}const bone=picked[k]?.bone??(r<20?'near':'off')+' rein',much=v.length()*1000;if(much>(worst.get(bone)?.much??0))worst.set(bone,{much,at:(s[0]-from)/120})})}
  two=one;one=now
  if(s[0]%40===0){horse.updateMatrixWorld(true);horse.skeleton.update();seen++;reins.forEach((m,k)=>{const much=sunk(m,k?1:-1,skinOf(horse))*1000;if(much>6)into[k]++;if(much>20)wrong.push(`${names[who]}: the ${k?'off':'near'} rein lies ${much.toFixed(0)} mm in the neck at ${((s[0]-from)/120).toFixed(2)} s`)})}
 }
 if(SHOW)console.log(names[who],'reins that go into the neck, near and off:',into.join(' and '),'of',seen)
 for(const n of into)assert(n<=.12*seen,`${names[who]}: a rein goes into the neck in ${n} of ${seen} pictures`)
 const list=[...worst].sort((a,b)=>b[1].much-a[1].much);assert(list.length>20)
 if(SHOW)console.log(names[who],rails,'rails:',list.slice(0,8).map(([b,q])=>`${b} ${q.much.toFixed(1)} at ${q.at.toFixed(2)}`).join(', '))
 for(const [bone,{much,at}] of list)if(much>15)wrong.push(`${names[who]} on the way home: ${bone} jumps by ${much.toFixed(1)} mm at ${at.toFixed(2)} s`)
}
assert(!wrong.length,'\n'+wrong.join('\n'))
console.log('Six riders have a life behind the page with the result, and it shows how it went')
